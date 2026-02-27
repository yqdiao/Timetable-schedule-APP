# Timetable App – Full Feature Summary & Reproduction Prompt

This document summarizes all implemented features and provides a detailed English prompt for reproducing the project (e.g. with Codebuddy plan + prompt).

---

## 1. Project Overview

- **Name:** Timetable App (CUHK-Shenzhen themed)
- **Type:** Full-stack web application for personal timetable and schedule management
- **Deployment:** Single server (Node/Express) serves both API and built frontend; optional ngrok for public URL

---

## 2. Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite 7, React Router |
| Calendar UI | FullCalendar (dayGrid, timeGrid, list, interaction) |
| Backend | Node.js, Express, ES modules |
| Auth | JWT, bcrypt (passwords hashed) |
| Data | File-based JSON (`backend/data/`): `users.json`, `events.json` — no MongoDB required |
| Proxy / Tunnel | Vite dev proxy to backend; ngrok for public URL |

---

## 3. Implemented Features (Summary)

### 3.1 Authentication & Users

- **Register:** Email + password; password hashed with bcrypt before storage
- **Login:** Email + password; returns JWT; token stored in `localStorage`
- **Guest mode:** "Continue as Guest" — no account; events stored in `localStorage` only (`guestEvents`, `guestId`, `isGuest`)
- **Protected routes:** Dashboard requires auth or guest; unauthenticated users redirected to Login
- **Logout / Exit Guest:** Clears token or guest flags and redirects to Login
- **Backend:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`; JWT in `Authorization: Bearer <token>`; `.env` for `JWT_SECRET` (warn if missing or default)

### 3.2 Calendar & Events

- **Views:** Month, Week, Day, List (FullCalendar plugins)
- **CRUD:** Create (click date or Quick Add), Read (list), Update (click event → modal), Delete (modal), Move (drag-and-drop)
- **Event fields:** Title, start, end, allDay, location, category, color, recurrence, reminder
- **Backend:** `GET/POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `PUT /api/events/:id/move`; events filtered by `userId` from JWT
- **Guest:** All event operations in memory/localStorage; no server calls for events

### 3.3 Quick Add (Natural Language)

- **Input:** Single line or multiple lines (newline or semicolon separated)
- **Parser:** Extracts title, date, time range or single time, all-day
  - Date: "March 6", "March 6, 2026", "6 March"; use real month names only (no "May" in "Review" mis-parsed)
  - Time: "14:00-16:00", "at 9:00"
  - Multiple events: split by newline or `;`, then parse each line
- **UI:** Textarea + "Add" button; success toast (green) or error message (red); message in English (e.g. "Added: Title, YYYY-MM-DD HH:MM-HH:MM")
- **After add:** Calendar navigates to the first added event’s date (`gotoDate`)
- **Backend:** Same `POST /api/events`; guest path writes to localStorage

### 3.4 Static / Overlay Events (No User Data)

- **Chinese national statutory holidays (all-day, English labels):** e.g. National Day & Mid-Autumn, Spring Festival / Lunar New Year, Qingming, Labour Day, Dragon Boat — dates for 2025–2026
- **CUHK-Shenzhen academic calendar (all-day, English labels):** e.g. Term 1/2 start, add-drop periods, last teaching day, examinations, graduation ceremony, summer term — from official registry (2025–2026)
- **Implementation:** Static array in frontend (e.g. in Calendar component); merged with user events for display only; distinct IDs and styling (e.g. orange for holidays, teal for academic); not editable/deletable by user

### 3.5 Time Grid Behaviour

- **When there are no timed events in the visible range:** Show full day (e.g. `slotMinTime` 00:00, `slotMaxTime` 24:00)
- **When there are timed events:** Compute min start and max end across those events; add padding (e.g. 1 hour each side); set `slotMinTime` / `slotMaxTime` so the time axis focuses on the event range (minimum span e.g. 6 hours) to make the task block appear larger

### 3.6 Theming & Branding

- **Year of the Horse / Lunar New Year:** Red and gold palette (e.g. `--cny-red`, `--cny-gold`); gradient header (deep red to gold); "Year of the Horse" badge; horse emoji in logo; subtle radial gradient background (e.g. `.cny-pattern`)
- **CUHK-Shenzhen:** "The Chinese University of Hong Kong, Shenzhen" in header and on Login/Register; "Academic Calendar" link in header to official registry; calendar caption "Academic calendar & holidays: CUHK-Shenzhen Registry" with link
- **All UI copy in English:** Buttons, placeholders, errors, toasts, labels

### 3.7 Single-App Deployment (Production)

- **Build:** `npm run build` (frontend → `frontend/dist`)
- **Serve:** Backend serves `frontend/dist` via `express.static`; SPA fallback: non-API `GET` → `index.html`
- **Env:** Backend loads `.env` from `backend/.env` (path relative to backend folder so it works when started from project root)
- **Data dir:** Under `backend/data/` (path from `__dirname`), so same regardless of cwd
- **Scripts:** Root `npm run start` = `node backend/src/server.js`; `npm run dev` = concurrently backend + frontend

### 3.8 Public & LAN Access

- **Bind:** Server listens on `0.0.0.0` so LAN devices can use `http://<host-IP>:PORT`
- **Ngrok:** Optional; `npm run tunnel` = `npx ngrok http PORT`; `npm run start:public` = start server + ngrok (with delay so server starts first). One-time: `npx ngrok config add-authtoken <token>`. Public URL e.g. `https://xxxx.ngrok-free.app`

### 3.9 Mobile / Responsive Optimizations

- **Viewport:** `width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover`; `theme-color`; no horizontal overflow
- **Touch:** Buttons and inputs min height ~44px; input/select/textarea font-size 16px where needed to avoid iOS zoom
- **Dashboard (small screens):** Header stacks vertically (logo + school name, then badges, then user + logout); smaller logo and badge text; school name wraps
- **Calendar (small screens):** Quick Add card full width; hint and caption wrap; form stacked (textarea then Add button full width)
- **FullCalendar toolbar (small screens):** Column layout; **current date chunk first** (order -1), then view buttons chunk, then prev/next/today chunk; **date font size** e.g. 0.65rem; **view buttons (month/week/day/list)** in two rows (each button ~50% width), smaller font (e.g. 0.5rem)
- **Events:** Allow wrap for long titles (e.g. Spring Festival); smaller font in grid; all-day event bar supports multi-line text
- **Event modal:** Bottom-sheet style on mobile (full width, rounded top); form groups and checkboxes touch-friendly; safe-area inset for bottom
- **Login/Register:** Form width adapts; all copy English

### 3.10 Other Backend

- **Calendar export/import:** e.g. `GET /api/calendar/export`, `POST /api/calendar/import` (ICS); optional
- **Port:** Configurable via `PORT` in `backend/.env`; default e.g. 5002 or 3098 as used in examples

---

## 4. Suggested Folder Structure

```
timetable-app/
├── package.json          # scripts: dev, build, start, tunnel, start:public
├── backend/
│   ├── src/
│   │   ├── server.js      # Express, CORS, static + SPA fallback, load .env from backend dir
│   │   ├── config/
│   │   │   └── fileDb.js  # readUsers, writeUsers, readEvents, writeEvents; data in backend/data
│   │   └── routes/
│   │       ├── auth.js    # register, login, getMe; bcrypt, JWT
│   │       ├── events.js  # CRUD + move; filter by userId
│   │       └── calendar.js
│   └── .env               # PORT, JWT_SECRET, (MONGODB_URI optional)
├── frontend/
│   ├── index.html
│   ├── vite.config.ts    # proxy /api to backend
│   ├── src/
│   │   ├── main.tsx, App.tsx
│   │   ├── api/index.ts   # axios baseURL /api; auth header from localStorage
│   │   ├── types/index.ts
│   │   ├── pages/
│   │   │   ├── Login.tsx, Register.tsx, Dashboard.tsx
│   │   └── components/
│   │       ├── Calendar.tsx      # FullCalendar, static events, slot range logic, Quick Add card
│   │       ├── EventModal.tsx
│   │       └── NaturalLanguageInput.tsx
│   │   └── utils/
│   │       └── naturalLanguageParser.ts  # parseNaturalLanguage, parseNaturalLanguageMultiple; month names
│   └── dist/              # after build
```

---

5. Reproduction Prompt (English, for Codebuddy Plan + Prompt)

Use the following prompt to reproduce this project. You can paste it into Codebuddy (or similar) after creating a plan.

---

**PROMPT START**

Build a full-stack **timetable / schedule web application** with the following specifications. All user-facing text must be in **English**.

**1. Stack and structure**

- **Frontend:** React 18 + TypeScript, Vite, React Router. Use FullCalendar (React) with plugins: dayGrid, timeGrid, list, interaction.
- **Backend:** Node.js with Express (ES modules). File-based storage only: store users and events in JSON files under `backend/data/` (e.g. `users.json`, `events.json`). No database required.
- **Auth:** JWT for logged-in users; bcrypt for hashing passwords on register and login. Support a "Guest" mode that uses no server-side auth and stores events only in the browser (e.g. localStorage).

**2. API and auth**

- **Auth routes:** `POST /api/auth/register` (email, password), `POST /api/auth/login` (returns JWT), `GET /api/auth/me` (protected). Use `Authorization: Bearer <token>`.
- **Events routes:** `GET /api/events`, `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `PUT /api/events/:id/move`. All event endpoints must filter by the authenticated user’s ID from the JWT. For guest users, do not call these endpoints; manage events in the frontend only (e.g. localStorage).
- **Config:** Backend reads `PORT` and `JWT_SECRET` from a `.env` file in the backend directory (path resolved relative to the backend so it works when running from project root). Warn on startup if `JWT_SECRET` is missing or default.

**3. Frontend pages and behaviour**

- **Login page:** Email, password, "Login"; link to Register; "Continue as Guest" that sets a guest flag and redirects to the dashboard.
- **Register page:** Email, password, confirm password; link to Login; optional "Continue as Guest".
- **Dashboard:** Protected; show a header (app name, user email or "Guest", Logout or "Exit Guest") and the main calendar. Fetch events from the API for logged-in users, or from localStorage for guests.

**4. Calendar and events**

- **Views:** Month, week, day, list. Allow creating events by clicking a date; editing and deleting by clicking an event. Support drag-and-drop to move events. Event form: title, start, end, all-day, location, category, color, recurrence, reminder (fields as needed).
- **Quick Add:** A text area where the user can type natural-language event descriptions (e.g. "Meeting March 6, 14:00-16:00" or "Review May 20"). Support **multiple events** in one submission: split input by newlines or semicolons and parse each line separately. Use a parser that recognizes real month names (e.g. "May 20" in "Review May 20") and time ranges (HH:MM-HH:MM) or single times. Show a clear success message (e.g. "Added: Title, YYYY-MM-DD HH:MM-HH:MM") or error in English. After a successful add, automatically navigate the calendar to the first added event’s date.

**5. Static overlay events (read-only)**

- Add a fixed set of **all-day events** that are always visible in the calendar and are **not** stored per user:
  - **Chinese national statutory holidays** (e.g. National Day & Mid-Autumn, Spring Festival / Lunar New Year, Qingming, Labour Day, Dragon Boat) for the 2025–2026 period, with English titles.
  - **CUHK-Shenzhen academic calendar** key dates (e.g. term start/end, add-drop periods, last teaching day, examinations, graduation, summer term) for 2025–2026, with English titles and labels like "CUHK-Shenzhen".
- Store these in the frontend (e.g. a constant array) and merge them with the user’s events for display only. Use distinct styling (e.g. colour) so they are visually separate from user-created events.

**6. Time grid behaviour**

- In week/day view, if the **visible date range has no timed events**, show the full day (e.g. 00:00–24:00). If it **has timed events**, compute the earliest start and latest end among those events, add padding (e.g. 1 hour), and set the time axis (e.g. FullCalendar `slotMinTime` / `slotMaxTime`) so that the visible range focuses on the event block (with a minimum span, e.g. 6 hours). Only consider non–all-day events for this logic.

**7. Theming and branding**

- Apply a **red and gold** theme (e.g. "Year of the Horse" / Lunar New Year style): gradient header (e.g. deep red to gold), subtle gold/red radial background, and a small "Year of the Horse" badge. Use a horse emoji in the app logo.
- Add **CUHK-Shenzhen** branding: display "The Chinese University of Hong Kong, Shenzhen" in the header and on Login/Register. Add a link "Academic Calendar" in the header and a line under the calendar such as "Academic calendar & holidays: CUHK-Shenzhen Registry", both linking to the official registry URL (e.g. https://registry.cuhk.edu.cn/page/277).

**8. Production build and single-server deployment**

- From the project root: `npm run build` should build the frontend into a `dist` folder (e.g. `frontend/dist`). `npm run start` should start only the backend (e.g. `node backend/src/server.js`). The backend must serve the built frontend as static files and, for any non-API GET request, return `index.html` (SPA fallback). Backend should load `.env` from the backend directory so the correct `PORT` and `JWT_SECRET` are used when started from the root. Data directory must be under the backend (e.g. `backend/data`) and path resolved from the backend source so it does not depend on the current working directory.

**9. Public and LAN access**

- Backend must listen on `0.0.0.0` so that other devices on the same network can access the app via `http://<host-IP>:PORT`.
- Add optional **ngrok** support: a script that runs `npx ngrok http <PORT>` (e.g. `npm run tunnel`), and optionally a script that starts the server and then starts ngrok (e.g. `npm run start:public`). Document that the user must run `npx ngrok config add-authtoken <token>` once. All UI and docs in English.

**10. Mobile and responsive behaviour**

- Set the viewport meta tag (e.g. `width=device-width`, `viewport-fit=cover`) and ensure the app does not overflow horizontally. Use touch-friendly minimum sizes (e.g. 44px) for buttons and inputs; use at least 16px font size for form inputs where possible to avoid iOS zoom.
- On small screens (e.g. max-width 768px):
  - **Header:** Stack vertically: app name and school name, then badges (e.g. "Year of the Horse", "Academic Calendar"), then user/guest and logout. Use smaller fonts and allow the school name to wrap.
  - **Quick Add:** Stack the form vertically: full-width text area then full-width "Add" button. Ensure hint text wraps (e.g. "Single line or multiple lines (newline/semicolon separated)").
  - **Calendar toolbar:** Use a **column** layout so that the **current date range (e.g. "Feb 22 - 28, 2026") appears on top**, then the **view buttons (month, week, day, list)** below it, then the **prev/next/today** controls. Make the **view buttons** display in **two rows** (e.g. two buttons per row, each about 50% width) and use a **smaller font** (e.g. about 50% of the previous size). Set the **date text** to a readable but compact size (e.g. about 70% of a base size, then optionally 30% larger for readability if needed).
  - **Calendar grid:** Reduce font sizes for day names, dates, and event titles; allow long event titles (e.g. "Spring Festival / Lunar New Year Holiday (CN Statutory)") to **wrap** instead of truncating. Ensure all-day event bars can show multiple lines.
  - **Event modal:** On mobile, show the modal as a bottom sheet (full width, rounded top). Use adequate padding and safe-area insets. Keep all labels and buttons in English.

**11. General**

- All error messages, placeholders, buttons, and labels must be in **English**. Provide a short README with: how to install dependencies, run in development (`npm run dev`), build and run for production (`npm run build`, `npm run start`), and how to get a public URL with ngrok (one-time authtoken, then `npm run start:public` or `npm run tunnel`). Include a note that the backend port can be changed via `backend/.env` and that the same port must be used in the tunnel script if using ngrok.

**PROMPT END**

---

## 6. Checklist for Verification

- [ ] Register, login, guest mode work; JWT and bcrypt used; guest events in localStorage only.
- [ ] Calendar: month/week/day/list views; create/edit/delete events; drag-and-drop move.
- [ ] Quick Add: single and multiple lines; parser handles "Review May 20" and "Meeting March 6, 14:00-16:00"; success/error messages in English; calendar jumps to first added date.
- [ ] Static events: Chinese holidays and CUHK-Shenzhen academic dates visible; English labels; not editable.
- [ ] Time grid: full day when no timed events; focused range when there are timed events.
- [ ] Theming: red/gold, horse, "Year of the Horse", CUHK-Shenzhen name and registry link.
- [ ] Production: `npm run build` + `npm run start` serves app on one port; SPA fallback; data in `backend/data`.
- [ ] Server listens on 0.0.0.0; ngrok script(s) and docs for public URL.
- [ ] Mobile: date on top of toolbar; view buttons in two rows and smaller; smaller fonts and wrapping for events and hints; bottom-sheet modal; safe-area; all English.

---

*End of document.*

