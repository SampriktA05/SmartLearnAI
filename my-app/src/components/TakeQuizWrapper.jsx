import { useParams } from "react-router-dom";
import TakeQuiz from "../components/TakeQuiz";

export default function TakeQuizWrapper() {
  const { quizId } = useParams();
  console.log("🧩 quizId from route:", quizId); // ✅ Add this

  const studentId = localStorage.getItem("user_id");
  return <TakeQuiz quizId={quizId} studentId={studentId} />;
}
