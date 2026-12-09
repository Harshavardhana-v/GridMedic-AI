
import json
import httpx
import os


class DiagnosticLLM:

    def __init__(
            self,
            model="llama3.2",
            base_url=None
    ):
        self.model=model
        self.base_url=base_url or os.getenv(
            "OLLAMA_BASE_URL",
            "http://localhost:11434"
        )


    def generate_report(self, diagnostic, knowledge):
        prompt = f"""
You are GridMedic AI, an assistant for EV charging
station maintenance engineers.

Analyze the supplied diagnostic evidence and retrieved
technical knowledge.

Rules:
1. Use only the supplied evidence and knowledge.
2. Do not invent sensor readings or confirmed faults.
3. Clearly distinguish possible causes from confirmed facts.
4. Recommend inspection by a qualified technician.
5. Do not provide instructions for live electrical repairs.
6. If evidence is insufficient, explicitly say so.

DIAGNOSTIC RESULTS:
{json.dumps(diagnostic, indent=2)}

RETRIEVED KNOWLEDGE:
{json.dumps(knowledge, indent=2)}

Return valid JSON with these fields:
{{
  "summary": "Short diagnostic summary",
  "possible_causes": ["cause 1", "cause 2"],
  "supporting_evidence": ["evidence 1", "evidence 2"],
  "recommended_checks": ["check 1", "check 2"],
  "limitations": ["limitation 1"]
}}
"""

        try:
            response = httpx.post(
                f"{self.base_url}/api/chat",
                json={
                    "model": self.model,
                    "messages": [
                        {
                            "role": "user",
                            "content": prompt
                        }
                    ],
                    "stream": False,
                    "format": "json"
                },
                timeout=90.0
            )

            response.raise_for_status()

            content = response.json()["message"]["content"]

            return json.loads(content)

        except (httpx.HTTPError, KeyError, ValueError) as error:
            return {
                "summary": (
                    "LLM report unavailable. "
                    "Review the deterministic diagnostic results."
                ),
                "possible_causes": [],
                "supporting_evidence": [],
                "recommended_checks": [
                    "Review the station telemetry and diagnostic indicators."
                ],
                "limitations": [
                    f"Local LLM could not generate a report: {error}"
                ]
            }


if __name__ == "__main__":
    llm = DiagnosticLLM()

    sample_diagnostic = {
        "station_id": "BLR-001",
        "risk_level": "HIGH",
        "indicators": [
            "High connector temperature"
        ],
        "temperature_forecast": {
            "current_temperature": 72,
            "predicted_temperature": 78,
            "forecast_horizon_minutes": 10
        }
    }

    sample_knowledge = [
        {
            "title": "EV charging connector overheating",
            "possible_causes": [
                "High contact resistance",
                "Insufficient cooling"
            ],
            "recommended_checks": [
                "Inspect connector condition",
                "Review cooling system status"
            ]
        }
    ]

    report = llm.generate_report(
        sample_diagnostic,
        sample_knowledge
    )

    print(json.dumps(report, indent=2))
