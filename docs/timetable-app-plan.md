# Personal Timetable & Schedule App - Specification

## Core Features

### 1. User Authentication
- Sign up / Login with email and password
- JWT-based authentication
- Save schedules to personal account

### 2. Calendar Views
- **Day View** - Daily schedule
- **Week View** - Weekly overview
- **Month View** - Monthly calendar

### 3. Event Management
- Create events with: title, time, location, color tag
- Edit existing events
- Delete events
- All-day events support

### 4. Drag & Drop
- Drag events to reschedule in day/week views
- Visual feedback during drag

### 5. Recurring Events
- Daily repetition
- Weekly repetition
- Monthly repetition
- Yearly repetition
- Set end date for recurrence

### 6. Reminders
- Set reminder before event (minutes/hours/days)
- Browser notifications

### 7. Categories & Filters
- Color-coded categories
- Filter events by category
- Search events by title

### 8. Import/Export
- Export calendar (ICS format)
- Import calendar data

### 9. Natural Language Input
- Quick add events by typing phrases
- Auto-parse: title, date, time, duration
- Examples:
  - "Meeting with John, March 6, 2026, 14:00–16:00"
  - "Doctor appointment, next Monday at 10am"
  - "Birthday party, March 15, 2026"

### 10. Visitor/Guest Mode
- Access calendar without registration
- Events stored in browser localStorage
- Unique guest ID generated on first visit
- Full calendar functionality available
- Limitations:
  - No cross-device synchronization
  - Data lost when browser cache is cleared
  - Not suitable for long-term use

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React + TypeScript + Vite |
| UI Library | FullCalendar |
| Backend | Node.js + Express |
| Database | MongoDB |
| Auth | JWT |

---

## API Endpoints

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Events
- `GET /api/events` - List events
- `POST /api/events` - Create event
- `PUT /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event
- `PUT /api/events/:id/move` - Drag & drop

### Calendar
- `GET /api/calendar/export` - Export
- `POST /api/calendar/import` - Import

---

优化与调整建议见 [OPTIMIZATION_RECOMMENDATIONS.md](OPTIMIZATION_RECOMMENDATIONS.md)。
