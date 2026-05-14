import math
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

import schemas, ml_model

app = FastAPI(title="HITAYU API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def haversine(lat1, lon1, lat2, lon2):
    R = 6371.0 # Earth radius in kilometers
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c

# Massive Mock India Hospitals Database
INDIAN_HOSPITALS = [
    # Bangalore (Private & Govt)
    {"name": "Apollo Hospital Bangalore", "lat": 12.8953, "lng": 77.5982, "rating": 4.8},
    {"name": "Manipal Hospital Bangalore", "lat": 12.9592, "lng": 77.6483, "rating": 4.7},
    {"name": "Narayana Health", "lat": 12.8123, "lng": 77.6934, "rating": 4.6},
    {"name": "Fortis Hospital", "lat": 12.8941, "lng": 77.5975, "rating": 4.5},
    {"name": "Aster CMI", "lat": 13.0416, "lng": 77.5936, "rating": 4.8},
    {"name": "Sakra World Hospital", "lat": 12.9324, "lng": 77.6845, "rating": 4.7},
    {"name": "Victoria Hospital (Govt)", "lat": 12.9634, "lng": 77.5746, "rating": 4.2},
    {"name": "Sir C.V. Raman General Hospital", "lat": 12.9840, "lng": 77.6410, "rating": 4.0},
    {"name": "Vydehi Institute of Medical Sciences", "lat": 12.9754, "lng": 77.7285, "rating": 4.4},
    {"name": "Bowring & Lady Curzon Hospital", "lat": 12.9818, "lng": 77.6023, "rating": 4.1},
    {"name": "KCG Hospital (Govt)", "lat": 12.9304, "lng": 77.5815, "rating": 3.9},
    # Delhi / NCR
    {"name": "AIIMS New Delhi", "lat": 28.5672, "lng": 77.2100, "rating": 4.9},
    {"name": "Max Super Speciality Delhi", "lat": 28.5273, "lng": 77.2173, "rating": 4.7},
    {"name": "Fortis Escorts Heart Institute", "lat": 28.5606, "lng": 77.2755, "rating": 4.8},
    {"name": "Medanta The Medicity", "lat": 28.4357, "lng": 77.0423, "rating": 4.9},
    {"name": "Sir Ganga Ram Hospital", "lat": 28.6385, "lng": 77.1895, "rating": 4.6},
    # Mumbai
    {"name": "Lilavati Hospital Mumbai", "lat": 19.0514, "lng": 72.8258, "rating": 4.7},
    {"name": "Kokilaben Dhirubhai Ambani", "lat": 19.1315, "lng": 72.8251, "rating": 4.8},
    {"name": "Hinduja Hospital", "lat": 19.0331, "lng": 72.8385, "rating": 4.6},
    {"name": "Tata Memorial Hospital", "lat": 19.0047, "lng": 72.8427, "rating": 4.9},
    {"name": "Breach Candy Hospital", "lat": 18.9712, "lng": 72.8055, "rating": 4.8},
    # Chennai
    {"name": "Apollo Hospitals Greams Road", "lat": 13.0617, "lng": 80.2520, "rating": 4.8},
    {"name": "Fortis Malar Hospital", "lat": 13.0116, "lng": 80.2559, "rating": 4.5},
    {"name": "MIOT International", "lat": 13.0238, "lng": 80.1776, "rating": 4.6},
    {"name": "Sri Ramachandra Medical Centre", "lat": 13.0372, "lng": 80.1415, "rating": 4.7},
    # Hyderabad
    {"name": "Apollo Health City Jubilee Hills", "lat": 17.4172, "lng": 78.4022, "rating": 4.8},
    {"name": "KIMS Hospital", "lat": 17.4429, "lng": 78.4842, "rating": 4.7},
    {"name": "Yashoda Hospitals Secunderabad", "lat": 17.4385, "lng": 78.5028, "rating": 4.6},
    {"name": "Care Hospitals Banjara Hills", "lat": 17.4145, "lng": 78.4480, "rating": 4.5},
    # Pune
    {"name": "Ruby Hall Clinic", "lat": 18.5283, "lng": 73.8732, "rating": 4.7},
    {"name": "Jehangir Hospital", "lat": 18.5284, "lng": 73.8743, "rating": 4.6},
    {"name": "Deenanath Mangeshkar Hospital", "lat": 18.5011, "lng": 73.8234, "rating": 4.8},
    # Kolkata
    {"name": "AMRI Hospital Dhakuria", "lat": 22.5113, "lng": 88.3653, "rating": 4.5},
    {"name": "Fortis Hospital Anandapur", "lat": 22.5152, "lng": 88.4036, "rating": 4.6},
    {"name": "Apollo Gleneagles Hospital", "lat": 22.5746, "lng": 88.4011, "rating": 4.8}
]

# Disease to Medicine Mapping (Disease-specific!)
MEDICINE_DB = {
    "Dengue Fever": [
        {"generic_name": "Paracetamol", "brand_names": "Crocin, Dolo 650", "dosage_form": "Tablet", "severity_flag": "Moderate", "contraindications": "Liver failure"},
        {"generic_name": "ORS", "brand_names": "Electral", "dosage_form": "Powder", "severity_flag": "Low", "contraindications": "Severe kidney disease"}
    ],
    "Heart Attack (Myocardial Infarction)": [
        {"generic_name": "Aspirin", "brand_names": "Disprin", "dosage_form": "Tablet", "severity_flag": "Critical", "contraindications": "Bleeding disorders"},
        {"generic_name": "Nitroglycerin", "brand_names": "Nitrostat", "dosage_form": "Sublingual", "severity_flag": "Critical", "contraindications": "Low blood pressure"}
    ],
    "Stroke": [
        {"generic_name": "Alteplase (tPA)", "brand_names": "Activase", "dosage_form": "IV", "severity_flag": "Critical", "contraindications": "Recent surgery"}
    ],
    "COVID-19": [
        {"generic_name": "Paracetamol", "brand_names": "Crocin", "dosage_form": "Tablet", "severity_flag": "Low", "contraindications": "None"},
        {"generic_name": "Favipiravir", "brand_names": "FabiFlu", "dosage_form": "Tablet", "severity_flag": "Moderate", "contraindications": "Pregnancy"}
    ],
    "Migraine": [
        {"generic_name": "Sumatriptan", "brand_names": "Imitrex", "dosage_form": "Tablet", "severity_flag": "Moderate", "contraindications": "Heart disease"}
    ]
}

@app.get("/health")
def health_check():
    return {"status": "ok", "message": "HITAYU Assistant is live."}

@app.post("/api/v1/predict", response_model=schemas.PredictionResponse)
def predict(input_data: schemas.SymptomInput):
    # Predict uses hybrid model
    prediction = ml_model.predict_disease(
        symptoms=input_data.symptoms, 
        severity=input_data.severity,
        age=input_data.age,
        gender=input_data.gender
    )
    return schemas.PredictionResponse(**prediction)

class SpecialistRequest(BaseModel):
    specialization: str
    lat: float
    lng: float
    max_distance_km: int = 15

@app.post("/api/v1/find-specialist", response_model=List[schemas.SpecialistResponse])
def find_specialist(req: SpecialistRequest):
    all_hospitals = []
    
    # Calculate distance for ALL hospitals
    for hosp in INDIAN_HOSPITALS:
        dist = haversine(req.lat, req.lng, hosp["lat"], hosp["lng"])
        all_hospitals.append(schemas.SpecialistResponse(
            name=f"Dr. {hosp['name'].split()[0]} Specialist",
            hospital=hosp["name"],
            rating=hosp["rating"],
            availability=True,
            contact="+91-1800-123-4567",
            lat=hosp["lat"],
            lng=hosp["lng"],
            distance_km=round(dist, 1),
            specialization=req.specialization
        ))
            
    # Sort by distance
    all_hospitals = sorted(all_hospitals, key=lambda x: x.distance_km)
    
    # ALWAYS return the 5 closest hospitals, regardless of strict radius
    return all_hospitals[:5]

class MedicineRequest(BaseModel):
    disease: str

@app.post("/api/v1/recommend-medicine", response_model=List[schemas.MedicineResponse])
def recommend_medicine(req: MedicineRequest):
    medicines = MEDICINE_DB.get(req.disease, [])
    if not medicines:
        # Generic fallback
        return [
            schemas.MedicineResponse(
                generic_name="Paracetamol",
                brand_names="Crocin, Dolo 650",
                dosage_form="Tablet",
                severity_flag="Low",
                contraindications="Liver issues"
            )
        ]
    return [schemas.MedicineResponse(**m) for m in medicines]
