import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";

const navStudent = [
  { to: "/student/dashboard", label: "Dashboard" },
  { to: "/student/quiz", label: "Quiz" },
  { to: "/student/multiplayer", label: "Multiplayer" },
];
const navTeacher = [
  { to: "/teacher/dashboard", label: "Dashboard" },
  { to: "/teacher/analytics", label: "Analytics" },
];

export default function Layout({ children, title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const nav = user?.role === "teacher" ? navTeacher : navStudent;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-cognify-dark bg-gradient-mesh">
      <header className="sticky top-0 z-50 border-b border-white/5 bg-cognify-dark/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to={user?.role === "teacher" ? "/teacher/dashboard" : "/student/dashboard"} className="flex items-center gap-2">
            <span className="text-xl font-semibold tracking-tight text-white">CognifyLearn</span>
            <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-xs text-indigo-300">
              {user?.role === "teacher" ? "Teacher" : "Student"}
            </span>
          </Link>
          <nav className="flex items-center gap-1">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-lg px-3 py-2 text-sm text-white/70 transition hover:bg-white/5 hover:text-white"
              >
                {item.label}
              </Link>
            ))}
            <div className="ml-4 flex items-center gap-2">
              <span className="text-sm text-white/50">{user?.name}</span>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleLogout}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-white/80 hover:bg-white/10"
              >
                Logout
              </motion.button>
            </div>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {title && (
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 text-2xl font-semibold text-white"
          >
            {title}
          </motion.h1>
        )}
        {children}
      </main>
    </div>
  );
}
