from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean
from sqlalchemy.orm import sessionmaker, declarative_base

SQLALCHEMY_DATABASE_URL = "sqlite:///./hitayu.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Models
class Medicine(Base):
    __tablename__ = "medicines"
    
    medicine_id = Column(Integer, primary_key=True, index=True)
    generic_name = Column(String, index=True)
    brand_names = Column(String)
    disease_codes = Column(String)
    dosage_form = Column(String)
    dosage_range = Column(String)
    contraindications = Column(String)
    severity_flag = Column(String)

class Specialist(Base):
    __tablename__ = "specialists"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    hospital = Column(String)
    rating = Column(Float)
    availability = Column(Boolean)
    contact = Column(String)
    lat = Column(Float)
    lng = Column(Float)

Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
