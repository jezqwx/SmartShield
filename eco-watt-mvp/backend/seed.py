from database import SessionLocal
from models import Alert, Company, Object, Recommendation, Saving, Tariff, User


def seed_demo_data():
    db = SessionLocal()
    try:
        existing = db.query(Company).filter(Company.name == "EcoWatt Demo TOO").first()
        if existing:
            return False

        owner = User(full_name="Demo Owner", email="demo@ecowatt.kz", role="owner")
        db.add(owner)
        db.flush()

        company = Company(name="EcoWatt Demo TOO", bin="000000000000", owner_id=owner.id)
        db.add(company)
        db.flush()

        objects = [
            Object(
                company_id=company.id,
                name="Kafe Askhat",
                address="Almaty",
                object_type="cafe",
                monthly_budget_kzt=500000,
                status="warning",
            ),
            Object(
                company_id=company.id,
                name="BC Nurly Tau",
                address="Almaty",
                object_type="office",
                monthly_budget_kzt=1500000,
                status="normal",
            ),
            Object(
                company_id=company.id,
                name="JK Premera",
                address="Almaty",
                object_type="residential_complex",
                monthly_budget_kzt=2200000,
                status="critical",
            ),
        ]
        db.add_all(objects)
        db.flush()

        tariffs = [
            Tariff(resource_type="electricity", unit="kWh", price_per_unit=35),
            Tariff(resource_type="water", unit="m3", price_per_unit=120),
            Tariff(resource_type="gas", unit="m3", price_per_unit=80),
            Tariff(resource_type="heating", unit="gcal", price_per_unit=4500),
        ]
        db.add_all(tariffs)

        alerts = [
            Alert(
                object_id=objects[0].id,
                title="Vozmozhnaya utechka vody",
                description="Rost rashoda vody za poslednie 2 chasa",
                severity="critical",
                alert_type="leak",
                is_read=False,
            ),
            Alert(
                object_id=objects[0].id,
                title="Oborudovanie rabotaet posle zakrytiya",
                description="Zafiksirovano potreblenie v nochnye chasy",
                severity="warning",
                alert_type="equipment",
                is_read=False,
            ),
            Alert(
                object_id=objects[1].id,
                title="Ostalos 15% do prevysheniya byudzheta",
                description="Prognoz perekhoda limita v etom mesyace",
                severity="warning",
                alert_type="budget",
                is_read=False,
            ),
            Alert(
                object_id=objects[2].id,
                title="Planovoe otklyuchenie vody",
                description="Gorodskie sluzhby soobshchili o rabotakh",
                severity="info",
                alert_type="maintenance",
                is_read=True,
            ),
        ]
        db.add_all(alerts)

        recommendations = [
            Recommendation(
                object_id=objects[0].id,
                title="Otkluchayte oborudovanie posle zakrytiya",
                description="Eto sokratit nochnye zatraty na elektrichestvo",
                estimated_saving_kzt=35000,
                priority="high",
                status="new",
            ),
            Recommendation(
                object_id=objects[0].id,
                title="Proverte vodyanoi uzel",
                description="Vozmozhnaya utechka privodit k poteryam",
                estimated_saving_kzt=42000,
                priority="high",
                status="new",
            ),
            Recommendation(
                object_id=objects[2].id,
                title="Snizte yarkost osveshcheniya v kholle",
                description="Optimizatsiya sveta sokratit raskhody",
                estimated_saving_kzt=28000,
                priority="medium",
                status="new",
            ),
            Recommendation(
                object_id=objects[1].id,
                title="Perenesite nagruzku na dnevnoe vremya",
                description="Raspredelenie potrebleniya snizit piki",
                estimated_saving_kzt=50000,
                priority="medium",
                status="new",
            ),
        ]
        db.add_all(recommendations)

        savings = [
            Saving(
                object_id=objects[0].id,
                month="2026-04",
                saved_kzt=45000,
                percent_reduction=9.0,
                co2_reduced_kg=120.0,
            ),
            Saving(
                object_id=objects[1].id,
                month="2026-04",
                saved_kzt=90000,
                percent_reduction=6.5,
                co2_reduced_kg=220.0,
            ),
            Saving(
                object_id=objects[2].id,
                month="2026-04",
                saved_kzt=130000,
                percent_reduction=5.2,
                co2_reduced_kg=310.0,
            ),
        ]
        db.add_all(savings)

        db.commit()
        return True
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()
