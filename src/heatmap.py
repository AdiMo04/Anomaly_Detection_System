import io
import numpy as np
import matplotlib.pyplot as plt


def generate_heatmap(anomaly_map):

    # Normalize anomaly map between 0 and 1
    anomaly_map = np.array(anomaly_map)

    min_value = anomaly_map.min()
    max_value = anomaly_map.max()

    if max_value > min_value:
        normalized_map = (
            (anomaly_map - min_value) /
            (max_value - min_value)
        )
    else:
        normalized_map = np.zeros_like(anomaly_map)

    # Generate heatmap
    fig, ax = plt.subplots(figsize=(5, 5))

    ax.imshow(normalized_map, cmap="jet")
    ax.axis("off")

    # Save heatmap into memory
    buffer = io.BytesIO()

    plt.savefig(
        buffer,
        format="png",
        bbox_inches="tight",
        pad_inches=0
    )

    plt.close(fig)

    buffer.seek(0)

    return buffer