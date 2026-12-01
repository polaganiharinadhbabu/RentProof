from PIL import Image
from io import BytesIO


def process_image(file_content: bytes) -> bytes:
    image = Image.open(BytesIO(file_content))

    # Convert image to RGB
    if image.mode != "RGB":
        image = image.convert("RGB")

    # Resize large images
    max_width = 1920
    max_height = 1080

    image.thumbnail((max_width, max_height))

    # Save processed image into memory
    output = BytesIO()

    image.save(
        output,
        format="JPEG",
        quality=85
    )

    return output.getvalue()