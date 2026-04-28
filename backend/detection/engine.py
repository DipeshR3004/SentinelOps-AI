import re
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from backend.models.domain import Log, Alert, Rule

def evaluate_rules(db: Session, current_log: Log):
    # Fetch all active rules
    rules = db.query(Rule).all()
    new_alerts = []

    for rule in rules:
        # Example condition format: "failed_login > 5 in 2 minutes"
        # Simplistic parsing:
        match = re.match(r'([a-zA-Z0-9_]+)\s*>\s*(\d+)\s*in\s*(\d+)\s*minutes?', rule.condition.strip())
        
        if match:
            action, count_thresh, minutes = match.groups()
            count_thresh = int(count_thresh)
            minutes = int(minutes)
            
            if current_log.action == action:
                # Query DB for this action in the last X minutes from this IP
                time_thresh = datetime.utcnow() - timedelta(minutes=minutes)
                recent_logs = db.query(Log).filter(
                    Log.action == action,
                    Log.ip == current_log.ip,
                    Log.timestamp >= time_thresh
                ).count()
                
                if recent_logs > count_thresh:
                    # Condition met! Generate alert.
                    alert = Alert(
                        rule_name=rule.name,
                        severity=rule.severity,
                        log_id=current_log.id
                    )
                    db.add(alert)
                    db.commit()
                    db.refresh(alert)
                    new_alerts.append(alert)
        else:
            # Simple condition e.g. "sql_injection"
            if current_log.action == rule.condition.strip():
                alert = Alert(
                    rule_name=rule.name,
                    severity=rule.severity,
                    log_id=current_log.id
                )
                db.add(alert)
                db.commit()
                db.refresh(alert)
                new_alerts.append(alert)
                
    return new_alerts
