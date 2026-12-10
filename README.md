# GridMedic AI ⚡

**AI-Powered EV Charging Station Monitoring & Predictive Maintenance**

[![GridMedic CI](https://github.com/Harshavardhana-v/GridMedic-AI/actions/workflows/ci.yml/badge.svg)](https://github.com/Harshavardhana-v/GridMedic-AI/actions/workflows/ci.yml)

GridMedic AI is an intelligent predictive maintenance platform designed to monitor simulated electric vehicle (EV) charging station telemetry, detect abnormal operating patterns, forecast connector temperatures, and generate AI-assisted diagnostic reports.

It combines Machine Learning, Deep Learning, Retrieval-Augmented Generation (RAG), and locally hosted Large Language Models to help maintenance engineers understand potential charging station issues.

## Key Features

- **Anomaly Detection:** Isolation Forest identifies unusual patterns in charging station telemetry.
- **Temperature Forecasting:** A PyTorch LSTM model forecasts connector temperature 10 minutes ahead.
- **Risk Assessment:** Engineering rules combine telemetry indicators and model outputs to classify station risk.
- **Knowledge Retrieval:** TF-IDF-based retrieval finds relevant technical troubleshooting information.
- **AI Diagnostic Reports:** Ollama-powered LLM generates explanations, possible causes, and recommended checks.
- **Interactive Dashboard:** React dashboard displays station status, telemetry, diagnostics, and monitoring information.
- **REST API:** FastAPI provides backend endpoints for station monitoring and diagnostic analysis.
- **Containerization:** Docker and Docker Compose simplify application setup and execution.
- **CI Automation:** GitHub Actions automatically builds the backend and frontend Docker images on pushes and pull requests targeting `main`.

## System Architecture

```text
EV Station Telemetry (Synthetic)
             |
             v
       FastAPI Backend
             |
      Feature Engineering
             |
       +-----+------+
       |            |
       v            v
  Isolation      PyTorch
  Forest         LSTM
  Anomaly        Temperature
  Detection      Forecasting
       |            |
       +-----+------+
             |
             v
     Engineering Rules
       Risk Assessment
             |
             v
       TF-IDF Retrieval
       (Knowledge Base)
             |
             v
         Ollama LLM
       Diagnostic Report
             |
             v
       React Dashboard
```

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| UI & Charts | CSS, Recharts, Lucide React |
| API | Python, FastAPI, Pydantic |
| Machine Learning | Scikit-learn, Isolation Forest |
| Deep Learning | PyTorch, LSTM |
| Retrieval | TF-IDF, Scikit-learn |
| LLM | Ollama, Llama 3.2 |
| Data Processing | NumPy, Pandas |
| HTTP Client | Axios, HTTPX |
| Containerization | Docker, Docker Compose |
| CI/CD | GitHub Actions |
| Web Server | Nginx |

## Project Structure

```text
GridMedic/
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── data/
│   │   ├── dl/
│   │   ├── ml/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── datasets/
│   ├── models/
│   ├── Dockerfile
│   ├── .dockerignore
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.tsx
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   └── vite.config.ts
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

For local development:

- Python 3.13
- Node.js and npm
- Ollama
- Git

For containerized execution:

- Docker Desktop
- Docker Compose

### Option 1: Run with Docker Compose (Recommended)

**1. Clone the repository**

```bash
git clone https://github.com/Harshavardhana-v/GridMedic-AI.git
cd GridMedic-AI
```

**2. Install and start Ollama**

Install Ollama and download the model:

```bash
ollama pull llama3.2
```

Ensure Ollama is running on the host machine and configured to accept connections from the Docker backend at `host.docker.internal:11434`. On Windows, configure the Ollama host binding appropriately and restrict access using your firewall.

**3. Build and start the application**

```bash
docker compose up --build -d
```

**4. Access the application**

| Service | URL |
|---|---|
| Frontend Dashboard | http://localhost |
| Backend API | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |
| Backend Health | http://localhost:8000/health |

**5. View container logs**

```bash
docker compose logs -f
```

**6. Stop the application**

```bash
docker compose down
```

Note: Ollama runs separately on the host machine; it is not included in the Docker Compose services.

### Option 2: Run Locally Without Docker

**1. Clone the repository**

```bash
git clone https://github.com/Harshavardhana-v/GridMedic-AI.git
cd GridMedic-AI
```

**2. Set up the backend**

```bash
cd backend
python -m venv venv
```

Activate the virtual environment.

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

Start the backend:

```bash
uvicorn app.main:app --reload --port 8000
```

**3. Set up Ollama**

```bash
ollama pull llama3.2
```

Ensure the Ollama service is running before requesting AI-generated diagnostic reports.

**4. Set up the frontend**

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite development URL displayed in your terminal.

## Diagnostic Workflow

1. Collect simulated EV charging station sensor readings.
2. Engineer additional features from voltage and temperature measurements.
3. Apply Isolation Forest to identify anomalous telemetry.
4. Use the trained LSTM model to forecast connector temperature.
5. Evaluate engineering thresholds and determine the risk level.
6. Retrieve relevant troubleshooting knowledge using TF-IDF similarity.
7. Generate a diagnostic explanation using the local Ollama LLM.
8. Present diagnostic information through the React dashboard.

## Machine Learning Models

### Isolation Forest

Identifies abnormal operating patterns in charging station telemetry.

### LSTM Temperature Forecasting

A PyTorch Long Short-Term Memory network predicts connector temperature approximately 10 minutes into the future using historical temperature readings.

### Rule-Based Risk Assessment

Engineering thresholds combine anomaly detection, predicted temperatures, voltage deviation, and communication errors to assign a risk category.

## DevOps and Containerization

GridMedic uses Docker to package the backend and frontend into separate containers.

Docker Compose orchestrates both services, while Ollama runs independently on the host machine.

GitHub Actions automates Docker image builds whenever changes are pushed to `main` or a pull request targets `main`.

## Sample Diagnostic Output

```text
========== GRIDMEDIC DIAGNOSTIC ==========

station_id: BLR-001
risk_level: LOW

anomaly_detection:
    is_anomaly: False
    status: NORMAL

temperature_forecast:
    current_temperature: 55
    predicted_temperature: 53.1
    forecast_horizon_minutes: 10

requires_inspection: False
```

## Data and Model Limitations

- The project currently uses simulated EV charging station telemetry.
- The trained models are experimental and have not been validated against real-world charging station failures.
- Forecasts and anomaly scores should not be treated as safety certifications or replacements for qualified engineering inspections.
- Diagnostic reports are AI-generated and should be reviewed before maintenance decisions.
- Temperature thresholds are demonstration assumptions and should be calibrated against equipment specifications before real-world deployment.

## Future Improvements

- Real-time telemetry ingestion from EV charging stations.
- Persistent station and diagnostic history.
- Improved fault classification using labeled datasets.
- Model evaluation and monitoring.
- Prometheus and Grafana monitoring dashboards.
- Deployment to a cloud environment.

## License

This project is intended for educational, research, and demonstration purposes. Add an appropriate open-source license before granting others permission to reuse or distribute the code.
