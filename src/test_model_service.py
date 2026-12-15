
from PIL import Image
from src.model_service import ModelService

# Initialize service
service = ModelService()

# Create sample image
sample_image = Image.new(
    "RGB",
    (500, 400),
    color="white"
)

# Test Autoencoder
autoencoder_result = service.predict_autoencoder(sample_image)

print("\nAutoencoder Results:")
print("Anomaly score:", autoencoder_result["anomaly_score"])
print("Anomaly map shape:", autoencoder_result["anomaly_map"].shape)

# Test PatchCore
patchcore_result = service.predict_patchcore(sample_image)

print("\nPatchCore Results:")
print("Anomaly score:", patchcore_result["anomaly_score"])
print("Anomaly map shape:", patchcore_result["anomaly_map"].shape)
