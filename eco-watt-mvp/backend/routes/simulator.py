from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from database import get_db
from services.simulator import generate_readings

router = APIRouter()


@router.post("/generate")
def generate(
    scenario: str = Query("normal"),
    object_id: int | None = Query(default=None),
    db: Session = Depends(get_db),
):
    generated = generate_readings(db=db, scenario=scenario, object_id=object_id)
    return {"status": "ok", "generated": generated}
