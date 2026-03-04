from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import SessionLocal
from models import User
from schemas import UserCreate

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
def generate_unique_user_id(role: str, db: Session) -> str:
    prefix = "T" if role.lower() == "teacher" else "S"
    index = 1
    while True:
        candidate = f"{prefix}{index:03d}"
        exists = db.query(User).filter(User.user_id == candidate).first()
        if not exists:
            return candidate
        index += 1

@router.post("/users/")
def create_user(user: UserCreate, db: Session = Depends(get_db)):
    user_id = generate_unique_user_id(user.role, db)
    db_user = User(**user.model_dump(), user_id=user_id)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user
