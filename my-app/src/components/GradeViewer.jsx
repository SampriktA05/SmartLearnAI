import { useEffect, useState } from "react";
import { getGrades } from "../utils/api";

export default function GradeViewer({ studentId }) {
  const [grades, setGrades] = useState([]);

  useEffect(() => {
    getGrades(studentId).then((res) => setGrades(res.data));
  }, [studentId]);

  return (
    <div className="bg-white p-4 rounded shadow space-y-2">
      {grades.length === 0 ? (
        <p>No grades available yet.</p>
      ) : (
        grades.map((g) => (
          <div key={g.id} className="border p-2 rounded">
            <p><strong>Course:</strong> {g.course_id}</p>
            <p><strong>Score:</strong> {g.score}</p>
            <p><strong>Feedback:</strong> {g.feedback || "—"}</p>
            <p><strong>Type:</strong> {g.assignment_id ? "Assignment" : "Quiz"}</p>
          </div>
        ))
      )}
    </div>
  );
}
