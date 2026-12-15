from src.database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

try:
    result = db.execute(text("SELECT 1"))
    print("Database session working:", result.scalar())

finally:
    db.close()
    print("Database session closed successfully!")