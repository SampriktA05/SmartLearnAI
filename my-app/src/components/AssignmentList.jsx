import { useEffect, useState } from "react";
import { getStudentAssignments } from "../utils/api";

export default function AssignmentList({ studentId }) {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!studentId) return;

    setLoading(true);
    getStudentAssignments(studentId)
      .then((res) => {
        setAssignments(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("❌ Failed to load assignments:", err);
        setError("Could not load assignments.");
        setLoading(false);
      });
  }, [studentId]);

  // Format date function
  const formatDueDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const timeDiff = date.getTime() - now.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));

    if (daysDiff < 0) {
      return { text: `Overdue ${Math.abs(daysDiff)} days ago`, color: "text-red-500", bg: "bg-red-50", border: "border-red-200" };
    } else if (daysDiff === 0) {
      return { text: "Due today", color: "text-orange-500", bg: "bg-orange-50", border: "border-orange-200" };
    } else if (daysDiff === 1) {
      return { text: "Due tomorrow", color: "text-orange-500", bg: "bg-orange-50", border: "border-orange-200" };
    } else if (daysDiff <= 7) {
      return { text: `Due in ${daysDiff} days`, color: "text-yellow-600", bg: "bg-yellow-50", border: "border-yellow-200" };
    } else {
      return { text: `Due ${date.toLocaleDateString()}`, color: "text-gray-600", bg: "bg-gray-50", border: "border-gray-200" };
    }
  };

  // Loading State
  if (loading) return (
    <div className="space-y-3">
      {[1, 2, 3].map((item) => (
        <div key={item} className="animate-pulse">
          <div className="bg-gray-200 rounded-lg h-20"></div>
        </div>
      ))}
    </div>
  );

  // Error State
  if (error) return (
    <div className="text-center py-6">
      <div className="bg-red-50 border border-red-200 rounded-xl p-4">
        <div className="text-red-500 text-2xl mb-2">⚠️</div>
        <h3 className="text-sm font-semibold text-red-800 mb-1">Unable to Load Assignments</h3>
        <p className="text-red-600 text-xs">{error}</p>
      </div>
    </div>
  );

  // Empty State
  if (assignments.length === 0) return (
    <div className="text-center py-6">
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
        <div className="text-gray-400 text-4xl mb-3">📝</div>
        <h3 className="text-sm font-semibold text-gray-700 mb-1">No Assignments</h3>
        <p className="text-gray-500 text-xs">You don't have any assignments yet.</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-3">
      {assignments.map((assignment) => {
        const dueDateInfo = formatDueDate(assignment.due_date);
        
        return (
          <div
            key={assignment.id}
            className="group bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md hover:border-blue-200 transition-all duration-200 cursor-pointer"
          >
            {/* Header with title and status */}
            <div className="flex items-start justify-between mb-2">
              <h4 className="font-semibold text-gray-800 text-sm line-clamp-2 group-hover:text-blue-600 transition-colors">
                {assignment.title}
              </h4>
              <span className={`text-xs px-2 py-1 rounded-full ${dueDateInfo.bg} ${dueDateInfo.color} ${dueDateInfo.border} ml-2 flex-shrink-0`}>
                {dueDateInfo.text}
              </span>
            </div>

            {/* Description */}
            {assignment.description && (
              <p className="text-gray-600 text-xs line-clamp-2 mb-3">
                {assignment.description}
              </p>
            )}

            {/* Footer with due date and course info */}
            <div className="flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center space-x-2">
                <svg className="w-3 h-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span>Due: {new Date(assignment.due_date).toLocaleDateString()}</span>
              </div>
              
              {assignment.course_name && (
                <span className="bg-purple-50 text-purple-600 px-2 py-1 rounded text-xs">
                  {assignment.course_name}
                </span>
              )}
            </div>

            {/* Progress bar for urgent assignments */}
            {(dueDateInfo.text.includes("today") || dueDateInfo.text.includes("tomorrow") || dueDateInfo.text.includes("Overdue")) && (
              <div className="mt-2 w-full bg-gray-200 rounded-full h-1">
                <div 
                  className={`h-1 rounded-full ${
                    dueDateInfo.text.includes("Overdue") ? "bg-red-500" : 
                    dueDateInfo.text.includes("today") ? "bg-orange-500" : "bg-yellow-500"
                  }`}
                  style={{ width: dueDateInfo.text.includes("Overdue") ? "100%" : "70%" }}
                ></div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}