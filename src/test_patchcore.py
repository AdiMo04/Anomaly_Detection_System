
import torch
from src.patchcore_model import load_patchcore_model

device = torch.device(
    "mps" if torch.backends.mps.is_available() else "cpu"
)

# Load trained PatchCore
model = load_patchcore_model(device)

# Create sample input
sample_input = torch.randn(1, 3, 256, 256).to(device)

# Run inference
with torch.no_grad():
    predictions = model(sample_input)

print("Device:", device)
print("\nPrediction object:", type(predictions))

# Inspect available attributes
print("\nAvailable prediction fields:")

for field in dir(predictions):

    # Ignore Python's internal attributes
    if field.startswith("_"):
        continue

    try:
        value = getattr(predictions, field)

        if isinstance(value, torch.Tensor):
            print(f"{field}: {value.shape}")

    except Exception:
        pass
