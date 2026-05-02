from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

import models
import schemas
from database import get_db

router = APIRouter()


@router.get("/", response_model=list[schemas.ObjectResponse])
def list_objects(db: Session = Depends(get_db)):
    return db.query(models.Object).order_by(models.Object.id).all()


@router.get("/{object_id}/readings", response_model=list[schemas.ReadingResponse])
def get_object_readings(object_id: int, db: Session = Depends(get_db)):
    obj = db.query(models.Object).filter(models.Object.id == object_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Object not found")

    readings = []
    for resource in ["electricity", "water", "gas", "heating"]:
        latest = (
            db.query(models.MeterReading)
            .filter(
                models.MeterReading.object_id == object_id,
                models.MeterReading.resource_type == resource,
            )
            .order_by(models.MeterReading.created_at.desc())
            .first()
        )
        if latest:
            readings.append(latest)

    return readings
