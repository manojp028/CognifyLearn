import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Scatter, Line, Bar } from "react-chartjs-2";
import Layout from "../../components/Layout";
import { analytics } from "../../api/client";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: "#94a3b8" } },
  },
  scales: {
    x: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.06)" } },
    y: { ticks: { color: "#94a3b8" }, grid: { color: "rgba(255,255,255,0.06)" } },
  },
};

export default function TeacherAnalytics() {
  const [engagement, setEngagement] = useState({ students: [], class_engagement_score: 0 });
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [accuracyConfidence, setAccuracyConfidence] = useState([]);
  const [topicPerformance, setTopicPerformance] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analytics.teacherEngagement().then(({ data }) => {
      setEngagement(data);
      if (data.students?.length && !selectedStudent) setSelectedStudent(data.students[0].user_id);
    }).catch(() => setEngagement({ students: [], class_engagement_score: 0 })).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedStudent) return;
    Promise.all([
      analytics.teacherStudentAccuracy(selectedStudent).then((r) => r.data.data || []),
      analytics.teacherStudentTopic(selectedStudent).then((r) => r.data.data || []),
      analytics.teacherStudentProgress(selectedStudent, 30).then((r) => r.data.data || []),
    ]).then(([accConf, topic, prog]) => {
      setAccuracyConfidence(accConf);
      setTopicPerformance(topic);
      setProgress(prog);
    }).catch(() => {
      setAccuracyConfidence([]);
      setTopicPerformance([]);
      setProgress([]);
    });
  }, [selectedStudent]);

  const scatterData = {
    datasets: [
      {
        label: "Correct",
        data: accuracyConfidence.filter((p) => p.accuracy === 1).map((p) => ({ x: p.confidence * 100, y: 100 })),
        backgroundColor: "rgba(34, 197, 94, 0.6)",
        borderColor: "rgb(34, 197, 94)",
      },
      {
        label: "Incorrect",
        data: accuracyConfidence.filter((p) => p.accuracy === 0).map((p) => ({ x: p.confidence * 100, y: 0 })),
        backgroundColor: "rgba(239, 68, 68, 0.6)",
        borderColor: "rgb(239, 68, 68)",
      },
    ],
  };

  const lineData = {
    labels: progress.map((p) => p.date),
    datasets: [
      {
        label: "Accuracy %",
        data: progress.map((p) => (p.accuracy ?? 0) * 100),
        borderColor: "rgb(99, 102, 241)",
        backgroundColor: "rgba(99, 102, 241, 0.1)",
        fill: true,
        tension: 0.3,
      },
      {
        label: "Avg confidence",
        data: progress.map((p) => (p.avg_confidence ?? 0) * 100),
        borderColor: "rgb(168, 85, 247)",
        borderDash: [5, 5],
        fill: false,
        tension: 0.3,
      },
    ],
  };

  const barData = {
    labels: topicPerformance.map((t) => t.topic),
    datasets: [
      {
        label: "Accuracy %",
        data: topicPerformance.map((t) => (t.accuracy ?? 0) * 100),
        backgroundColor: "rgba(99, 102, 241, 0.7)",
        borderColor: "rgb(99, 102, 241)",
        borderWidth: 1,
      },
      {
        label: "Misconceptions",
        data: topicPerformance.map((t) => t.misconceptions ?? 0),
        backgroundColor: "rgba(234, 179, 8, 0.7)",
        borderColor: "rgb(234, 179, 8)",
        borderWidth: 1,
      },
    ],
  };

  return (
    <Layout title="Analytics">
      <div className="mb-6">
        <label className="block text-sm font-medium text-white/70">View student</label>
        <select
          value={selectedStudent ?? ""}
          onChange={(e) => setSelectedStudent(e.target.value || null)}
          className="mt-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-white"
        >
          <option value="">—</option>
          {engagement.students?.map((s) => (
            <option key={s.user_id} value={s.user_id}>
              {s.user_id?.slice(-8)} — Engagement: {s.engagement_score}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card overflow-hidden border border-white/10 p-6"
        >
          <h3 className="mb-2 text-lg font-semibold text-white">Confidence vs accuracy</h3>
          <p className="mb-4 text-sm text-white/60">
            Cognitive behavior: high confidence + wrong answer suggests misconception. Green = correct, red = incorrect.
          </p>
          <div className="h-72">
            {accuracyConfidence.length ? (
              <Scatter data={scatterData} options={{ ...chartDefaults, scales: { ...chartDefaults.scales, y: { ...chartDefaults.scales.y, min: -10, max: 110 } } }} />
            ) : (
              <div className="flex h-full items-center justify-center text-white/50">No data for this student</div>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card overflow-hidden border border-white/10 p-6"
        >
          <h3 className="mb-2 text-lg font-semibold text-white">Learning progress over time</h3>
          <p className="mb-4 text-sm text-white/60">
            Daily accuracy and average confidence. Tracks improvement and consistency.
          </p>
          <div className="h-72">
            {progress.length ? (
              <Line data={lineData} options={chartDefaults} />
            ) : (
              <div className="flex h-full items-center justify-center text-white/50">No progress data</div>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card overflow-hidden border border-white/10 p-6 lg:col-span-2"
        >
          <h3 className="mb-2 text-lg font-semibold text-white">Topic-wise performance & misconceptions</h3>
          <p className="mb-4 text-sm text-white/60">
            Bar: accuracy per topic. Orange: misconception count — data-driven focus for teaching.
          </p>
          <div className="h-72">
            {topicPerformance.length ? (
              <Bar data={barData} options={{ ...chartDefaults, scales: { ...chartDefaults.scales, y: { ...chartDefaults.scales.y, max: 100 } } }} />
            ) : (
              <div className="flex h-full items-center justify-center text-white/50">No topic data</div>
            )}
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-8 glass-card border border-amber-500/20 bg-amber-500/5 p-6"
      >
        <h3 className="text-lg font-semibold text-amber-200">Engagement insights</h3>
        <ul className="mt-4 list-inside list-disc space-y-2 text-sm text-white/80">
          <li><strong>Cognitive behavior analysis:</strong> Use the scatter plot to spot overconfidence (high confidence, wrong answer) and target remediation.</li>
          <li><strong>Misconception detection:</strong> Topics with high misconception counts need revisiting in class.</li>
          <li><strong>Learning improvement tracking:</strong> The progress chart shows whether practice is translating into better accuracy and confidence.</li>
          <li><strong>Data-driven teaching:</strong> Focus review on weak topics and students with low engagement scores.</li>
        </ul>
      </motion.div>
    </Layout>
  );
}
