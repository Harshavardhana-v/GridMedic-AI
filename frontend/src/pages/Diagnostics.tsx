
import { useEffect, useState } from "react";
import {
  BrainCircuit,
  Activity,
  Thermometer,
  AlertTriangle,
  Search,
  LoaderCircle,
  CheckCircle2,
  BookOpen
} from "lucide-react";

import {
  getStations,
  getStationTelemetry,
  runDiagnostics,
  type Station,
  type Telemetry,
  type DiagnosticResult
} from "../services/api";

export default function Diagnostics() {
  const [stations, setStations] = useState<Station[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [telemetry, setTelemetry] = useState<Telemetry[]>([]);
  const [result, setResult] = useState<DiagnosticResult | null>(null);

  const [loadingStations, setLoadingStations] = useState(true);
  const [loadingTelemetry, setLoadingTelemetry] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");

  const selectedStation = stations.find(
    (station) => station.station_id === selectedId
  );

  useEffect(() => {
    async function loadStations() {
      try {
        const data = await getStations();
        setStations(data);

        if (data.length > 0) {
          setSelectedId(data[0].station_id);
        }
      } catch {
        setError("Unable to load stations from the backend.");
      } finally {
        setLoadingStations(false);
      }
    }

    loadStations();
  }, []);

  useEffect(() => {
    if (!selectedId) return;

    async function loadTelemetry() {
      setLoadingTelemetry(true);
      setError("");
      setResult(null);

      try {
        const data = await getStationTelemetry(selectedId);
        setTelemetry(data);
      } catch {
        setTelemetry([]);
        setError("Unable to load station telemetry.");
      } finally {
        setLoadingTelemetry(false);
      }
    }

    loadTelemetry();
  }, [selectedId]);

  async function handleAnalyze() {
    if (!selectedStation || telemetry.length < 30) {
      setError("At least 30 telemetry readings are required.");
      return;
    }

    setAnalyzing(true);
    setError("");
    setResult(null);

    try {
      const data = await runDiagnostics(
        selectedStation,
        telemetry
      );

      setResult(data);
    } catch (err) {
      console.error(err);
      setError(
        "Diagnostic analysis failed. Check FastAPI and Ollama."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  const riskClass = result?.risk_level.toLowerCase() || "";

  return (
    <main className="dashboard">
      <header className="topbar">
        <div>
          <p className="breadcrumb">WORKSPACE / AI DIAGNOSTICS</p>
          <h1>AI Diagnostics</h1>
          <p className="page-description">
            Detect anomalies, forecast temperatures and generate
            evidence-based maintenance reports.
          </p>
        </div>

        <div className="topbar-right">
          <div className="live-indicator">
            <span className="live-dot" />
            AI ENGINE READY
          </div>
          <div className="date-label">ML · DL · RAG · LLM</div>
        </div>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <section className="panel diagnostic-selector">
        <div className="panel-heading">
          <div>
            <h3>Select Charging Station</h3>
            <p>Choose a station to analyze its latest telemetry</p>
          </div>
          <Search size={20} color="#38bdf8" />
        </div>

        <div className="diagnostic-controls">
          <select
            value={selectedId}
            onChange={(event) => setSelectedId(event.target.value)}
            disabled={loadingStations || analyzing}
          >
            {stations.map((station) => (
              <option
                key={station.station_id}
                value={station.station_id}
              >
                {station.station_id} — {station.location}
              </option>
            ))}
          </select>

          <button
            className="analyze-button"
            onClick={handleAnalyze}
            disabled={
              !selectedStation ||
              telemetry.length < 30 ||
              loadingTelemetry ||
              analyzing ||
              loadingStations
            }
          >
            {analyzing ? (
              <>
                <LoaderCircle className="spin" size={17} />
                Analyzing...
              </>
            ) : (
              <>
                <BrainCircuit size={18} />
                Run AI Diagnosis
              </>
            )}
          </button>
        </div>

        <p className="diagnostic-hint">
          {loadingTelemetry
            ? "Loading station readings..."
            : `${telemetry.length} telemetry records loaded · 30 required for LSTM`}
        </p>
      </section>

      {selectedStation && (
        <section className="diagnostic-metrics">
          <div className="stat-card">
            <div className="stat-top">
              <span>Connector Temperature</span>
              <Thermometer size={20} color="#38bdf8" />
            </div>
            <h2>{selectedStation.connector_temp.toFixed(1)}°C</h2>
            <div className="stat-bottom">Latest recorded reading</div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Voltage</span>
              <Activity size={20} color="#38bdf8" />
            </div>
            <h2>{selectedStation.voltage.toFixed(1)} V</h2>
            <div className="stat-bottom">Latest recorded reading</div>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Communication Errors</span>
              <AlertTriangle size={20} color="#fbbf24" />
            </div>
            <h2>{selectedStation.communication_errors}</h2>
            <div className="stat-bottom">Latest recorded reading</div>
          </div>
        </section>
      )}

      {analyzing && (
        <section className="panel analyzing-panel">
          <LoaderCircle className="spin" size={28} />
          <h3>GridMedic AI is analyzing the station</h3>
          <p>
            Running anomaly detection, temperature forecasting,
            knowledge retrieval and LLM report generation.
          </p>
        </section>
      )}

      {result && (
        <>
          <section className="panel risk-panel">
            <div className="panel-heading">
              <div>
                <h3>Diagnostic Risk Assessment</h3>
                <p>{result.station_id} · AI diagnostic output</p>
              </div>

              <span className={`risk-badge ${riskClass}`}>
                {result.risk_level} RISK
              </span>
            </div>

            <div className="risk-grid">
              <div>
                <span>ML Anomaly Detection</span>
                <strong>
                  {result.anomaly_detection.is_anomaly
                    ? "Anomaly detected"
                    : "No anomaly detected"}
                </strong>
                <small>
                  {result.anomaly_detection.status}
                </small>
              </div>

              <div>
                <span>Current Temperature</span>
                <strong>
                  {result.temperature_forecast.current_temperature.toFixed(1)}°C
                </strong>
                <small>Recorded temperature</small>
              </div>

              <div>
                <span>10-Minute Forecast</span>
                <strong>
                  {result.temperature_forecast.predicted_temperature.toFixed(1)}°C
                </strong>
                <small>Predicted by LSTM</small>
              </div>
            </div>

            <div className="inspection-status">
              {result.requires_inspection ? (
                <AlertTriangle size={17} />
              ) : (
                <CheckCircle2 size={17} />
              )}

              {result.requires_inspection
                ? "Inspection recommended by the diagnostic rules."
                : "No inspection trigger identified by the current rules."}
            </div>
          </section>

          <section className="panel report-panel">
            <div className="panel-heading">
              <div>
                <h3>AI Diagnostic Report</h3>
                <p>Generated using retrieved knowledge and Ollama</p>
              </div>
              <BrainCircuit size={22} color="#38bdf8" />
            </div>

            <div className="report-section">
              <h4>Executive Summary</h4>
              <p>{result.ai_report.summary}</p>
            </div>

            <div className="report-columns">
              <div className="report-section">
                <h4>Possible Causes</h4>
                {result.ai_report.possible_causes.length ? (
                  <ul>
                    {result.ai_report.possible_causes.map(
                      (item, index) => <li key={index}>{item}</li>
                    )}
                  </ul>
                ) : (
                  <p>No possible causes returned.</p>
                )}
              </div>

              <div className="report-section">
                <h4>Supporting Evidence</h4>
                {result.ai_report.supporting_evidence.length ? (
                  <ul>
                    {result.ai_report.supporting_evidence.map(
                      (item, index) => <li key={index}>{item}</li>
                    )}
                  </ul>
                ) : (
                  <p>No supporting evidence returned.</p>
                )}
              </div>

              <div className="report-section">
                <h4>Recommended Checks</h4>
                {result.ai_report.recommended_checks.length ? (
                  <ul>
                    {result.ai_report.recommended_checks.map(
                      (item, index) => <li key={index}>{item}</li>
                    )}
                  </ul>
                ) : (
                  <p>No recommended checks returned.</p>
                )}
              </div>

              <div className="report-section">
                <h4>Limitations</h4>
                {result.ai_report.limitations.length ? (
                  <ul>
                    {result.ai_report.limitations.map(
                      (item, index) => <li key={index}>{item}</li>
                    )}
                  </ul>
                ) : (
                  <p>No limitations returned by the LLM.</p>
                )}
              </div>
            </div>
          </section>

          <section className="panel knowledge-panel">
            <div className="panel-heading">
              <div>
                <h3>Retrieved Technical Knowledge</h3>
                <p>Relevant troubleshooting documents from the knowledge base</p>
              </div>
              <BookOpen size={21} color="#38bdf8" />
            </div>

            {result.retrieved_knowledge.map((item) => (
              <div className="knowledge-item" key={item.id}>
                <div>
                  <strong>{item.title}</strong>
                  <p>Reference: {item.id} · {item.fault}</p>
                </div>

                <span>
                  Similarity: {(item.similarity * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </section>

          <p className="report-disclaimer">
            AI-generated guidance based on synthetic telemetry and a
            generic knowledge base. Possible causes are not confirmed
            faults. Qualified personnel must verify findings.
          </p>
        </>
      )}
    </main>
  );
}
