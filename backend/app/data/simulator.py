
import numpy as np
import pandas as pd


def generate_telemetry(samples_per_station=1000, random_state=42):

    rng = np.random.default_rng(random_state)
    records = []

    for station_num in range(1, 6):

        station_id = f"BLR-{station_num:03d}"

        # Select fault windows for this station
        fault_windows = [
            (200, 300, "overheating"),
            (500, 600, "voltage_instability"),
            (750, 850, "communication_failure"),
            (880, 950, "overheating")
        ]

        connector_temp = 36.0
        internal_temp = 39.0

        start_time = pd.Timestamp("2026-01-01")

        for i in range(samples_per_station):

            fault = "normal"

            for start, end, fault_name in fault_windows:
                if start <= i < end:
                    fault = fault_name
                    break

            voltage = rng.normal(230, 2)
            current = rng.normal(20, 2)
            communication_errors = rng.poisson(0.2)

            # Gradual thermal behaviour
            if fault == "overheating":
                target_temp = 82
            else:
                target_temp = 36 + 3 * np.sin(i / 80)

            connector_temp += (
                0.08 * (target_temp - connector_temp)
                + rng.normal(0, 0.5)
            )

            internal_temp += (
                0.05 * (connector_temp - internal_temp)
                + rng.normal(0, 0.2)
            )

            # Voltage instability
            if fault == "voltage_instability":
                voltage += rng.choice([-1, 1]) * rng.uniform(20, 35)

            # Communication failures
            if fault == "communication_failure":
                communication_errors += rng.integers(5, 15)

            power_kw = voltage * current / 1000

            records.append({
                "station_id": station_id,
                "timestamp": start_time + pd.Timedelta(minutes=i),
                "voltage": voltage,
                "current": current,
                "connector_temp": connector_temp,
                "internal_temp": internal_temp,
                "power_kw": power_kw,
                "communication_errors": communication_errors,
                "fault_type": fault
            })

    df = pd.DataFrame(records)

    return df


if __name__ == "__main__":

    df = generate_telemetry()

    df.to_csv("datasets/ev_telemetry.csv", index=False)

    print("Improved telemetry dataset generated!")
    print("Dataset shape:", df.shape)
    print("\nFault distribution:")
    print(df["fault_type"].value_counts())
