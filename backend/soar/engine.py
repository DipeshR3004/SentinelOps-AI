def trigger_soar_actions(incident, logs_involved):
    actions_taken = []
    
    # Analyze logs involved in the incident to determine action
    ips_to_block = set()
    users_to_disable = set()
    
    for log in logs_involved:
        if log.ip:
            ips_to_block.add(log.ip)
        if log.user and incident.title == "Account Compromise Detected":
            users_to_disable.add(log.user)
            
    if incident.severity == "critical":
        for ip in ips_to_block:
            actions_taken.append(f"Blocked IP: {ip} at Firewall")
        for user in users_to_disable:
            actions_taken.append(f"Disabled User Account: {user}")
            
    if len(actions_taken) > 0:
        actions_taken.append(f"Sent High Priority Alert to Security Team for Incident #{incident.id}")
        
    return actions_taken
