import { useState } from "react";
import API from "../utils/api";

export default function CourseManager() {
  const [course, setCourse] = useState({ name: "", description: "", instructor_id: "" });
  const [enrollment, setEnrollment] = useState({ student_id: "", course_id: "" });
  const [status, setStatus] = useState(null);

  const handleCreateCourse = () => {
    API.post("/courses", course)
      .then(() => {
        setStatus("✅ Course created successfully");
        setCourse({ name: "", description: "", instructor_id: "" });
      })
      .catch((err) => {
        console.error("Course creation failed:", err);
        setStatus("❌ Failed to create course");
      });
  };

  const handleEnrollStudent = () => {
    API.post("/enroll/", enrollment)
      .then(() => {
        setStatus("✅ Student enrolled successfully");
        setEnrollment({ student_id: "", course_id: "" });
      })
      .catch((err) => {
        console.error("Enrollment failed:", err);
        setStatus("❌ Failed to enroll student");
      });
  };

  return (
    <div className="bg-white p-4 rounded shadow space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-gray-800 mb-4">📚 Create Course</h3>

        <input
          type="text"
          placeholder="Course Name"
          value={course.name}
          onChange={(e) => setCourse({ ...course, name: e.target.value })}
          className="w-full p-2 border rounded mb-2"
        />
        <input
          type="text"
          placeholder="Description"
          value={course.description}
          onChange={(e) => setCourse({ ...course, description: e.target.value })}
          className="w-full p-2 border rounded mb-2"
        />
        <input
          type="text"
          placeholder="Instructor ID"
          value={course.instructor_id}
          onChange={(e) => setCourse({ ...course, instructor_id: e.target.value })}
          className="w-full p-2 border rounded mb-4"
        />

        <button
          onClick={handleCreateCourse}
          className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
        >
          ➕ Create Course
        </button>
      </div>

      <div>
        <h3 className="text-xl font-semibold text-gray-800 mb-4">🎓 Enroll Student</h3>

        <input
          type="text"
          placeholder="Student ID"
          value={enrollment.student_id}
          onChange={(e) => setEnrollment({ ...enrollment, student_id: e.target.value })}
          className="w-full p-2 border rounded mb-2"
        />
        <input
          type="text"
          placeholder="Course ID"
          value={enrollment.course_id}
          onChange={(e) => setEnrollment({ ...enrollment, course_id: e.target.value })}
          className="w-full p-2 border rounded mb-4"
        />

        <button
          onClick={handleEnrollStudent}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          📥 Enroll Student
        </button>
      </div>

      {status && <p className="mt-2 text-sm text-gray-700">{status}</p>}
    </div>
  );
}
