import { Outlet, Link } from "react-router-dom";

export default function Layout() {
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md p-6 space-y-6">
        <h2 className="text-2xl font-bold text-purple-700">LMS Portal</h2>
        <nav className="space-y-4">
          <Link to="/dashboard/student" className="block text-gray-700 hover:text-purple-600">Student Dashboard</Link>
          <Link to="/dashboard/teacher" className="block text-gray-700 hover:text-purple-600">Teacher Dashboard</Link>
          <Link to="/dashboard/admin" className="block text-gray-700 hover:text-purple-600">Admin Dashboard</Link>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Navbar */}
        <header className="bg-white shadow px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold text-gray-800">Welcome to LMS</h1>
          <button
            onClick={() => {
              localStorage.clear();
              window.location.href = "/";
            }}
            className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
          >
            Logout
          </button>
        </header>

        {/* Page Content */}
        <main className="p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}