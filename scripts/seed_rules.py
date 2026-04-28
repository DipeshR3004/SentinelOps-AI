import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.models.database import SessionLocal, engine, Base
from backend.models import domain

Base.metadata.create_all(bind=engine)

def seed_rules():
    db = SessionLocal()
    rules = [
        {"name": "brute_force", "condition": "failed_login > 5 in 2 minutes", "severity": "high"},
        {"name": "sql_injection", "condition": "sql_injection", "severity": "critical"},
        {"name": "powershell_abuse", "condition": "powershell_abuse", "severity": "critical"},
    ]
    
    for r in rules:
        existing = db.query(domain.Rule).filter(domain.Rule.name == r["name"]).first()
        if not existing:
            new_rule = domain.Rule(**r)
            db.add(new_rule)
            
    db.commit()
    db.close()
    print("Rules seeded successfully!")

if __name__ == "__main__":
    seed_rules()
