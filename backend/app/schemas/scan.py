from pydantic import BaseModel, Field
from typing import List, Literal, Optional
from datetime import datetime

class GroupMetric(BaseModel):
    group: str
    count: int
    positiveCount: int
    selectionRate: float
    disparateImpact: float
    gap: float

class FairnessMetric(BaseModel):
    name: str
    value: float
    threshold: float
    passed: bool
    description: str

class FairnessResult(BaseModel):
    scanId: str = Field(..., alias='scanId')
    fileName: str = Field(..., alias='fileName')
    totalRows: int = Field(..., alias='totalRows')
    protectedAttribute: str = Field(..., alias='protectedAttribute')
    targetColumn: str = Field(..., alias='targetColumn')
    biasScore: float = Field(..., alias='biasScore')
    riskLevel: Literal['low', 'medium', 'high'] = Field(..., alias='riskLevel')
    verdict: str
    metrics: List[FairnessMetric]
    groupMetrics: List[GroupMetric]
    suggestions: List[str]

class MitigationResult(BaseModel):
    method: Literal['threshold', 'reweighting']
    before: dict
    after: dict
    downloadUrl: Optional[str] = Field(None, alias='downloadUrl')

class UploadResponse(BaseModel):
    scanId: str = Field(..., alias='scanId')

class ScanStatusResponse(BaseModel):
    status: Literal['pending', 'processing', 'completed', 'failed']
    progress: Optional[int] = None

class ScanSummary(BaseModel):
    scanId: str = Field(..., alias='scanId')
    fileName: str = Field(..., alias='fileName')
    createdAt: str = Field(..., alias='createdAt')
    status: str
    riskLevel: Optional[str] = Field(None, alias='riskLevel')

