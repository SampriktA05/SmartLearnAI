import { useState } from "react";
import UserManager from "../components/UserManager";
import CourseManager from "../components/CourseManager";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("users");

  const tabs = [
    { key: "users", label: "👥 Users" },
    { key: "courses", label: "📚 Courses" },
  ];

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      <h2 className="text-3xl font-bold text-indigo-700">🛠️ Admin Dashboard</h2>

      <div className="flex gap-4">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded ${
              activeTab === tab.key
                ? "bg-indigo-600 text-white"
                : "bg-gray-200 text-gray-800 hover:bg-gray-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {activeTab === "users" && <UserManager />}
        {activeTab === "courses" && <CourseManager />}
      </div>
    </div>
  );
}
