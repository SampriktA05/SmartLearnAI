import { useEffect, useState } from "react";
import { getAnnouncements } from "../utils/api";

export default function AnnouncementList({ courseId }) {
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    getAnnouncements(courseId).then((res) => setAnnouncements(res.data));
  }, [courseId]);

  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="font-semibold mb-2">Announcements</h3>
      <ul className="space-y-2">
        {announcements.map((a) => (
          <li key={a.id}>
            <strong>{a.title}</strong>: {a.message}
          </li>
        ))}
      </ul>
    </div>
  );
}
