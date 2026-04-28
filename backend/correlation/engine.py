from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from backend.models.domain import Alert, Incident, IncidentAlert, Log

def run_correlation(db: Session, new_alerts: list):
    incidents_created = []
    
    for alert in new_alerts:
        log = db.query(Log).filter(Log.id == alert.log_id).first()
        if not log:
            continue
            
        # Strategy 1: Aggregate by IP and time window (e.g. 15 mins)
        time_thresh = datetime.utcnow() - timedelta(minutes=15)
        
        # Check if an active open incident already exists for this IP or rule
        incident = db.query(Incident).join(IncidentAlert).join(Alert).join(Log).filter(
            Incident.status == "Open",
            Log.ip == log.ip,
            Incident.created_at >= time_thresh
        ).first()

        if incident:
            # Add to existing incident
            link = IncidentAlert(incident_id=incident.id, alert_id=alert.id)
            db.add(link)
            
            # Escalate severity if new alert is critical
            if alert.severity == "critical" and incident.severity != "critical":
                incident.severity = "critical"
                
            db.commit()
        else:
            # Check for specific correlation logic: 
            # failed logins + success login + new IP = account compromise
            if alert.rule_name == "brute_force" or log.action == "failed_login":
                # Check if there is a successful login shortly after
                success_log = db.query(Log).filter(
                    Log.ip == log.ip,
                    Log.action == "success_login",
                    Log.timestamp >= log.timestamp
                ).first()
                
                title = "Account Compromise Detected" if success_log else f"{alert.rule_name} Incident"
                severity = "critical" if success_log else alert.severity
                
                incident = Incident(
                    title=title,
                    severity=severity
                )
                db.add(incident)
                db.commit()
                db.refresh(incident)
                
                link = IncidentAlert(incident_id=incident.id, alert_id=alert.id)
                db.add(link)
                db.commit()
                incidents_created.append(incident)
            else:
                # Generic incident creation for high/critical alerts
                if alert.severity in ["high", "critical"]:
                    incident = Incident(
                        title=f"{alert.rule_name} Incident",
                        severity=alert.severity
                    )
                    db.add(incident)
                    db.commit()
                    db.refresh(incident)
                    
                    link = IncidentAlert(incident_id=incident.id, alert_id=alert.id)
                    db.add(link)
                    db.commit()
                    incidents_created.append(incident)

    return incidents_created
