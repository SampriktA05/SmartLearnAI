import { useState } from "react";
import axios from "axios";

export default function CreateQuizForm({ instructorId }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [courseId, setCourseId] = useState("");
  const [prompt, setPrompt] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title);
    formData.append("course_id", courseId);
    formData.append("instructor_id", instructorId);
    formData.append("prompt", prompt);
    formData.append("start_time", startTime);
    formData.append("end_time", endTime);

    try {
      const res = await axios.post("http://localhost:8000/generate-quiz/", formData);
      setMessage(`✅ Quiz "${res.data.title}" created`);
    } catch {
      setMessage("❌ Failed to create quiz");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-6 bg-white rounded shadow">
      <h2 className="text-xl font-bold text-purple-700">Create Quiz</h2>
      <input type="file" onChange={(e) => setFile(e.target.files[0])} required />
      <input type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
      <input type="text" placeholder="Course ID" value={courseId} onChange={(e) => setCourseId(e.target.value)} required />
      <textarea placeholder="Prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} required />
      <input type="datetime-local" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
      <input type="datetime-local" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
      <button type="submit" className="bg-purple-600 text-white px-4 py-2 rounded">Generate Quiz</button>
      {message && <p>{message}</p>}
    </form>
  );
}
