
import numpy as np

from app.services.diagnostic_service import DiagnosticEngine


engine = DiagnosticEngine()

# Simulated current station readings
sensor_data = {
    "station_id": "BLR-001",
    "voltage": 230,
    "current": 20,
    "connector_temp": 55,
    "internal_temp": 43,
    "power_kw": 4.6,
    "communication_errors": 1
}

# Previous 30 sensor temperature readings
temperature_history = np.linspace(
    38,
    55,
    30
).tolist()

result = engine.diagnose(
    sensor_data,
    temperature_history
)

print("\n========== GRIDMEDIC DIAGNOSTIC ==========")

for key, value in result.items():
    print(f"{key}: {value}")
