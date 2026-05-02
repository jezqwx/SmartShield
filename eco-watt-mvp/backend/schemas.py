from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class ObjectResponse(BaseModel):
    id: int
    company_id: int
    name: str
    address: str
    object_type: str
    monthly_budget_kzt: int
    status: str

    class Config:
        orm_mode = True


class AlertResponse(BaseModel):
    id: int
    object_id: int
    title: str
    description: str
    severity: str
    alert_type: str
    is_read: bool
    created_at: datetime

    class Config:
        orm_mode = True


class RecommendationResponse(BaseModel):
    id: int
    object_id: int
    title: str
    description: str
    estimated_saving_kzt: float
    priority: str
    status: str

    class Config:
        orm_mode = True


class ReadingResponse(BaseModel):
    resource_type: str
    value: float
    unit: str
    cost_kzt: int
    created_at: datetime

    class Config:
        orm_mode = True


class SavingResponse(BaseModel):
    id: int
    object_id: int
    month: str
    saved_kzt: float
    percent_reduction: float
    co2_reduced_kg: float

    class Config:
        orm_mode = True


class DashboardResponse(BaseModel):
    total_month_cost_kzt: float
    monthly_budget_kzt: float
    budget_used_percent: float
    budget_left_percent: float
    objects_count: int
    active_alerts_count: int
    critical_alerts_count: int


class AlertUpdateStatusRequest(BaseModel):
    work_status: str


class AlertCompleteRequest(BaseModel):
    photo_before_uri: Optional[str] = None
    photo_after_uri: Optional[str] = None
    technician_comment: Optional[str] = None