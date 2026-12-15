from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.sql import func

from src.database import Base


class Inspection(Base):

    __tablename__ = "inspections"

    id = Column(Integer, primary_key=True, index=True)

    filename = Column(String(255), nullable=False)

    model_name = Column(String(50), nullable=False)

    anomaly_score = Column(Float, nullable=False)

    threshold = Column(Float, nullable=False)

    prediction = Column(String(20), nullable=False)

    inspected_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )