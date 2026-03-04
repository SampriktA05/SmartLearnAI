from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from database import get_db
from models import Quiz
import pdfplumber, io, os, json
import google.generativeai as genai
from dotenv import load_dotenv
from models import Quiz, QuizSubmission, Enrollment, Question 
from schemas import QuizSubmissionCreate, QuizCreate, QuizOut, QuestionOut, QuizSummary
import json
from datetime import datetime, timezone
from sqlalchemy.orm import joinedload
from typing import List 


load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

router = APIRouter()

def build_structured_prompt(teacher_prompt: str, extracted_text: str) -> str:
    return """You are generating quiz questions for an educational platform.

Here is the source material:
\"\"\"{}\"\"\"

The teacher's custom prompt is:
\"{}\"

Please follow these rules:
1. Generate the questions based on the prompt.
2. Each question must include:
   - "type": either "mcq" or "true_false"
   - "question": the question text
   - "options": a list of 4 strings (only for MCQs)
3. Do NOT include the correct answer inside the question object.

Instead, return the correct answers separately in an "answer_key" section at the end.

Return the result as a JSON object in this format:

{{
  "questions": [
    {{
      "type": "mcq",
      "question": "What is the capital of France?",
      "options": ["Berlin", "Madrid", "Paris", "Rome"]
    }},
    {{
      "type": "true_false",
      "question": "Python is a compiled language."
    }}
  ],
  "answer_key": {{
    "0": 2,
    "1": 0
  }}
}}

Only return this JSON object. Do not include any explanation or extra text.
""".format(extracted_text, teacher_prompt)


model = genai.GenerativeModel(model_name="models/gemini-2.5-pro")

def build_student_feedback_prompt(questions, correct_answers, student_answers):
    return f"""
You are an educational assistant reviewing a student's quiz submission.

Here are the quiz questions:
{json.dumps(questions, indent=2)}

Here are the correct answers:
{json.dumps(correct_answers, indent=2)}

Here are the student's answers:
{json.dumps(student_answers, indent=2)}

Please analyze the student's performance and return:
- A short summary of their strengths
- Topics or concepts they struggled with
- Suggestions on what to review or practice
- A motivational message to encourage improvement

If you cannot analyze the submission, return this exact fallback JSON:
{{
  "strengths": "Not available",
  "focus_areas": "Not available",
  "suggestions": "Not available",
  "message": "Not available"
}}

Return the result as a JSON object:
{{
  "strengths": "...",
  "focus_areas": "...",
  "suggestions": "...",
  "message": "..."
}}
"""
@router.post("/generate-quiz/")
async def generate_quiz(
    file: UploadFile = File(...),
    instructor_id: str = Form(...),
    course_id: int = Form(...),
    title: str = Form(...),
    prompt: str = Form(...),
    start_time: datetime = Form(...),
    duration: int = Form(None),
    end_time: datetime = Form(...),
    db: Session = Depends(get_db)
):
    try:
        # ✅ Extract text from PDF
        pdf_bytes = await file.read()
        with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
            text = "\n".join(page.extract_text() for page in pdf.pages if page.extract_text())

        # ✅ Build structured Gemini prompt
        full_prompt = build_structured_prompt(prompt, text)

        # ✅ Generate quiz using Gemini
        model = genai.GenerativeModel(model_name="models/gemini-2.5-pro")
        response = model.generate_content(full_prompt)

        raw_text = response.text.strip()
        print("🔍 Gemini raw output:\n", raw_text)

        # ✅ Extract JSON block manually
        start = raw_text.find("{")
        end = raw_text.rfind("}") + 1
        if start == -1 or end == -1:
            raise HTTPException(status_code=500, detail="Gemini did not return valid JSON.")

        json_block = raw_text[start:end]

        try:
            quiz_data = json.loads(json_block)
        except json.JSONDecodeError as e:
            raise HTTPException(status_code=500, detail=f"Failed to parse Gemini response: {str(e)}")

        questions = quiz_data.get("questions", [])
        answer_key = quiz_data.get("answer_key", {})

        if duration is None:
            duration = int((end_time - start_time).total_seconds())

        # ✅ Store quiz metadata
        quiz = Quiz(
            instructor_id=instructor_id,
            course_id=course_id,
            title=title,
            content=json.dumps(questions),
            answer_key=json.dumps(answer_key),
            start_time=start_time,
            end_time=end_time,
            duration=duration
        )
        db.add(quiz)
        db.commit()
        db.refresh(quiz)

        # ✅ Validate and insert questions
        valid_types = {"mcq", "true_false"}

        for idx, q in enumerate(questions):
            q_type = q.get("type", "mcq")
            if q_type not in valid_types:
                raise HTTPException(status_code=400, detail=f"Invalid question type: {q_type}")

            question = Question(
                quiz_id=quiz.id,
                text=q["question"],
                options=q.get("options", []) if q_type == "mcq" else [],
                correct_option=answer_key.get(str(idx)),
                type=q_type
            )
            db.add(question)

        db.commit()  # ✅ Commit after all questions are added

        return {
            "quiz_id": quiz.id,
            "title": quiz.title,
            "questions": questions,
            "answer_key": answer_key,
            "start_time": start_time.isoformat(),
            "end_time": end_time.isoformat()
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Quiz generation failed: {str(e)}")

@router.post("/quizzes/submit/")
def submit_quiz(submission: QuizSubmissionCreate, db: Session = Depends(get_db)):
    # ✅ Check quiz exists
    quiz = db.query(Quiz).filter_by(id=submission.quiz_id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found.")

    # ✅ Check enrollment
    enrolled = db.query(Enrollment).filter_by(
        student_id=submission.student_id,
        course_id=quiz.course_id
    ).first()
    if not enrolled:
        raise HTTPException(status_code=403, detail="You are not enrolled in this course.")

    # ✅ Prevent duplicate submissions
    existing = db.query(QuizSubmission).filter_by(
        quiz_id=submission.quiz_id,
        student_id=submission.student_id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="You have already submitted this quiz.")

    # ✅ Save submission
    db_submission = QuizSubmission(
        quiz_id=submission.quiz_id,
        student_id=submission.student_id,
        answers=json.dumps(submission.answers),
        submitted_at=datetime.now(timezone.utc)
    )
    db.add(db_submission)
    db.commit()
    db.refresh(db_submission)

    # ✅ Auto-grade
    if not quiz.answer_key:
        return {
            "submission_id": db_submission.id,
            "message": "Quiz submitted successfully. No answer key available for grading."
        }

    student_answers = submission.answers
    correct_answers = json.loads(quiz.answer_key)
    questions = json.loads(quiz.content)

    total = len(correct_answers)
    correct = sum(
        1 for qid, ans in correct_answers.items()
        if student_answers.get(str(qid)) == ans
    )
    score = round((correct / total) * 100, 2)

    # ✅ Generate Gemini feedback
    prompt = build_student_feedback_prompt(questions, correct_answers, student_answers)
    response = model.generate_content(prompt)
    raw_text = response.text.strip()

    start = raw_text.find("{")
    end = raw_text.rfind("}") + 1
    json_block = raw_text[start:end]

    try:
        feedback = json.loads(json_block)
    except json.JSONDecodeError:
        feedback = {
            "strengths": "Not available",
            "focus_areas": "Not available",
            "suggestions": "Not available",
            "message": "Not available"
        }

    return {
        "submission_id": db_submission.id,
        "message": "Quiz submitted successfully",
        "score": score,
        "correct": correct,
        "total": total,
        "feedback": feedback
    }

@router.get("/quizzes/{quiz_id}/analytics")
def get_class_analytics(quiz_id: int, db: Session = Depends(get_db)):
    quiz = db.query(Quiz).filter_by(id=quiz_id).first()
    submissions = db.query(QuizSubmission).filter_by(quiz_id=quiz_id).all()

    if not quiz or not quiz.answer_key:
        raise HTTPException(status_code=404, detail="Quiz or answer key not found.")

    correct_answers = json.loads(quiz.answer_key)
    total_questions = len(correct_answers)

    scores = []
    question_miss_count = {str(qid): 0 for qid in correct_answers}

    for sub in submissions:
        # ✅ Normalize student answer keys to strings
        student_answers = {str(k): v for k, v in json.loads(sub.answers).items()}

        correct = sum(
            1 for qid, ans in correct_answers.items()
            if student_answers.get(str(qid)) == ans
        )
        score = round((correct / total_questions) * 100, 2)
        scores.append({
            "student_id": sub.student_id,
            "score": score
        })

        for qid, ans in correct_answers.items():
            if student_answers.get(str(qid)) != ans:
                question_miss_count[str(qid)] += 1

    class_avg = round(sum(s["score"] for s in scores) / len(scores), 2) if scores else 0
    top_performers = sorted(scores, key=lambda x: x["score"], reverse=True)[:5]
    most_missed = sorted(question_miss_count.items(), key=lambda x: x[1], reverse=True)

    return {
        "class_average": class_avg,
        "top_performers": top_performers,
        "most_missed_questions": most_missed
    }

@router.get("/quizzes/available/{student_id}")
def get_available_quizzes(student_id: str, db: Session = Depends(get_db)):
    now = datetime.now(timezone.utc)
    enrolled_courses = db.query(Enrollment.course_id).filter_by(student_id=student_id).all()
    course_ids = [c[0] for c in enrolled_courses]

    quizzes = db.query(Quiz).filter(
        Quiz.course_id.in_(course_ids),
        Quiz.start_time <= now,
        Quiz.end_time >= now
    ).all()

    return [
        {
            "id": q.id,
            "title": q.title,
            "course_id": q.course_id,
            "course_name": q.course.name,
            "duration": q.duration
        }
        for q in quizzes
    ]

@router.post("/quizzes/")
def create_quiz(quiz: QuizCreate, db: Session = Depends(get_db)):
    new_quiz = Quiz(
        title=quiz.title,
        content=json.dumps(quiz.content),
        answer_key=json.dumps(quiz.answer_key),
        instructor_id=quiz.instructor_id,
        course_id=quiz.course_id,
        start_time=quiz.start_time,
        end_time=quiz.end_time
    )
    db.add(new_quiz)
    db.commit()
    db.refresh(new_quiz)
    return new_quiz

@router.get("/{quiz_id}")
def get_quiz_by_id(
    quiz_id: int,
    role: str = Query("student"),  # ✅ Accept role from query params
    db: Session = Depends(get_db)
):
    quiz = db.query(Quiz).options(joinedload(Quiz.questions)).filter(Quiz.id == quiz_id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")

    questions = []
    for q in quiz.questions:
        q_data = QuestionOut.from_orm(q).dict()
        if role != "teacher":
            q_data.pop("correct_option", None)  # ✅ Hide correct answer for students
        questions.append(q_data)
    print(f"✅ Quiz {quiz.id} has {len(quiz.questions)} questions")

    return {
        "id": quiz.id,
        "title": quiz.title,
        "course_id": quiz.course_id,
        "start_time": quiz.start_time.isoformat(),
        "end_time": quiz.end_time.isoformat(),
        "duration": quiz.duration,
        "questions": questions,
    }

@router.get("/quizzes/summary", response_model=List[QuizSummary])
def get_quiz_summaries_by_course(
    course_id: int = Query(...),
    db: Session = Depends(get_db)
):
    quizzes = db.query(Quiz).filter(Quiz.course_id == course_id).all()
    return quizzes