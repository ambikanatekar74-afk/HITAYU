import pandas as pd
import yaml
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder
import joblib
import os

def load_params(params_path="params.yaml"):
    with open(params_path, "r") as f:
        return yaml.safe_load(f)

def main():
    params = load_params()
    
    # Load dataset
    df = pd.read_csv("data/disease_dataset.csv")
    
    # Features and target
    X = df[['symptom1', 'symptom2', 'symptom3', 'severity']]
    y = df['disease']
    
    # Encode categorical features (symptoms)
    categorical_cols = ['symptom1', 'symptom2', 'symptom3']
    encoder = OneHotEncoder(sparse_output=False, handle_unknown='ignore')
    
    # Fit and transform
    X_encoded = pd.DataFrame(encoder.fit_transform(X[categorical_cols]))
    X_encoded.columns = encoder.get_feature_names_out(categorical_cols)
    
    # Combine with numerical features
    X_final = pd.concat([X.drop(columns=categorical_cols).reset_index(drop=True), X_encoded], axis=1)
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X_final, y, 
        test_size=params['preprocess']['test_size'], 
        random_state=params['preprocess']['random_state']
    )
    
    # Save processed data
    os.makedirs("data/processed", exist_ok=True)
    X_train.to_csv("data/processed/X_train.csv", index=False)
    X_test.to_csv("data/processed/X_test.csv", index=False)
    y_train.to_csv("data/processed/y_train.csv", index=False)
    y_test.to_csv("data/processed/y_test.csv", index=False)
    
    # Save the encoder for inference in the backend
    os.makedirs("models", exist_ok=True)
    joblib.dump(encoder, "models/encoder.joblib")
    
    print("Preprocessing completed. Data and encoder saved.")

if __name__ == "__main__":
    main()
