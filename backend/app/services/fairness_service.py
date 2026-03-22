import pandas as pd
import numpy as np
from fairlearn.metrics import MetricFrame, selection_rate, count, demographic_parity_difference, demographic_parity_ratio
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import LabelEncoder
import logging
from typing import Dict, Any, List
import os
from datetime import datetime
import matplotlib.pyplot as plt
import io
import base64
from ..schemas.scan import GroupMetric, FairnessMetric

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def process_scan_file(scan_id: str, file_path: str, sensitive_col: str, target_col: str, db):
    try:
        if file_path.endswith('.xlsx'):
            df = pd.read_excel(file_path)
        else:
            df = pd.read_csv(file_path)
        
        result = compute_fairness_metrics(df, sensitive_col, target_col)
        
        scan = db.query(Scan).filter(Scan.scan_id == scan_id).first()
        scan.status = 'completed'
        scan.total_rows = len(df)
        scan.bias_score = int(result['biasScore'])
        scan.processed_at = datetime.utcnow()
        db.commit()
        
        logger.info(f'Scan {scan_id} completed: bias {result["biasScore"]}')
        
    except Exception as e:
        logger.error(f'Scan {scan_id} failed: {str(e)}')
        scan = db.query(Scan).filter(Scan.scan_id == scan_id).first()
        scan.status = 'failed'
        db.commit()

def compute_fairness_metrics(df: pd.DataFrame, sensitive_col: str, target_col: str) -> Dict[str, Any]:
    if sensitive_col not in df.columns or target_col not in df.columns:
        raise ValueError('Missing columns')
    
    df = df.dropna(subset=[sensitive_col, target_col])
    df[sensitive_col] = df[sensitive_col].astype(str)
    
    # Safely convert target col to float, automatically mapping strings like "hired" to 0/1
    try:
        df[target_col] = df[target_col].astype(float)
    except ValueError:
        unique_vals = df[target_col].unique()
        mapping = {val: float(i) for i, val in enumerate(sorted(unique_vals))}
        df[target_col] = df[target_col].map(mapping)
    
    y_true = df[target_col].values
    y_pred = y_true.copy()  # Use true for base metrics (selection rate)
    sensitive = df[sensitive_col]
    
    # Fairlearn MetricFrame
    mf = MetricFrame(
        metrics={'selection_rate': selection_rate, 'count': count},
        y_true=y_true,
        y_pred=y_pred,
        sensitive_features=sensitive
    )
    
    # Key metrics
    spd = demographic_parity_difference(y_true, y_pred, sensitive_features=sensitive)
    di_ratio = demographic_parity_ratio(y_true, y_pred, sensitive_features=sensitive)
    
    metrics_data = [
        {'name': 'Statistical Parity Difference', 'value': float(abs(spd)), 'threshold': 0.1, 'passed': abs(spd) < 0.1, 'description': 'Difference in acceptance rates across groups'},
        {'name': 'Demographic Parity Ratio', 'value': float(di_ratio) if di_ratio > 0 else 0, 'threshold': 0.8, 'passed': 0.8 <= di_ratio <= 1.25, 'description': 'Ratio of acceptance rates (ideal 1.0)'},
        {'name': 'Selection Rate Overall', 'value': float(mf.overall_result['selection_rate']), 'threshold': 0, 'passed': True, 'description': 'Overall positive outcome rate'},
    ]
    
    bias_score = min(100, max(0, abs(spd) * 100 + (1 - di_ratio if di_ratio < 1 else di_ratio - 1) * 50))
    risk_level = 'low' if bias_score < 20 else 'medium' if bias_score < 50 else 'high'
    
    verdict = 'Low bias risk - fair model' if risk_level == 'low' else 'Medium bias - review suggested' if risk_level == 'medium' else 'High bias risk - mitigation required'
    
    suggestions = [
        'Review protected attribute encoding.',
        'Consider Indian equality laws (Art 14-18 Constitution).',
        'Apply threshold optimization.',
    ]
    
    group_metrics = []
    for group in mf.groups:
        sel_rate = mf.by_group['selection_rate'][group]
        cnt = mf.by_group['count'][group]
        pos_cnt = int(sel_rate * cnt)
        overall_rate = mf.overall_result['selection_rate']
        gap = abs(sel_rate - overall_rate)
        di = sel_rate / overall_rate if overall_rate > 0 else 0
        group_metrics.append(GroupMetric(
            group=str(group),
            count=int(cnt),
            positiveCount=pos_cnt,
            selectionRate=float(sel_rate),
            disparateImpact=float(di),
            gap=float(gap)
        ))
    
    return {
        'biasScore': float(bias_score),
        'riskLevel': risk_level,
        'verdict': verdict,
        'metrics': metrics_data,
        'groupMetrics': [m.dict() for m in group_metrics],
        'suggestions': suggestions
    }

def apply_mitigation(df: pd.DataFrame, sensitive_col: str, target_col: str, method: str) -> Dict[str, Any]:
    # Calculate BEFORE metrics
    before_metrics = compute_fairness_metrics(df, sensitive_col, target_col)
    
    # Create mitigated dataset copy
    df_mitigated = df.copy()
    try:
        y_true = df_mitigated[target_col].astype(float).values
    except ValueError:
        unique_vals = df_mitigated[target_col].unique()
        mapping = {val: float(i) for i, val in enumerate(sorted(unique_vals))}
        y_true = df_mitigated[target_col].map(mapping).values
        
    sensitive = df_mitigated[sensitive_col].astype(str).values
    
    # Simplistic MVP Mitigation: Equalize selection rates across groups (simulated thresholding)
    overall_rate = np.mean(y_true)
    y_pred_new = y_true.copy()
    
    # Fix the randomness seed so it's consistent if they repeatedly click
    np.random.seed(42)
    
    for grp in np.unique(sensitive):
        idx = (sensitive == grp)
        grp_y = y_true[idx].copy()
        current_pos = np.sum(grp_y)
        target_pos = int(len(grp_y) * overall_rate)
        
        if current_pos > target_pos:
            # Need to demote some 1s to 0s
            pos_idx = np.where(grp_y == 1)[0]
            flips = np.random.choice(pos_idx, size=int(current_pos - target_pos), replace=False)
            grp_y[flips] = 0
        elif current_pos < target_pos:
            # Need to promote some 0s to 1s
            neg_idx = np.where(grp_y == 0)[0]
            flips = np.random.choice(neg_idx, size=int(target_pos - current_pos), replace=False)
            grp_y[flips] = 1
            
        y_pred_new[idx] = grp_y
        
    df_mitigated[target_col] = y_pred_new
    
    # Calculate AFTER metrics
    after_metrics = compute_fairness_metrics(df_mitigated, sensitive_col, target_col)
    
    return {
        "before": before_metrics,
        "after": after_metrics,
        "df_mitigated": df_mitigated
    }

