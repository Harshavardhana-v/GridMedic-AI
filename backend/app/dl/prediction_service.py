
import torch
import joblib
import numpy as np

from pathlib import Path
from app.dl.lstm_model import TemperatureLSTM


BASE_DIR = Path(__file__).resolve().parents[2]

MODEL_PATH = BASE_DIR / "models" / "temperature_lstm.pth"
SCALER_PATH = BASE_DIR / "models" / "temperature_scaler.pkl"


class TemperaturePredictor:

    def __init__(self):

        self.device = torch.device("cpu")

        self.model = TemperatureLSTM().to(self.device)

        self.model.load_state_dict(
            torch.load(
                MODEL_PATH,
                map_location=self.device,
                weights_only=True
            )
        )

        self.model.eval()

        self.scaler = joblib.load(SCALER_PATH)

    def predict(self, temperature_history):

        if len(temperature_history) < 30:
            raise ValueError(
                "At least 30 temperature readings are required"
            )

        # Use the latest 30 observations
        recent = np.array(
            temperature_history[-30:]
        ).reshape(-1, 1)

        # Apply the same scaler used during training
        scaled = self.scaler.transform(recent)

        # Convert into PyTorch tensor
        input_tensor = torch.tensor(
            scaled,
            dtype=torch.float32
        ).unsqueeze(0)

        with torch.no_grad():

            prediction = self.model(input_tensor).numpy()

        # Convert normalized prediction to Celsius
        predicted_temperature = self.scaler.inverse_transform(
            prediction
        )[0][0]

        return round(float(predicted_temperature), 2)


if __name__ == "__main__":

    predictor = TemperaturePredictor()

    history = np.linspace(35, 49, 30).tolist()

    result = predictor.predict(history)

    print("Current temperature:", history[-1])
    print("Predicted temperature:", result)
