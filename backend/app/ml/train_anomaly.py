
import pandas as pd
import numpy as np
import joblib

from pathlib import Path
from sklearn.ensemble import IsolationForest
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    roc_auc_score
)

# Project paths
BASE_DIR = Path(__file__).resolve().parents[2]

DATA_PATH = BASE_DIR / "datasets" / "ev_telemetry_features.csv"
MODEL_PATH = BASE_DIR / "models" / "isolation_forest.pkl"

# 1. Load dataset
df = pd.read_csv(DATA_PATH)

print("Dataset loaded:", df.shape)

# 2. Select model features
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

X = df[FEATURES]

# Ground-truth labels are used ONLY for evaluation
y = (df["fault_type"] != "normal").astype(int)

# 3. Split training and testing data
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y
)

# 4. Train only on normal training observations
X_train_normal = X_train[y_train == 0]

print("Normal training samples:", len(X_train_normal))
print("Testing samples:", len(X_test))

# 5. Build ML pipeline
model = Pipeline([
    ("scaler", StandardScaler()),
    ("isolation_forest", IsolationForest(
        n_estimators=150,
        contamination=0.01,
        random_state=42
    ))
])

# 6. Train
print("\nTraining Isolation Forest...")

model.fit(X_train_normal)

# 7. Predict anomalies
predictions = model.predict(X_test)

# Isolation Forest:
# 1 = normal
# -1 = anomaly

predictions = (predictions == -1).astype(int)

# 8. Evaluation
print("\n========== MODEL EVALUATION ==========")

print("\nConfusion Matrix:")
print(confusion_matrix(y_test, predictions))

print("\nClassification Report:")
print(classification_report(
    y_test,
    predictions,
    target_names=["Normal", "Anomaly"],
    zero_division=0
))

# Anomaly scores: higher means more anomalous
scores = -model.decision_function(X_test)

print(
    "\nROC-AUC:",
    round(roc_auc_score(y_test, scores), 4)
)

# 9. Save trained model
MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)

joblib.dump(model, MODEL_PATH)

print("\nModel saved successfully!")
print("Location:", MODEL_PATH)
