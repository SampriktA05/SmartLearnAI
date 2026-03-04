import { useEffect, useState } from "react";
import { getQuizAnalytics } from "../api";

export default function QuizAnalytics({ quizId }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (quizId) {
      getQuizAnalytics(quizId)
        .then((res) => {
          setAnalytics(res.data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to fetch analytics:", err);
          setAnalytics(null);
          setLoading(false);
        });
    }
  }, [quizId]);

  if (loading) return <p className="text-gray-600">Loading quiz analytics...</p>;
  if (!analytics) return <p className="text-red-600">No analytics available.</p>;

  return (
    <div className="space-y-4 p-4 bg-white rounded shadow">
      <h3 className="text-xl font-bold text-purple-700">📊 Quiz Analytics</h3>

      <p><strong>Class Average:</strong> {analytics.class_average}%</p>

      <div>
        <h4 className="font-semibold mt-2">🏅 Top Performers</h4>
        <ul className="list-disc ml-6">
          {analytics.top_performers.map((s, idx) => (
            <li key={idx}>
              Student ID: {s.student_id} — Score: {s.score}%
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h4 className="font-semibold mt-2">❌ Most Missed Questions</h4>
        <ul className="list-disc ml-6">
          {analytics.most_missed_questions.map(([qid, count], idx) => (
            <li key={idx}>
              Question {qid} missed by {count} students
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
