import { useLocation } from "react-router-dom";

export default function QuizResult() {
  const { state } = useLocation();
  
  if (!state) return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md text-center">
        <div className="text-red-500 text-6xl mb-4">⚠️</div>
        <h3 className="text-2xl font-bold text-gray-800 mb-3">Missing Result Data</h3>
        <p className="text-gray-600 mb-6">We couldn't retrieve your quiz results. Please try again.</p>
        <button 
          onClick={() => window.history.back()}
          className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl transition-colors duration-200 font-semibold"
        >
          Go Back
        </button>
      </div>
    </div>
  );

  const { score, correct, total, feedback } = state;

  // Determine score color and emoji
  const getScoreColor = (score) => {
    if (score >= 90) return { color: "text-green-600", bg: "bg-green-100", border: "border-green-200", emoji: "🎉" };
    if (score >= 80) return { color: "text-blue-600", bg: "bg-blue-100", border: "border-blue-200", emoji: "👍" };
    if (score >= 70) return { color: "text-yellow-600", bg: "bg-yellow-100", border: "border-yellow-200", emoji: "🙂" };
    if (score >= 60) return { color: "text-orange-600", bg: "bg-orange-100", border: "border-orange-200", emoji: "📚" };
    return { color: "text-red-600", bg: "bg-red-100", border: "border-red-200", emoji: "💪" };
  };

  const scoreInfo = getScoreColor(score);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm p-8 mb-6">
            <div className="text-6xl mb-4">🎯</div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent mb-4">
              Quiz Completed!
            </h1>
            <p className="text-gray-600 text-lg">Great job completing the quiz! Here's your performance summary.</p>
          </div>
        </div>

        {/* Main Results Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Score Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
            <div className={`w-20 h-20 ${scoreInfo.bg} ${scoreInfo.border} rounded-full flex items-center justify-center mx-auto mb-4`}>
              <span className="text-3xl">{scoreInfo.emoji}</span>
            </div>
            <h3 className="text-sm font-semibold text-gray-600 mb-2">SCORE</h3>
            <div className={`text-4xl font-bold ${scoreInfo.color} mb-2`}>
              {score}%
            </div>
            <p className="text-gray-500 text-sm">
              {correct} out of {total} correct
            </p>
          </div>

          {/* Correct Answers Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
            <div className="w-20 h-20 bg-blue-100 border border-blue-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">✅</span>
            </div>
            <h3 className="text-sm font-semibold text-gray-600 mb-2">CORRECT ANSWERS</h3>
            <div className="text-4xl font-bold text-blue-600 mb-2">
              {correct}
            </div>
            <p className="text-gray-500 text-sm">Total questions: {total}</p>
          </div>

          {/* Performance Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
            <div className="w-20 h-20 bg-purple-100 border border-purple-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">📊</span>
            </div>
            <h3 className="text-sm font-semibold text-gray-600 mb-2">PERFORMANCE</h3>
            <div className="text-2xl font-bold text-purple-600 mb-2 capitalize">
              {score >= 90 ? "Excellent" : score >= 80 ? "Great" : score >= 70 ? "Good" : score >= 60 ? "Average" : "Needs Improvement"}
            </div>
            <p className="text-gray-500 text-sm">Keep up the good work!</p>
          </div>
        </div>

        {/* Feedback Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100 p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Detailed Feedback</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Strengths */}
            <div className="bg-green-50 border border-green-200 rounded-xl p-6">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-lg">💪</span>
                </div>
                <h3 className="text-lg font-semibold text-green-800">Strengths</h3>
              </div>
              <p className="text-green-700 text-sm leading-relaxed">{feedback.strengths}</p>
            </div>

            {/* Focus Areas */}
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-6">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-lg">🎯</span>
                </div>
                <h3 className="text-lg font-semibold text-orange-800">Focus Areas</h3>
              </div>
              <p className="text-orange-700 text-sm leading-relaxed">{feedback.focus_areas}</p>
            </div>

            {/* Suggestions */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 md:col-span-2">
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-lg">💡</span>
                </div>
                <h3 className="text-lg font-semibold text-blue-800">Suggestions</h3>
              </div>
              <p className="text-blue-700 text-sm leading-relaxed">{feedback.suggestions}</p>
            </div>
          </div>

          {/* Motivational Message */}
          {feedback.message && (
            <div className="mt-6 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-6 text-center">
              <div className="text-3xl mb-3">🌟</div>
              <h3 className="text-lg font-semibold text-purple-800 mb-2">Keep Going!</h3>
              <p className="text-purple-700 text-sm">{feedback.message}</p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
          <button 
            onClick={() => window.history.back()}
            className="bg-gray-600 hover:bg-gray-700 text-white px-8 py-3 rounded-xl transition-colors duration-200 font-semibold flex items-center justify-center space-x-2"
          >
            <span>← Back to Quizzes</span>
          </button>
          <button 
            onClick={() => window.location.reload()}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl transition-colors duration-200 font-semibold flex items-center justify-center space-x-2"
          >
            <span>🔄 Review Again</span>
          </button>
        </div>
      </div>
    </div>
  );
}