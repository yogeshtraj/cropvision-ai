"""Generate the public demo's fixed, synthetic examples from the checked-in model."""
import json
from pathlib import Path

import joblib
import pandas as pd
import shap

HERE = Path(__file__).resolve().parent
OUTPUT = HERE.parent / "frontend/src/data/demoCases.json"
CASES = {
    "humid-field": ("Warm, humid field", {
        "N": 85, "P": 45, "K": 42, "temperature": 23,
        "humidity": 84, "ph": 6.5, "rainfall": 220,
    }),
    "dry-field": ("Cooler, drier field", {
        "N": 40, "P": 65, "K": 80, "temperature": 18,
        "humidity": 17, "ph": 7.2, "rainfall": 75,
    }),
}


def main():
    model = joblib.load(HERE / "crop_model.pkl")
    encoder = joblib.load(HERE / "label_encoder.pkl")
    features = list(model.feature_names_in_)
    rows = pd.DataFrame([inputs for _, inputs in CASES.values()], columns=features)
    if rows.isna().any().any():
        raise ValueError("Update the examples to match the model's features.")

    predictions = model.predict(rows)
    explanations = shap.TreeExplainer(model)(rows).values
    output = []
    for i, (case_id, (label, inputs)) in enumerate(CASES.items()):
        predicted = int(predictions[i])
        crop = str(encoder.inverse_transform([predicted])[0])
        contributions = zip(features, explanations[i, :, predicted])
        strongest = sorted(contributions, key=lambda item: abs(item[1]), reverse=True)[:3]
        output.append({
            "id": case_id, "label": label, "inputs": inputs, "crop": crop,
            "factors": [
                {"feature": feature, "impact": round(float(impact), 4)}
                for feature, impact in strongest
            ],
        })

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(output, indent=2, allow_nan=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
