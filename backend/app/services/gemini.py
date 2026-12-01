from google import genai
from google.genai import types

from app.core.config import GEMINI_API_KEY


client = genai.Client(
    api_key=GEMINI_API_KEY
)


def analyze_image(image_bytes: bytes, prompt: str):
    response = client.models.generate_content(
        
        model="gemini-3.8-flash",
        contents=[
            types.Part.from_bytes(
                data=image_bytes,
                mime_type="image/jpeg"
            ),
            prompt
        ]
    )

    return response.text