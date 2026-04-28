import re

def parse_log(raw_log: str):
    ip_pattern = r'\b(?:\d{1,3}\.){3}\d{1,3}\b'
    ips = re.findall(ip_pattern, raw_log)
    source_ip = ips[0] if len(ips) > 0 else None
    dest_ip = ips[1] if len(ips) > 1 else None
    
    event_type = "unknown"
    severity = "info"
    
    log_lower = raw_log.lower()
    if "failed login" in log_lower or "authentication failure" in log_lower:
        event_type = "failed_login"
        severity = "high"
    elif "sql syntax" in log_lower or "union select" in log_lower:
        event_type = "sql_injection"
        severity = "critical"
    elif "powershell" in log_lower and ("-enc" in log_lower or "hidden" in log_lower):
        event_type = "powershell_abuse"
        severity = "critical"
    elif "nmap" in log_lower or "port scan" in log_lower:
        event_type = "port_scanning"
        severity = "medium"
    
    return {
        "source_ip": source_ip,
        "destination_ip": dest_ip,
        "event_type": event_type,
        "severity": severity,
        "parsed_data": {}
    }

def run_detection_rules(parsed_log):
    alerts = []
    if parsed_log["event_type"] == "failed_login":
        alerts.append({
            "rule_name": "Suspicious Login Behavior",
            "severity": "high",
            "description": f"Failed login attempt detected from {parsed_log['source_ip']}",
            "risk_score": 75.0
        })
    elif parsed_log["event_type"] == "sql_injection":
        alerts.append({
            "rule_name": "SQL Injection Attempt",
            "severity": "critical",
            "description": f"SQL injection pattern found in logs from {parsed_log['source_ip']}",
            "risk_score": 95.0
        })
    elif parsed_log["event_type"] == "powershell_abuse":
        alerts.append({
            "rule_name": "PowerShell Abuse",
            "severity": "critical",
            "description": f"Encoded PowerShell execution detected.",
            "risk_score": 90.0
        })
    elif parsed_log["event_type"] == "port_scanning":
        alerts.append({
            "rule_name": "Port Scanning Activity",
            "severity": "medium",
            "description": f"Scanning activity from {parsed_log['source_ip']}",
            "risk_score": 45.0
        })
    
    return alerts
