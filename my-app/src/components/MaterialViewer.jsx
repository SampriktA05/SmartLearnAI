import { useEffect, useState } from "react";
import axios from "axios";

export default function MaterialViewer({ courseId, studentId }) {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!courseId || !studentId) {
      console.warn("Missing courseId or studentId");
      return;
    }

    const fetchMaterials = async () => {
      console.log(`📦 Fetching materials for course ${courseId}, student ${studentId}`);
      try {
        const res = await axios.get(
          `http://localhost:8000/materials/${courseId}?student_id=${studentId}`
        );
        console.log("✅ Materials fetched:", res.data);
        setMaterials(res.data);
        setError(null);
      } catch (err) {
        console.error("❌ Failed to fetch materials:", err);
        setError("Failed to load materials. Please check your access or try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchMaterials();
  }, [courseId, studentId]);

  if (loading) {
    return (
      <div className="bg-white p-4 rounded shadow">
        <h3 className="font-semibold mb-2">Course Materials</h3>
        <p className="text-gray-500">Loading materials...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white p-4 rounded shadow">
        <h3 className="font-semibold mb-2">Course Materials</h3>
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="font-semibold mb-2">Course Materials</h3>
      {materials.length === 0 ? (
        <p>No materials available or access denied.</p>
      ) : (
        <ul className="space-y-2">
          {materials.map((m) => (
            <li key={m.id} className="flex justify-between items-center">
              <span>{m.title}</span>
              <a
                href={`http://localhost:8000/materials/download/${m.id}`}
                className="text-blue-600 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Download
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
