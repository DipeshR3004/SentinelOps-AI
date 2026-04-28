import re
import json

def parse_log_line(raw_log: str) -> dict:
    # Basic schema: timestamp, user, ip, action, status
    parsed = {
        "timestamp": None,
        "user": None,
        "ip": None,
        "action": None,
        "status": None,
        "raw": raw_log
    }

    try:
        if raw_log.strip().startswith("{"):
            # Try JSON parsing
            data = json.loads(raw_log)
            parsed["user"] = data.get("user")
            parsed["ip"] = data.get("ip", data.get("source_ip"))
            parsed["action"] = data.get("action", data.get("event_type"))
            parsed["status"] = data.get("status")
            return parsed
    except json.JSONDecodeError:
        pass

    # Basic Regex parsing for Syslog/Text formats
    ip_match = re.search(r'\b(?:\d{1,3}\.){3}\d{1,3}\b', raw_log)
    if ip_match:
        parsed["ip"] = ip_match.group(0)

    lower_log = raw_log.lower()
    if "failed login" in lower_log or "authentication failure" in lower_log:
        parsed["action"] = "failed_login"
        parsed["status"] = "failed"
        
        # Try to extract user
        user_match = re.search(r'(?:for\s|user\s)([a-zA-Z0-9_]+)', raw_log)
        if user_match and user_match.group(1).lower() not in ["invalid", "from"]:
            parsed["user"] = user_match.group(1)
            
    elif "accepted password" in lower_log or "success login" in lower_log:
        parsed["action"] = "success_login"
        parsed["status"] = "success"
        user_match = re.search(r'(?:for\s)([a-zA-Z0-9_]+)', raw_log)
        if user_match:
            parsed["user"] = user_match.group(1)
            
    elif "sql syntax" in lower_log or "union select" in lower_log:
        parsed["action"] = "sql_injection"
        parsed["status"] = "detected"
        
    elif "powershell" in lower_log and ("-enc" in lower_log or "hidden" in lower_log):
        parsed["action"] = "powershell_abuse"
        parsed["status"] = "detected"

    return parsed
