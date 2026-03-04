import { useState } from "react";
import API from "../utils/api";

export default function UserManager() {
  const [user, setUser] = useState({ name: "", email: "", password: "", role: "student" });
  const [status, setStatus] = useState(null);

  const handleCreateUser = () => {
    API.post("/users/", user)
      .then(() => {
        setStatus("✅ User created successfully");
        setUser({ name: "", email: "", password: "", role: "student" });
      })
      .catch((err) => {
        console.error("User creation failed:", err);
        setStatus("❌ Failed to create user");
      });
  };

  return (
    <div className="bg-white p-4 rounded shadow">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">👥 Create User</h3>

      <input
        type="text"
        placeholder="Name"
        value={user.name}
        onChange={(e) => setUser({ ...user, name: e.target.value })}
        className="w-full p-2 border rounded mb-2"
      />
      <input
        type="email"
        placeholder="Email"
        value={user.email}
        onChange={(e) => setUser({ ...user, email: e.target.value })}
        className="w-full p-2 border rounded mb-2"
      />
      <input
        type="password"
        placeholder="Password"
        value={user.password}
        onChange={(e) => setUser({ ...user, password: e.target.value })}
        className="w-full p-2 border rounded mb-2"
      />
      <select
        value={user.role}
        onChange={(e) => setUser({ ...user, role: e.target.value })}
        className="w-full p-2 border rounded mb-4"
      >
        <option value="student">Student</option>
        <option value="teacher">Teacher</option>
        <option value="admin">Admin</option>
      </select>

      <button
        onClick={handleCreateUser}
        className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
      >
        ➕ Create User
      </button>

      {status && <p className="mt-2 text-sm text-gray-700">{status}</p>}
    </div>
  );
}
