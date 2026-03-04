from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from models import Assignment, Enrollment
from database import SessionLocal
from schemas import AssignmentCreate
from models import AssignmentSubmission
from fastapi.responses import StreamingResponse

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/assignments/")
def create_assignment(assignment: AssignmentCreate, db: Session = Depends(get_db)):
    db_assignment = Assignment(**assignment.model_dump())
    db.add(db_assignment)
    db.commit()
    db.refresh(db_assignment)
    return db_assignment

@router.get("/assignments/")
def get_assignments(
    student_id: str = None,
    course_id: int = None,
    db: Session = Depends(get_db)
):
    if course_id:
        return db.query(Assignment).filter(Assignment.course_id == course_id).all()
    elif student_id:
        # Get all course_ids the student is enrolled in
        enrolled_courses = (
            db.query(Enrollment.course_id)
            .filter(Enrollment.student_id == student_id)
            .all()
        )
        course_ids = [course.course_id for course in enrolled_courses]
        return db.query(Assignment).filter(Assignment.course_id.in_(course_ids)).all()
    else:
        raise HTTPException(status_code=400, detail="Provide either student_id or course_id")
@router.post("/assignments/submit/")
async def submit_assignment(
    student_id: str = Form(...),
    assignment_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    content = await file.read()
    submission = AssignmentSubmission(
        student_id=student_id,
        assignment_id=assignment_id,
        filename=file.filename,
        content=content
    )
    db.add(submission)
    db.commit()
    db.refresh(submission)
    return {"message": "Submission successful", "submission_id": submission.id}
@router.get("/assignments/{assignment_id}/submissions")
def get_submissions_for_assignment(assignment_id: int, db: Session = Depends(get_db)):
    submissions = db.query(AssignmentSubmission).filter(
        AssignmentSubmission.assignment_id == assignment_id
    ).all()
    return [
        {
            "id": s.id,
            "student_id": s.student_id,
            "filename": s.filename,
            "submitted_at": s.submitted_at
        }
        for s in submissions
    ]
@router.get("/assignments/submissions/{submission_id}/download")
def download_submission(submission_id: int, db: Session = Depends(get_db)):
    submission = db.query(AssignmentSubmission).filter(
        AssignmentSubmission.id == submission_id
    ).first()

    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")

    return StreamingResponse(
        iter([submission.content]),
        media_type="application/octet-stream",
        headers={"Content-Disposition": f"attachment; filename={submission.filename}"}
    )

@router.get("/assignments/student/{student_id}")
def get_assignments_for_student(student_id: str, db: Session = Depends(get_db)):
    # ✅ Get enrolled course IDs
    enrolled_courses = db.query(Enrollment.course_id).filter_by(student_id=student_id).all()
    course_ids = [c[0] for c in enrolled_courses]

    # ✅ Fetch assignments from those courses
    assignments = db.query(Assignment).filter(Assignment.course_id.in_(course_ids)).all()

    return [
        {
            "id": a.id,
            "title": a.title,
            "description": a.description,
            "due_date": a.due_date,
            "course_id": a.course_id
        }
        for a in assignments
    ]