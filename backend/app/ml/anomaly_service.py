
import joblib
import pandas as pd

from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[2]

MODEL_PATH = BASE_DIR / "models" / "isolation_forest.pkl"

FEATURES = [
    "voltage",
    "current",
    "connector_temp",
    "internal_temp",
    "power_kw",
    "communication_errors",
    "voltage_deviation",
    "temperature_difference",
    "high_temperature"
]


class AnomalyDetector:

    def __init__(self):
        self.model = joblib.load(MODEL_PATH)

    def predict(self, sensor_data):

        df = pd.DataFrame([sensor_data])

        prediction = self.model.predict(df[FEATURES])[0]

        anomaly_score = -self.model.decision_function(
            df[FEATURES]
        )[0]

        return {
            "is_anomaly": bool(prediction == -1),
            "anomaly_score": round(float(anomaly_score), 4),
            "status": (
                "ANOMALY"
                if prediction == -1
                else "NORMAL"
            )
        }


if __name__ == "__main__":

    detector = AnomalyDetector()

    sample = {
        "voltage": 270,
        "current": 20,
        "connector_temp": 78,
        "internal_temp": 45,
        "power_kw": 5.4,
        "communication_errors": 12,
        "voltage_deviation": 40,
        "temperature_difference": 33,
        "high_temperature": 1
    }

    result = detector.predict(sample)

    print("\nAnomaly Detection Result:")
    print(result)
