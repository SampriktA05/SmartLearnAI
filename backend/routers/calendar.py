from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import SessionLocal
from models import CalendarEvent
from schemas import CalendarEventCreate

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/calendar/")
def create_event(event: CalendarEventCreate, db: Session = Depends(get_db)):
    db_event = CalendarEvent(**event.model_dump())
    db.add(db_event)
    db.commit()
    return db_event

@router.get("/calendar/{course_id}")
def get_events(course_id: int, db: Session = Depends(get_db)):
    return db.query(CalendarEvent).filter_by(course_id=course_id).all()
