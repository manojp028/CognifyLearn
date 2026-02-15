import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Layout from "../../components/Layout";
import { analytics } from "../../api/client";

export default function TeacherDashboard() {
  const [engagement, setEngagement] = useState({ students: [], class_engagement_score: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analytics
      .teacherEngagement()
      .then(({ data }) => setEngagement(data))
      .catch(() => setEngagement({ students: [], class_engagement_score: 0 }))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout title="Teacher Dashboard">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card mb-8 border border-indigo-500/20 bg-gradient-to-br from-indigo-500/10 to-violet-500/10 p-6"
      >
        <h2 className="text-lg font-semibold text-white">Class engagement score</h2>
        {loading ? (
          <div className="mt-2 h-12 w-32 animate-pulse rounded bg-white/10" />
        ) : (
          <p className="mt-2 text-4xl font-bold text-white">{engagement.class_engagement_score ?? 0}</p>
        )}
        <p className="mt-1 text-sm text-white/60">Aggregate of accuracy, sessions, streaks, and confidence</p>
      </motion.div>

      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Student overview</h3>
        <Link
          to="/teacher/analytics"
          className="rounded-lg bg-indigo-500/20 px-4 py-2 text-sm font-medium text-indigo-300 hover:bg-indigo-500/30"
        >
          Full analytics →
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-white/10">
        {loading ? (
          <div className="p-8 text-center text-white/50">Loading…</div>
        ) : engagement.students?.length === 0 ? (
          <div className="p-8 text-center text-white/50">No student data yet. Students need to attempt quizzes.</div>
        ) : (
          <ul className="divide-y divide-white/5">
            {engagement.students?.slice(0, 15).map((s, i) => (
              <motion.li
                key={s.user_id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="flex items-center justify-between px-4 py-3 hover:bg-white/5"
              >
                <span className="text-white/90">Student {s.user_id?.slice(-6)}</span>
                <div className="flex gap-4 text-sm">
                  <span className="text-white/60">Accuracy: {s.accuracy}%</span>
                  <span className="text-white/60">Engagement: {s.engagement_score}</span>
                </div>
              </motion.li>
            ))}
          </ul>
        )}
      </div>
    </Layout>
  );
}
