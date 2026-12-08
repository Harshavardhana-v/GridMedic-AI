
import numpy as np
import pandas as pd
import torch
import torch.nn as nn
import joblib

from pathlib import Path
from torch.utils.data import TensorDataset, DataLoader
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_absolute_error, mean_squared_error

from app.dl.lstm_model import TemperatureLSTM


# Reproducibility
torch.manual_seed(42)
np.random.seed(42)

BASE_DIR = Path(__file__).resolve().parents[2]

DATA_PATH = BASE_DIR / "datasets" / "ev_telemetry.csv"
MODEL_DIR = BASE_DIR / "models"

MODEL_DIR.mkdir(parents=True, exist_ok=True)

WINDOW_SIZE = 30
HORIZON = 10
EPOCHS = 20
BATCH_SIZE = 32

DEVICE = torch.device("cpu")


# 1. Load and order data
df = pd.read_csv(DATA_PATH)

df["timestamp"] = pd.to_datetime(df["timestamp"])

df = df.sort_values(
    ["station_id", "timestamp"]
)


# 2. Split each station chronologically
train_sequences = []
val_sequences = []
test_sequences = []

for station_id, group in df.groupby("station_id"):

    temperatures = group["connector_temp"].values

    n = len(temperatures)

    train_end = int(n * 0.70)
    val_end = int(n * 0.85)

    train_sequences.append(temperatures[:train_end])
    val_sequences.append(temperatures[train_end:val_end])
    test_sequences.append(temperatures[val_end:])


# 3. Fit scaler ONLY on training observations
scaler = StandardScaler()

train_values = np.concatenate(train_sequences).reshape(-1, 1)

scaler.fit(train_values)


# 4. Generate sliding-window sequences
def create_sequences(station_data):

    X, y = [], []

    for values in station_data:

        scaled = scaler.transform(
            values.reshape(-1, 1)
        ).flatten()

        for i in range(
            len(scaled) - WINDOW_SIZE - HORIZON + 1
        ):

            X.append(
                scaled[i:i + WINDOW_SIZE]
            )

            target_index = i + WINDOW_SIZE + HORIZON - 1

            y.append(scaled[target_index])

    X = np.array(X, dtype=np.float32).reshape(-1, WINDOW_SIZE, 1)
    y = np.array(y, dtype=np.float32).reshape(-1, 1)

    return torch.tensor(X), torch.tensor(y)


X_train, y_train = create_sequences(train_sequences)
X_val, y_val = create_sequences(val_sequences)
X_test, y_test = create_sequences(test_sequences)


print("Training samples:", len(X_train))
print("Validation samples:", len(X_val))
print("Testing samples:", len(X_test))


# 5. DataLoader
train_dataset = TensorDataset(X_train, y_train)

train_loader = DataLoader(
    train_dataset,
    batch_size=BATCH_SIZE,
    shuffle=True
)


# 6. Initialize neural network
model = TemperatureLSTM().to(DEVICE)

criterion = nn.MSELoss()

optimizer = torch.optim.Adam(
    model.parameters(),
    lr=0.001
)


# 7. Training loop
print("\nTraining LSTM...\n")

for epoch in range(EPOCHS):

    model.train()

    total_loss = 0

    for inputs, targets in train_loader:

        inputs = inputs.to(DEVICE)
        targets = targets.to(DEVICE)

        optimizer.zero_grad()

        predictions = model(inputs)

        loss = criterion(predictions, targets)

        loss.backward()

        optimizer.step()

        total_loss += loss.item()

    average_loss = total_loss / len(train_loader)

    # Validation
    model.eval()

    with torch.no_grad():

        val_predictions = model(X_val.to(DEVICE))

        val_loss = criterion(
            val_predictions,
            y_val.to(DEVICE)
        ).item()

    print(
        f"Epoch [{epoch + 1}/{EPOCHS}] "
        f"Train Loss: {average_loss:.5f} "
        f"Validation Loss: {val_loss:.5f}"
    )


# 8. Final test evaluation
model.eval()

with torch.no_grad():

    predictions = model(X_test.to(DEVICE)).numpy()


# Convert predictions back to Celsius
predictions = scaler.inverse_transform(predictions)

actual = scaler.inverse_transform(y_test.numpy())

mae = mean_absolute_error(actual, predictions)

rmse = np.sqrt(mean_squared_error(actual, predictions))


print("\n========== LSTM EVALUATION ==========")
print(f"MAE:  {mae:.3f} °C")
print(f"RMSE: {rmse:.3f} °C")


# 9. Save model weights and scaler
torch.save(
    model.state_dict(),
    MODEL_DIR / "temperature_lstm.pth"
)

joblib.dump(
    scaler,
    MODEL_DIR / "temperature_scaler.pkl"
)

print("\nLSTM model saved successfully!")
