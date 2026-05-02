import random
from datetime import datetime

from sqlalchemy import func
from sqlalchemy.orm import Session

import models

RESOURCE_TYPES = ["electricity", "water", "gas", "heating"]

OBJECT_TYPE_MULTIPLIER = {
    "cafe": 0.85,
    "office": 1.05,
    "residential_complex": 1.35,
}

BASE_RANGES = {
    "electricity": (80, 140),
    "water": (2.0, 6.0),
    "gas": (5.0, 15.0),
    "heating": (0.4, 1.2),
}


def _multiplier_for_object(obj: models.Object) -> float:
    return OBJECT_TYPE_MULTIPLIER.get(obj.object_type, 1.0)


def _get_tariffs_map(db: Session) -> dict[str, models.Tariff]:
    tariffs = db.query(models.Tariff).all()
    return {tariff.resource_type: tariff for tariff in tariffs}


def _create_alert_if_missing(
    db: Session,
    object_id: int,
    title: str,
    description: str,
    severity: str,
    alert_type: str,
):
    exists = (
        db.query(models.Alert)
        .filter(
            models.Alert.object_id == object_id,
            models.Alert.title == title,
            models.Alert.is_read.is_(False),
        )
        .first()
    )
    if exists:
        return None

    alert = models.Alert(
        object_id=object_id,
        title=title,
        description=description,
        severity=severity,
        alert_type=alert_type,
        is_read=False,
    )
    db.add(alert)
    return alert


def _monthly_object_cost(db: Session, object_id: int) -> float:
    month_start = datetime.utcnow().replace(
        day=1, hour=0, minute=0, second=0, microsecond=0
    )
    total = (
        db.query(func.coalesce(func.sum(models.MeterReading.cost_kzt), 0))
        .filter(
            models.MeterReading.object_id == object_id,
            models.MeterReading.created_at >= month_start,
        )
        .scalar()
    )
    return float(total or 0)


def _generate_value(resource: str, multiplier: float, scenario: str) -> float:
    low, high = BASE_RANGES[resource]
    base = random.uniform(low, high) * multiplier

    if scenario == "water_leak" and resource == "water":
        return base * random.uniform(3.0, 5.0)

    if scenario == "forgotten_equipment" and resource == "electricity":
        return base * random.uniform(2.0, 3.2)

    if scenario == "voltage_spike" and resource == "electricity":
        return base * random.uniform(2.2, 3.0)

    if scenario == "budget_limit":
        return base * random.uniform(1.4, 1.8)

    return base


def generate_readings(
    db: Session,
    scenario: str = "normal",
    object_id: int | None = None,
):
    tariffs_map = _get_tariffs_map(db)
    query = db.query(models.Object)
    if object_id is not None:
        query = query.filter(models.Object.id == object_id)
    objects = query.all()

    if not objects:
        return 0

    created_at = datetime.utcnow()
    generated = 0

    for obj in objects:
        multiplier = _multiplier_for_object(obj)
        for resource in RESOURCE_TYPES:
            tariff = tariffs_map.get(resource)
            if not tariff:
                continue

            value = _generate_value(resource, multiplier, scenario)
            cost = int(round(value * tariff.price_per_unit))
            reading = models.MeterReading(
                object_id=obj.id,
                resource_type=resource,
                value=round(value, 2),
                unit=tariff.unit,
                cost_kzt=cost,
                created_at=created_at,
            )
            db.add(reading)
            generated += 1

        db.flush()

        if scenario == "water_leak":
            _create_alert_if_missing(
                db,
                obj.id,
                "Возможная утечка воды",
                "Резкий рост потребления воды за короткий период",
                "critical",
                "leak",
            )

        if scenario == "forgotten_equipment":
            _create_alert_if_missing(
                db,
                obj.id,
                "Оборудование работает после закрытия",
                "Высокий расход электроэнергии в ночные часы",
                "warning",
                "equipment",
            )

        if scenario == "voltage_spike":
            _create_alert_if_missing(
                db,
                obj.id,
                "Скачок напряжения",
                "Зафиксирован кратковременный рост нагрузки",
                "critical",
                "power",
            )

        if scenario == "budget_limit":
            total_cost = _monthly_object_cost(db, obj.id)
            threshold = obj.monthly_budget_kzt * 0.85
            if total_cost >= threshold:
                _create_alert_if_missing(
                    db,
                    obj.id,
                    "Осталось 15% до превышения бюджета",
                    "Расходы близки к месячному лимиту",
                    "warning",
                    "budget",
                )

    db.commit()
    return generated
