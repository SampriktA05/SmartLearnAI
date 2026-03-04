from pymongo.mongo_client import MongoClient
from pymongo.server_api import ServerApi
from pydantic import BaseModel, EmailStr
from typing import List, Optional, Any
import os 
from dotenv import load_dotenv 

uri = os.getenv("database")

# Create a new client and connect to the server
client = MongoClient(uri, server_api=ServerApi('1'))

# Send a ping to confirm a successful connection
try:
    client.admin.command('ping')
    print("Pinged your deployment. You successfully connected to MongoDB!")
except Exception as e:
    print(e)
# app/database.py
from dotenv import load_dotenv
import os
from pymongo import MongoClient

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "smartlearn_ai")

client = MongoClient(MONGO_URI)
db = client[DB_NAME]

students_col = db["students"]
instructors_col = db["instructors"]
courses_col = db["courses"]
materials_col = db["materials"]
quizzes_col = db["quizzes"]
results_col = db["results"]
progress_col = db["progress"]

# app/schemas.py


class RegisterUser(BaseModel):
    name: str
    email: EmailStr
    password: str

class LoginUser(BaseModel):
    email: EmailStr
    password: str

class CourseCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    instructor_email: EmailStr

class MCQ(BaseModel):
    question: str
    options: List[str]
    correct: int

class QuizCreateResponse(BaseModel):
    source_file: str
    mcqs: List[Any]  # raw parsed MCQs
