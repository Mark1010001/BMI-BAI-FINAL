from dotenv import load_dotenv
from groq import Groq
import os

load_dotenv()

api_key = os.getenv("GROQ_API_KEY")
print("Key found:", api_key[:10] if api_key else "NOT FOUND")

client = Groq(api_key=api_key)
response = client.chat.completions.create(
    messages=[{"role": "user", "content": "say hello"}],
    model="llama-3.3-70b-versatile",
)
print("Response:", response.choices[0].message.content)