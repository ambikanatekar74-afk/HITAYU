# HITAYU - AI Healthcare Platform

HITAYU is a production-ready full-stack AI healthcare web application that predicts diseases based on symptoms, recommends medicines, and routes critical patients to nearby specialists.

## Tech Stack
- **Frontend**: React 18, Vite, Tailwind CSS, React Hook Form, React Query, Recharts, Leaflet.js
- **Backend**: FastAPI, Python 3.11, Pydantic, SQLAlchemy
- **ML**: Scikit-learn, XGBoost, Random Forest mock ensemble
- **MLOps**: Docker, Apache Airflow
- **Database**: SQLite (Simulating SAP HANA)

## Project Structure
- `/frontend`: React application
- `/backend`: FastAPI service
- `/ml`: Machine learning models and notebooks
- `/airflow`: Airflow DAGs for ML pipelines
- `/docker`: Docker configurations
- `/data`: Sample datasets

## Features
- Modern, dynamic UI with glassmorphism and animations
- Symptom-based disease prediction
- Medicine recommendation
- Nearby Specialist finder using interactive maps (Leaflet)
- Interactive Dashboard with Recharts

## Setup Instructions

### 1. Docker Deployment (Recommended)
You can run both the frontend and backend using Docker Compose.
```bash
docker-compose up --build
```
- Frontend will be available at `http://localhost:5173`
- Backend API will be available at `http://localhost:8000`

### 2. Manual Setup
**Backend**:
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

**Frontend**:
```bash
cd frontend
npm install
npm run dev
```

## API Documentation
Once the backend is running, visit `http://localhost:8000/docs` to see the auto-generated OpenAPI documentation.
