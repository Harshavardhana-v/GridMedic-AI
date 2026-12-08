# GridMedic AI ⚡

**AI-Powered EV Charging Station Monitoring & Predictive Maintenance**

GridMedic AI is an intelligent predictive maintenance platform designed to monitor simulated electric vehicle (EV) charging station telemetry, detect abnormal operating patterns, forecast connector temperatures, and generate AI-assisted diagnostic reports.

It combines Machine Learning, Deep Learning, Retrieval-Augmented Generation (RAG), and locally hosted Large Language Models to support maintenance engineers in understanding potential charging station issues.

## Key Features

- **Anomaly Detection:** Isolation Forest identifies unusual patterns in charging station telemetry.
- **Temperature Forecasting:** A PyTorch LSTM model forecasts connector temperature 10 minutes ahead.
- **Risk Assessment:** Engineering rules combine telemetry indicators and model outputs to classify station risk.
- **Knowledge Retrieval:** TF-IDF-based retrieval finds relevant technical troubleshooting information.
- **AI Diagnostic Reports:** Ollama-powered LLM generates explanations, possible causes, and recommended checks.
- **Interactive Dashboard:** React dashboard displays station status, telemetry, diagnostics, and monitoring information.
- **REST API:** FastAPI provides backend endpoints for station monitoring and diagnostic analysis.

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
       RAG Retrieval
      (TF-IDF Search)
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
| UI & Charts | Tailwind CSS, Recharts, Lucide React |
| API | Python, FastAPI, Pydantic |
| Machine Learning | Scikit-learn, Isolation Forest |
| Deep Learning | PyTorch, LSTM |
| Retrieval | TF-IDF, Scikit-learn |
| LLM | Ollama, Llama 3.2 |
| Data Processing | NumPy, Pandas |
| Database Support | PostgreSQL, SQLAlchemy |
| Monitoring Support | Prometheus Client |
| HTTP Client | Axios, HTTPX |

## Project Structure

```text
GridMedic/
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
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.tsx
│   ├── package.json
│   └── vite.config.ts
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.13
- Node.js and npm
- Ollama
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Harshavardhana-v/GridMedic-AI.git
cd GridMedic-AI
```

### 2. Set Up the Backend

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
uvicorn app.main:app --reload
```

Backend health endpoint:

```text
http://localhost:8000/health
```

Interactive API documentation:

```text
http://localhost:8000/docs
```

### 3. Set Up Ollama

Install Ollama and download the Llama 3.2 model:

```bash
ollama pull llama3.2
```

Ensure the Ollama service is running before requesting AI-generated diagnostic reports.

### 4. Set Up the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL displayed in your terminal.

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

Used to identify abnormal operating patterns in charging station telemetry.

### LSTM Temperature Forecasting

A PyTorch Long Short-Term Memory network predicts connector temperature approximately 10 minutes into the future using historical temperature readings.

### Rule-Based Risk Assessment

Engineering thresholds combine anomaly detection, predicted temperatures, voltage deviation, and communication errors to assign a risk category.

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
- Docker-based deployment and CI/CD automation.
- Prometheus and Grafana monitoring dashboards.

## License

This project is intended for educational, research, and demonstration purposes. Add an appropriate open-source license before granting others permission to reuse or distribute the code.