
import pandas as pd


def engineer_features(df):

    df = df.copy()

    # Voltage deviation from nominal voltage
    df["voltage_deviation"] = (
        df["voltage"] - 230
    ).abs()

    # Difference between connector and internal temperature
    df["temperature_difference"] = (
        df["connector_temp"] - df["internal_temp"]
    )

    # Electrical power consistency indicator
    denominator = df["voltage"] * df["current"]

    df["power_ratio"] = (
        df["power_kw"] * 1000 / denominator
    )

    # Temperature warning indicator
    df["high_temperature"] = (
        df["connector_temp"] > 60
    ).astype(int)

    return df


if __name__ == "__main__":

    df = pd.read_csv("datasets/ev_telemetry.csv")

    df = engineer_features(df)

    df.to_csv(
        "datasets/ev_telemetry_features.csv",
        index=False
    )

    print("Feature engineering completed!")
    print("\nNew features:")
    print(df.columns.tolist())

    print("\nSample:")
    print(df.head())
