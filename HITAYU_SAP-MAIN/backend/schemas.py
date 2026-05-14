from pydantic import BaseModel, Field
from typing import List, Optional

class UserLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class SymptomInput(BaseModel):
    symptoms: List[str]
    severity: int = Field(ge=1, le=10)
    duration: int
    age: int
    gender: str
    medical_history: Optional[str] = None
    lat: Optional[float] = None
    lng: Optional[float] = None

class PredictionItem(BaseModel):
    disease: str
    confidence: float

class PredictionResponse(BaseModel):
    predictions: List[PredictionItem]
    severity_label: str
    is_emergency: bool
    recommended_specialist: str

class MedicineResponse(BaseModel):
    generic_name: str
    brand_names: str
    dosage_form: str
    severity_flag: str
    contraindications: Optional[str] = None

class SpecialistResponse(BaseModel):
    name: str
    hospital: str
    rating: float
    availability: bool
    contact: str
    lat: float
    lng: float
    distance_km: float
    specialization: str
