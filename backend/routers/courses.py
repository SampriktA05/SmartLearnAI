from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import SessionLocal
from models import Course
from schemas import CourseCreate
from models import Course, Enrollment


router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/courses/")
def create_course(course: CourseCreate, db: Session = Depends(get_db)):
    db_course = Course(**course.model_dump())
    db.add(db_course)
    db.commit()
    db.refresh(db_course)
    return db_course

@router.get("/courses/")
def get_courses(
    teacher_id: str = None,
    student_id: str = None,
    db: Session = Depends(get_db)
):
    if teacher_id:
        return db.query(Course).filter(Course.instructor_id == teacher_id).all()
    elif student_id:
        return (
            db.query(Course)
            .join(Enrollment)
            .filter(Enrollment.student_id == student_id)
            .all()
        )
    else:
        raise HTTPException(status_code=400, detail="Provide either teacher_id or student_id")


