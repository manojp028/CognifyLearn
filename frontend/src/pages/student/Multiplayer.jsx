import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Layout from "../../components/Layout";
import { multiplayer as api } from "../../api/client";

const COUNTDOWN_SEC = 5;

export default function StudentMultiplayer() {
  const [mode, setMode] = useState("menu"); // menu | create | join | room
  const [roomCode, setRoomCode] = useState("");
  const [roomName, setRoomName] = useState("My Room");
  const [room, setRoom] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [score, setScore] = useState("");
  const [lastDelta, setLastDelta] = useState(null);
  const [countdown, setCountdown] = useState(null);
  const countdownRef = useRef(null);

  const loadLeaderboard = (roomId) => {
    if (!roomId) return;
    api.leaderboard(roomId).then(({ data }) => setLeaderboard(data.leaderboard || []));
  };

  useEffect(() => {
    if (!room?.id) return;
    const id = setInterval(() => loadLeaderboard(room.id), 3000);
    return () => clearInterval(id);
  }, [room?.id]);

  const handleCreate = () => {
    api.createRoom(roomName, 10).then(({ data }) => {
      setRoom(data.room);
      setMode("room");
      loadLeaderboard(data.room.id);
    }).catch(() => setMode("menu"));
  };

  const handleJoin = () => {
    if (!roomCode.trim()) return;
    api.joinRoom(roomCode.trim().toUpperCase()).then(({ data }) => {
      setRoom(data.room);
      setMode("room");
      loadLeaderboard(data.room.id);
    }).catch(() => setMode("menu"));
  };

  const handleSubmitScore = () => {
    const s = parseInt(score, 10);
    if (!room?.id || isNaN(s)) return;
    setCountdown(COUNTDOWN_SEC);
    const prevRank = leaderboard.findIndex((r) => r.user_name); // simplified
    api.submitScore(room.id, s).then(() => {
      loadLeaderboard(room.id);
      setScore("");
      setLastDelta({ value: `+${s}`, key: Date.now() });
      setTimeout(() => setLastDelta(null), 2000);
    });
  };

  useEffect(() => {
    if (countdown == null || countdown <= 0) {
      if (countdownRef.current) clearInterval(countdownRef.current);
      return;
    }
    countdownRef.current = setInterval(() => {
      setCountdown((c) => (c <= 1 ? 0 : c - 1));
    }, 1000);
    return () => clearInterval(countdownRef.current);
  }, [countdown]);

  return (
    <Layout title="Multiplayer">
      <div className="mx-auto max-w-2xl">
        <AnimatePresence mode="wait">
          {mode === "menu" && (
            <motion.div
              key="menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid gap-4 sm:grid-cols-2"
            >
              <motion.div
                whileHover={{ y: -4 }}
                className="glass-card cursor-pointer border border-white/10 p-6"
                onClick={() => setMode("create")}
              >
                <h3 className="text-lg font-semibold text-white">Create room</h3>
                <p className="mt-2 text-sm text-white/60">Start a new game and share the code.</p>
              </motion.div>
              <motion.div
                whileHover={{ y: -4 }}
                className="glass-card cursor-pointer border border-white/10 p-6"
                onClick={() => setMode("join")}
              >
                <h3 className="text-lg font-semibold text-white">Join room</h3>
                <p className="mt-2 text-sm text-white/60">Enter a 6-letter code to join.</p>
              </motion.div>
            </motion.div>
          )}

          {mode === "create" && (
            <motion.div key="create" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="glass-card p-6">
              <label className="block text-sm font-medium text-white/80">Room name</label>
              <input
                type="text"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="mt-2 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white"
              />
              <div className="mt-4 flex gap-3">
                <button onClick={() => setMode("menu")} className="rounded-lg border border-white/10 px-4 py-2 text-white/80">Back</button>
                <button onClick={handleCreate} className="rounded-lg bg-indigo-500 px-4 py-2 text-white">Create</button>
              </div>
            </motion.div>
          )}

          {mode === "join" && (
            <motion.div key="join" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="glass-card p-6">
              <label className="block text-sm font-medium text-white/80">Room code</label>
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                maxLength={6}
                placeholder="ABC123"
                className="mt-2 w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/40"
              />
              <div className="mt-4 flex gap-3">
                <button onClick={() => setMode("menu")} className="rounded-lg border border-white/10 px-4 py-2 text-white/80">Back</button>
                <button onClick={handleJoin} className="rounded-lg bg-violet-500 px-4 py-2 text-white">Join</button>
              </div>
            </motion.div>
          )}

          {mode === "room" && room && (
            <motion.div key="room" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-white">{room.name}</h2>
                  <p className="mt-1 font-mono text-2xl tracking-widest text-indigo-300">{room.code}</p>
                </div>
                <button onClick={() => { setMode("menu"); setRoom(null); }} className="rounded-lg border border-white/10 px-4 py-2 text-white/80">Leave</button>
              </div>

              <div className="glass-card-strong border border-white/10 p-6">
                <h3 className="mb-4 text-lg font-semibold text-white">Submit score</h3>
                <div className="flex gap-3">
                  <input
                    type="number"
                    value={score}
                    onChange={(e) => setScore(e.target.value)}
                    placeholder="Score"
                    className="flex-1 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/40"
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSubmitScore}
                    className="rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 px-6 py-3 font-medium text-white"
                  >
                    Submit
                  </motion.button>
                </div>
                {lastDelta && (
                  <motion.span
                    key={lastDelta.key}
                    initial={{ scale: 1.5, opacity: 1 }}
                    animate={{ scale: 1, opacity: 0.8 }}
                    className="mt-2 inline-block text-lg font-bold text-emerald-400"
                  >
                    {lastDelta.value} pts
                  </motion.span>
                )}
              </div>

              {countdown != null && countdown > 0 && (
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  className="flex justify-center"
                >
                  <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-indigo-500 bg-indigo-500/20 text-3xl font-bold text-white">
                    {countdown}
                  </div>
                </motion.div>
              )}

              <div className="glass-card-strong border border-white/10 p-6">
                <h3 className="mb-4 text-lg font-semibold text-white">Leaderboard</h3>
                <ul className="space-y-2">
                  {leaderboard.length === 0 ? (
                    <li className="text-white/50">No scores yet. Submit to appear here.</li>
                  ) : (
                    leaderboard.map((row, i) => (
                      <motion.li
                        key={row.user_id + row.score + i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="flex items-center justify-between rounded-lg border border-white/5 bg-white/5 px-4 py-3"
                      >
                        <span className="font-medium text-white">
                          #{row.rank} {row.user_name}
                        </span>
                        <span className="text-lg font-bold text-amber-400">{row.score}</span>
                      </motion.li>
                    ))
                  )}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
