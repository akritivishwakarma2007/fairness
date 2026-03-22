from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from .models.scan import Base
import os

# Render provides the database URL as 'postgres://' but SQLAlchemy requires 'postgresql://'
DATABASE_URL = os.getenv('DATABASE_URL', 'sqlite:///./fairscan.db')
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

# Only use check_same_thread for local SQLite
connect_args = {"check_same_thread": False} if "sqlite" in DATABASE_URL else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

