import React from "react";
import { RouterProvider, createBrowserRouter } from "react-router-dom";

import Login from "./pages/Login";
import Layout from "./Layout";
import StudentHome from "./pages/StudentHome";
import TeacherDashboard from "./pages/TeacherDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import TakeQuizWrapper from "./components/TakeQuizWrapper";
import QuizResult from "./components/QuizResult";
import CourseDetail from "./components/CourseDetail";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Login />,
    errorElement: <div className="p-6 text-red-600">Login page not found</div>,
  },
  {
    path: "/dashboard",
    element: <Layout />,
    errorElement: <div className="p-6 text-red-600">Dashboard route not found</div>,
    children: [
      {
        path: "student",
        element: <StudentHome />,
      },
      {
        path: "student/quiz/:quizId",
        element: <TakeQuizWrapper />,
      },
      {
        path: "student/quiz/:quizId/result",
        element: <QuizResult />,
      },
      {
    path: "student/course/:courseId",
    element: <CourseDetail />,
    },
      {
        path: "teacher",
        element: <TeacherDashboard />,
      },
      {
        path: "admin",
        element: <AdminDashboard />,
      },
    ],
  },
  {
    path: "*",
    element: <div className="p-6 text-red-600">Page not found</div>,
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
