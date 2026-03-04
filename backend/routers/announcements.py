from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import SessionLocal
from models import Announcement
from schemas import AnnouncementCreate

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/announcements/")
def post_announcement(announcement: AnnouncementCreate, db: Session = Depends(get_db)):
    db_announcement = Announcement(**announcement.model_dump())
    db.add(db_announcement)
    db.commit()
    return db_announcement

@router.get("/announcements/{course_id}")
def get_announcements(course_id: int, db: Session = Depends(get_db)):
    return db.query(Announcement).filter_by(course_id=course_id).all()
