import { useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

import CourseList from "../components/CourseList";
import AssignmentList from "../components/AssignmentList";
import AvailableQuizzes from "../components/AvailableQuizzes";
import GradeViewer from "../components/GradeViewer";

export default function StudentHome() {
  const location = useLocation();
  const navigate = useNavigate();
  const studentId = location.state?.studentId || localStorage.getItem("user_id");

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (studentId) setLoading(false);
  }, [studentId]);

  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-gray-600 text-lg font-medium">Loading your dashboard...</p>
      </div>
    </div>
  );

  if (!studentId) return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md text-center">
        <div className="text-red-500 text-5xl mb-4">🔒</div>
        <h3 className="text-2xl font-bold text-gray-800 mb-3">Authentication Required</h3>
        <p className="text-gray-600 mb-6">Missing student ID. Please log in again to access your dashboard.</p>
        <button 
          onClick={() => navigate("/login")}
          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl transition-colors duration-200 font-semibold w-full"
        >
          Go to Login
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
                🎓 Student Dashboard
              </h1>
              <p className="text-gray-600">Welcome back! Here's your academic overview</p>
            </div>
            <div className="bg-purple-100 text-purple-800 px-4 py-2 rounded-full text-sm font-semibold">
              Student ID: {studentId}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Left Column */}
          <div className="space-y-8">
            {/* Enrolled Courses */}
            <section className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all duration-300">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-purple-100 rounded-xl">
                  <span className="text-2xl text-purple-600">📚</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Enrolled Courses</h3>
                  <p className="text-gray-600 text-sm">Your current course enrollments</p>
                </div>
              </div>
              <CourseList
                studentId={studentId}
                onSelectCourse={(courseId) =>
                  navigate(`/dashboard/student/course/${courseId}`)
                }
              />
            </section>

            {/* Grades */}
            <section className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all duration-300">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-green-100 rounded-xl">
                  <span className="text-2xl text-green-600">📊</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Academic Performance</h3>
                  <p className="text-gray-600 text-sm">Your grades and progress</p>
                </div>
              </div>
              <GradeViewer studentId={studentId} />
            </section>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Assignments */}
            <section className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all duration-300">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-blue-100 rounded-xl">
                  <span className="text-2xl text-blue-600">📝</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Assignments</h3>
                  <p className="text-gray-600 text-sm">Pending and upcoming tasks</p>
                </div>
              </div>
              <AssignmentList studentId={studentId} />
            </section>

            {/* Quizzes */}
            <section className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-all duration-300">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-orange-100 rounded-xl">
                  <span className="text-2xl text-orange-600">🎯</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Available Quizzes</h3>
                  <p className="text-gray-600 text-sm">Tests ready for completion</p>
                </div>
              </div>
              <AvailableQuizzes
                studentId={studentId}
                onStartQuiz={(quizId) =>
                  navigate(`/dashboard/student/quiz/${quizId}`)
                }
              />
            </section>
          </div>
        </div>

        {/* Quick Stats Footer */}
        <div className="mt-12 bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-2xl font-bold text-purple-600 mb-1">12+</div>
              <div className="text-gray-600 text-sm">Courses Available</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600 mb-1">24/7</div>
              <div className="text-gray-600 text-sm">Access</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600 mb-1">100%</div>
              <div className="text-gray-600 text-sm">Digital</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600 mb-1">∞</div>
              <div className="text-gray-600 text-sm">Progress</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}