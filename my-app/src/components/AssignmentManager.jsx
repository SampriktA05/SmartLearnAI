import { useState } from "react";
import API from "../utils/api";

export default function AssignmentManager({ courseId: propCourseId }) {
  const [courseId, setCourseId] = useState(propCourseId || "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const instructorId = localStorage.getItem("user_id");

  const handleCreate = () => {
    if (!courseId || !title || !dueDate || !instructorId) {
      setStatus({ type: "error", message: "Please fill all required fields." });
      return;
    }

    setLoading(true);
    const payload = {
      course_id: parseInt(courseId),
      instructor_id: instructorId,
      title,
      description,
      due_date: new Date(dueDate).toISOString(),
    };

    API.post("/assignments/", payload)
      .then(() => {
        setStatus({ type: "success", message: "Assignment created successfully!" });
        setTitle("");
        setDescription("");
        setDueDate("");
        if (!propCourseId) setCourseId("");
      })
      .catch((err) => {
        console.error("Assignment creation failed:", err.response?.data || err.message);
        setStatus({ type: "error", message: "Failed to create assignment. Please try again." });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const clearForm = () => {
    setTitle("");
    setDescription("");
    setDueDate("");
    if (!propCourseId) setCourseId("");
    setStatus(null);
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-2xl mb-4">
          <span className="text-2xl">📘</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Create New Assignment</h2>
        <p className="text-gray-600">Set up assignments for your students with detailed instructions and deadlines.</p>
      </div>

      {/* Status Message */}
      {status && (
        <div className={`mb-6 p-4 rounded-xl border ${
          status.type === 'success' 
            ? 'bg-green-50 border-green-200 text-green-800' 
            : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          <div className="flex items-center">
            <span className="text-lg mr-2">{status.type === 'success' ? '✅' : '❌'}</span>
            <span className="font-medium">{status.message}</span>
          </div>
        </div>
      )}

      {/* Form */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-6">
        {/* Course ID - Only show if not passed as prop */}
        {!propCourseId && (
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Course ID <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Enter course ID (e.g., 12345)"
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50/50"
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <span className="text-gray-400">🎯</span>
              </div>
            </div>
          </div>
        )}

        {/* Assignment Title */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Assignment Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            placeholder="Enter assignment title (e.g., 'Midterm Project')"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50/50"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Description
          </label>
          <textarea
            placeholder="Provide detailed instructions and requirements for the assignment..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="4"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50/50 resize-none"
          />
        </div>

        {/* Due Date */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Due Date & Time <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type="datetime-local"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50/50"
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <span className="text-gray-400">📅</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <button
            onClick={handleCreate}
            disabled={loading}
            className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-3 px-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Creating...</span>
              </>
            ) : (
              <>
                <span>➕</span>
                <span>Create Assignment</span>
              </>
            )}
          </button>
          
          <button
            onClick={clearForm}
            className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-all duration-200 flex items-center justify-center space-x-2"
          >
            <span>🗑️</span>
            <span>Clear</span>
          </button>
        </div>

        {/* Form Tips */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mt-6">
          <h4 className="font-semibold text-blue-800 mb-2 flex items-center">
            <span className="text-lg mr-2">💡</span>
            Tips for creating effective assignments:
          </h4>
          <ul className="text-blue-700 text-sm space-y-1">
            <li>• Provide clear, detailed instructions</li>
            <li>• Set realistic deadlines</li>
            <li>• Include grading criteria if possible</li>
            <li>• Specify submission requirements</li>
          </ul>
        </div>
      </div>

      {/* Instructor Info */}
      <div className="mt-6 text-center">
        <p className="text-sm text-gray-500">
          Instructor ID: <span className="font-mono bg-gray-100 px-2 py-1 rounded">{instructorId}</span>
        </p>
      </div>
    </div>
  );
}