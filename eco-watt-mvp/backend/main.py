from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

import models
from database import Base, engine
from routes import alerts, dashboard, objects, recommendations, simulator
from seed import seed_demo_data

app = FastAPI()

Base.metadata.create_all(bind=engine)


app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

@app.get("/")
def root():
    return {"status": "ok", "project": "EcoWatt MVP"}


@app.post("/seed")
def seed():
    seed_demo_data()
    return {"status": "ok", "message": "Demo data created"}


app.include_router(objects.router, prefix="/objects", tags=["objects"])
app.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
app.include_router(alerts.router, prefix="/alerts", tags=["alerts"])
app.include_router(recommendations.router, prefix="/recommendations", tags=["recommendations"])
app.include_router(simulator.router, prefix="/simulator", tags=["simulator"])
