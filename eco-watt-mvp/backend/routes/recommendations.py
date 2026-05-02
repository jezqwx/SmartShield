from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

import models
import schemas
from database import get_db

router = APIRouter()


@router.get("/", response_model=list[schemas.RecommendationResponse])
def list_recommendations(db: Session = Depends(get_db)):
    return (
        db.query(models.Recommendation)
        .order_by(models.Recommendation.id)
        .all()
    )
