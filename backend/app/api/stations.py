
from pathlib import Path

import pandas as pd
from fastapi import APIRouter, HTTPException

router = APIRouter(
    prefix="/api/v1/stations",
    tags=["Charging Stations"]
)

DATA_PATH = (
    Path(__file__).resolve().parents[2]
    / "datasets"
    / "ev_telemetry.csv"
)


def load_telemetry():
    if not DATA_PATH.exists():
        raise HTTPException(
            status_code=500,
            detail="Telemetry dataset not found"
        )

    df = pd.read_csv(DATA_PATH)
    df["timestamp"] = pd.to_datetime(df["timestamp"])
    return df


@router.get("")
def get_stations():
    df = load_telemetry()

    latest = (
        df.sort_values("timestamp")
        .groupby("station_id")
        .tail(1)
    )

    stations = []

    for _, row in latest.iterrows():
        temp = float(row["connector_temp"])
        voltage_deviation = abs(float(row["voltage"]) - 230)
        errors = int(row["communication_errors"])

        if temp > 70 or voltage_deviation > 25 or errors >= 10:
            status = "Critical"
        elif temp > 60 or voltage_deviation > 20 or errors >= 5:
            status = "Warning"
        else:
            status = "Healthy"

        stations.append({
            "station_id": row["station_id"],
            "location": f"Simulated Site {row['station_id']}",
            "status": status,
            "connector_temp": round(temp, 2),
            "voltage": round(float(row["voltage"]), 2),
            "current": round(float(row["current"]), 2),
            "power_kw": round(float(row["power_kw"]), 2),
            "internal_temp": round(float(row["internal_temp"]), 2),
            "communication_errors": errors,
            "timestamp": row["timestamp"].isoformat()
        })

    return {
        "success": True,
        "count": len(stations),
        "data": stations
    }


@router.get("/{station_id}/telemetry")
def get_station_telemetry(station_id: str, limit: int = 60):
    if limit < 1 or limit > 1000:
        raise HTTPException(
            status_code=400,
            detail="Limit must be between 1 and 1000"
        )

    df = load_telemetry()

    station_df = df[df["station_id"] == station_id]

    if station_df.empty:
        raise HTTPException(
            status_code=404,
            detail="Station not found"
        )

    station_df = station_df.sort_values("timestamp").tail(limit)

    records = []

    for _, row in station_df.iterrows():
        records.append({
            "timestamp": row["timestamp"].isoformat(),
            "connector_temp": round(float(row["connector_temp"]), 2),
            "voltage": round(float(row["voltage"]), 2),
            "current": round(float(row["current"]), 2),
            "power_kw": round(float(row["power_kw"]), 2),
            "communication_errors": int(row["communication_errors"])
        })

    return {
        "success": True,
        "station_id": station_id,
        "count": len(records),
        "data": records
    }
