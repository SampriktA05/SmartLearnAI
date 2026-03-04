import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";


const API = axios.create({
  baseURL: "http://localhost:8000",
});

export default function TakeQuiz({ quizId, studentId }) {
  const [quiz, setQuiz] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {

    console.log("📡 Attempting to fetch quiz:", quizId);
    API
      .get(`/${quizId}`, { params: { role: "student" } })
      .then((res) => {
        const raw = res.data;
        if (!raw.questions || !Array.isArray(raw.questions)) {
          throw new Error("Quiz data is missing questions");
        }

        const sanitized = {
          ...raw,
          questions: raw.questions.map(({ correct_option, ...q }) => q),
        };

        setQuiz(sanitized);
        setTimeLeft(raw.duration);
      })
      .catch((err) => {
        console.error("Failed to load quiz:", err);
        setError("Quiz could not be loaded. Please try again later.");
      });
  }, [quizId]);

  useEffect(() => {
    if (timeLeft > 0 && !submitted) {
      const timer = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(timer);
            alert("⏱ Time's up! Submitting your quiz...");
            handleSubmit();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [timeLeft, submitted]);

  const handleAnswer = (questionId, value) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleNext = () => {
    if (currentIndex < quiz.questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    }
  };

  const handleSubmit = async () => {
    if (submitted) return;
    setSubmitted(true);

    const payload = {
      quiz_id: quizId,
      student_id: studentId,
      answers,
    };

    try {
      const res = await API.post("/quizzes/submit/", payload);
      navigate(`/dashboard/student/quiz/${quizId}/result`, { state: res.data });
    } catch (err) {
      console.error("Submission failed:", err);
      setSubmitted(false);
    }
  };

  if (error) return <p className="text-red-600">{error}</p>;
  if (!quiz) return <p>Loading quiz...</p>;
  if (submitted) return <p className="text-green-600">✅ Quiz submitted successfully!</p>;

  const question = quiz?.questions?.[currentIndex];
  const total = quiz.questions.length;
  const progress = Math.round(((currentIndex + 1) / total) * 100);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <p className="text-sm text-gray-600">⏱ Time left: {timeLeft}s</p>
        <div className="w-1/2 bg-gray-200 rounded-full h-2">
          <div
            className="bg-purple-600 h-2 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-sm text-gray-600">{progress}%</p>
      </div>

      {question ? (
        <>
          <h2 className="text-xl font-bold text-purple-700">Question {currentIndex + 1}</h2>
          <p className="text-md">{question.text}</p>

          <div className="mt-4 space-y-2">
            {question.options.map((opt, idx) => (
              <label key={idx} className="block">
                <input
                  type="radio"
                  name={`q-${question.id}`}
                  value={idx}
                  checked={answers[question.id] === idx}
                  onChange={() => handleAnswer(question.id, idx)}
                  className="mr-2"
                />
                {opt}
              </label>
            ))}
          </div>

          <div className="mt-6 flex gap-4">
            {currentIndex < total - 1 ? (
              <button
                onClick={handleNext}
                className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                Submit
              </button>
            )}
          </div>
        </>
      ) : (
        <p className="text-red-500">⚠️ Question not found or quiz data incomplete.</p>
      )}
    </div>
  );
}
