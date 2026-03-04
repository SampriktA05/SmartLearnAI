import { useEffect, useState } from "react";
import { getAvailableQuizzes } from "../utils/api";

export default function AvailableQuizzes({ studentId, onStartQuiz }) {
  const [quizzes, setQuizzes] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAvailableQuizzes(studentId)
      .then((res) => {
        const data = res.data;
        if (Array.isArray(data)) {
          setQuizzes(data);
        } else {
          console.error("Expected array but got:", data);
          setError("Invalid quiz data format.");
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch quizzes:", err);
        setError("Failed to load quizzes.");
        setLoading(false);
      });
  }, [studentId]);

  // Format duration to minutes and seconds
  const formatDuration = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    if (minutes === 0) {
      return `${remainingSeconds} sec`;
    }
    return `${minutes}m ${remainingSeconds}s`;
  };

  // Loading State
  if (loading) return (
    <div className="space-y-4">
      {[1, 2, 3].map((item) => (
        <div key={item} className="animate-pulse">
          <div className="bg-gray-200 rounded-xl h-28"></div>
        </div>
      ))}
    </div>
  );

  // Error State
  if (error) return (
    <div className="text-center py-6">
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
        <div className="text-red-500 text-4xl mb-3">⚠️</div>
        <h3 className="text-lg font-semibold text-red-800 mb-2">Unable to Load Quizzes</h3>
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
  if (quizzes.length === 0) return (
    <div className="text-center py-8">
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-2xl p-8">
        <div className="text-gray-400 text-5xl mb-4">📝</div>
        <h3 className="text-lg font-semibold text-gray-700 mb-2">No Quizzes Available</h3>
        <p className="text-gray-500 text-sm">Check back later for new quizzes!</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      {quizzes.map((quiz, index) => (
        <div 
          key={quiz.id} 
          className="group bg-gradient-to-br from-white to-gray-50 border border-gray-200 rounded-2xl p-6 hover:shadow-lg hover:border-green-200 transition-all duration-300"
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              {/* Quiz Title */}
              <h4 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-green-700 transition-colors">
                {quiz.title}
              </h4>
              
              {/* Course Name */}
              <div className="flex items-center text-sm text-gray-600 mb-2">
                <svg className="w-4 h-4 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                <span>{quiz.course_name}</span>
              </div>

              {/* Duration */}
              <div className="flex items-center text-sm text-gray-600">
                <svg className="w-4 h-4 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{formatDuration(quiz.duration)}</span>
              </div>
            </div>

            {/* Question Count Badge */}
            {quiz.question_count && (
              <div className="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full ml-4 flex-shrink-0">
                {quiz.question_count} Qs
              </div>
            )}
          </div>

          {/* Start Quiz Button */}
          <button
            onClick={() => {
              console.log("🚀 Start Quiz clicked for ID:", quiz.id);
              if (typeof onStartQuiz === "function") {
                onStartQuiz(quiz.id);
              } else {
                console.warn("⚠️ onStartQuiz is not a function");
              }
            }}
            className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3 px-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 transform hover:scale-105 group-hover:shadow-lg flex items-center justify-center space-x-2"
          >
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Start Quiz</span>
          </button>

          {/* Hover effect overlay */}
          <div className="absolute inset-0 bg-green-500/0 group-hover:bg-green-500/5 rounded-2xl transition-colors duration-300 pointer-events-none"></div>
        </div>
      ))}
    </div>
  );
}