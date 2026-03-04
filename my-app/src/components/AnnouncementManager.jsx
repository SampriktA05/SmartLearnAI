import { useState } from "react";
import API from "../utils/api";

export default function AnnouncementManager() {
  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const handlePost = async () => {
    if (!courseId || !title || !message) {
      setStatus({ type: "error", message: "Please fill all required fields." });
      return;
    }

    setLoading(true);
    const payload = {
      course_id: parseInt(courseId),
      title,
      message,
    };

    try {
      await API.post("/announcements/", payload);
      setStatus({ 
        type: "success", 
        message: "Announcement posted successfully!" 
      });
      // Clear form
      setCourseId("");
      setTitle("");
      setMessage("");
    } catch (err) {
      console.error("Announcement post failed:", err.response?.data || err.message);
      setStatus({ 
        type: "error", 
        message: "Failed to post announcement. Please try again." 
      });
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setCourseId("");
    setTitle("");
    setMessage("");
    setStatus(null);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl mb-4">
          <span className="text-2xl text-white">📢</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Create Announcement</h2>
        <p className="text-gray-600">Share important updates with your students</p>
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
        {/* Course ID */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Course ID *
          </label>
          <input
            type="text"
            placeholder="Enter course ID"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200 bg-gray-50/50"
          />
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Announcement Title *
          </label>
          <input
            type="text"
            placeholder="Enter a clear and concise title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200 bg-gray-50/50"
          />
        </div>

        {/* Message */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Message *
          </label>
          <textarea
            placeholder="Write your announcement message here... Be clear and informative."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows="6"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all duration-200 bg-gray-50/50 resize-none"
          />
          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-gray-500">
              Character count: {message.length}
            </span>
            <span className="text-xs text-gray-500">
              Recommended: 50-500 characters
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
          <button
            onClick={handlePost}
            disabled={loading || !courseId || !title || !message}
            className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold py-3 px-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Posting...</span>
              </>
            ) : (
              <>
                <span>📢</span>
                <span>Post Announcement</span>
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

      {/* Best Practices Card */}
      <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <div className="text-orange-500 text-lg">💡</div>
          <div>
            <h4 className="font-semibold text-orange-800 mb-2">Announcement Best Practices</h4>
            <ul className="text-sm text-orange-700 space-y-1">
              <li>• <strong>Be concise</strong> - Get straight to the point</li>
              <li>• <strong>Use clear titles</strong> - Help students quickly understand the topic</li>
              <li>• <strong>Include deadlines</strong> - When relevant, mention due dates</li>
              <li>• <strong>Provide context</strong> - Explain why the announcement matters</li>
              <li>• <strong>Check formatting</strong> - Use paragraphs and bullet points for readability</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Preview Card (when there's content) */}
      {(title || message) && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
          <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <span>👁️</span>
            Announcement Preview
          </h4>
          <div className="space-y-3">
            {title && (
              <div>
                <h5 className="font-medium text-gray-700 mb-1">Title:</h5>
                <p className="text-gray-900 font-semibold">{title}</p>
              </div>
            )}
            {message && (
              <div>
                <h5 className="font-medium text-gray-700 mb-1">Message:</h5>
                <p className="text-gray-900 whitespace-pre-wrap">{message}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}