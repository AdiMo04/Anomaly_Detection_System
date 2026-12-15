
import mlflow
import json
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

# ==========================================
# 1. Configure MLflow
# ==========================================

TRACKING_URI = os.getenv(
    "MLFLOW_TRACKING_URI",
    f"sqlite:///{BASE_DIR / 'mlflow.db'}"
)

mlflow.set_tracking_uri(TRACKING_URI)
mlflow.set_experiment("Visual Quality Inspection")

print("MLflow tracking configured successfully!")


# ==========================================
# 2. Log Autoencoder experiment
# ==========================================

metrics_path = BASE_DIR / "results" / "autoencoder_metrics.json"

with open(metrics_path, "r") as file:
    autoencoder_metrics = json.load(file)

with mlflow.start_run(run_name="Autoencoder"):

    mlflow.log_param("model", "CNN Autoencoder")

    # Log numeric metrics
    for metric_name, metric_value in autoencoder_metrics.items():
        if isinstance(metric_value, (int, float)):
            mlflow.log_metric(metric_name, metric_value)

    # Log metrics JSON
    mlflow.log_artifact(str(metrics_path))

    # Log trained model checkpoint
    mlflow.log_artifact(
        str(BASE_DIR / "models" / "bottle_autoencoder.pth"),
        artifact_path="model"
    )

print("Autoencoder metrics and checkpoint logged successfully!")


# ==========================================
# 3. Log PatchCore experiment
# ==========================================

patchcore_metrics_path = BASE_DIR / "results" / "patchcore_metrics.json"

with open(patchcore_metrics_path, "r") as file:
    patchcore_metrics = json.load(file)

with mlflow.start_run(run_name="PatchCore"):

    mlflow.log_param("model", "PatchCore")

    # Log numeric metrics
    for metric_name, metric_value in patchcore_metrics.items():
        if isinstance(metric_value, (int, float)):
            mlflow.log_metric(metric_name, metric_value)

    # Log metrics JSON
    mlflow.log_artifact(str(patchcore_metrics_path))

    # Log trained model checkpoint
    mlflow.log_artifact(
        str(BASE_DIR / "models" / "bottle_patchcore.pth"),
        artifact_path="model"
    )

print("PatchCore metrics and checkpoint logged successfully!")


# ==========================================
# 4. Log model comparison experiment
# ==========================================

comparison_files = [
    BASE_DIR / "results" / "autoencoder_metrics.json",
    BASE_DIR / "results" / "patchcore_metrics.json"
]

with mlflow.start_run(run_name="Model Comparison"):

    mlflow.log_param(
        "models_compared",
        "Autoencoder, PatchCore"
    )

    for file_path in comparison_files:
        mlflow.log_artifact(
            str(file_path),
            artifact_path="comparison"
        )

print("Model checkpoints and comparison artifacts logged successfully!")
