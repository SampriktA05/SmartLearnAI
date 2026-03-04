import { useParams } from "react-router-dom";
import MaterialViewer from "../components/MaterialViewer";
import AnnounceList from "../components/AnnounceList";
import CalenderView from "../components/CalenderView";

export default function CourseDetail() {
  const { courseId } = useParams();
  const studentId = localStorage.getItem("user_id");

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      <h2 className="text-2xl font-bold text-purple-700">📘 Course Dashboard</h2>

      <MaterialViewer courseId={courseId} studentId={studentId} />
      <AnnounceList courseId={courseId} studentId={studentId} />
      
    </div>
  );
}
