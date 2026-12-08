
import { useEffect, useState } from "react";

import {
  Activity,
  Zap,
  AlertTriangle,
  Thermometer,
  RefreshCw
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

import {
  getStations,
  getStationTelemetry,
  type Station,
  type Telemetry
} from "../services/api";

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ElementType;
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <div className="stat-icon">
          <Icon size={20} />
        </div>
      </div>

      <h2>{value}</h2>

      <div className="stat-bottom">
        <span>{subtitle}</span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stations, setStations] = useState<Station[]>([]);
  const [telemetry, setTelemetry] = useState<Telemetry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [apiStatus, setApiStatus] = useState<
    "checking" | "connected" | "disconnected"
  >("checking");

  async function loadDashboard() {
    try {
      setError("");

      const stationData = await getStations();

      if (stationData.length > 0) {
        const telemetryData = await getStationTelemetry(
          stationData[0].station_id
        );

        setTelemetry(telemetryData);
      } else {
        setTelemetry([]);
      }

      setStations(stationData);
      setApiStatus("connected");

    } catch (err) {
      console.error(err);

      setApiStatus("disconnected");
      setError("Unable to load backend telemetry. Check the API server.");

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();

    const interval = window.setInterval(
      loadDashboard,
      30000
    );

    return () => window.clearInterval(interval);
  }, []);

  const healthy = stations.filter(
    (s) => s.status === "Healthy"
  ).length;

  const warnings = stations.filter(
    (s) => s.status === "Warning"
  ).length;

  const critical = stations.filter(
    (s) => s.status === "Critical"
  ).length;

  const averageTemp = stations.length
    ? stations.reduce(
        (sum, s) => sum + s.connector_temp,
        0
      ) / stations.length
    : 0;

  const chartData = telemetry.map((item) => ({
    time: new Date(item.timestamp).toLocaleTimeString(
      "en-IN",
      {
        hour: "2-digit",
        minute: "2-digit"
      }
    ),
    temperature: item.connector_temp
  }));

  return (
    <main className="dashboard">

      <header className="topbar">
        <div>
          <p className="breadcrumb">
            WORKSPACE / OVERVIEW
          </p>

          <h1>Network Overview</h1>

          <p className="page-description">
            Monitor your EV charging infrastructure.
          </p>
        </div>

        <div className="topbar-right">
          <div className={`live-indicator ${apiStatus}`}>
            <span className="live-dot" />

            {apiStatus === "checking" && "CHECKING API"}
            {apiStatus === "connected" && "API CONNECTED"}
            {apiStatus === "disconnected" && "API DISCONNECTED"}
          </div>

          <div className="date-label">
            GRIDMEDIC AI · SYNTHETIC DATA
          </div>
        </div>
      </header>

      {error && (
        <div className="error-banner">
          {error}
        </div>
      )}

      {loading && (
        <div className="loading-banner">
          <RefreshCw size={16} />
          Loading station telemetry...
        </div>
      )}

      <section className="stats-grid">
        <StatCard
          title="Total Stations"
          value={String(stations.length).padStart(2, "0")}
          subtitle="Stations in dataset"
          icon={Zap}
        />

        <StatCard
          title="Healthy Stations"
          value={String(healthy).padStart(2, "0")}
          subtitle={`${healthy} currently healthy`}
          icon={Activity}
        />

        <StatCard
          title="Active Alerts"
          value={String(warnings + critical).padStart(2, "0")}
          subtitle={`${critical} critical · ${warnings} warning`}
          icon={AlertTriangle}
        />

        <StatCard
          title="Average Temperature"
          value={`${averageTemp.toFixed(1)}°C`}
          subtitle="Latest station readings"
          icon={Thermometer}
        />
      </section>

      <section className="content-grid">

        <div className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Temperature Monitoring</h3>
              <p>
                {stations[0]?.station_id || "Station"} ·
                Latest recorded telemetry
              </p>
            </div>

            <span className="panel-tag">
              DATASET
            </span>
          </div>

          <div className="chart-container">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient
                      id="temperatureFill"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#38bdf8"
                        stopOpacity={0.3}
                      />

                      <stop
                        offset="95%"
                        stopColor="#38bdf8"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    stroke="#263449"
                    strokeDasharray="4 4"
                  />

                  <XAxis
                    dataKey="time"
                    stroke="#8290a5"
                    minTickGap={30}
                  />

                  <YAxis stroke="#8290a5" />

                  <Tooltip
                    contentStyle={{
                      background: "#111c2d",
                      border: "1px solid #334155",
                      borderRadius: 10
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="temperature"
                    stroke="#38bdf8"
                    fill="url(#temperatureFill)"
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <p className="empty-state">
                No telemetry available.
              </p>
            )}
          </div>
        </div>

        <div className="panel alerts-panel">
          <div className="panel-heading">
            <div>
              <h3>Station Health</h3>
              <p>Current network distribution</p>
            </div>
          </div>

          <div className="health-summary">
            <div>
              <span className="health-dot healthy-dot" />
              Healthy
              <strong>{healthy}</strong>
            </div>

            <div>
              <span className="health-dot warning-dot" />
              Warning
              <strong>{warnings}</strong>
            </div>

            <div>
              <span className="health-dot critical-dot" />
              Critical
              <strong>{critical}</strong>
            </div>
          </div>

          <div className="health-bar">
            <div
              className="health-segment healthy-segment"
              style={{
                width: `${stations.length ? healthy / stations.length * 100 : 0}%`
              }}
            />

            <div
              className="health-segment warning-segment"
              style={{
                width: `${stations.length ? warnings / stations.length * 100 : 0}%`
              }}
            />

            <div
              className="health-segment critical-segment"
              style={{
                width: `${stations.length ? critical / stations.length * 100 : 0}%`
              }}
            />
          </div>

          <p className="health-note">
            Status is calculated from the latest recorded sensor values.
          </p>
        </div>

      </section>

      <section className="panel stations-panel">
        <div className="panel-heading">
          <div>
            <h3>Charging Station Network</h3>
            <p>Latest readings from the telemetry dataset</p>
          </div>

          <span className="panel-tag">
            {stations.length} STATIONS
          </span>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>STATION ID</th>
                <th>STATUS</th>
                <th>TEMPERATURE</th>
                <th>VOLTAGE</th>
                <th>POWER</th>
                <th>ERRORS</th>
              </tr>
            </thead>

            <tbody>
              {stations.map((station) => (
                <tr key={station.station_id}>
                  <td className="station-id">
                    {station.station_id}
                  </td>

                  <td>
                    <span
                      className={`status-badge ${station.status.toLowerCase()}`}
                    >
                      {station.status}
                    </span>
                  </td>

                  <td>
                    {station.connector_temp.toFixed(1)}°C
                  </td>

                  <td>
                    {station.voltage.toFixed(1)} V
                  </td>

                  <td>
                    {station.power_kw.toFixed(2)} kW
                  </td>

                  <td>
                    {station.communication_errors}
                  </td>
                </tr>
              ))}

              {!loading && stations.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    No stations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <footer className="dashboard-footer">
        GridMedic AI · Predictive Maintenance Platform

        <span>
          SYNTHETIC TELEMETRY · NOT LIVE HARDWARE DATA
        </span>
      </footer>

    </main>
  );
}
