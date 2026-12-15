from src.models import Inspection

print("Inspection model imported successfully!")
print("Table name:", Inspection.__tablename__)

print("\nAvailable columns:")

for column in Inspection.__table__.columns:
    print(column.name, "-", column.type)