/**
 * Axios API client with JWT attachment and base URL.
 */
import axios from "axios";

const client = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem("cognify_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("cognify_token");
      localStorage.removeItem("cognify_user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export const auth = {
  login: (email, password) => client.post("/auth/login", { email, password }),
  register: (email, password, name, role) =>
    client.post("/auth/register", { email, password, name, role }),
};

export const quiz = {
  getQuestion: (params) => client.get("/quiz/questions", { params }),
  submit: (questionId, answerIndex, confidence, responseTimeMs) =>
    client.post("/quiz/submit", {
      question_id: questionId,
      answer_index: answerIndex,
      confidence,
      response_time_ms: responseTimeMs,
    }),
  topics: () => client.get("/quiz/topics"),
};

export const multiplayer = {
  createRoom: (name, maxParticipants = 10) =>
    client.post("/multiplayer/rooms", { name, max_participants: maxParticipants }),
  joinRoom: (code) => client.post("/multiplayer/rooms/join", { code }),
  submitScore: (roomId, score) =>
    client.post(`/multiplayer/rooms/${roomId}/score`, { score }),
  leaderboard: (roomId, limit = 20) =>
    client.get(`/multiplayer/rooms/${roomId}/leaderboard`, { params: { limit } }),
};

export const analytics = {
  dashboard: () => client.get("/analytics/dashboard"),
  accuracyConfidence: (limit = 100) =>
    client.get("/analytics/accuracy-confidence", { params: { limit } }),
  topicPerformance: () => client.get("/analytics/topic-performance"),
  progress: (days = 30) => client.get("/analytics/progress", { params: { days } }),
  teacherEngagement: () => client.get("/analytics/teacher/engagement"),
  teacherStudentAccuracy: (studentId) =>
    client.get(`/analytics/teacher/student/${studentId}/accuracy-confidence`),
  teacherStudentTopic: (studentId) =>
    client.get(`/analytics/teacher/student/${studentId}/topic-performance`),
  teacherStudentProgress: (studentId, days = 30) =>
    client.get(`/analytics/teacher/student/${studentId}/progress`, { params: { days } }),
};

export default client;
