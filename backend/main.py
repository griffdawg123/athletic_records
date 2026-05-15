from fastapi import FastAPI, Depends, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from models import Base, Organization, Competitor, CompetitionType, EventTemplate, Competition, EventConfig, CompetitionInstance, EventInstance, Result
from pydantic import BaseModel
from typing import Optional
import csv, io

app = FastAPI(title="Athletic Records API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATABASE_URL = "postgresql+psycopg2://localhost/athletic_records_db"
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# --- Schemas ---

class OrgCreate(BaseModel):
    name: str

class OrgUpdate(BaseModel):
    name: Optional[str] = None
    icon: Optional[str] = None

class CompetitionTypeCreate(BaseModel):
    name: str

class EventTemplateCreate(BaseModel):
    competition_type_id: int
    name: str
    score_type: str
    scoring_method: str
    max_attempts: int
    unit: Optional[str] = None

class CompetitionCreate(BaseModel):
    org_id: int
    name: str

class EventConfigCreate(BaseModel):
    competition_id: int
    name: str
    score_type: str
    scoring_method: str
    max_attempts: int
    sort_order: int
    unit: Optional[str] = None

class CompetitionInstanceCreate(BaseModel):
    competition_id: int
    year: int

class EventInstanceCreate(BaseModel):
    competition_instance_id: int
    event_config_id: int
    heat: Optional[str] = None
    year_group: Optional[str] = None
    gender: Optional[str] = None

class CompetitorCreate(BaseModel):
    org_id: int
    first_name: str
    last_name: str
    birth_year: Optional[int] = None
    gender: Optional[str] = None

class ResultCreate(BaseModel):
    event_instance_id: int
    competitor_id: int
    attempt_number: int
    value: float


# --- Organizations ---

@app.post("/organizations")
def create_org(org: OrgCreate, db: Session = Depends(get_db)):
    db_obj = Organization(name=org.name)
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@app.get("/organizations")
def list_orgs(db: Session = Depends(get_db)):
    return db.query(Organization).all()

@app.get("/organizations/{org_id}")
def get_org(org_id: int, db: Session = Depends(get_db)):
    return db.query(Organization).filter(Organization.id == org_id).first()

@app.put("/organizations/{org_id}")
def update_org(org_id: int, org: OrgUpdate, db: Session = Depends(get_db)):
    db_obj = db.query(Organization).filter(Organization.id == org_id).first()
    if org.name is not None:
        db_obj.name = org.name
    if org.icon is not None:
        db_obj.icon = org.icon
    db.commit()
    db.refresh(db_obj)
    return db_obj


# --- Competition Types ---

@app.post("/competition-types")
def create_competition_type(ct: CompetitionTypeCreate, db: Session = Depends(get_db)):
    db_obj = CompetitionType(name=ct.name)
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@app.get("/competition-types")
def list_competition_types(db: Session = Depends(get_db)):
    return db.query(CompetitionType).all()


# --- Event Templates ---

@app.post("/event-templates")
def create_event_template(et: EventTemplateCreate, db: Session = Depends(get_db)):
    db_obj = EventTemplate(**et.model_dump())
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@app.get("/event-templates")
def list_event_templates(db: Session = Depends(get_db)):
    return db.query(EventTemplate).all()

@app.get("/event-templates/by-type/{competition_type_id}")
def list_event_templates_by_type(competition_type_id: int, db: Session = Depends(get_db)):
    return db.query(EventTemplate).filter(EventTemplate.competition_type_id == competition_type_id).all()


# --- Competitions ---

@app.post("/competitions")
def create_competition(comp: CompetitionCreate, db: Session = Depends(get_db)):
    db_obj = Competition(name=comp.name, org_id=comp.org_id)
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@app.get("/competitions")
def list_competitions(db: Session = Depends(get_db)):
    return db.query(Competition).all()

@app.get("/competitions/by-org/{org_id}")
def list_competitions_by_org(org_id: int, db: Session = Depends(get_db)):
    return db.query(Competition).filter(Competition.org_id == org_id).all()

@app.get("/competitions/{comp_id}")
def get_competition(comp_id: int, db: Session = Depends(get_db)):
    return db.query(Competition).filter(Competition.id == comp_id).first()


# --- Event Configs ---

@app.post("/event-configs")
def create_event_config(ec: EventConfigCreate, db: Session = Depends(get_db)):
    db_obj = EventConfig(**ec.model_dump())
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@app.post("/competitions/{comp_id}/seed-events")
def seed_event_configs(comp_id: int, competition_type_id: int, db: Session = Depends(get_db)):
    templates = db.query(EventTemplate).filter(EventTemplate.competition_type_id == competition_type_id).all()
    existing = {ec.name for ec in db.query(EventConfig).filter(EventConfig.competition_id == comp_id).all()}
    configs = []
    for t in templates:
        if t.name in existing:
            continue
        config = EventConfig(
            competition_id=comp_id,
            name=t.name,
            score_type=t.score_type,
            scoring_method=t.scoring_method,
            max_attempts=t.max_attempts,
            sort_order=t.sort_order if hasattr(t, 'sort_order') else 0,
            unit=t.unit if hasattr(t, 'unit') else None,
        )
        db.add(config)
        configs.append(config)
    db.commit()
    for c in configs:
        db.refresh(c)
    return configs

@app.get("/event-configs/by-competition/{competition_id}")
def list_event_configs(competition_id: int, db: Session = Depends(get_db)):
    return db.query(EventConfig).filter(EventConfig.competition_id == competition_id).order_by(EventConfig.sort_order).all()

@app.get("/event-configs/names/by-org/{org_id}")
def get_event_config_names(org_id: int, db: Session = Depends(get_db)):
    configs = db.query(EventConfig).join(Competition).filter(Competition.org_id == org_id).all()
    names = sorted(set(c.name for c in configs))
    return names

@app.delete("/event-configs/{ec_id}")
def delete_event_config(ec_id: int, db: Session = Depends(get_db)):
    db_obj = db.query(EventConfig).filter(EventConfig.id == ec_id).first()
    if not db_obj:
        return {"error": "Not found"}
    eis = db.query(EventInstance).filter(EventInstance.event_config_id == ec_id).all()
    for ei in eis:
        db.query(Result).filter(Result.event_instance_id == ei.id).delete()
    db.query(EventInstance).filter(EventInstance.event_config_id == ec_id).delete()
    db.delete(db_obj)
    db.commit()
    return {"ok": True}


# --- Competition Instances ---

@app.post("/competition-instances")
def create_competition_instance(ci: CompetitionInstanceCreate, db: Session = Depends(get_db)):
    db_obj = CompetitionInstance(competition_id=ci.competition_id, year=ci.year, status="open")
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@app.get("/competition-instances/by-competition/{competition_id}")
def list_competition_instances(competition_id: int, db: Session = Depends(get_db)):
    return db.query(CompetitionInstance).filter(CompetitionInstance.competition_id == competition_id).all()

@app.get("/competition-instances/{ci_id}")
def get_competition_instance(ci_id: int, db: Session = Depends(get_db)):
    return db.query(CompetitionInstance).filter(CompetitionInstance.id == ci_id).first()

@app.put("/competition-instances/{ci_id}/close")
def close_competition_instance(ci_id: int, db: Session = Depends(get_db)):
    db_obj = db.query(CompetitionInstance).filter(CompetitionInstance.id == ci_id).first()
    db_obj.status = "closed"
    db.commit()
    return db_obj

@app.delete("/competition-instances/{ci_id}")
def delete_competition_instance(ci_id: int, db: Session = Depends(get_db)):
    db_obj = db.query(CompetitionInstance).filter(CompetitionInstance.id == ci_id).first()
    if not db_obj:
        return {"error": "Not found"}
    eis = db.query(EventInstance).filter(EventInstance.competition_instance_id == ci_id).all()
    for ei in eis:
        db.query(Result).filter(Result.event_instance_id == ei.id).delete()
    db.query(EventInstance).filter(EventInstance.competition_instance_id == ci_id).delete()
    db.delete(db_obj)
    db.commit()
    return {"ok": True}


# --- Event Instances ---

@app.post("/event-instances")
def create_event_instance(ei: EventInstanceCreate, db: Session = Depends(get_db)):
    db_obj = EventInstance(**ei.model_dump())
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@app.get("/event-instances/by-instance/{competition_instance_id}")
def list_event_instances(competition_instance_id: int, db: Session = Depends(get_db)):
    return db.query(EventInstance).filter(EventInstance.competition_instance_id == competition_instance_id).all()

@app.put("/event-instances/{ei_id}/close")
def close_event_instance(ei_id: int, db: Session = Depends(get_db)):
    db_obj = db.query(EventInstance).filter(EventInstance.id == ei_id).first()
    db_obj.is_closed = True
    db.commit()
    return db_obj

@app.delete("/event-instances/{ei_id}")
def delete_event_instance(ei_id: int, db: Session = Depends(get_db)):
    db_obj = db.query(EventInstance).filter(EventInstance.id == ei_id).first()
    if not db_obj:
        return {"error": "Not found"}
    db.query(Result).filter(Result.event_instance_id == ei_id).delete()
    db.delete(db_obj)
    db.commit()
    return {"ok": True}


# --- Reset ---

@app.delete("/reset")
def reset_event_data(db: Session = Depends(get_db)):
    db.query(Result).delete()
    db.query(EventInstance).delete()
    db.query(EventConfig).delete()
    db.query(CompetitionInstance).delete()
    db.commit()
    return {"ok": True}


# --- Competitors ---

@app.post("/competitors")
def create_competitor(comp: CompetitorCreate, db: Session = Depends(get_db)):
    db_obj = Competitor(**comp.model_dump())
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@app.get("/competitors")
def list_competitors(db: Session = Depends(get_db)):
    return db.query(Competitor).all()

@app.get("/competitors/by-org/{org_id}")
def list_competitors_by_org(org_id: int, db: Session = Depends(get_db)):
    return db.query(Competitor).filter(Competitor.org_id == org_id).all()

@app.post("/competitors/upload/{org_id}")
def upload_competitors(org_id: int, file: UploadFile = File(...), db: Session = Depends(get_db)):
    contents = file.file.read()
    reader = csv.DictReader(io.StringIO(contents.decode()))
    created = []
    for row in reader:
        first = row.get("first_name", "").strip()
        last = row.get("last_name", "").strip()
        if not first or not last:
            continue
        birth_raw = row.get("birth_year", "").strip()
        birth = int(birth_raw) if birth_raw.isdigit() else None
        gender = row.get("gender", "").strip().lower() or None
        if gender not in ("boys", "girls"):
            gender = None
        comp = Competitor(org_id=org_id, first_name=first, last_name=last, birth_year=birth, gender=gender)
        db.add(comp)
        created.append(comp)
    db.commit()
    for c in created:
        db.refresh(c)
    return created

class CompetitorUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    birth_year: Optional[int] = None
    gender: Optional[str] = None

@app.put("/competitors/{competitor_id}")
def update_competitor(competitor_id: int, comp: CompetitorUpdate, db: Session = Depends(get_db)):
    db_obj = db.query(Competitor).filter(Competitor.id == competitor_id).first()
    if not db_obj:
        return {"error": "Not found"}
    if comp.first_name is not None:
        db_obj.first_name = comp.first_name
    if comp.last_name is not None:
        db_obj.last_name = comp.last_name
    if comp.birth_year is not None:
        db_obj.birth_year = comp.birth_year
    if comp.gender is not None:
        db_obj.gender = comp.gender
    db.commit()
    db.refresh(db_obj)
    return db_obj

@app.delete("/competitors/{competitor_id}")
def delete_competitor(competitor_id: int, db: Session = Depends(get_db)):
    db_obj = db.query(Competitor).filter(Competitor.id == competitor_id).first()
    if not db_obj:
        return {"error": "Not found"}
    db.delete(db_obj)
    db.commit()
    return {"ok": True}


# --- Results ---

@app.post("/results")
def create_result(result: ResultCreate, db: Session = Depends(get_db)):
    db_obj = Result(**result.model_dump())
    db.add(db_obj)
    db.commit()
    db.refresh(db_obj)
    return db_obj

@app.get("/results/by-event/{event_instance_id}")
def list_results(event_instance_id: int, db: Session = Depends(get_db)):
    return db.query(Result).filter(Result.event_instance_id == event_instance_id).all()


# --- Rankings ---

@app.get("/rankings/{event_instance_id}")
def get_rankings(event_instance_id: int, db: Session = Depends(get_db)):
    event = db.query(EventInstance).filter(EventInstance.id == event_instance_id).first()
    config = db.query(EventConfig).filter(EventConfig.id == event.event_config_id).first()
    results = db.query(Result).filter(Result.event_instance_id == event_instance_id).all()

    scores = {}
    for r in results:
        if r.competitor_id not in scores:
            scores[r.competitor_id] = []
        scores[r.competitor_id].append(r.value)

    ranked = []
    for comp_id, values in scores.items():
        if config.scoring_method == "min":
            score = min(values)
        elif config.scoring_method == "max":
            score = max(values)
        elif config.scoring_method == "sum":
            score = sum(values)
        elif config.scoring_method == "average":
            score = sum(values) / len(values)
        else:
            score = values[0]

        competitor = db.query(Competitor).filter(Competitor.id == comp_id).first()
        ranked.append({
            "competitor_id": comp_id,
            "competitor_name": f"{competitor.first_name} {competitor.last_name}",
            "score": round(score, 3),
            "attempts": values,
        })

    reverse = config.scoring_method != "min"
    ranked.sort(key=lambda x: x["score"], reverse=reverse)
    for i, r in enumerate(ranked):
        r["rank"] = i + 1

    return ranked


@app.get("/leaderboard/{org_id}")
def get_leaderboard(org_id: int, event_name: str, year_group: Optional[str] = None, gender: Optional[str] = None, db: Session = Depends(get_db)):
    configs = db.query(EventConfig).filter(EventConfig.name == event_name).all()
    config_ids = [c.id for c in configs]

    query = db.query(EventInstance).filter(EventInstance.event_config_id.in_(config_ids))
    if year_group:
        query = query.filter(EventInstance.year_group == year_group)
    if gender:
        query = query.filter(EventInstance.gender == gender)

    instances = query.all()
    if not instances:
        return []

    ei_to_year = {}
    for ei in instances:
        ci = db.query(CompetitionInstance).filter(CompetitionInstance.id == ei.competition_instance_id).first()
        ei_to_year[ei.id] = ci.year if ci else 0

    instance_ids = [i.id for i in instances]

    results = db.query(Result).filter(Result.event_instance_id.in_(instance_ids)).all()

    comp_ids = set(r.competitor_id for r in results)
    competitors = {c.id: c for c in db.query(Competitor).filter(Competitor.id.in_(comp_ids), Competitor.org_id == org_id).all()}

    yearly_scores = {}
    for r in results:
        if r.competitor_id not in competitors:
            continue
        year = ei_to_year.get(r.event_instance_id, 0)
        key = (r.competitor_id, year)
        if key not in yearly_scores:
            yearly_scores[key] = []
        yearly_scores[key].append(r.value)

    scoring = db.query(EventConfig).filter(EventConfig.id == config_ids[0]).first()

    ranked = []
    for (comp_id, year), values in yearly_scores.items():
        if scoring.scoring_method == "min":
            score = min(values)
        elif scoring.scoring_method == "max":
            score = max(values)
        elif scoring.scoring_method == "sum":
            score = sum(values)
        elif scoring.scoring_method == "average":
            score = sum(values) / len(values)
        else:
            score = values[0]

        c = competitors[comp_id]
        ranked.append({
            "competitor_id": comp_id,
            "competitor_name": f"{c.first_name} {c.last_name}",
            "year": year,
            "score": round(score, 3),
        })

    reverse = scoring.scoring_method != "min"
    ranked.sort(key=lambda x: x["score"], reverse=reverse)
    for i, r in enumerate(ranked):
        r["rank"] = i + 1

    return ranked
