import pandas as pd
import yaml
import joblib
from sklearn.ensemble import RandomForestClassifier, VotingClassifier
from xgboost import XGBClassifier
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import LabelEncoder
import os

def load_params(params_path="params.yaml"):
    with open(params_path, "r") as f:
        return yaml.safe_load(f)

def main():
    params = load_params()
    
    # Load processed data
    X_train = pd.read_csv("data/processed/X_train.csv")
    y_train = pd.read_csv("data/processed/y_train.csv")
    
    # Encode target labels (XGBoost requires numeric labels)
    label_encoder = LabelEncoder()
    y_train_encoded = label_encoder.fit_transform(y_train.values.ravel())
    
    # Initialize base models
    rf = RandomForestClassifier(
        n_estimators=params['train']['rf_n_estimators'], 
        random_state=params['train']['random_state']
    )
    
    xgb = XGBClassifier(
        n_estimators=params['train']['xgb_n_estimators'],
        random_state=params['train']['random_state'],
        eval_metric='mlogloss'
    )
    
    mlp = MLPClassifier(
        hidden_layer_sizes=tuple(params['train']['mlp_hidden_layers']),
        random_state=params['train']['random_state'],
        max_iter=500
    )
    
    # Create Voting Ensemble
    ensemble = VotingClassifier(
        estimators=[('rf', rf), ('xgb', xgb), ('mlp', mlp)],
        voting='soft'
    )
    
    print("Training Voting Ensemble...")
    ensemble.fit(X_train, y_train_encoded)
    
    # Save the trained model and label encoder
    os.makedirs("models", exist_ok=True)
    joblib.dump(ensemble, "models/ensemble_model.joblib")
    joblib.dump(label_encoder, "models/label_encoder.joblib")
    
    print("Model training completed and saved to models/ensemble_model.joblib.")

if __name__ == "__main__":
    main()
