from sqlalchemy.orm import relationship
from database import Base
from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Float, LargeBinary, Text, ARRAY
from datetime import datetime
from sqlalchemy import JSON


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, unique=True, index=True)  # e.g. T001, S002
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True)
    password = Column(String, nullable=False)
    role = Column(String, nullable=False)  # "teacher" or "student"

    courses = relationship("Course", back_populates="teacher")
    assignments = relationship("Assignment", back_populates="instructor")
    quizzes = relationship("Quiz", back_populates="instructor")
    enrollments = relationship("Enrollment", back_populates="student")
    calendar_events = relationship("CalendarEvent", back_populates="user")
    materials = relationship("CourseMaterial", back_populates="instructor")
    grades = relationship("Grade", back_populates="student")

class Course(Base):
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    description = Column(String)
    instructor_id = Column(String, ForeignKey("users.user_id"))

    teacher = relationship("User", back_populates="courses")
    quizzes = relationship("Quiz", back_populates="course")
    assignments = relationship("Assignment", back_populates="course")
    enrollments = relationship("Enrollment", back_populates="course")
    materials = relationship("CourseMaterial", back_populates="course")
    announcements = relationship("Announcement", back_populates="course")
    grades = relationship("Grade", back_populates="course")

class Enrollment(Base):
    __tablename__ = "enrollments"

    id = Column(Integer, primary_key=True)
    student_id = Column(String, ForeignKey("users.user_id"))
    course_id = Column(Integer, ForeignKey("courses.id"))

    student = relationship("User", back_populates="enrollments")
    course = relationship("Course", back_populates="enrollments")

class Assignment(Base):
    __tablename__ = "assignments"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String)
    due_date = Column(String)
    course_id = Column(Integer, ForeignKey("courses.id"))
    instructor_id = Column(String, ForeignKey("users.user_id"))

    course = relationship("Course", back_populates="assignments")
    instructor = relationship("User", back_populates="assignments")
    grades = relationship("Grade", back_populates="assignment")
    


class Quiz(Base):
    __tablename__ = "quizzes"

    id = Column(Integer, primary_key=True, index=True)
    instructor_id = Column(String, ForeignKey("users.user_id"))
    course_id = Column(Integer, ForeignKey("courses.id"))
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    answer_key = Column(Text, nullable=True)
    start_time = Column(DateTime, nullable=True)
    end_time = Column(DateTime, nullable=True)
    duration = Column(Integer)

    instructor = relationship("User", back_populates="quizzes")
    course = relationship("Course", back_populates="quizzes")
    grades = relationship("Grade", back_populates="quiz")
    questions = relationship("Question", back_populates="quiz", cascade="all, delete")


class CourseMaterial(Base):
    __tablename__ = "course_materials"

    id = Column(Integer, primary_key=True)
    title = Column(String)
    description = Column(String)
    filename = Column(String)
    content = Column(LargeBinary)
    course_id = Column(Integer, ForeignKey("courses.id"))
    instructor_id = Column(String, ForeignKey("users.user_id"))

    course = relationship("Course", back_populates="materials")
    instructor = relationship("User", back_populates="materials")

class CalendarEvent(Base):
    __tablename__ = "calendar_events"

    id = Column(Integer, primary_key=True)
    title = Column(String)
    date = Column(DateTime)
    user_id = Column(String, ForeignKey("users.user_id"))

    user = relationship("User", back_populates="calendar_events")

class Announcement(Base):
    __tablename__ = "announcements"

    id = Column(Integer, primary_key=True)
    course_id = Column(Integer, ForeignKey("courses.id"))
    title = Column(String)
    message = Column(String)
    posted_at = Column(DateTime, default=datetime.utcnow)

    course = relationship("Course", back_populates="announcements")

class AssignmentSubmission(Base):
    __tablename__ = "assignment_submissions"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(String, ForeignKey("users.user_id"))
    assignment_id = Column(Integer, ForeignKey("assignments.id"))
    filename = Column(String, nullable=False)
    content = Column(LargeBinary, nullable=False)
    submitted_at = Column(DateTime, default=datetime.utcnow)

    student = relationship("User", backref="submissions")
    assignment = relationship("Assignment", backref="submissions")

class QuizSubmission(Base):
    __tablename__ = "quiz_submissions"

    id = Column(Integer, primary_key=True, index=True)
    quiz_id = Column(Integer, ForeignKey("quizzes.id"))
    student_id = Column(String, ForeignKey("users.user_id"))
    submitted_at = Column(DateTime, default=datetime.utcnow)
    answers = Column(Text, nullable=False)  # JSON string: { "0": 2, "1": 0 }

    quiz = relationship("Quiz", backref="submissions")
    student = relationship("User", backref="quiz_submissions")


class Grade(Base):
    __tablename__ = "grades"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(String, ForeignKey("users.user_id"))
    course_id = Column(Integer, ForeignKey("courses.id"))
    assignment_id = Column(Integer, ForeignKey("assignments.id"), nullable=True)
    quiz_id = Column(Integer, ForeignKey("quizzes.id"), nullable=True)
    score = Column(Float, nullable=False)
    feedback = Column(Text, nullable=True)

    student = relationship("User", back_populates="grades")
    course = relationship("Course", back_populates="grades")
    assignment = relationship("Assignment", back_populates="grades")  # ✅ Add this
    quiz = relationship("Quiz", back_populates="grades")              # ✅ Add this

class Question(Base):
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)
    quiz_id = Column(Integer, ForeignKey("quizzes.id", ondelete="CASCADE"))
    text = Column(String, nullable=False)
    options = Column(JSON, nullable=False)
    correct_option = Column(Integer, nullable=True)
    type = Column(String, nullable=False)

    quiz = relationship("Quiz", back_populates="questions")