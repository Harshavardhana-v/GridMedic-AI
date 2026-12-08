
from pydantic import BaseModel, Field


class SensorData(BaseModel):

    station_id: str

    voltage: float = Field(gt=0)
    current: float = Field(gt=0)

    connector_temp: float
    internal_temp: float

    power_kw: float = Field(ge=0)

    communication_errors: int = Field(ge=0)


class DiagnosticRequest(BaseModel):

    sensor_data: SensorData

    temperature_history: list[float] = Field(
        min_length=30
    )
