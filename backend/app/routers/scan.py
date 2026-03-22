from fastapi import APIRouter, UploadFile, File, Form, BackgroundTasks, Depends, HTTPException, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List
from ..schemas.scan import UploadResponse, ScanStatusResponse, FairnessResult, MitigationResult, ScanSummary
from ..database import get_db
from ..models.scan import Scan
from ..services.fairness_service import process_scan_file
import uuid
import os
import shutil
from datetime import datetime
import pandas as pd

router = APIRouter()

@router.get('/scans', response_model=List[ScanSummary])
def get_all_scans(db: Session = Depends(get_db)):
    scans = db.query(Scan).order_by(Scan.created_at.desc()).limit(20).all()
    out = []
    for s in scans:
        risk_level = None
        if s.bias_score is not None:
            if s.bias_score < 20: risk_level = 'low'
            elif s.bias_score < 50: risk_level = 'medium'
            else: risk_level = 'high'
        out.append(ScanSummary(
            scanId=s.scan_id,
            fileName=s.file_name,
            createdAt=s.created_at.isoformat(),
            status=s.status,
            riskLevel=risk_level
        ))
    return out

@router.post('/scan/upload', response_model=UploadResponse)
async def upload_scan(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    protectedAttribute: str = Form(...),
    targetColumn: str = Form(...),
    db: Session = Depends(get_db)
):
    if not file.content_type in ['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel']:
        raise HTTPException(status_code=400, detail='Only CSV/Excel allowed')
    
    scan_id = str(uuid.uuid4())
    ext = '.xlsx' if file.filename.lower().endswith('.xlsx') else '.csv'
    file_path = f'../uploads/{scan_id}{ext}'
    
    with open(file_path, 'wb') as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    scan = Scan(
        scan_id=scan_id,
        file_name=file.filename,
        protected_attribute=protectedAttribute,
        target_column=targetColumn
    )
    db.add(scan)
    db.commit()
    db.refresh(scan)
    
    background_tasks.add_task(process_scan_file, scan_id, file_path, protectedAttribute, targetColumn, db)
    
    return UploadResponse(scanId=scan_id)

@router.get('/scan/{scan_id}/status', response_model=ScanStatusResponse)
def get_scan_status(scan_id: str, db: Session = Depends(get_db)):
    scan = db.query(Scan).filter(Scan.scan_id == scan_id).first()
    if not scan:
        raise HTTPException(status_code=404, detail='Scan not found')
    return ScanStatusResponse(status=scan.status)

@router.get('/scan/{scan_id}/results', response_model=FairnessResult)
def get_scan_results(scan_id: str, db: Session = Depends(get_db)):
    scan = db.query(Scan).filter(Scan.scan_id == scan_id).first()
    if not scan or scan.status != 'completed':
        raise HTTPException(status_code=400, detail='Scan not completed yet')
    
    # Load and compute (in prod cache JSON)
    from ..services.fairness_service import compute_fairness_metrics
    # check both possible extensions since we don't store ext in DB
    file_path_csv = f'../uploads/{scan_id}.csv'
    file_path_xlsx = f'../uploads/{scan_id}.xlsx'
    if os.path.exists(file_path_csv):
        df = pd.read_csv(file_path_csv)
    elif os.path.exists(file_path_xlsx):
        df = pd.read_excel(file_path_xlsx)
    else:
        raise HTTPException(status_code=404, detail='File not found')
    result = compute_fairness_metrics(df, scan.protected_attribute, scan.target_column)
    
    return FairnessResult(
        scanId=scan_id,
        fileName=scan.file_name,
        totalRows=len(df),
        protectedAttribute=scan.protected_attribute,
        targetColumn=scan.target_column,
        biasScore=result['biasScore'],
        riskLevel=result['riskLevel'],
        verdict=result['verdict'],
        metrics=result['metrics'],
        groupMetrics=result['groupMetrics'],
        suggestions=result['suggestions']
    )

@router.post('/scan/{scan_id}/mitigate', response_model=MitigationResult)
def mitigate_scan(scan_id: str, method: str, db: Session = Depends(get_db)):
    scan = db.query(Scan).filter(Scan.scan_id == scan_id).first()
    if not scan or scan.status != 'completed':
        raise HTTPException(status_code=400, detail='Scan not completed yet')
    
    from ..services.fairness_service import apply_mitigation
    
    file_path_csv = f'../uploads/{scan_id}.csv'
    file_path_xlsx = f'../uploads/{scan_id}.xlsx'
    if os.path.exists(file_path_csv):
        df = pd.read_csv(file_path_csv)
    elif os.path.exists(file_path_xlsx):
        df = pd.read_excel(file_path_xlsx)
    else:
        raise HTTPException(status_code=404, detail='File not found')
    
    # Calculate mitigating changes
    result = apply_mitigation(df, scan.protected_attribute, scan.target_column, method)
    
    # Save the mitigated dataset for download
    fixed_path = f'../uploads/{scan_id}_fixed.csv'
    result['df_mitigated'].to_csv(fixed_path, index=False)
    
    return MitigationResult(
        method=method,
        before=result['before'],
        after=result['after'],
        downloadUrl=f'/api/scan/{scan_id}/download_fixed'
    )

@router.get('/scan/{scan_id}/download_fixed')
def download_fixed(scan_id: str):
    file_path = f'../uploads/{scan_id}_fixed.csv'
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail='Fixed file not found')
    return FileResponse(file_path, media_type='text/csv', filename=f'fairscan_{scan_id}_fixed.csv')

@router.get('/scan/{scan_id}/report.pdf')
def get_report(scan_id: str):
    pdf_path = f'../static/{scan_id}_report.pdf'
    if not os.path.exists(pdf_path):
        raise HTTPException(status_code=404, detail='Report not generated')
    return FileResponse(pdf_path, media_type='application/pdf', filename=f'fairscan_{scan_id}.pdf')

