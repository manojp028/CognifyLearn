import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Layout from "../../components/Layout";
import { analytics } from "../../api/client";

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1 } }),
};

const statCards = [
  {
    key: "accuracy_percent",
    label: "Accuracy",
    suffix: "%",
    gradient: "from-emerald-500/20 to-emerald-600/10",
    border: "border-emerald-500/30",
    icon: "📊",
  },
  {
    key: "confidence_index",
    label: "Confidence Index",
    suffix: "",
    gradient: "from-indigo-500/20 to-indigo-600/10",
    border: "border-indigo-500/30",
    icon: "🎯",
  },
  {
    key: "current_rank",
    label: "Current Rank",
    suffix: "",
    gradient: "from-amber-500/20 to-amber-600/10",
    border: "border-amber-500/30",
    icon: "🏆",
  },
  {
    key: "weak_topic",
    label: "Focus Topic",
    suffix: "",
    gradient: "from-rose-500/20 to-rose-600/10",
    border: "border-rose-500/30",
    icon: "📚",
    isText: true,
  },
];

export default function StudentDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analytics
      .dashboard()
      .then(({ data }) => setStats(data))
      .catch(() => setStats({
        accuracy_percent: 0,
        confidence_index: 0,
        current_rank: "—",
        weak_topic: "Keep practicing to reveal",
        streak_days: 0,
      }))
      .finally(() => setLoading(false));
  }, []);

  const valueFor = (card) => {
    if (!stats) return card.isText ? "—" : "0";
    const v = stats[card.key];
    if (card.isText) return v ?? "—";
    return typeof v === "number" ? v : (v ?? 0);
  };

  return (
    <Layout title="Dashboard">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, i) => (
          <motion.div
            key={card.key}
            custom={i}
            variants={cardVariants}
            initial="hidden"
            animate="visible"
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className={`glass-card overflow-hidden border ${card.border} bg-gradient-to-br ${card.gradient} p-6`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-white/60">{card.label}</p>
                {loading ? (
                  <div className="mt-2 h-9 w-20 animate-pulse rounded bg-white/10" />
                ) : (
                  <p className="mt-2 text-2xl font-bold text-white">
                    {card.isText ? valueFor(card) : `${valueFor(card)}${card.suffix}`}
                  </p>
                )}
              </div>
              <span className="text-3xl opacity-80">{card.icon}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {stats?.streak_days != null && stats.streak_days > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-6 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-amber-200"
        >
          🔥 Learning streak: <strong>{stats.streak_days}</strong> day{stats.streak_days !== 1 ? "s" : ""}
        </motion.div>
      )}

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          whileHover={{ scale: 1.02 }}
          className="glass-card group border border-white/10 p-6"
        >
          <h3 className="text-lg font-semibold text-white">Practice Quiz</h3>
          <p className="mt-2 text-sm text-white/60">
            Answer questions with confidence levels. Our engine adapts difficulty and detects misconceptions.
          </p>
          <Link
            to="/student/quiz"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-500/20 px-4 py-2 text-sm font-medium text-indigo-300 transition group-hover:bg-indigo-500/30"
          >
            Start Quiz →
          </Link>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          whileHover={{ scale: 1.02 }}
          className="glass-card group border border-white/10 p-6"
        >
          <h3 className="text-lg font-semibold text-white">Multiplayer</h3>
          <p className="mt-2 text-sm text-white/60">
            Create or join a room and compete on the live leaderboard. Submit scores and see rankings.
          </p>
          <Link
            to="/student/multiplayer"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-500/20 px-4 py-2 text-sm font-medium text-violet-300 transition group-hover:bg-violet-500/30"
          >
            Multiplayer →
          </Link>
        </motion.div>
      </div>
    </Layout>
  );
}
