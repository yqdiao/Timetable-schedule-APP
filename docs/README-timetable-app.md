# Timetable App

Full-stack personal timetable and schedule management application.

## Tech Stack
- Frontend: React 18 + TypeScript + Vite + FullCalendar
- Backend: Node.js + Express
- Data: file-based JSON (no MongoDB required)
- Authentication: JWT

## Features
- User authentication (sign up/login)
- Calendar views (Day/Week/Month)
- Event management (create, edit, delete)
- Drag & drop event rescheduling
- Recurring events (daily, weekly, monthly, yearly)
- Reminders with browser notifications
- Categories & filters
- Import/Export (ICS format)
- Natural language event input

## Getting Started

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env and set JWT_SECRET (required for production)
npm start
```
- Backend default port: **5000**. If 5000 is in use (e.g. on macOS), run with `PORT=5001 npm start`.
- If `npm run dev` (watch mode) fails with "too many open files" (EMFILE), use `npm start` instead and set `PORT=5001` if needed.

### Frontend
```bash
cd frontend
npm install
npm run dev
```
- Frontend runs on `http://localhost:5173` (or next free port). API requests are proxied to the backend; ensure `vite.config.ts` proxy target matches your backend port (default `http://localhost:5001` if you use PORT=5001).

### One-command start (from timetable-app root)
```bash
npm run dev
```
Starts both backend and frontend (requires `concurrently`; see root `package.json`).
