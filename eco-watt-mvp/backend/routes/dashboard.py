from datetime import datetime

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

import models
import schemas
from database import get_db

router = APIRouter()


@router.get("/", response_model=schemas.DashboardResponse)
def get_dashboard(db: Session = Depends(get_db)):
    month_start = datetime.utcnow().replace(
        day=1, hour=0, minute=0, second=0, microsecond=0
    )

    total_budget = (
        db.query(func.coalesce(func.sum(models.Object.monthly_budget_kzt), 0))
        .scalar()
    )
    total_cost = (
        db.query(func.coalesce(func.sum(models.MeterReading.cost_kzt), 0))
        .filter(models.MeterReading.created_at >= month_start)
        .scalar()
    )

    total_cost = int(round(total_cost or 0))
    total_budget = int(round(total_budget or 0))

    budget_used_percent = (
        round((total_cost / total_budget) * 100, 2) if total_budget else 0.0
    )
    budget_left_percent = round(100 - budget_used_percent, 2) if total_budget else 0.0

    objects_count = db.query(models.Object).count()
    active_alerts_count = (
        db.query(models.Alert)
        .filter(models.Alert.is_read.is_(False))
        .count()
    )
    critical_alerts_count = (
        db.query(models.Alert)
        .filter(models.Alert.severity == "critical")
        .count()
    )

    return schemas.DashboardResponse(
        total_month_cost_kzt=total_cost,
        monthly_budget_kzt=float(total_budget),
        budget_used_percent=budget_used_percent,
        budget_left_percent=budget_left_percent,
        objects_count=objects_count,
        active_alerts_count=active_alerts_count,
        critical_alerts_count=critical_alerts_count,
    )
