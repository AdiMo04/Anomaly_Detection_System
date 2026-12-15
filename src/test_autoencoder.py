
import torch
from src.autoencoder import ConvAutoencoder

# Select device
device = torch.device(
    "mps" if torch.backends.mps.is_available() else "cpu"
)

# Initialize model
model = ConvAutoencoder().to(device)

# Load trained weights
checkpoint_path = "models/bottle_autoencoder.pth"

state_dict = torch.load(
    checkpoint_path,
    map_location=device,
    weights_only=True
)

model.load_state_dict(state_dict)

# Set model to inference mode
model.eval()

# Test with a sample image tensor
sample_input = torch.randn(1, 3, 256, 256).to(device)

with torch.no_grad():
    reconstructed = model(sample_input)

print("Device:", device)
print("Model loaded successfully!")
print("Input shape:", sample_input.shape)
print("Output shape:", reconstructed.shape)
