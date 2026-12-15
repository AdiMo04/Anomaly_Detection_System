
from PIL import Image
from src.preprocessing import preprocess_image

# Create a sample RGB image
sample_image = Image.new("RGB", (500, 400), color="white")

# Preprocess image
processed_image = preprocess_image(sample_image)

print("Original image size:", sample_image.size)
print("Processed tensor shape:", processed_image.shape)
print("Minimum pixel value:", processed_image.min().item())
print("Maximum pixel value:", processed_image.max().item())
