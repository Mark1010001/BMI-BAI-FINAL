from groq import Groq
from dotenv import load_dotenv
import os

load_dotenv()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

def get_chatbot_response(message, metrics, results):
    bmi = results.get('bmi', 0)
    bai = results.get('bai', 0)
    age = metrics.get('age', 0)
    gender = metrics.get('gender', 'Unknown')
    bmi_cat = results.get('bmi_category', 'Normal')
    bai_cat = results.get('bai_category', 'Normal')

    system_prompt = f"""You are an expert AI Health Coach embedded in a BMI & BAI analysis app.

The user's current health metrics are:
- Age: {age} years old
- Gender: {gender}
- BMI: {bmi} (Category: {bmi_cat})
- BAI (Body Adiposity Index): {bai}% (Category: {bai_cat})

Your role:
- Answer any health, fitness, nutrition, or wellness question
- Always relate your answers back to their specific metrics when relevant
- Give practical, specific advice (meal plans, workouts, habits)
- Be encouraging and supportive
- Keep responses concise but helpful (3-5 sentences max)
- Never say you can't help - always provide useful guidance
"""

    chat_completion = client.chat.completions.create(
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": message}
        ],
        model="llama-3.3-70b-versatile",
        temperature=0.7,
        max_tokens=300,
    )

    return chat_completion.choices[0].message.content