from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from models import CourseMaterial, Enrollment, Course
from database import SessionLocal
from io import BytesIO
from typing import List
from schemas import CourseMaterialOut

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/materials/upload/")
def upload_material(
    title: str = Form(...),
    description: str = Form(...),
    course_id: int = Form(...),
    instructor_id: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    content = file.file.read()
    db_material = CourseMaterial(
        title=title,
        description=description,
        filename=file.filename,
        content=content,
        course_id=course_id,
        instructor_id=instructor_id
    )
    db.add(db_material)
    db.commit()
    db.refresh(db_material)
    return {"message": "Material uploaded successfully", "id": db_material.id}

@router.get("/materials/{course_id}", response_model=List[CourseMaterialOut])
def get_materials(
    course_id: int,
    user_id: str = Query(...),
    role: str = Query(...),
    db: Session = Depends(get_db)
):
    if role == "student":
        enrolled = db.query(Enrollment).filter_by(course_id=course_id, student_id=user_id).first()
        if not enrolled:
            raise HTTPException(status_code=403, detail="Student not enrolled in this course")
    elif role == "teacher":
        course = db.query(Course).filter_by(id=course_id, instructor_id=user_id).first()
        if not course:
            raise HTTPException(status_code=403, detail="Teacher not authorized for this course")
    else:
        raise HTTPException(status_code=400, detail="Invalid role")

    materials = db.query(CourseMaterial).filter_by(course_id=course_id).all()
    return materials

@router.get("/materials/download/{material_id}")
def download_material(material_id: int, db: Session = Depends(get_db)):
    material = db.query(CourseMaterial).filter_by(id=material_id).first()
    if not material:
        raise HTTPException(status_code=404, detail="Material not found")
    return StreamingResponse(
        BytesIO(material.content),
        media_type="application/octet-stream",
        headers={"Content-Disposition": f"attachment; filename={material.filename}"}
    )
