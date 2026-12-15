import numpy as np

from src.heatmap import generate_heatmap

# Create a sample anomaly map
sample_map = np.random.rand(256, 256)

# Generate heatmap
heatmap_image = generate_heatmap(sample_map)

# Save the generated heatmap
with open("results/test_heatmap.png", "wb") as file:
    file.write(heatmap_image.read())

print("Heatmap generated successfully!")