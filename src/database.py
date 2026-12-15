import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from src.config import DATABASE_URL

if not DATABASE_URL:
    raise ValueError("DATABASE_URL is not configured!")


# Create database engine
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)

# Create database sessions
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

# Base class for database models
Base = declarative_base()

# Provide a database session to API endpoints
def get_db():
    db = SessionLocal()

    try:
        yield db

    finally:
        db.close()