import { useState } from "react";
import API from "../utils/api";

export default function GradeSubmit({ courseId }) {
  const [studentId, setStudentId] = useState("");
  const [assignmentId, setAssignmentId] = useState("");
  const [quizId, setQuizId] = useState("");
  const [score, setScore] = useState("");
  const [feedback, setFeedback] = useState("");
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!studentId || !score) {
      setStatus({ type: "error", message: "Please fill in Student ID and Score." });
      return;
    }

    setLoading(true);
    const payload = {
      student_id: studentId,
      course_id: courseId,
      assignment_id: assignmentId ? parseInt(assignmentId) : null,
      quiz_id: quizId ? parseInt(quizId) : null,
      score: parseFloat(score),
      feedback,
    };

    try {
      const res = await API.post("/grades/", payload);
      setStatus({ 
        type: "success", 
        message: `Grade submitted successfully! Grade ID: ${res.data.grade_id}` 
      });
      // Clear form
      setStudentId("");
      setAssignmentId("");
      setQuizId("");
      setScore("");
      setFeedback("");
    } catch (err) {
      console.error("Grade submission failed:", err);
      setStatus({ 
        type: "error", 
        message: "Failed to submit grade. Please try again." 
      });
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setStudentId("");
    setAssignmentId("");
    setQuizId("");
    setScore("");
    setFeedback("");
    setStatus(null);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mb-4">
          <span className="text-2xl text-white">📝</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Submit Grade</h2>
        <p className="text-gray-600">Enter student grade information</p>
      </div>

      {/* Status Message */}
      {status && (
        <div className={`rounded-xl p-4 border ${
          status.type === 'success' 
            ? 'bg-green-50 border-green-200 text-green-800' 
            : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          <div className="flex items-center">
            <span className="text-lg mr-2">
              {status.type === 'success' ? '✅' : '❌'}
            </span>
            <span>{status.message}</span>
          </div>
        </div>
      )}

      {/* Form */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-6">
        {/* Required Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Student ID *
            </label>
            <input
              type="text"
              placeholder="Enter student ID"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50/50"
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Score *
            </label>
            <input
              type="number"
              placeholder="Enter score (0-100)"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              min="0"
              max="100"
              step="0.1"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50/50"
            />
          </div>
        </div>

        {/* Optional Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Assignment ID
              <span className="text-gray-400 font-normal ml-1">(optional)</span>
            </label>
            <input
              type="number"
              placeholder="Assignment ID"
              value={assignmentId}
              onChange={(e) => setAssignmentId(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50/50"
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Quiz ID
              <span className="text-gray-400 font-normal ml-1">(optional)</span>
            </label>
            <input
              type="number"
              placeholder="Quiz ID"
              value={quizId}
              onChange={(e) => setQuizId(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50/50"
            />
          </div>
        </div>

        {/* Feedback */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Feedback
            <span className="text-gray-400 font-normal ml-1">(optional)</span>
          </label>
          <textarea
            placeholder="Enter feedback for the student..."
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            rows="4"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50/50 resize-none"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
          <button
            onClick={handleSubmit}
            disabled={loading || !studentId || !score}
            className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-3 px-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <span>📤</span>
                <span>Submit Grade</span>
              </>
            )}
          </button>
          
          <button
            onClick={clearForm}
            disabled={loading}
            className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <span>🗑️</span>
            <span>Clear Form</span>
          </button>
        </div>

        {/* Form Help Text */}
        <div className="text-center">
          <p className="text-sm text-gray-500">
            Fields marked with * are required
          </p>
        </div>
      </div>

      {/* Info Card */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <div className="text-blue-500 text-lg">💡</div>
          <div>
            <h4 className="font-semibold text-blue-800 mb-1">Grade Submission Tips</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Score should be between 0 and 100</li>
              <li>• Provide assignment or quiz ID to link the grade</li>
              <li>• Feedback helps students understand their performance</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}