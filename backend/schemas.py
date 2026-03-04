from pydantic import BaseModel
from datetime import datetime
from typing import Optional
from typing import Literal
from typing import List, Dict, Optional
from datetime import datetime

class AssignmentCreate(BaseModel):
    title: str
    description: str
    due_date: datetime
    instructor_id: str
    course_id: int

class CalendarEventCreate(BaseModel):
    title: str
    start_time: datetime
    end_time: datetime
    course_id: int

class CourseMaterialCreate(BaseModel):
    title: str
    description: str
    file_url: str
    course_id: int
    instructor_id: str

class AnnouncementCreate(BaseModel):
    course_id: int
    title: str
    message: str

class MaterialUpload(BaseModel):
    title: str
    description: str
    filename: str
    course_id: int
    instructor_id: str

class GradeCreate(BaseModel):
    student_id: str
    course_id: int
    score: float
    feedback: Optional[str] = None
    assignment_id: Optional[int] = None
    quiz_id: Optional[int] = None

class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    role: str

class CourseCreate(BaseModel):
    name: str
    description: str
    instructor_id: str

class EnrollmentCreate(BaseModel):
    student_id: str
    course_id: int

class CourseResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    instructor_id: str

    class Config:
        orm_mode = True

class LoginRequest(BaseModel):
    email: str
    password: str

class LoginResponse(BaseModel):
    user_id: str
    role: Literal["student", "teacher", "admin"]

class QuizCreate(BaseModel):
    instructor_id: str
    course_id: int
    title: str
    content: str
    answer: str


class AssignmentSubmissionCreate(BaseModel):
    student_id: str
    assignment_id: int

class QuizSubmissionCreate(BaseModel):
    quiz_id: int
    student_id: str
    answers: dict[int, int]  # e.g. {0: 2, 1: 0}

class QuizCreate(BaseModel):
    title: str
    content: List[Dict]  # List of questions, each with question, options, correct index
    answer_key: Dict[str, int]  # e.g. { "0": 2, "1": 0 }
    instructor_id: str
    course_id: int
    start_time: Optional[datetime]
    end_time: Optional[datetime]

class GradeOut(BaseModel):
    id: int
    course_id: int
    score: float
    feedback: Optional[str]
    assignment_id: Optional[int]
    quiz_id: Optional[int]

    class Config:
        orm_mode = True


class QuestionOut(BaseModel):
    id: int
    text: str
    options: List[str]
    correct_option: Optional[int] = None  # Only shown to teachers

    class Config:
        from_attributes = True

class QuizOut(BaseModel):
    id: int
    title: str
    course_id: int
    start_time: datetime  # ✅ instead of str
    end_time: datetime    # ✅ instead of str
    duration: int
    questions: List[QuestionOut]

    class Config:
        from_attributes = True

class CourseMaterialOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    course_id: int

    class Config:
        orm_mode = True

class QuizSummary(BaseModel):
    id: int
    title: str
    description: Optional[str] = None # Include if your model has it

    class Config:
        orm_mode = True