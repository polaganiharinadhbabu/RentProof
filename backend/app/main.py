import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database.database import Base, engine
from app.routes.user import router as user_router
from app.routes.auth import router as auth_router
from app.routes.service import router as service_router
from app.routes.booking import router as booking_router
from app.routes.provider import router as provider_router
from app.routes.review import router as review_router
from app.routes.booking_image import router as booking_image_router
from app.routes.property import router as property_router
from app.routes.rental_request import router as rental_request_router
from app.routes.inspection import router as inspection_router
from app.routes.maintenance import router as maintenance_router
from app.routes.notification import router as notification_router


try:
    Base.metadata.create_all(bind=engine)
except Exception as e:
    print(f"Warning: Could not create tables: {e}")


app = FastAPI(title="RentProof API")


# CORS configuration
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

frontend_url = os.getenv("FRONTEND_URL")

if frontend_url:
    origins.append(frontend_url.rstrip("/"))


app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# API routes
app.include_router(user_router)
app.include_router(auth_router)
app.include_router(service_router)
app.include_router(booking_router)
app.include_router(provider_router)
app.include_router(review_router)
app.include_router(booking_image_router)
app.include_router(property_router)
app.include_router(rental_request_router)
app.include_router(inspection_router)
app.include_router(maintenance_router)
app.include_router(notification_router)


@app.get("/")
def home():
    return {"message": "RentProof API is running"}