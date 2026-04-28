import os
import openai

def generate_ai_analysis(incident_title: str, alerts_data: list, logs_data: list):
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key or api_key == "":
        return """
**Summary**: Mock AI analysis for incident.
**Root Cause**: Multiple failed logins followed by a successful one indicate a possible credential stuffing attack.
**Recommended Actions**: 
1. Reset user password.
2. Block source IP.
3. Enable MFA.
        """.strip()
    
    try:
        prompt = f"Analyze this security incident: {incident_title}\n\nAlerts:\n"
        for a in alerts_data:
            prompt += f"- {a['rule_name']} ({a['severity']})\n"
        
        prompt += "\nLogs:\n"
        for l in logs_data:
            prompt += f"- Action: {l['action']}, IP: {l['ip']}, User: {l['user']}\n"
            
        prompt += "\nProvide output exactly in this format:\n**Summary**: ...\n**Root Cause**: ...\n**Recommended Actions**: ..."
        
        client = openai.OpenAI(api_key=api_key)
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are an expert AI SOC Analyst."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=250
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        return f"AI generation failed: {str(e)}"
