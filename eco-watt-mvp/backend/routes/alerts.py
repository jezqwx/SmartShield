from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, File, Form, UploadFile
import os
import shutil
from sqlalchemy.orm import Session

from database import get_db
from models import Alert
from schemas import AlertCompleteRequest, AlertUpdateStatusRequest

router = APIRouter()
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


def serialize_alert(alert: Alert):
    return {
        "id": alert.id,
        "object_id": alert.object_id,
        "title": alert.title,
        "description": alert.description,
        "severity": alert.severity,
        "alert_type": alert.alert_type,
        "is_read": alert.is_read,
        "created_at": alert.created_at,
        "work_status": getattr(alert, "work_status", "new"),
        "photo_before_uri": getattr(alert, "photo_before_uri", None),
        "photo_after_uri": getattr(alert, "photo_after_uri", None),
        "technician_comment": getattr(alert, "technician_comment", None),
        "completed_at": getattr(alert, "completed_at", None),
    }


@router.get("/")
def get_alerts(db: Session = Depends(get_db)):
    alerts = db.query(Alert).order_by(Alert.created_at.desc()).all()
    return [serialize_alert(alert) for alert in alerts]


@router.patch("/{alert_id}/status")
def update_alert_status(
    alert_id: int,
    payload: AlertUpdateStatusRequest,
    db: Session = Depends(get_db),
):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()

    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    if payload.work_status not in ["new", "progress", "done"]:
        raise HTTPException(status_code=400, detail="Invalid work_status")

    alert.work_status = payload.work_status
    db.commit()
    db.refresh(alert)

    return serialize_alert(alert)


@router.patch("/{alert_id}/complete")
def complete_alert(
    alert_id: int,
    photo_before: UploadFile | None = File(None),
    photo_after: UploadFile | None = File(None),
    technician_comment: str = Form(""),
    db: Session = Depends(get_db),
):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()

    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    def save_file(file: UploadFile | None):
        if not file:
            return None
        path = f"{UPLOAD_DIR}/{file.filename}"
        with open(path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        return path

    before_path = save_file(photo_before)
    after_path = save_file(photo_after)

    alert.work_status = "done"
    alert.photo_before_uri = before_path
    alert.photo_after_uri = after_path
    alert.technician_comment = technician_comment

    db.commit()
    db.refresh(alert)

    return alert