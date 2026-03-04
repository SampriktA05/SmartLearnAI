import { useState } from "react";
import AssignmentManager from "../components/AssignmentManager";
import MaterialManager from "../components/MaterialManager";
import QuizManager from "../components/QuizManager";
import GradeSubmit from "../components/GradeSubmit";
import AnnouncementManager from "../components/AnnouncementManager";
import CalendarManager from "../components/CalendarManager";

export default function TeacherDashboard() {
  const [activeModule, setActiveModule] = useState("assignments");
  const [courseId, setCourseId] = useState("");

  const instructorId = localStorage.getItem("user_id");

  const modules = [
    { 
      key: "assignments", 
      label: "Assignments", 
      icon: "📘", 
      description: "Create and manage assignments",
      color: "from-blue-500 to-cyan-500",
      bgColor: "bg-blue-50",
      iconBg: "bg-blue-100"
    },
    { 
      key: "materials", 
      label: "Materials", 
      icon: "📁", 
      description: "Upload course materials",
      color: "from-green-500 to-emerald-500",
      bgColor: "bg-green-50",
      iconBg: "bg-green-100"
    },
    { 
      key: "quizzes", 
      label: "Quizzes", 
      icon: "🧠", 
      description: "Create and manage quizzes",
      color: "from-orange-500 to-amber-500",
      bgColor: "bg-orange-50",
      iconBg: "bg-orange-100"
    },
    { 
      key: "grades", 
      label: "Gradebook", 
      icon: "📊", 
      description: "View student grades",
      color: "from-purple-500 to-indigo-500",
      bgColor: "bg-purple-50",
      iconBg: "bg-purple-100"
    },
    { 
      key: "submit-grade", 
      label: "Submit Grade", 
      icon: "📝", 
      description: "Submit individual grades",
      color: "from-pink-500 to-rose-500",
      bgColor: "bg-pink-50",
      iconBg: "bg-pink-100"
    },
    { 
      key: "announcements", 
      label: "Announcements", 
      icon: "📢", 
      description: "Post course announcements",
      color: "from-teal-500 to-cyan-500",
      bgColor: "bg-teal-50",
      iconBg: "bg-teal-100"
    },
    { 
      key: "calendar", 
      label: "Calendar", 
      icon: "🗓️", 
      description: "Manage course schedule",
      color: "from-violet-500 to-purple-500",
      bgColor: "bg-violet-50",
      iconBg: "bg-violet-100"
    },
  ];

  const renderActiveModule = () => {
    switch (activeModule) {
      case "assignments": return <AssignmentManager courseId={courseId} />;
      case "materials": return <MaterialManager courseId={courseId} />;
      case "quizzes": return <QuizManager instructorId={instructorId} courseId={courseId} />;
      case "submit-grade": return <GradeSubmit courseId={courseId} />;
      case "grades": return <GradeSubmit courseId={courseId} />;
      case "announcements": return <AnnouncementManager courseId={courseId} />;
      case "calendar": return <CalendarManager courseId={courseId} />;
      default: return <AssignmentManager courseId={courseId} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/60 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="text-center lg:text-left">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-2">
                👩‍🏫 Educator Dashboard
              </h1>
              <p className="text-gray-600 text-sm">Comprehensive course management platform</p>
            </div>
            
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative group">
                <input
                  type="text"
                  placeholder="Enter Course ID..."
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-64 transition-all duration-300 bg-white/90 backdrop-blur-sm shadow-sm group-hover:shadow-md"
                />
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                  <span className="text-gray-400 text-lg">🎯</span>
                </div>
              </div>
              
              <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-sm">
                ID: {instructorId}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {!courseId ? (
          // Welcome State - No Course Selected
          <div className="text-center py-16">
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-sm border border-gray-200/60 p-12 max-w-2xl mx-auto">
              <div className="text-6xl mb-6">👋</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Welcome to Your Dashboard</h2>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                Enter a Course ID above to start managing your course materials, assignments, and student progress.
              </p>
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 border border-gray-200/60">
                <h3 className="font-semibold text-gray-800 mb-3">Quick Tips:</h3>
                <ul className="text-sm text-gray-600 space-y-2 text-left max-w-xs mx-auto">
                  <li>• Enter your course ID to access all features</li>
                  <li>• Manage assignments and quizzes</li>
                  <li>• Track student progress and grades</li>
                  <li>• Post announcements and updates</li>
                </ul>
              </div>
            </div>
          </div>
        ) : (
          // Dashboard with Course Selected
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
            {/* Module Navigation */}
            <div className="xl:col-span-1">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-200/60 p-6 sticky top-6">
                <h3 className="font-bold text-gray-800 mb-4 text-lg">Course Tools</h3>
                <div className="space-y-2">
                  {modules.map((module) => (
                    <button
                      key={module.key}
                      onClick={() => setActiveModule(module.key)}
                      className={`w-full text-left p-4 rounded-xl transition-all duration-300 group ${
                        activeModule === module.key
                          ? `bg-gradient-to-r ${module.color} text-white shadow-lg transform scale-105`
                          : `hover:bg-white hover:shadow-md border border-transparent hover:border-gray-200 ${module.bgColor}`
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${
                          activeModule === module.key ? 'bg-white/20' : module.iconBg
                        }`}>
                          <span className="text-lg">{module.icon}</span>
                        </div>
                        <div className="flex-1">
                          <div className={`font-semibold ${
                            activeModule === module.key ? 'text-white' : 'text-gray-800'
                          }`}>
                            {module.label}
                          </div>
                          <div className={`text-xs ${
                            activeModule === module.key ? 'text-white/80' : 'text-gray-600'
                          }`}>
                            {module.description}
                          </div>
                        </div>
                        {activeModule === module.key && (
                          <div className="text-white">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>

                {/* Course Info */}
                <div className="mt-6 pt-6 border-t border-gray-200/60">
                  <div className="text-center">
                    <div className="text-sm font-semibold text-gray-600 mb-2">Active Course</div>
                    <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-3 py-2 rounded-lg font-mono text-sm">
                      {courseId}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Active Module Content */}
            <div className="xl:col-span-3">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-200/60 overflow-hidden">
                <div className="p-8">
                  {renderActiveModule()}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer Stats */}
        <div className="mt-8 bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-200/60 p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="p-4">
              <div className="text-2xl font-bold text-blue-600 mb-1">7</div>
              <div className="text-gray-600 text-sm">Teaching Tools</div>
            </div>
            <div className="p-4">
              <div className="text-2xl font-bold text-green-600 mb-1">24/7</div>
              <div className="text-gray-600 text-sm">Access</div>
            </div>
            <div className="p-4">
              <div className="text-2xl font-bold text-purple-600 mb-1">Real-time</div>
              <div className="text-gray-600 text-sm">Updates</div>
            </div>
            <div className="p-4">
              <div className="text-2xl font-bold text-orange-600 mb-1">Secure</div>
              <div className="text-gray-600 text-sm">Platform</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}