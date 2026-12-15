from sqlalchemy import text
import logging

from sqlalchemy.exc import SQLAlchemyError
import base64
import json
from io import BytesIO

from fastapi import (
    FastAPI,
    UploadFile,
    File,
    HTTPException,
    Depends,
    Query
)

from src.config import (
    THRESHOLDS_PATH,
    ALLOWED_ORIGINS,
    MAX_UPLOAD_SIZE_BYTES
)

from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, UnidentifiedImageError
from sqlalchemy.orm import Session

from src.database import get_db
from src.models import Inspection
from src.heatmap import generate_heatmap
from src.model_service import ModelService


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s"
)

logger = logging.getLogger(__name__)

# Initialize FastAPI
app = FastAPI(
    title="AI Visual Quality Inspection API",
    description="Anomaly detection using CNN Autoencoder and PatchCore",
    version="1.0.0"
)

# Allow React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Load both models once when the application starts
model_service = ModelService()
# Load calibrated thresholds
with open(THRESHOLDS_PATH, "r") as file:
    thresholds = json.load(file)


@app.get("/")
def home():
    return {
        "message": "AI Visual Quality Inspection API is running!"
    }



@app.get("/health")
def health_check(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "database": "connected",
            "models": ["autoencoder", "patchcore"]
        }

    except SQLAlchemyError:
        logger.exception("Health check failed: Database unavailable.")

        raise HTTPException(
            status_code=503,
            detail={
                "status": "unhealthy",
                "database": "disconnected"
            }
        )



@app.post("/predict/{model_name}")
async def predict(
    model_name: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    if model_name not in ["autoencoder", "patchcore"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid model. Choose autoencoder or patchcore."
        )




    image_bytes = await file.read(MAX_UPLOAD_SIZE_BYTES + 1)

    # Validate uploaded file size.
    if len(image_bytes) > MAX_UPLOAD_SIZE_BYTES:
        raise HTTPException(
            status_code=413,
            detail="Image file exceeds the maximum allowed size of 10 MB."
        )

    # Reject empty uploads.
    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty."
        )

    try:
        image = Image.open(BytesIO(image_bytes))

        # Only allow supported image formats.
        if image.format not in ["JPEG", "PNG", "WEBP"]:
            raise HTTPException(
                status_code=400,
                detail="Unsupported image format. Use JPEG, PNG or WEBP."
            )

        # Prevent excessively large images.
        if image.width * image.height > 25_000_000:
            raise HTTPException(
                status_code=413,
                detail="Image dimensions exceed the allowed limit."
            )

        image.load()
        image = image.convert("RGB")

    except HTTPException:
        raise

    except (
        UnidentifiedImageError,
        OSError,
        Image.DecompressionBombError
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid image file."
        )



    try:
        if model_name == "autoencoder":
            result = model_service.predict_autoencoder(image)
        else:
            result = model_service.predict_patchcore(image)

    except Exception:
        logger.exception("Model inference failed.")

        raise HTTPException(
            status_code=500,
            detail="Model prediction failed. Please try again."
        )




    # Generate heatmap
    heatmap_buffer = generate_heatmap(
        result["anomaly_map"]
    )

    # Convert heatmap to Base64
    heatmap_base64 = base64.b64encode(
        heatmap_buffer.getvalue()
    ).decode("utf-8")

    # Get the threshold for the selected model
    threshold = thresholds[model_name]

    # Classify the image
    prediction = (
        "Defective"
        if result["anomaly_score"] > threshold
        else "Normal"
    )



    try:
        inspection = Inspection(
            filename=file.filename or "unknown",
            model_name=model_name,
            anomaly_score=result["anomaly_score"],
            threshold=threshold,
            prediction=prediction
        )

        db.add(inspection)
        db.commit()
        db.refresh(inspection)


        logger.info(
            "Inspection completed: ID=%s, model=%s, prediction=%s",
            inspection.id,
            model_name,
            prediction
        )

    except SQLAlchemyError:
        db.rollback()

        logger.exception("Failed to save inspection.")

        raise HTTPException(
            status_code=500,
            detail="Failed to save inspection."
        )


    return {
        "inspection_id": inspection.id,
        "model": model_name,
        "filename": file.filename,
        "anomaly_score": result["anomaly_score"],
        "threshold": threshold,
        "prediction": prediction,
        "heatmap": heatmap_base64,
        "message": "Prediction completed successfully"
    }


@app.get("/inspections")
def get_inspections(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    model_name: str | None = None,
    prediction: str | None = None,
    search: str | None = None,
    db: Session = Depends(get_db)
):

    query = db.query(Inspection)

    # Filter by model
    if model_name:
        query = query.filter(
            Inspection.model_name == model_name
        )

    # Filter by prediction
    if prediction:
        query = query.filter(
            Inspection.prediction == prediction
        )


    # Search by filename (case-insensitive)
    if search:
        query = query.filter(
            Inspection.filename.ilike(f"%{search.strip()}%")
        )


    # Count matching records
    total = query.count()

    # Apply pagination
    inspections = (
        query
        .order_by(Inspection.inspected_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "total": total,
        "skip": skip,
        "limit": limit,
        "inspections": [
            {
                "inspection_id": inspection.id,
                "filename": inspection.filename,
                "model": inspection.model_name,
                "anomaly_score": inspection.anomaly_score,
                "threshold": inspection.threshold,
                "prediction": inspection.prediction,
                "inspected_at": inspection.inspected_at
            }
            for inspection in inspections
        ]
    }


@app.get("/analytics")
def get_analytics(db: Session = Depends(get_db)):

    # Total inspections
    total = db.query(Inspection).count()

    # Count normal and defective inspections
    normal = db.query(Inspection).filter(
        Inspection.prediction == "Normal"
    ).count()

    defective = db.query(Inspection).filter(
        Inspection.prediction == "Defective"
    ).count()

    # Count inspections by model
    autoencoder_count = db.query(Inspection).filter(
        Inspection.model_name == "autoencoder"
    ).count()

    patchcore_count = db.query(Inspection).filter(
        Inspection.model_name == "patchcore"
    ).count()

    # Calculate defect percentage
    defect_percentage = (
        (defective / total) * 100
        if total > 0 else 0
    )

    return {
        "total_inspections": total,
        "normal_bottles": normal,
        "defective_bottles": defective,
        "defect_percentage": round(defect_percentage, 2),
        "model_usage": {
            "autoencoder": autoencoder_count,
            "patchcore": patchcore_count
        }
    }