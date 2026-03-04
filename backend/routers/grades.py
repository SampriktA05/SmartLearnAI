from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import SessionLocal
from models import Grade
from schemas import GradeCreate, GradeOut
from typing import List

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/grades/")
def submit_grade(grade: GradeCreate, db: Session = Depends(get_db)):
    db_grade = Grade(**grade.model_dump())
    db.add(db_grade)
    db.commit()
    db.refresh(db_grade)
    return {"message": "Grade submitted", "grade_id": db_grade.id}

@router.get("/grades/student/{student_id}", response_model=List[GradeOut])
def get_student_grades(student_id: str, db: Session = Depends(get_db)):
    grades = db.query(Grade).filter_by(student_id=student_id).all()
    if not grades:
        raise HTTPException(status_code=404, detail="No grades found for this student.")
    return grades
