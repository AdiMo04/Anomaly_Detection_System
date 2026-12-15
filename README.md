# AI-Powered Visual Quality Inspection System

An end-to-end AI-powered visual inspection platform that detects manufacturing defects in product images using deep learning and anomaly detection. The system compares a CNN Autoencoder with PatchCore and provides anomaly scores, heatmaps, inspection history, and analytics through an interactive web dashboard.

## Key Features

- **Dual-model anomaly detection:** Implements CNN Autoencoder and PatchCore for detecting visual defects.
- **Pixel-level anomaly localization:** Generates heatmaps to highlight potentially defective regions.
- **Model evaluation:** Compares models using image-level and pixel-level ROC-AUC metrics.
- **REST API:** Provides prediction, health-check, inspection-history, and analytics endpoints using FastAPI.
- **Persistent storage:** Stores inspection results and metadata in PostgreSQL.
- **Experiment tracking:** Uses MLflow to track model experiments.
- **Interactive dashboard:** React-based interface for image uploads, predictions, heatmaps, analytics, and inspection history.
- **Containerized deployment:** Docker and Docker Compose support for running the application services.

## System Architecture

```mermaid
flowchart TD
    A[React Dashboard] --> B[FastAPI Backend]
    B --> C[Model Service]
    C --> D[CNN Autoencoder]
    C --> E[PatchCore]
    D --> F[Anomaly Score and Heatmap]
    E --> F
    F --> G[PostgreSQL Database]
    B --> H[MLflow Experiment Tracking]
    G --> I[Inspection History and Analytics]
    I --> A
```

## Technology Stack

| Component | Technologies |
|---|---|
| Programming | Python, JavaScript |
| Machine Learning | PyTorch, Anomalib, CNN Autoencoder, PatchCore |
| Backend | FastAPI, SQLAlchemy |
| Frontend | React, Vite, Recharts, Axios |
| Database | PostgreSQL |
| Experiment Tracking | MLflow |
| Deployment | Docker, Docker Compose |
| Evaluation | Scikit-learn, ROC-AUC |


## Application Screenshots

### 1. Dashboard Overview

The main dashboard provides an overview of the visual inspection platform, including inspection statistics and model usage.

![Dashboard Overview](screenshots/dashboard_1.png)

### 2. Normal Product Inspection

Demonstrates the inspection workflow for a normal product using the anomaly detection system.

![Normal Product Inspection](screenshots/dashboard_2.png)

### 3. Defective Product Inspection

Shows the detection of a defective product, including anomaly visualization through the generated heatmap.

![Defective Product Inspection](screenshots/dashboard_3.png)

### 4. Inspection History

Displays previously performed inspections with their prediction results, anomaly scores, and filtering capabilities.

![Inspection History](screenshots/dashboard_4.png)

### 5. Analytics Dashboard

Provides visual insights into inspection statistics, defect distribution, and model usage.

![Analytics Dashboard](screenshots/dashboard_5.png)



## Model Performance

The models were evaluated on 83 test images from the MVTec AD bottle dataset.

| Evaluation Metric | CNN Autoencoder | PatchCore |
|---|---:|---:|
| Image-level ROC-AUC | 0.4770 | 0.9714 |
| Pixel-level ROC-AUC | 0.6857 | 0.9737 |

**Observations:**
- PatchCore achieved substantially stronger image-level and pixel-level anomaly detection performance on the evaluated test subset.
- The CNN Autoencoder provides a baseline for comparison.
- ROC-AUC measures the ability to distinguish normal and anomalous samples; it should not be interpreted as classification accuracy.

## Project Structure

```text
Anomaly_Detection_System/
│
├── frontend/                 # React dashboard
│   ├── src/
│   ├── Dockerfile
│   └── nginx.conf
│
├── src/                      # Backend and ML implementation
│   ├── autoencoder.py
│   ├── patchcore_model.py
│   ├── preprocessing.py
│   ├── model_service.py
│   ├── heatmap.py
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── mlflow_tracking.py
│   └── config.py
│
├── notebooks/                # Model development and evaluation
│   ├── 01_dataset_exploration.ipynb
│   ├── 02_cnn_autoencoder.ipynb
│   ├── 03_patchcore.ipynb
│   └── 04_model_comparison.ipynb
│
├── results/                  # Evaluation metrics and thresholds
├── Dockerfile                # Backend Docker image
├── compose.yaml              # Multi-container configuration
├── requirements.txt
├── requirements-docker.txt
├── .env.example
└── README.md
```

## Dataset

This project uses the **MVTec Anomaly Detection (MVTec AD)** dataset.

The bottle category is used for model training and evaluation.

Download the dataset from the official MVTec AD website and extract it into:

```text
data/mvtec_anomaly_detection/bottle/
```

The dataset and trained model checkpoints are excluded from Git because of their size.

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/AdiMo04/Anomaly_Detection_System.git
cd Anomaly_Detection_System
```

### 2. Create and activate a Python environment

```bash
python -m venv patchcore_env
source patchcore_env/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Prepare the dataset and model checkpoints

Download and extract the MVTec AD bottle dataset into the expected directory.

Run the notebooks to train and prepare the models. Ensure the following checkpoint files are available:

```text
models/
├── bottle_autoencoder.pth
└── bottle_patchcore.pth
```

### 5. Configure environment variables

```bash
cp .env.example .env
```

Update `.env` with your local PostgreSQL credentials and application configuration.

### 6. Start the backend

```bash
uvicorn src.main:app --reload
```

The backend API will be available at:

```text
http://localhost:8000
```

Interactive API documentation:

```text
http://localhost:8000/docs
```

### 7. Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The dashboard will be available at:

```text
http://localhost:5173
```

## Docker Setup

The application also supports containerized execution using Docker Compose.

Before building the backend image, make sure the required model checkpoints are present in `models/`.

Configure `.env` using `.env.example`, and prepare the local MLflow tracking files expected by the Compose bind mounts:

```text
docker_mlflow/
├── mlflow.db
└── mlruns/
```

Then start the services:

```bash
docker compose up -d --build
```

Check service status:

```bash
docker compose ps
```

Access the application:

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |
| PostgreSQL | localhost:5433 |

To stop the services:

```bash
docker compose down
```

The PostgreSQL named volume and MLflow bind-mounted files are used to preserve data across container restarts. Avoid `docker compose down -v` if you want to retain the PostgreSQL volume.

## Deployment

The application can be accessed remotely using **Cloudflare Quick Tunnel**.

### Deployment Architecture

- **Frontend:** React application served through Nginx.
- **Backend:** FastAPI application running inside Docker.
- **Database:** PostgreSQL managed through Docker Compose.
- **Reverse Proxy:** Nginx forwards API requests to the FastAPI backend.
- **Authentication:** HTTP Basic Authentication protects the application and API endpoints.
- **HTTPS Access:** Cloudflare Quick Tunnel provides a public HTTPS endpoint.

### Deployment Steps

1. Start Docker Desktop.
2. Navigate to the project root directory.
3. Start all application services:

   ```bash
   docker compose up -d --build
   ```

4. Start a Cloudflare Quick Tunnel:

   ```bash
   cloudflared tunnel --url http://127.0.0.1:5173
   ```

5. Open the generated HTTPS URL in a browser.
6. Authenticate using the configured Basic Authentication credentials.

### Deployment Notes

- Cloudflare Quick Tunnel does not require a Cloudflare account.
- The generated public URL is temporary and may change when the tunnel restarts.
- The host machine must remain powered on and connected to the internet.
- Docker containers and the Cloudflare Tunnel process must remain running for remote access.
- Authentication credentials and environment variables must never be committed to version control.
- This setup is intended for demonstration and testing, not permanent production hosting.


## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API welcome endpoint |
| GET | `/health` | Backend and database health check |
| POST | `/predict/{model_name}` | Run anomaly detection using the selected model |
| GET | `/inspections` | Retrieve inspection history with filtering and pagination |
| GET | `/analytics` | Retrieve inspection statistics and model usage |

Supported model names: `autoencoder` and `patchcore`.

## Future Improvements

- Extend support to additional product categories and industrial datasets.
- Improve model performance through threshold calibration and model optimization.
- Add authentication and role-based access control.
- Introduce automated model retraining and monitoring.
- Explore cloud deployment and scalable inference.

## Author

**AdiMo04**

GitHub: https://github.com/AdiMo04
