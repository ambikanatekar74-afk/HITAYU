import random

DISEASE_PROFILES = {
    "Dengue Fever": {
        "symptoms": ["high fever", "rash", "body pain", "joint pain", "headache"],
        "critical_threshold": 7,
        "specialist": "Infectious Disease Specialist"
    },
    "COVID-19": {
        "symptoms": ["fever", "cough", "loss of taste", "fatigue", "sore throat"],
        "critical_threshold": 7,
        "specialist": "General Physician / Pulmonologist"
    },
    "Migraine": {
        "symptoms": ["headache", "nausea", "vomiting", "sensitivity to light"],
        "critical_threshold": 9,
        "specialist": "Neurologist"
    },
    "Common Cold": {
        "symptoms": ["runny nose", "sneezing", "sore throat", "mild fever"],
        "critical_threshold": 10,  # Never critical
        "specialist": "General Practitioner"
    },
    "Gastroenteritis": {
        "symptoms": ["stomach pain", "nausea", "vomiting", "diarrhea"],
        "critical_threshold": 8,
        "specialist": "Gastroenterologist"
    },
    "Diabetes (Uncontrolled)": {
        "symptoms": ["frequent urination", "excessive thirst", "fatigue", "blurred vision"],
        "critical_threshold": 6,
        "specialist": "Endocrinologist"
    }
}

EMERGENCY_RULES = [
    {
        "name": "Heart Attack (Myocardial Infarction)",
        "required": ["chest pain"],           # Must have this
        "supporting": ["left arm pain", "sweating", "shortness of breath", "jaw pain"],
        "specialist": "Cardiologist"
    },
    {
        "name": "Stroke",
        "required": [],                        # Any one is enough
        "supporting": ["slurred speech", "face drooping", "arm weakness", "sudden numbness"],
        "specialist": "Neurologist",
        "min_supporting": 1
    }
]

def detect_emergency(symptoms_lower: list[str]) -> dict | None:
    """Rule-based triage. Returns emergency dict or None."""
    for rule in EMERGENCY_RULES:
        has_required = all(r in symptoms_lower for r in rule["required"])
        supporting_count = sum(1 for s in rule["supporting"] if s in symptoms_lower)
        min_support = rule.get("min_supporting", 0)

        if has_required and supporting_count >= min_support:
            return {
                "is_emergency": True,
                "disease": rule["name"],
                "specialist": rule["specialist"],
                "severity_label": "CRITICAL"
            }
    return None

def score_diseases(symptoms_lower: list[str], severity: int) -> list[dict]:
    """Score each disease profile against symptoms. No random variance."""
    scores = []
    for disease, profile in DISEASE_PROFILES.items():
        profile_symptoms = profile["symptoms"]

        # Exact or substring match (stricter than before)
        matched = [
            s for s in symptoms_lower
            if any(s == ps or ps in s for ps in profile_symptoms)
        ]
        match_count = len(matched)

        if match_count == 0:
            continue

        # Base confidence: what % of the disease's known symptoms were matched
        coverage = match_count / len(profile_symptoms)
        # Also weight by how many of the user's symptoms were explained
        precision = match_count / max(len(symptoms_lower), 1)
        base_confidence = (coverage * 0.6 + precision * 0.4) * 100

        scores.append({
            "disease": disease,
            "confidence": round(min(base_confidence, 95.0), 1),
            "matched_symptoms": matched
        })

    return sorted(scores, key=lambda x: x["confidence"], reverse=True)

def determine_severity(top_disease: str, severity: int) -> tuple[str, str]:
    """Returns (severity_label, specialist)."""
    profile = DISEASE_PROFILES.get(top_disease)
    threshold = profile["critical_threshold"] if profile else 8

    if severity >= threshold:
        return "CRITICAL", profile["specialist"] if profile else "Emergency Medicine"
    elif severity >= 5:
        return "MODERATE", profile["specialist"] if profile else "General Physician"
    else:
        return "LOW", "General Practitioner"

def predict_disease(symptoms: list[str], severity: int, age: int, gender: str) -> dict:
    """Hybrid: Emergency triage first, then symptom scoring."""
    symptoms_lower = [s.lower().strip() for s in symptoms]

    # 1. Emergency triage
    emergency = detect_emergency(symptoms_lower)
    if emergency:
        return {
            "predictions": [
                {"disease": emergency["disease"], "confidence": 96.0},
                {"disease": "Angina", "confidence": 68.0},
                {"disease": "Severe Anxiety / Panic Attack", "confidence": 47.0}
            ],
            "severity_label": "CRITICAL",
            "is_emergency": True,
            "recommended_specialist": emergency["specialist"]
        }

    # 2. Normal scoring
    scores = score_diseases(symptoms_lower, severity)

    # Fallback
    if not scores:
        scores = [
            {"disease": "Viral Infection (Unspecified)", "confidence": 60.0},
            {"disease": "Fatigue / Stress", "confidence": 40.0},
            {"disease": "Vitamin Deficiency", "confidence": 25.0}
        ]

    top_3 = scores[:3]
    while len(top_3) < 3:
        top_3.append({"disease": "Unknown", "confidence": 10.0})

    top_disease = top_3[0]["disease"]
    severity_label, specialist = determine_severity(top_disease, severity)

    return {
        "predictions": top_3,
        "severity_label": severity_label,
        "is_emergency": severity_label == "CRITICAL",
        "recommended_specialist": specialist
    }