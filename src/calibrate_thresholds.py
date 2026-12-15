import os
import json
import numpy as np

from PIL import Image
from src.model_service import ModelService


# Initialize models
service = ModelService()

# Folder containing normal test images
GOOD_IMAGE_DIR = "data/mvtec_anomaly_detection/bottle/test/good"

autoencoder_scores = []
patchcore_scores = []

# Process all normal images
for filename in os.listdir(GOOD_IMAGE_DIR):

    if not filename.lower().endswith((".png", ".jpg", ".jpeg")):
        continue

    image_path = os.path.join(GOOD_IMAGE_DIR, filename)
    image = Image.open(image_path).convert("RGB")

    # Autoencoder prediction
    ae_result = service.predict_autoencoder(image)
    autoencoder_scores.append(ae_result["anomaly_score"])

    # PatchCore prediction
    pc_result = service.predict_patchcore(image)
    patchcore_scores.append(pc_result["anomaly_score"])


# Calculate 95th percentile thresholds
thresholds = {
    "autoencoder": float(np.percentile(autoencoder_scores, 95)),
    "patchcore": float(np.percentile(patchcore_scores, 95))
}

# Save thresholds
os.makedirs("results", exist_ok=True)

with open("results/thresholds.json", "w") as file:
    json.dump(thresholds, file, indent=4)

print("Calibration completed!")
print("Thresholds:", thresholds)