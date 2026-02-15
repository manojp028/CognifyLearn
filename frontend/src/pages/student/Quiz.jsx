import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Layout from "../../components/Layout";
import { quiz as api } from "../../api/client";

export default function StudentQuiz() {
  const [question, setQuestion] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [confidence, setConfidence] = useState(0.5);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [loadingQuestion, setLoadingQuestion] = useState(true);
  const startTime = useRef(null);

  const fetchQuestion = (topic, difficulty) => {
    setLoadingQuestion(true);
    setQuestion(null);
    setFeedback(null);
    setSelectedIndex(null);
    setConfidence(0.5);
    const params = {};
    if (topic) params.topic = topic;
    if (difficulty) params.difficulty = difficulty;
    api
      .getQuestion(params)
      .then(({ data }) => {
        setQuestion(data);
        startTime.current = Date.now();
      })
      .catch(() => setQuestion(null))
      .finally(() => setLoadingQuestion(false));
  };

  useEffect(() => {
    fetchQuestion();
  }, []);

  const handleSubmit = () => {
    if (!question || selectedIndex === null || loading) return;
    setLoading(true);
    const responseTimeMs = Math.round(Date.now() - startTime.current);
    api
      .submit(question.id, selectedIndex, confidence, responseTimeMs)
      .then(({ data }) => {
        setFeedback({
          correct: data.correct,
          message: data.feedback,
          isMisconception: data.is_misconception,
          nextDifficulty: data.next_difficulty,
        });
      })
      .catch(() => setFeedback({ correct: false, message: "Submission failed. Try again." }))
      .finally(() => setLoading(false));
  };

  const nextQuestion = () => {
    const nextDiff = feedback?.nextDifficulty;
    fetchQuestion(question?.topic, nextDiff);
  };

  return (
    <Layout title="Quiz">
      <div className="mx-auto max-w-2xl">
        {loadingQuestion && !question ? (
          <div className="glass-card flex min-h-[320px] items-center justify-center p-8">
            <div className="text-white/60">Loading question…</div>
          </div>
        ) : !question ? (
          <div className="glass-card p-8 text-center text-white/70">
            No questions available. Try again later.
          </div>
        ) : (
          <>
            <AnimatePresence mode="wait">
              {!feedback ? (
                <motion.div
                  key="q"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="glass-card-strong overflow-hidden border border-white/10 p-6 sm:p-8"
                >
                  <div className="mb-4 flex items-center gap-2">
                    <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-xs text-indigo-300">
                      {question.topic}
                    </span>
                    <span className="text-xs text-white/50">Difficulty {question.difficulty}</span>
                  </div>
                  <h2 className="text-xl font-medium text-white">{question.question}</h2>
                  <ul className="mt-6 space-y-3">
                    {question.options?.map((opt, i) => (
                      <motion.li
                        key={i}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => setSelectedIndex(i)}
                        className={`cursor-pointer rounded-lg border px-4 py-3 text-white/90 transition ${
                          selectedIndex === i
                            ? "border-indigo-500 bg-indigo-500/20"
                            : "border-white/10 bg-white/5 hover:border-white/20"
                        }`}
                      >
                        {opt}
                      </motion.li>
                    ))}
                  </ul>
                  <div className="mt-6">
                    <label className="mb-2 block text-sm font-medium text-white/70">
                      How confident are you? (0–100%)
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={confidence}
                      onChange={(e) => setConfidence(parseFloat(e.target.value))}
                      className="h-2 w-full accent-indigo-500"
                    />
                    <p className="mt-1 text-sm text-white/50">{Math.round(confidence * 100)}%</p>
                  </div>
                  <motion.button
                    disabled={selectedIndex === null || loading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSubmit}
                    className="mt-6 w-full rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 py-3 font-medium text-white disabled:opacity-50"
                  >
                    {loading ? "Submitting…" : "Submit answer"}
                  </motion.button>
                </motion.div>
              ) : (
                <motion.div
                  key="feedback"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass-card-strong overflow-hidden border border-white/10 p-6 sm:p-8"
                >
                  <div
                    className={`rounded-lg border p-4 ${
                      feedback.isMisconception
                        ? "border-amber-500/40 bg-amber-500/10"
                        : feedback.correct
                        ? "border-emerald-500/40 bg-emerald-500/10"
                        : "border-rose-500/40 bg-rose-500/10"
                    }`}
                  >
                    <p className="font-medium text-white">
                      {feedback.correct ? "Correct" : feedback.isMisconception ? "Misconception detected" : "Incorrect"}
                    </p>
                    <p className="mt-2 text-sm text-white/80">{feedback.message}</p>
                  </div>
                  <p className="mt-4 text-sm text-white/50">
                    Next question difficulty: {feedback.nextDifficulty ?? question.difficulty}
                  </p>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={nextQuestion}
                    className="mt-6 w-full rounded-lg bg-indigo-500/20 py-3 font-medium text-indigo-300 hover:bg-indigo-500/30"
                  >
                    Next question
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </Layout>
  );
}
