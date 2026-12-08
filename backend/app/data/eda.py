
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

# Load dataset
df = pd.read_csv("datasets/ev_telemetry.csv")

# 1. Dataset overview
print("\n========== DATASET OVERVIEW ==========")
print("Shape:", df.shape)
print("\nColumns:")
print(df.columns.tolist())

print("\nData types:")
print(df.dtypes)

# 2. Missing values
print("\n========== MISSING VALUES ==========")
print(df.isnull().sum())

# 3. Statistical summary
print("\n========== STATISTICAL SUMMARY ==========")
print(df.describe())

# 4. Fault distribution
print("\n========== FAULT DISTRIBUTION ==========")
print(df["fault_type"].value_counts())

plt.figure(figsize=(9, 5))
sns.countplot(data=df, x="fault_type")
plt.title("EV Charging Station Fault Distribution")
plt.xticks(rotation=15)
plt.tight_layout()
plt.savefig("datasets/fault_distribution.png")
plt.close()

# 5. Temperature distribution
plt.figure(figsize=(9, 5))
sns.histplot(df["connector_temp"], bins=30, kde=True)
plt.title("Connector Temperature Distribution")
plt.xlabel("Temperature (Celsius)")
plt.tight_layout()
plt.savefig("datasets/temperature_distribution.png")
plt.close()

# 6. Correlation analysis
numeric_df = df.select_dtypes(include="number")

plt.figure(figsize=(9, 6))
sns.heatmap(
    numeric_df.corr(),
    annot=True,
    cmap="coolwarm",
    fmt=".2f"
)
plt.title("Sensor Feature Correlation")
plt.tight_layout()
plt.savefig("datasets/correlation_matrix.png")
plt.close()

print("\nEDA completed successfully!")
print("Visualizations saved inside datasets/")
