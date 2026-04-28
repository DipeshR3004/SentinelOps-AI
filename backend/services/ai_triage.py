import os
import openai

def generate_incident_summary(incident_title: str, incident_description: str, alerts: list):
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key or api_key == "":
        return f"AI Summary (Mock): The incident '{incident_title}' involves {len(alerts)} alerts. Review the source logs and alerts for indicators of compromise. Consider escalating if risk score is high."
    
    try:
        openai.api_key = api_key
        prompt = f"Summarize the following security incident for a SOC analyst.\nTitle: {incident_title}\nDescription: {incident_description}\nAlerts:\n"
        for alert in alerts:
            prompt += f"- {alert['rule_name']} (Severity: {alert['severity']}): {alert['description']}\n"
        
        # New OpenAI API >1.0 style
        client = openai.OpenAI(api_key=api_key)
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are an expert SOC analyst."},
                {"role": "user", "content": prompt}
            ],
            max_tokens=150
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        return f"AI generation failed: {str(e)}"
