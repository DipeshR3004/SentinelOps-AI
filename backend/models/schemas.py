from pydantic import BaseModel
from typing import List, Optional, Any
from datetime import datetime

class LogUpload(BaseModel):
    raw_logs: List[str]

class LogResponse(BaseModel):
    id: int
    timestamp: datetime
    user: Optional[str] = None
    ip: Optional[str] = None
    action: Optional[str] = None
    raw: str

    class Config:
        from_attributes = True

class AlertResponse(BaseModel):
    id: int
    rule_name: str
    severity: str
    log_id: Optional[int] = None
    timestamp: datetime

    class Config:
        from_attributes = True

class IncidentResponse(BaseModel):
    id: int
    title: str
    severity: str
    status: str
    created_at: datetime
    ai_summary: Optional[str] = None

    class Config:
        from_attributes = True

class RuleCreate(BaseModel):
    name: str
    condition: str
    severity: str

class RuleResponse(RuleCreate):
    id: int

    class Config:
        from_attributes = True

class RespondRequest(BaseModel):
    action: str
