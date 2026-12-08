
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000",
  timeout: 120000
});

export interface Station {
  station_id: string;
  location: string;
  status: "Healthy" | "Warning" | "Critical";
  connector_temp: number;
  voltage: number;
  current: number;
  power_kw: number;
  communication_errors: number;
  timestamp: string;
  internal_temp: number;
}

export interface Telemetry {
  timestamp: string;
  connector_temp: number;
  voltage: number;
  current: number;
  power_kw: number;
  communication_errors: number;
}

export async function getStations(): Promise<Station[]> {
  const response = await api.get("/api/v1/stations");
  return response.data.data;
}

export async function getStationTelemetry(
  stationId: string
): Promise<Telemetry[]> {
  const response = await api.get(
    `/api/v1/stations/${stationId}/telemetry`
  );

  return response.data.data;
}


export interface DiagnosticResult {
  station_id: string;
  risk_level: "LOW" | "MEDIUM" | "HIGH";
  anomaly_detection: {
    is_anomaly: boolean;
    anomaly_score: number;
    status: string;
  };
  temperature_forecast: {
    current_temperature: number;
    predicted_temperature: number;
    forecast_horizon_minutes: number;
  };
  indicators: string[];
  requires_inspection: boolean;
  retrieved_knowledge: {
    id: string;
    title: string;
    fault: string;
    similarity: number;
    possible_causes: string[];
    recommended_checks: string[];
  }[];
  ai_report: {
    summary: string;
    possible_causes: string[];
    supporting_evidence: string[];
    recommended_checks: string[];
    limitations: string[];
  };
}

export async function runDiagnostics(
  station: Station,
  telemetry: Telemetry[]
): Promise<DiagnosticResult> {
  const response = await api.post(
    "/api/v1/diagnostics/analyze",
    {
      sensor_data: {
        station_id: station.station_id,
        voltage: station.voltage,
        current: station.current,
        connector_temp: station.connector_temp,
        internal_temp: station.internal_temp,
        power_kw: station.power_kw,
        communication_errors: station.communication_errors
      },
      temperature_history: telemetry
        .slice(-30)
        .map((item) => item.connector_temp)
    }
  );

  return response.data.data;
}


export default api;
