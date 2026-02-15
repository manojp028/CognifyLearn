# CognifyLearn – Cognitive Intelligence Driven Multiplayer Learning Platform

A production-quality full-stack web application built for hackathon demo: **cognitive intelligence** (adaptive difficulty, misconception detection, engagement scoring) with **multiplayer** and **teacher analytics**.

---

## Tech Stack

| Layer   | Stack |
|--------|--------|
| Backend | Python 3, Flask, MongoDB, JWT, bcrypt |
| Frontend | React 18, Vite, Tailwind CSS, Framer Motion, Chart.js, React Router, Axios |
| Design  | Dark theme, glassmorphism, micro-animations, dashboard-first |

---

## Run Instructions

### Prerequisites

- **Python 3.10+** and **Node.js 18+** installed
- **MongoDB** running locally (default: `mongodb://localhost:27017/`)

### 1. Backend

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate
pip install -r requirements.txt
python app.py
```

API runs at **http://localhost:5000**. Health: `GET http://localhost:5000/api/health`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at **http://localhost:5173**. The Vite dev server proxies `/api` to the backend.

### 3. First run

- Open **http://localhost:5173**
- **Register** as Student or Teacher (e.g. student@test.com / teacher@test.com)
- Student: use **Dashboard → Quiz** and **Multiplayer**
- Teacher: use **Dashboard → Analytics** to see engagement and per-student charts

---

## Demo Flow (Judge-Friendly)

1. **Landing / Login**  
   Show login and register (student vs teacher). Register one student and one teacher.

2. **Student Dashboard**  
   Animated stat cards: Accuracy %, Confidence Index, Rank, Focus Topic. Click **Practice Quiz**.

3. **Quiz**  
   Answer a question, move the **confidence slider**, submit. Show **instant feedback**: correct/incorrect, **adaptive difficulty** message, and **misconception** message when high confidence + wrong.

4. **Multiplayer**  
   Create room → copy code. (Optional: second browser/incognito, register another student, join with code.) Submit score → **leaderboard** updates; mention countdown and score-delta feel.

5. **Teacher Dashboard**  
   Login as teacher. Show **class engagement score** and student list.

6. **Teacher Analytics**  
   Select a student. Walk through:
   - **Scatter: Confidence vs Accuracy** – “High confidence + wrong = misconception; we use this to target review.”
   - **Line: Learning progress** – “Improvement and consistency over time.”
   - **Bar: Topic performance & misconceptions** – “Data-driven focus for teaching.”
   - **Engagement insights** panel – “Cognitive behavior, misconception detection, improvement tracking, data-driven teaching.”

---

## Hackathon Pitch Summary

**Problem:** Traditional quizzes don’t capture *how* confident learners are, so overconfidence and misconceptions go unnoticed. Teachers lack clear signals on where to focus.

**Solution:** CognifyLearn collects **answer + confidence + response time** per question. A **rule-based intelligence layer** provides:

- **Adaptive difficulty** – adjust next question difficulty from performance and confidence.
- **Misconception detection** – flag “high confidence + wrong” for review.
- **Learning streaks** – consecutive-day activity.
- **Engagement score** – composite for teachers (accuracy, sessions, streaks, confidence, misconceptions).

**Multiplayer** adds live rooms, codes, and leaderboards for engagement. **Teacher analytics** (scatter, line, bar, engagement panel) support **cognitive behavior analysis**, **misconception detection**, **learning improvement tracking**, and **data-driven teaching**—without requiring ML, so it’s hackathon-friendly and explainable.

**Differentiator:** Premium dark UI, glassmorphism, Framer Motion, and Chart.js make it feel like a real product; the “confidence + wrong = misconception” story is clear and judge-ready.

---

## Project Structure

```
congnified pro/
├── backend/
│   ├── app.py              # Flask entry, CORS, route registration
│   ├── config.py           # Config and env
│   ├── requirements.txt
│   ├── models/             # User, Quiz, Room, Analytics
│   ├── routes/             # auth, quiz, multiplayer, analytics
│   ├── services/           # IntelligenceEngine, AuthService, AnalyticsService
│   └── utils/              # JWT helpers
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   ├── api/client.js
│   │   ├── context/AuthContext.jsx
│   │   ├── components/Layout.jsx
│   │   └── pages/
│   │       ├── Login.jsx, Register.jsx
│   │       ├── student/ Dashboard, Quiz, Multiplayer
│   │       └── teacher/ Dashboard, Analytics
│   └── public/
└── README.md
```

---

## API Summary

| Area | Endpoints |
|------|-----------|
| Auth | `POST /api/auth/register`, `POST /api/auth/login` |
| Quiz | `GET /api/quiz/questions`, `POST /api/quiz/submit`, `GET /api/quiz/topics` |
| Multiplayer | `POST /api/multiplayer/rooms`, `POST /api/multiplayer/rooms/join`, `POST /api/multiplayer/rooms/:id/score`, `GET /api/multiplayer/rooms/:id/leaderboard` |
| Analytics | `GET /api/analytics/dashboard`, `accuracy-confidence`, `topic-performance`, `progress` |
| Teacher | `GET /api/analytics/teacher/engagement`, `teacher/student/:id/accuracy-confidence`, `topic-performance`, `progress` |

All protected routes use header: `Authorization: Bearer <token>`.

---

**CognifyLearn** – Cognitive Intelligence Driven Multiplayer Learning Platform.  
Suitable for national-level hackathon demo and judging.
