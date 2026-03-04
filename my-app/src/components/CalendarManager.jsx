import { useState } from "react";
import API from "../utils/api";

export default function CalendarManager({ courseId }) {
  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [status, setStatus] = useState(null);

  const handleCreate = () => {
    API.post("/calendar/", {
      course_id: courseId,
      title,
      start_time: new Date(startTime).toISOString(),
      end_time: new Date(endTime).toISOString(),
    })
      .then(() => {
        setTitle("");
        setStartTime("");
        setEndTime("");
        setStatus("✅ Event created!");
      })
      .catch((err) => {
        console.error("Calendar event failed:", err);
        setStatus("❌ Failed to create event.");
      });
  };

  return (
    <div className="space-y-4">
      <input
        type="text"
        placeholder="Event Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="w-full p-2 border rounded"
      />
      <input
        type="datetime-local"
        value={startTime}
        onChange={(e) => setStartTime(e.target.value)}
        className="w-full p-2 border rounded"
      />
      <input
        type="datetime-local"
        value={endTime}
        onChange={(e) => setEndTime(e.target.value)}
        className="w-full p-2 border rounded"
      />
      <button
        onClick={handleCreate}
        className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
      >
        🗓️ Create Event
      </button>
      {status && <p>{status}</p>}
    </div>
  );
}
