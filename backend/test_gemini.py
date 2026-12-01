from pathlib import Path

from app.services.gemini import analyze_image


# Put a test image inside the backend folder
image_path = Path("test_image.jpg")

image_bytes = image_path.read_bytes()

prompt = """
Analyze this image and describe what you can see.
If there is a visible maintenance or household problem,
identify the possible issue and explain it briefly.
"""

result = analyze_image(
    image_bytes=image_bytes,
    prompt=prompt
)

print("Gemini Analysis:")
print(result)