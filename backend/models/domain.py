from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Text
from sqlalchemy.sql import func
from .database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    password = Column(String)

class Log(Base):
    __tablename__ = "logs"
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=func.now())
    user = Column(String, nullable=True)
    ip = Column(String, nullable=True)
    action = Column(String, nullable=True)
    raw = Column(Text)

class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True, index=True)
    rule_name = Column(String)
    severity = Column(String)
    log_id = Column(Integer, ForeignKey("logs.id"), nullable=True)
    timestamp = Column(DateTime, default=func.now())

class Incident(Base):
    __tablename__ = "incidents"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    severity = Column(String)
    status = Column(String, default="Open")
    created_at = Column(DateTime, default=func.now())
    ai_summary = Column(Text, nullable=True)

class IncidentAlert(Base):
    __tablename__ = "incident_alerts"
    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("incidents.id"))
    alert_id = Column(Integer, ForeignKey("alerts.id"))

class Rule(Base):
    __tablename__ = "rules"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    condition = Column(String)
    severity = Column(String)
