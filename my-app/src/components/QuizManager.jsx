import { useState, useEffect } from "react";
import API from "../utils/api";

export default function QuizManager({ instructorId, courseId: propCourseId }) {
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState(propCourseId || "");
  const [quizzes, setQuizzes] = useState([]);
  const [newQuiz, setNewQuiz] = useState({ title: "", duration: 30, questions: [] });
  const [file, setFile] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [status, setStatus] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [generatedQuiz, setGeneratedQuiz] = useState(null);
  const [activeTab, setActiveTab] = useState("manual");
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [selectedQuizId, setSelectedQuizId] = useState(null);
  const [quizSummaries, setQuizSummaries] = useState([]);

  useEffect(() => {
    if (!instructorId) return;
    
    setLoading(true);
    API.get("/courses", { params: { instructor_id: instructorId } })
      .then((res) => setCourses(res.data))
      .catch((err) => console.error("Failed to fetch courses:", err))
      .finally(() => setLoading(false));
  }, [instructorId]);

  useEffect(() => {
    if (!courseId) return;
    refreshQuizzes();
  }, [courseId]);

  const refreshQuizzes = () => {
    setLoading(true);
    API.get("/quizzes", { params: { course_id: courseId } })
      .then((res) => setQuizzes(res.data))
      .catch((err) => console.error("Failed to fetch quizzes:", err))
      .finally(() => setLoading(false));
  };

  // Get quiz summaries (list of quizzes with basic info)
  const fetchQuizSummaries = () => {
    if (!courseId) {
      setStatus({ type: "error", message: "Please select a course first." });
      return;
    }
    
    setLoading(true);
    API.get("/quizzes/summary", { params: { course_id: courseId } })
      .then((res) => {
        console.log("Quiz summaries response:", res.data);
        
        // Handle different response formats
        let summaries = [];
        if (Array.isArray(res.data)) {
          summaries = res.data;
        } else if (res.data.quizzes && Array.isArray(res.data.quizzes)) {
          summaries = res.data.quizzes;
        } else if (res.data.id && res.data.title) {
          summaries = [res.data];
        } else {
          summaries = res.data || [];
        }
        
        setQuizSummaries(summaries);
        setStatus({ type: "success", message: `Loaded ${summaries.length} quiz summaries` });
      })
      .catch((err) => {
        console.error("Failed to fetch quiz summaries:", err.response?.data || err.message);
        setStatus({ type: "error", message: "Failed to load quiz summaries. Please try again." });
        setQuizSummaries([]);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // Get analytics for specific quiz - UPDATED with correct endpoint
  const fetchQuizAnalytics = async (quizId) => {
    if (!quizId) {
      setStatus({ type: "error", message: "No quiz selected for analytics." });
      return;
    }
    
    setLoading(true);
    setSelectedQuizId(quizId);
    
    console.log("📊 Fetching analytics for quiz ID:", quizId);

    try {
      // Use the correct endpoint format: /quizzes/{quiz_id}/analytics
      const response = await API.get(`/quizzes/${quizId}/analytics`);
      
      console.log("✅ Analytics API Response:", response.data);
      setAnalytics(response.data);
      setStatus({ type: "success", message: "Analytics loaded successfully!" });
      
    } catch (err) {
      console.error("❌ Failed to fetch analytics:", err.response?.data || err.message);
      
      // If the endpoint returns empty data, show a helpful message
      if (err.response?.status === 200 && Object.keys(err.response.data).length === 0) {
        setStatus({ 
          type: "info", 
          message: "No analytics data available yet. Students need to complete the quiz first." 
        });
      } else {
        setStatus({ 
          type: "error", 
          message: "Failed to load analytics. Please try again later." 
        });
      }
      setAnalytics(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitManualQuiz = () => {
    if (!courseId || !newQuiz.title || !startTime || !endTime) {
      setStatus({ type: "error", message: "Please fill all required fields." });
      return;
    }
    if (new Date(startTime) >= new Date(endTime)) {
      setStatus({ type: "error", message: "End time must be after start time." });
      return;
    }
    if (newQuiz.questions.length === 0) {
      setStatus({ type: "error", message: "Please add at least one question." });
      return;
    }

    setGenerating(true);
    const payload = {
      ...newQuiz,
      course_id: parseInt(courseId),
      start_time: new Date(startTime).toISOString(),
      end_time: new Date(endTime).toISOString(),
    };

    API.post("/quizzes/", payload)
      .then(() => {
        setStatus({ type: "success", message: "Manual quiz created successfully!" });
        setNewQuiz({ title: "", duration: 30, questions: [] });
        setStartTime("");
        setEndTime("");
        refreshQuizzes();
        fetchQuizSummaries();
      })
      .catch((err) => {
        console.error("Manual quiz creation failed:", err.response?.data || err.message);
        setStatus({ type: "error", message: "Failed to create manual quiz." });
      })
      .finally(() => {
        setGenerating(false);
      });
  };

  const handleAddQuestion = () => {
    setNewQuiz((prev) => ({
      ...prev,
      questions: [...prev.questions, { text: "", options: ["", "", "", ""], correct_option: 0 }],
    }));
  };

  const handleRemoveQuestion = (index) => {
    setNewQuiz((prev) => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index),
    }));
  };

  const handleGenerateQuiz = async () => {
    if (!file || !newQuiz.title || !instructorId || !courseId || !startTime || !endTime) {
      setStatus({ type: "error", message: "Please fill all required fields and select a file." });
      return;
    }
    if (new Date(startTime) >= new Date(endTime)) {
      setStatus({ type: "error", message: "End time must be after start time." });
      return;
    }

    setGenerating(true);
    setStatus({ type: "info", message: "Generating quiz... This may take a moment." });

    const formData = new FormData();
    formData.append("file", file);
    formData.append("instructor_id", instructorId);
    formData.append("course_id", parseInt(courseId));
    formData.append("title", newQuiz.title);
    formData.append("prompt", prompt);
    formData.append("duration", newQuiz.duration);
    formData.append("start_time", new Date(startTime).toISOString());
    formData.append("end_time", new Date(endTime).toISOString());

    try {
      const response = await API.post("/generate-quiz/", formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 60000,
      });

      console.log("✅ Quiz generation response:", response.data);
      setGeneratedQuiz(response.data);
      setStatus({ type: "success", message: "Quiz generated successfully! Preview below." });
      setFile(null);
      setPrompt("");
      setNewQuiz({ title: "", duration: 30, questions: [] });
      setStartTime("");
      setEndTime("");
      refreshQuizzes();
      fetchQuizSummaries();
    } catch (err) {
      console.error("Quiz generation failed:", err.response?.data || err.message);
      setStatus({ type: "error", message: "Failed to generate quiz. Please try again." });
    } finally {
      setGenerating(false);
    }
  };

  const clearForm = () => {
    setNewQuiz({ title: "", duration: 30, questions: [] });
    setFile(null);
    setPrompt("");
    setStartTime("");
    setEndTime("");
    setStatus(null);
    setGeneratedQuiz(null);
  };

  const clearAnalytics = () => {
    setAnalytics(null);
    setSelectedQuizId(null);
  };

  const tabs = [
    { key: "manual", label: "📝 Manual Quiz", icon: "📝" },
    { key: "ai", label: "🤖 AI Generate", icon: "🤖" },
    { key: "quizzes", label: "📋 Quiz Summaries", icon: "📋" },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-2xl mb-4">
          <span className="text-2xl">🧠</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Quiz Management</h2>
        <p className="text-gray-600">Create and manage quizzes for your courses</p>
      </div>

      {/* Course Selection */}
      {!propCourseId && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Select Course
          </label>
          <select
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 bg-gray-50/50"
          >
            <option value="">Choose a course...</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.code})
              </option>
            ))}
          </select>
        </div>
      )}

      {!courseId ? (
        <div className="text-center py-12">
          <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-8 max-w-md mx-auto">
            <div className="text-yellow-500 text-5xl mb-4">🎯</div>
            <h3 className="text-lg font-semibold text-yellow-800 mb-2">Select a Course</h3>
            <p className="text-yellow-700 text-sm">Please select a course to manage quizzes</p>
          </div>
        </div>
      ) : (
        <>
          {/* Tab Navigation */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-gray-100 p-2">
            <div className="flex flex-wrap gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => {
                    setActiveTab(tab.key);
                    if (tab.key === "quizzes") {
                      fetchQuizSummaries();
                    }
                  }}
                  className={`flex items-center gap-2 px-4 py-3 rounded-xl transition-all duration-200 font-medium text-sm ${
                    activeTab === tab.key
                      ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-md"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-800"
                  }`}
                >
                  <span className="text-base">{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Status Message */}
          {status && (
            <div className={`rounded-xl p-4 border ${
              status.type === 'success' 
                ? 'bg-green-50 border-green-200 text-green-800' 
                : status.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-800'
                : 'bg-blue-50 border-blue-200 text-blue-800'
            }`}>
              <div className="flex items-center">
                <span className="text-lg mr-2">
                  {status.type === 'success' ? '✅' : status.type === 'error' ? '❌' : 'ℹ️'}
                </span>
                <span>{status.message}</span>
              </div>
            </div>
          )}

          {/* Manual Quiz Creation */}
          {activeTab === "manual" && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                <span className="p-2 bg-blue-100 rounded-lg">📝</span>
                Create Manual Quiz
              </h3>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Quiz Title *"
                    value={newQuiz.title}
                    onChange={(e) => setNewQuiz({ ...newQuiz, title: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50/50"
                  />
                  <input
                    type="number"
                    placeholder="Duration (minutes) *"
                    value={newQuiz.duration}
                    onChange={(e) => setNewQuiz({ ...newQuiz, duration: parseInt(e.target.value) || 30 })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50/50"
                  />
                </div>
                <div className="space-y-4">
                  <input
                    type="datetime-local"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50/50"
                  />
                  <input
                    type="datetime-local"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-gray-50/50"
                  />
                </div>
              </div>

              {/* Questions Section */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold text-gray-800">Questions ({newQuiz.questions.length})</h4>
                  <button
                    onClick={handleAddQuestion}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center gap-2"
                  >
                    <span>➕</span>
                    Add Question
                  </button>
                </div>

                <div className="space-y-4">
                  {newQuiz.questions.map((q, idx) => (
                    <div key={idx} className="border border-gray-200 rounded-xl p-4 bg-gray-50/50">
                      <div className="flex items-center justify-between mb-3">
                        <h5 className="font-medium text-gray-800">Question {idx + 1}</h5>
                        <button
                          onClick={() => handleRemoveQuestion(idx)}
                          className="text-red-500 hover:text-red-700 transition-colors"
                        >
                          🗑️ Remove
                        </button>
                      </div>
                      
                      <input
                        type="text"
                        placeholder={`Enter question ${idx + 1}...`}
                        value={q.text}
                        onChange={(e) => {
                          const updated = [...newQuiz.questions];
                          updated[idx].text = e.target.value;
                          setNewQuiz({ ...newQuiz, questions: updated });
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3 focus:ring-2 focus:ring-blue-500"
                      />
                      
                      <div className="space-y-2 mb-3">
                        {q.options.map((opt, optIdx) => (
                          <div key={optIdx} className="flex items-center gap-3">
                            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                              q.correct_option === optIdx ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'
                            }`}>
                              {optIdx + 1}
                            </span>
                            <input
                              type="text"
                              placeholder={`Option ${optIdx + 1}`}
                              value={opt}
                              onChange={(e) => {
                                const updated = [...newQuiz.questions];
                                updated[idx].options[optIdx] = e.target.value;
                                setNewQuiz({ ...newQuiz, questions: updated });
                              }}
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        ))}
                      </div>
                      
                      <select
                        value={q.correct_option}
                        onChange={(e) => {
                          const updated = [...newQuiz.questions];
                          updated[idx].correct_option = parseInt(e.target.value);
                          setNewQuiz({ ...newQuiz, questions: updated });
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      >
                        <option value={0}>Correct: Option 1</option>
                        <option value={1}>Correct: Option 2</option>
                        <option value={2}>Correct: Option 3</option>
                        <option value={3}>Correct: Option 4</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={handleSubmitManualQuiz}
                  disabled={generating || newQuiz.questions.length === 0}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-3 px-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {generating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Creating Quiz...</span>
                    </>
                  ) : (
                    <>
                      <span>🚀</span>
                      <span>Create Manual Quiz</span>
                    </>
                  )}
                </button>
                
                <button
                  onClick={clearForm}
                  disabled={generating}
                  className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <span>🗑️</span>
                  <span>Clear Form</span>
                </button>
              </div>
            </div>
          )}

          {/* AI Quiz Generation */}
          {activeTab === "ai" && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                <span className="p-2 bg-green-100 rounded-lg">🤖</span>
                Generate Quiz with AI
              </h3>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Quiz Title *"
                    value={newQuiz.title}
                    onChange={(e) => setNewQuiz({ ...newQuiz, title: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-gray-50/50"
                  />
                  <input
                    type="number"
                    placeholder="Duration (minutes) *"
                    value={newQuiz.duration}
                    onChange={(e) => setNewQuiz({ ...newQuiz, duration: parseInt(e.target.value) || 30 })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-gray-50/50"
                  />
                  <textarea
                    placeholder="AI Prompt (optional) - e.g., 'Focus on key concepts from chapter 3'"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    rows="3"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-gray-50/50 resize-none"
                  />
                </div>
                <div className="space-y-4">
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-green-400 transition-colors duration-200">
                    <div className="text-3xl mb-3">📤</div>
                    <p className="text-gray-600 mb-2">Upload your material file</p>
                    <input
                      type="file"
                      onChange={(e) => setFile(e.target.files[0])}
                      className="hidden"
                      id="ai-file-upload"
                    />
                    <label
                      htmlFor="ai-file-upload"
                      className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg cursor-pointer transition-colors duration-200"
                    >
                      <span>📎</span>
                      <span>{file ? file.name : "Choose File"}</span>
                    </label>
                    {file && (
                      <p className="text-sm text-gray-500 mt-2">{file.name}</p>
                    )}
                  </div>
                  <input
                    type="datetime-local"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-gray-50/50"
                  />
                  <input
                    type="datetime-local"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 bg-gray-50/50"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={handleGenerateQuiz}
                  disabled={generating || !file}
                  className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3 px-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {generating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Generating Quiz...</span>
                    </>
                  ) : (
                    <>
                      <span>⚡</span>
                      <span>Generate Quiz with AI</span>
                    </>
                  )}
                </button>
                
                <button
                  onClick={clearForm}
                  disabled={generating}
                  className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <span>🗑️</span>
                  <span>Clear Form</span>
                </button>
              </div>
            </div>
          )}

          {/* Generated Quiz Preview */}
          {generatedQuiz && activeTab === "ai" && (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-green-800 mb-4 flex items-center gap-3">
                <span>👁️</span>
                Generated Quiz Preview
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="bg-white rounded-xl p-4 border border-green-200">
                  <p><strong className="text-green-700">Title:</strong> {generatedQuiz.title}</p>
                  <p><strong className="text-green-700">Duration:</strong> {generatedQuiz.duration} minutes</p>
                </div>
                <div className="bg-white rounded-xl p-4 border border-green-200">
                  <p><strong className="text-green-700">Start:</strong> {new Date(generatedQuiz.start_time).toLocaleString()}</p>
                  <p><strong className="text-green-700">End:</strong> {new Date(generatedQuiz.end_time).toLocaleString()}</p>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold text-green-800">Questions ({generatedQuiz.questions?.length || 0})</h4>
                {generatedQuiz.questions?.map((q, idx) => (
                  <div key={idx} className="bg-white border border-green-200 rounded-xl p-4">
                    <p className="font-medium text-gray-800 mb-3">
                      <span className="text-green-600">Q{idx + 1}:</span> {q.text || q.question || "No question text available"}
                    </p>
                    <ul className="space-y-2 ml-4">
                      {q.options?.map((opt, i) => (
                        <li key={i} className={`flex items-center gap-2 ${
                          q.correct_option === i ? 'text-green-600 font-semibold' : 'text-gray-600'
                        }`}>
                          <span className={`w-5 h-5 rounded flex items-center justify-center text-xs ${
                            q.correct_option === i ? 'bg-green-500 text-white' : 'bg-gray-200'
                          }`}>
                            {i + 1}
                          </span>
                          {opt}
                          {q.correct_option === i && <span className="text-green-500 ml-2">✅</span>}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Debug Information */}
              <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                <h5 className="font-semibold text-yellow-800 mb-2">Debug Information</h5>
                <pre className="text-xs text-yellow-700 overflow-auto">
                  {JSON.stringify(generatedQuiz, null, 2)}
                </pre>
              </div>
            </div>
          )}

          {/* Quiz Summaries and Analytics */}
          {activeTab === "quizzes" && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-3">
                  <span className="p-2 bg-purple-100 rounded-lg">📋</span>
                  Quiz Summaries
                </h3>
                <div className="flex items-center gap-3">
                  {analytics && (
                    <button 
                      onClick={clearAnalytics}
                      className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center gap-2"
                    >
                      <span>←</span>
                      Back to List
                    </button>
                  )}
                  <button 
                    onClick={fetchQuizSummaries}
                    disabled={loading}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center gap-2"
                  >
                    <span>🔄</span>
                    Refresh
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-3"></div>
                  <p className="text-gray-600">Loading quiz summaries...</p>
                </div>
              ) : analytics ? (
                /* Analytics Display */
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                  <h4 className="text-lg font-semibold text-blue-800 mb-4 flex items-center gap-2">
                    <span>📊</span>
                    Analytics for: {quizSummaries.find(q => q.id === selectedQuizId)?.title || 'Selected Quiz'}
                  </h4>
                  
                  {/* Basic Quiz Info */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white rounded-lg p-4 border border-blue-200">
                      <p className="text-sm text-blue-600 font-semibold">Class Average</p>
                      <p className="text-2xl font-bold text-blue-800">
                        {analytics.class_average !== undefined ? `${analytics.class_average}%` : 'N/A'}
                      </p>
                    </div>
                    <div className="bg-white rounded-lg p-4 border border-blue-200">
                      <p className="text-sm text-blue-600 font-semibold">Top Performers</p>
                      <p className="text-2xl font-bold text-blue-800">
                        {analytics.top_performers?.length || 0}
                      </p>
                    </div>
                    <div className="bg-white rounded-lg p-4 border border-blue-200">
                      <p className="text-sm text-blue-600 font-semibold">Questions Analyzed</p>
                      <p className="text-2xl font-bold text-blue-800">
                        {analytics.most_missed_questions?.length || 0}
                      </p>
                    </div>
                  </div>

                  {/* Top Performers */}
                  {analytics.top_performers && analytics.top_performers.length > 0 && (
                    <div className="mb-6">
                      <h5 className="font-semibold text-blue-800 mb-3">Top Performers</h5>
                      <div className="bg-white rounded-lg p-4 border border-blue-200">
                        <div className="space-y-2">
                          {analytics.top_performers.map((student, index) => (
                            <div key={student.student_id || index} className="flex justify-between items-center py-1">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-gray-700">
                                  {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '•'} 
                                  Student {student.student_id || `#${index + 1}`}
                                </span>
                              </div>
                              <span className="font-semibold text-blue-800">{student.score || 'N/A'}%</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Most Missed Questions */}
                  {analytics.most_missed_questions && analytics.most_missed_questions.length > 0 && (
                    <div className="mb-6">
                      <h5 className="font-semibold text-blue-800 mb-3">Most Challenging Questions</h5>
                      <div className="bg-white rounded-lg p-4 border border-blue-200">
                        <div className="space-y-3">
                          {analytics.most_missed_questions.map(([questionId, missCount], index) => (
                            <div key={questionId || index} className="flex justify-between items-center py-1">
                              <span className="font-medium text-gray-800">Question {questionId}</span>
                              <span className="text-red-600 font-semibold">{missCount} misses</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Empty State */}
                  {(!analytics.top_performers || analytics.top_performers.length === 0) && 
                   (!analytics.most_missed_questions || analytics.most_missed_questions.length === 0) && (
                    <div className="text-center py-8">
                      <div className="text-4xl text-gray-300 mb-3">📊</div>
                      <p className="text-gray-500">No analytics data available yet</p>
                      <p className="text-gray-400 text-sm mt-1">
                        Students need to complete the quiz to see analytics
                      </p>
                    </div>
                  )}

                  {/* Debug Information */}
                  <div className="mt-6 bg-gray-100 border border-gray-300 rounded-lg p-4">
                    <h5 className="font-semibold text-gray-800 mb-2">API Information</h5>
                    <p className="text-sm text-gray-600">Endpoint: <code>GET /quizzes/{selectedQuizId}/analytics</code></p>
                    <p className="text-sm text-gray-600">Quiz ID: {selectedQuizId}</p>
                    <div className="mt-2">
                      <button 
                        onClick={() => console.log("Analytics data:", analytics)}
                        className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-1 rounded text-sm"
                      >
                        Log Data to Console
                      </button>
                    </div>
                  </div>
                </div>
              ) : quizSummaries.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-4xl text-gray-300 mb-3">📝</div>
                  <p className="text-gray-500">No quiz summaries found for this course</p>
                  <p className="text-gray-400 text-sm mt-1">
                    Create quizzes using the Manual or AI tabs, then check back here for summaries
                  </p>
                  <button 
                    onClick={fetchQuizSummaries}
                    className="mt-4 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                  >
                    Try Loading Again
                  </button>
                </div>
              ) : (
                /* Quiz Summaries List */
                <div>
                  <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-blue-800 text-sm">
                      <strong>📋 Found {quizSummaries.length} quiz summaries.</strong> 
                      Click "View Analytics" to see detailed performance data for any quiz.
                    </p>
                  </div>
                  
                  <div className="grid gap-4">
                    {quizSummaries.map((quiz) => (
                      <div key={quiz.id} className="border border-gray-200 rounded-xl p-4 hover:bg-gray-50 transition-colors duration-200">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-800 text-lg">{quiz.title}</h4>
                            <p className="text-gray-600 mt-1 mb-2">
                              {quiz.description || 'No description available'}
                            </p>
                            <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                              <span>ID: <strong>{quiz.id}</strong></span>
                              {quiz.duration && <span>Duration: <strong>{quiz.duration}min</strong></span>}
                              {quiz.start_time && (
                                <span>Starts: <strong>{new Date(quiz.start_time).toLocaleDateString()}</strong></span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => fetchQuizAnalytics(quiz.id)}
                              disabled={loading}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors duration-200 flex items-center gap-2 disabled:opacity-50"
                            >
                              <span>📊</span>
                              View Analytics
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Debug quiz summaries data */}
                  <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h5 className="font-semibold text-gray-800 mb-2">Debug - Quiz Summaries Data:</h5>
                    <pre className="text-xs text-gray-700 overflow-auto">
                      {JSON.stringify(quizSummaries, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}