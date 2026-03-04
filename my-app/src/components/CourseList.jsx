import { useEffect, useState } from "react";
import API from "../utils/api";

export default function CourseList({ studentId, onSelectCourse }) {
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!studentId) return;

    API.get("/courses/", { params: { student_id: studentId } })
      .then((res) => {
        setCourses(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("❌ Failed to load courses:", err);
        setError("Could not load enrolled courses.");
        setLoading(false);
      });
  }, [studentId]);

  // Loading State
  if (loading) return (
    <div className="space-y-4">
      {[1, 2, 3].map((item) => (
        <div key={item} className="animate-pulse">
          <div className="bg-gray-200 rounded-xl h-24"></div>
        </div>
      ))}
    </div>
  );

  // Error State
  if (error) return (
    <div className="text-center py-8">
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 max-w-md mx-auto">
        <div className="text-red-500 text-4xl mb-3">⚠️</div>
        <h3 className="text-lg font-semibold text-red-800 mb-2">Unable to Load Courses</h3>
        <p className="text-red-600 text-sm">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-4 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm transition-colors duration-200"
        >
          Try Again
        </button>
      </div>
    </div>
  );

  // Empty State
  if (courses.length === 0) return (
    <div className="text-center py-8">
      <div className="bg-gray-50 border border-gray-200 rounded-2xl p-8 max-w-md mx-auto">
        <div className="text-gray-400 text-5xl mb-4">📚</div>
        <h3 className="text-lg font-semibold text-gray-700 mb-2">No Courses Found</h3>
        <p className="text-gray-500 text-sm">You are not enrolled in any courses yet.</p>
      </div>
    </div>
  );

  // Course Colors for variety
  const courseColors = [
    { bg: 'bg-gradient-to-br from-purple-500 to-purple-600', hover: 'hover:from-purple-600 hover:to-purple-700' },
    { bg: 'bg-gradient-to-br from-blue-500 to-blue-600', hover: 'hover:from-blue-600 hover:to-blue-700' },
    { bg: 'bg-gradient-to-br from-green-500 to-green-600', hover: 'hover:from-green-600 hover:to-green-700' },
    { bg: 'bg-gradient-to-br from-orange-500 to-orange-600', hover: 'hover:from-orange-600 hover:to-orange-700' },
    { bg: 'bg-gradient-to-br from-pink-500 to-pink-600', hover: 'hover:from-pink-600 hover:to-pink-700' },
    { bg: 'bg-gradient-to-br from-indigo-500 to-indigo-600', hover: 'hover:from-indigo-600 hover:to-indigo-700' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {courses.map((course, index) => {
        const color = courseColors[index % courseColors.length];
        return (
          <div
            key={course.id}
            onClick={() => onSelectCourse(course.id)}
            className={`group relative overflow-hidden rounded-2xl shadow-sm border border-gray-100 cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105`}
          >
            {/* Gradient Background */}
            <div className={`absolute inset-0 ${color.bg} ${color.hover} transition-all duration-300 opacity-90 group-hover:opacity-100`}></div>
            
            {/* Content */}
            <div className="relative z-10 p-6 text-white">
              {/* Course Icon and Code */}
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                  <span className="text-lg">📖</span>
                </div>
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full backdrop-blur-sm">
                  {course.code || `CRS${course.id}`}
                </span>
              </div>

              {/* Course Name */}
              <h4 className="text-lg font-bold mb-3 line-clamp-2 group-hover:text-white/95">
                {course.name}
              </h4>

              {/* Course Description */}
              <p className="text-white/80 text-sm line-clamp-3 group-hover:text-white/90">
                {course.description || "No description available"}
              </p>
            </div>

            {/* Hover Effect Overlay */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300"></div>
          </div>
        );
      })}
    </div>
  );
}