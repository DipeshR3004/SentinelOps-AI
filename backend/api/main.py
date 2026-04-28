from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

from backend.models.database import engine, Base, get_db
from backend.models import domain, schemas
from backend.detection.parser import parse_log_line
from backend.detection.engine import evaluate_rules
from backend.correlation.engine import run_correlation
from backend.ai.analyst import generate_ai_analysis
from backend.soar.engine import trigger_soar_actions

# Create DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="SentinelOps AI - SOC Platform API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.post("/logs/upload")
def upload_logs(log_data: schemas.LogUpload, db: Session = Depends(get_db)):
    processed_count = 0
    new_alerts_all = []
    
    for raw_log in log_data.raw_logs:
        if not raw_log.strip(): continue
        
        parsed_data = parse_log_line(raw_log)
        
        db_log = domain.Log(
            timestamp=parsed_data.get("timestamp"),
            user=parsed_data.get("user"),
            ip=parsed_data.get("ip"),
            action=parsed_data.get("action"),
            raw=parsed_data.get("raw")
        )
        db.add(db_log)
        db.commit()
        db.refresh(db_log)
        processed_count += 1
        
        # Run detection
        new_alerts = evaluate_rules(db, db_log)
        new_alerts_all.extend(new_alerts)
            
    # Run correlation on all new alerts
    run_correlation(db, new_alerts_all)

    return {"message": "Logs processed", "processed": processed_count, "alerts_generated": len(new_alerts_all)}

@app.get("/logs", response_model=List[schemas.LogResponse])
def get_logs(db: Session = Depends(get_db)):
    return db.query(domain.Log).order_by(domain.Log.timestamp.desc()).limit(100).all()

@app.get("/alerts", response_model=List[schemas.AlertResponse])
def get_alerts(db: Session = Depends(get_db)):
    return db.query(domain.Alert).order_by(domain.Alert.timestamp.desc()).limit(100).all()

@app.get("/incidents", response_model=List[schemas.IncidentResponse])
def get_incidents(db: Session = Depends(get_db)):
    return db.query(domain.Incident).order_by(domain.Incident.created_at.desc()).all()

@app.post("/rules", response_model=schemas.RuleResponse)
def create_rule(rule: schemas.RuleCreate, db: Session = Depends(get_db)):
    db_rule = domain.Rule(name=rule.name, condition=rule.condition, severity=rule.severity)
    db.add(db_rule)
    db.commit()
    db.refresh(db_rule)
    return db_rule

@app.get("/rules", response_model=List[schemas.RuleResponse])
def get_rules(db: Session = Depends(get_db)):
    return db.query(domain.Rule).all()

@app.post("/incident/{id}/respond")
def respond_incident(id: int, request: schemas.RespondRequest, db: Session = Depends(get_db)):
    incident = db.query(domain.Incident).filter(domain.Incident.id == id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
        
    incident.status = "Closed"
    db.commit()
    
    # Retrieve associated logs
    incident_alerts = db.query(domain.IncidentAlert).filter(domain.IncidentAlert.incident_id == id).all()
    alert_ids = [ia.alert_id for ia in incident_alerts]
    alerts = db.query(domain.Alert).filter(domain.Alert.id.in_(alert_ids)).all()
    log_ids = [a.log_id for a in alerts]
    logs = db.query(domain.Log).filter(domain.Log.id.in_(log_ids)).all()
    
    actions = trigger_soar_actions(incident, logs)
    
    return {"status": "success", "message": "Incident responded", "soar_actions": actions}

@app.post("/incident/{id}/ai-summary")
def ai_summary_incident(id: int, db: Session = Depends(get_db)):
    incident = db.query(domain.Incident).filter(domain.Incident.id == id).first()
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
        
    incident_alerts = db.query(domain.IncidentAlert).filter(domain.IncidentAlert.incident_id == id).all()
    alert_ids = [ia.alert_id for ia in incident_alerts]
    alerts = db.query(domain.Alert).filter(domain.Alert.id.in_(alert_ids)).all()
    
    log_ids = [a.log_id for a in alerts]
    logs = db.query(domain.Log).filter(domain.Log.id.in_(log_ids)).all()
    
    alerts_data = [{"rule_name": a.rule_name, "severity": a.severity} for a in alerts]
    logs_data = [{"action": l.action, "ip": l.ip, "user": l.user} for l in logs]
    
    summary = generate_ai_analysis(incident.title, alerts_data, logs_data)
    
    incident.ai_summary = summary
    db.commit()
    
    return {"summary": summary}
