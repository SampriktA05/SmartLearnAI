import sys
import os
sys.path.append(os.path.dirname(__file__))

from fastapi import FastAPI
from database import Base, engine
from models import User, Course, Enrollment, Assignment, CourseMaterial, Grade, Announcement, CalendarEvent
from routers import users, courses, enrollments, assignments, materials, grades, announcements, calendar, generator
from routers import auth 
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI()

Base.metadata.create_all(bind=engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # or ["http://localhost:5173"] for stricter control
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router)
app.include_router(courses.router)
app.include_router(enrollments.router)
app.include_router(assignments.router)
app.include_router(materials.router)
app.include_router(grades.router)
app.include_router(announcements.router)
app.include_router(calendar.router)
app.include_router(auth.router)
app.include_router(generator.router)



