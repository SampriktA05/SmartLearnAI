import { useState } from "react";
import CourseList from "./CourseList";
import MaterialViewer from "./MaterialViewer";

export default function StudentCourseMaterials({ studentId }) {
  const [selectedCourseId, setSelectedCourseId] = useState(null);

  return (
    <div className="space-y-8">
      {!selectedCourseId ? (
        <>
          <h3 className="text-xl font-bold text-gray-800">📚 Select a Course</h3>
          <CourseList studentId={studentId} onSelectCourse={setSelectedCourseId} />
        </>
      ) : (
        <>
          <button
            onClick={() => setSelectedCourseId(null)}
            className="text-sm text-blue-600 underline mb-4"
          >
            ← Back to Courses
          </button>
          <MaterialViewer courseId={selectedCourseId} studentId={studentId} />
        </>
      )}
    </div>
  );
}
