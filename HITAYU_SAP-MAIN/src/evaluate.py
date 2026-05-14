import pandas as pd
import joblib
import json
from sklearn.metrics import accuracy_score, classification_report
import os

def main():
    # Load test data
    X_test = pd.read_csv("data/processed/X_test.csv")
    y_test = pd.read_csv("data/processed/y_test.csv")
    
    # Load model and label encoder
    model = joblib.load("models/ensemble_model.joblib")
    label_encoder = joblib.load("models/label_encoder.joblib")
    
    # Predict
    y_pred_encoded = model.predict(X_test)
    y_pred = label_encoder.inverse_transform(y_pred_encoded)
    
    # Calculate metrics
    accuracy = accuracy_score(y_test, y_pred)
    report = classification_report(y_test, y_pred, output_dict=True)
    
    print(f"Accuracy: {accuracy:.4f}")
    
    # Save metrics
    metrics = {
        "accuracy": accuracy,
        "macro_avg_f1": report['macro avg']['f1-score'],
        "weighted_avg_f1": report['weighted avg']['f1-score']
    }
    
    os.makedirs("metrics", exist_ok=True)
    with open("metrics/evaluation.json", "w") as f:
        json.dump(metrics, f, indent=4)
        
    print("Metrics saved to metrics/evaluation.json.")

if __name__ == "__main__":
    main()
