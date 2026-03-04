import { useEffect, useState } from "react";
import API from "../utils/api";

export default function CourseListTeacher({ teacherId, onSelectCourse }) {
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!teacherId) return;

    API.get("/courses", { params: { teacher_id: teacherId } })
      .then((res) => setCourses(res.data))
      .catch((err) => {
        console.error("Failed to load courses:", err);
        setError("Could not load your courses.");
      });
  }, [teacherId]);

  if (error) return <p className="text-red-600">{error}</p>;
  if (courses.length === 0) return <p>No courses found.</p>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {courses.map((course) => (
        <div
          key={course.id}
          onClick={() => onSelectCourse(course.id)}
          className="p-4 border rounded shadow hover:bg-blue-50 cursor-pointer"
        >
          <h4 className="text-lg font-semibold text-blue-700">{course.name}</h4>
          <p className="text-sm text-gray-600">{course.description}</p>
        </div>
      ))}
    </div>
  );
}
