import { useState } from "react";
import { submitQuiz } from "../utils/api";

export default function QuizForm({ studentId }) {
  const [quizId, setQuizId] = useState("");
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);

  const handleAnswerChange = (qid, value) => {
    setAnswers((prev) => ({ ...prev, [qid]: parseInt(value) }));
  };

  const handleSubmit = async () => {
    try {
      const res = await submitQuiz({
        quiz_id: quizId,
        student_id: studentId,
        answers,
      });
      setResult(res.data);
    } catch (err) {
      alert(err.response?.data?.detail || "Submission failed.");
    }
  };

  return (
    <div className="bg-white p-6 rounded shadow space-y-6">
      <h2 className="text-xl font-bold">🧪 Submit Quiz</h2>

      <input
        type="text"
        placeholder="Quiz ID"
        value={quizId}
        onChange={(e) => setQuizId(e.target.value)}
        className="border p-2 w-full"
      />

      {/* Replace with dynamic questions later */}
      <input
        type="number"
        placeholder="Answer for Q0"
        onChange={(e) => handleAnswerChange("0", e.target.value)}
        className="border p-2 w-full"
      />

      <button
        onClick={handleSubmit}
        className="bg-green-600 text-white px-4 py-2 rounded"
      >
        Submit Quiz
      </button>

      {result && (
        <div className="mt-6 bg-gray-50 p-4 rounded border space-y-4">
          <h3 className="text-lg font-semibold">🎯 Your Results</h3>
          <p><strong>Score:</strong> {result.score}%</p>
          <p><strong>Correct:</strong> {result.correct} / {result.total}</p>

          <h3 className="text-lg font-semibold">🧠 AI Feedback</h3>
          <p><strong>Strengths:</strong> {result.feedback.strengths}</p>
          <p><strong>Focus Areas:</strong> {result.feedback.focus_areas}</p>
          <p><strong>Suggestions:</strong> {result.feedback.suggestions}</p>
          <p><strong>Message:</strong> {result.feedback.message}</p>
        </div>
      )}
    </div>
  );
}
