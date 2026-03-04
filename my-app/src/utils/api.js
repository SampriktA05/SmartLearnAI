import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8000", // Update if your backend runs elsewhere
});

//
// 👤 Auth
//
export const loginUser = (credentials) =>
  API.post("/auth/login", credentials);

export const getUserProfile = (userId) =>
  API.get(`/users/${userId}`);

//
// 📚 Courses
//
export const getCourses = (studentId) =>
  API.get(`/courses/${studentId}`);

export const getTeacherCourses = (teacherId) =>
  API.get(`/courses/${teacherId}`);

//
// 📦 Materials
//
export const getMaterials = (courseId, studentId) =>
  API.get(`/materials/${courseId}`, { params: { student_id: studentId } });

export const uploadMaterial = (formData) =>
  API.post("/materials/upload", formData);

//
// 📝 Assignments
//
export const getStudentAssignments = (studentId) =>
  API.get(`/assignments/student/${studentId}`);

export const createAssignment = (data) =>
  API.post("/assignments/", data);

//
// 📊 Grades
//
export const getGrades = (studentId) =>
  API.get(`/grades/student/${studentId}`);

export const submitGrade = (data) =>
  API.post("/grades/", data);

//
// 🎯 Quizzes
//
export const getAvailableQuizzes = (studentId) =>
  API.get(`/quizzes/available/${studentId}`);

export const getQuizById = (quizId) =>
  API.get(`/quizzes/${quizId}`);

export const submitQuiz = (data) =>
  API.post("/quizzes/submit/", data);

export const createQuiz = (data) =>
  API.post("/quizzes/", data);

export const generateQuizFromPDF = (formData) =>
  API.post("/generate-quiz/", formData);

export const getQuizAnalytics = (quizId) =>
  API.get(`/quizzes/${quizId}/analytics`);

//
// 📢 Announcements
//
export const getAnnouncements = (courseId) =>
  API.get(`/announcements/${courseId}`);

export const createAnnouncement = (data) =>
  API.post("/announcements/", data);

//
// 🗓️ Calendar
//
export const getCalendarEvents = (studentId) =>
  API.get(`/calendar/${studentId}`);

export default API;