
from app.ml.anomaly_service import AnomalyDetector
from app.dl.prediction_service import TemperaturePredictor
from app.services.retrieval_service import KnowledgeRetriever
from app.services.llm_service import DiagnosticLLM


class DiagnosticEngine:

    def __init__(self):
        self.anomaly_detector = AnomalyDetector()
        self.temperature_predictor = TemperaturePredictor()
        self.retriever = KnowledgeRetriever()
        self.llm = DiagnosticLLM()

    def diagnose(self, sensor_data, temperature_history):

        voltage = sensor_data["voltage"]
        connector_temp = sensor_data["connector_temp"]
        internal_temp = sensor_data["internal_temp"]

        features = {
            **sensor_data,
            "voltage_deviation": abs(voltage - 230),
            "temperature_difference": (
                connector_temp - internal_temp
            ),
            "high_temperature": int(connector_temp > 60)
        }

        # 1. ML anomaly detection
        anomaly_result = self.anomaly_detector.predict(features)

        # 2. DL temperature forecasting
        predicted_temp = self.temperature_predictor.predict(
            temperature_history
        )

        # 3. Engineering rule-based risk assessment
        indicators = []

        if connector_temp > 60:
            indicators.append("High connector temperature")

        if predicted_temp > 60:
            indicators.append("Predicted temperature exceeds 60°C")

        if features["voltage_deviation"] > 20:
            indicators.append("Abnormal voltage deviation")

        if sensor_data["communication_errors"] >= 5:
            indicators.append("Excessive communication errors")

        if anomaly_result["is_anomaly"] or indicators:
            risk_level = (
                "HIGH"
                if connector_temp > 70 or predicted_temp > 70
                else "MEDIUM"
            )
        else:
            risk_level = "LOW"

        diagnostic = {
            "station_id": sensor_data["station_id"],
            "risk_level": risk_level,
            "anomaly_detection": anomaly_result,
            "temperature_forecast": {
                "current_temperature": connector_temp,
                "predicted_temperature": predicted_temp,
                "forecast_horizon_minutes": 10
            },
            "indicators": indicators,
            "requires_inspection": risk_level != "LOW"
        }

        # 4. RAG retrieval
        query = " ".join(
            indicators + [
                f"Connector temperature {connector_temp}",
                f"Predicted temperature {predicted_temp}",
                f"Voltage deviation {features['voltage_deviation']}",
                f"Communication errors {sensor_data['communication_errors']}"
            ]
        )

        knowledge = self.retriever.retrieve(query, top_k=2)

        # 5. LLM-generated explanation
        ai_report = self.llm.generate_report(
            diagnostic,
            knowledge
        )

        return {
            **diagnostic,
            "retrieved_knowledge": knowledge,
            "ai_report": ai_report
        }
