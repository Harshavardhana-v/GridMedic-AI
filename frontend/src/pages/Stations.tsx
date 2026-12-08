
import { useEffect, useState } from "react";
import {
  Activity,
  Zap,
  Thermometer,
  Radio,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  XCircle
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

import {
  getStations,
  getStationTelemetry,
  type Station,
  type Telemetry
} from "../services/api";

import "./Stations.css";

function Stations() {
  const [stations, setStations] = useState<Station[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [telemetry, setTelemetry] = useState<Telemetry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const selectedStation = stations.find(
    (station) => station.station_id === selectedId
  );

  useEffect(() => {
    async function loadStations() {
      try {
        setLoading(true);
        const data = await getStations();
        setStations(data);

        if (data.length > 0) {
          setSelectedId(data[0].station_id);
        }
      } catch {
        setError("Unable to load charging stations.");
      } finally {
        setLoading(false);
      }
    }

    loadStations();
  }, []);

  useEffect(() => {
    if (!selectedId) return;

    async function loadTelemetry() {
      try {
        const data = await getStationTelemetry(selectedId);
        setTelemetry(data);
      } catch {
        setError("Unable to load station telemetry.");
      }
    }

    loadTelemetry();
  }, [selectedId]);

  const healthyCount = stations.filter(
    (station) => station.status === "Healthy"
  ).length;

  const warningCount = stations.filter(
    (station) => station.status === "Warning"
  ).length;

  const criticalCount = stations.filter(
    (station) => station.status === "Critical"
  ).length;

  const statusIcon = (status: Station["status"]) => {
    if (status === "Healthy") return <CheckCircle2 size={16} />;
    if (status === "Warning") return <AlertTriangle size={16} />;
    return <XCircle size={16} />;
  };

  if (loading) {
    return <div className="stations-loading">Loading charging stations...</div>;
  }

  return (
    <div className="stations-page">
      <div className="stations-heading">
        <div>
          <h1>Charging Stations</h1>
          <p>Monitor station health, sensor readings and historical telemetry.</p>
        </div>

        <button
          className="stations-refresh"
          onClick={() => window.location.reload()}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && <div className="stations-error">{error}</div>}

      <div className="stations-summary">
        <div className="station-summary-card">
          <span>Total Stations</span>
          <strong>{stations.length}</strong>
          <Activity size={22} />
        </div>

        <div className="station-summary-card healthy">
          <span>Healthy</span>
          <strong>{healthyCount}</strong>
          <CheckCircle2 size={22} />
        </div>

        <div className="station-summary-card warning">
          <span>Warning</span>
          <strong>{warningCount}</strong>
          <AlertTriangle size={22} />
        </div>

        <div className="station-summary-card critical">
          <span>Critical</span>
          <strong>{criticalCount}</strong>
          <XCircle size={22} />
        </div>
      </div>

      <section className="stations-section">
        <div className="section-heading">
          <div>
            <h2>Station Network</h2>
            <p>Select a station to inspect its telemetry.</p>
          </div>
          <span className="synthetic-label">SIMULATED DATA</span>
        </div>

        <div className="station-grid">
          {stations.map((station) => (
            <button
              key={station.station_id}
              className={`station-card ${
                selectedId === station.station_id ? "selected" : ""
              }`}
              onClick={() => {
                setSelectedId(station.station_id);
                setError("");
              }}
            >
              <div className="station-card-top">
                <span className="station-id">{station.station_id}</span>

                <span className={`station-status ${station.status.toLowerCase()}`}>
                  {statusIcon(station.status)}
                  {station.status}
                </span>
              </div>

              <p className="station-location">{station.location}</p>

              <div className="station-card-metrics">
                <div>
                  <Thermometer size={15} />
                  <span>{station.connector_temp.toFixed(1)}°C</span>
                </div>
                <div>
                  <Zap size={15} />
                  <span>{station.power_kw.toFixed(2)} kW</span>
                </div>
              </div>

              <div className="station-card-footer">
                <span>View telemetry</span>
                <Activity size={16} />
              </div>
            </button>
          ))}
        </div>
      </section>

      {selectedStation && (
        <section className="stations-section station-details">
          <div className="section-heading">
            <div>
              <h2>{selectedStation.station_id} — Station Details</h2>
              <p>{selectedStation.location}</p>
            </div>
            <span className={`station-status ${selectedStation.status.toLowerCase()}`}>
              {statusIcon(selectedStation.status)}
              {selectedStation.status}
            </span>
          </div>

          <div className="station-detail-grid">
            <div className="detail-card">
              <Thermometer />
              <span>Connector Temperature</span>
              <strong>{selectedStation.connector_temp.toFixed(2)}°C</strong>
            </div>

            <div className="detail-card">
              <Thermometer />
              <span>Internal Temperature</span>
              <strong>{selectedStation.internal_temp.toFixed(2)}°C</strong>
            </div>

            <div className="detail-card">
              <Zap />
              <span>Voltage</span>
              <strong>{selectedStation.voltage.toFixed(2)} V</strong>
            </div>

            <div className="detail-card">
              <Activity />
              <span>Current</span>
              <strong>{selectedStation.current.toFixed(2)} A</strong>
            </div>

            <div className="detail-card">
              <Zap />
              <span>Power Output</span>
              <strong>{selectedStation.power_kw.toFixed(2)} kW</strong>
            </div>

            <div className="detail-card">
              <Radio />
              <span>Communication Errors</span>
              <strong>{selectedStation.communication_errors}</strong>
            </div>
          </div>

          <div className="telemetry-panel">
            <div className="section-heading">
              <div>
                <h2>Historical Telemetry</h2>
                <p>Last {telemetry.length} recorded sensor readings</p>
              </div>
            </div>

            <div className="telemetry-chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={telemetry}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#26364b" />
                  <XAxis
                    dataKey="timestamp"
                    tickFormatter={(value) =>
                      new Date(value).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit"
                      })
                    }
                    stroke="#8b9bb0"
                  />
                  <YAxis stroke="#8b9bb0" />
                  <Tooltip
                    labelFormatter={(value) =>
                      new Date(String(value)).toLocaleString()
                    }
                    contentStyle={{
                      background: "#111c2d",
                      border: "1px solid #26364b",
                      borderRadius: "8px"
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="connector_temp"
                    name="Connector Temperature (°C)"
                    stroke="#22c5e5"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="voltage"
                    name="Voltage (V)"
                    stroke="#a78bfa"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default Stations;
