# Timetable App - Registration Failure Analysis & Visitor Mode Implementation

## Registration Failure Investigation

### Potential Causes Identified

1. **Backend Server Not Running**
   - The backend server must be running on port 5000
   - Check: `cd /Demo 1/timetable-app/backend && npm start`

2. **Data Directory Issues**
   - The file-based database expects a `data/users.json` file to exist
   - Location: `/Demo 1/timetable-app/backend/data/users.json`
   - The application should auto-create this directory, but file permissions may prevent it

3. **CORS Configuration**
   - Frontend running on different port may be blocked by CORS
   - Backend CORS settings in `/Demo 1/timetable-app/backend/src/index.js` need to allow frontend origin

4. **Port Conflicts**
   - Port 5000 may be in use by another service
   - Check with: `lsof -i :5000` on macOS/Linux

5. **Validation Errors**
   - Password must be at least 6 characters
   - Email must be valid format
   - Email must be unique (not already registered)

### Troubleshooting Steps

1. **Start Backend Server**
   ```bash
   cd /Demo 1/timetable-app/backend
   npm install
   npm start
   ```

2. **Check Server Logs**
   - Look for error messages in the terminal where backend is running
   - Common errors: directory creation failed, file write permissions

3. **Verify Data Directory**
   ```bash
   cd /Demo 1/timetable-app/backend
   mkdir -p data
   echo "[]" > data/users.json
   echo "[]" > data/events.json
   ```

4. **Test API Endpoint**
   - Use curl or Postman to test registration:
   ```bash
   curl -X POST http://localhost:5000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"123456"}'
   ```

### Backend Configuration Check

File: `/Demo 1/timetable-app/backend/src/index.js`
- Ensure CORS middleware is configured correctly
- Verify body-parser is parsing JSON
- Check that data directory path is correct

---

## Visitor/Guest Mode Implementation

### Overview

The visitor mode allows users to access the calendar functionality without requiring registration. All event data is stored locally in the browser's localStorage.

### Features

1. **No Registration Required**
   - Users can immediately access the calendar
   - No account creation process needed

2. **LocalStorage Storage**
   - Events are stored in browser localStorage
   - Key: `guestEvents`

3. **Unique Guest ID**
   - Generated on first visit: `guest_<timestamp>_<random_string>`
   - Stored in: `guestId`
   - Guest mode flag: `isGuest = 'true'`

4. **Full Functionality**
   - Create, edit, and delete events
   - Drag and drop to reschedule
   - Natural language input
   - All calendar views (day, week, month, list)

### Implementation Details

#### Files Modified

1. **Login.tsx** (`/Demo 1/timetable-app/frontend/src/pages/Login.tsx`)
   - Added `handleGuestAccess()` function
   - Added "Continue as Guest" button
   - Guest ID generation logic

2. **Register.tsx** (`/Demo 1/timetable-app/frontend/src/pages/Register.tsx`)
   - Added `handleGuestAccess()` function
   - Added "Continue as Guest" button

3. **Dashboard.tsx** (`/Demo 1/timetable-app/frontend/src/pages/Dashboard.tsx`)
   - Added `isGuest` state
   - Guest mode detection in `useEffect`
   - Logout button changes to "Exit Guest Mode"
   - Cleans up guest data on logout

4. **Calendar.tsx** (`/Demo 1/timetable-app/frontend/src/components/Calendar.tsx`)
   - Added `isGuest` state
   - Added `saveGuestEvents()` function for localStorage operations
   - Modified `fetchEvents()` to check guest mode
   - Updated `handleEventDrop()` for guest mode
   - Updated `handleNaturalLanguageSubmit()` for guest mode
   - Added `handleGuestEventSave()` for modal operations

5. **EventModal.tsx** (`/Demo 1/timetable-app/frontend/src/components/EventModal.tsx`)
   - Added `isGuest` and `events` props
   - Added `onGuestSave` callback prop
   - Modified `handleSubmit()` to handle guest mode

6. **timetable-app-plan.md** (`/Demo 1/timetable-app-plan/timetable-app-plan.md`)
   - Added Section 10: Visitor/Guest Mode specification
   - Documented limitations and features

### Guest Mode Workflow

```
User clicks "Continue as Guest"
    ↓
Generate guest ID if not exists
    ↓
Set localStorage: isGuest=true, guestId=...
    ↓
Navigate to Dashboard
    ↓
Dashboard detects guest mode
    ↓
Calendar loads events from localStorage (guestEvents)
    ↓
User can create/edit/delete events
    ↓
All changes saved to localStorage
```

### localStorage Structure

```javascript
localStorage.setItem('isGuest', 'true');
localStorage.setItem('guestId', 'guest_1234567890_abc123');
localStorage.setItem('guestEvents', JSON.stringify([
  {
    _id: 'guest_1234567890_abc123',
    title: 'Meeting',
    start: '2026-03-06T14:00:00',
    end: '2026-03-06T16:00:00',
    allDay: false,
    location: 'Office',
    category: 'Work',
    color: '#dc3545'
  }
]));
```

### Limitations

1. **No Cross-Device Sync**
   - Data only available on the device/browser where created
   - Cannot access events from different devices

2. **Data Loss on Clear**
   - Clearing browser cache or localStorage will delete all events
   - No server-side backup

3. **No Account Persistence**
   - If user clears guest data, they cannot recover
   - Cannot convert to registered account automatically

4. **Browser Storage Limits**
   - localStorage has ~5-10MB limit per domain
   - Large number of events may hit storage limits

### Logout Behavior

When a guest clicks "Exit Guest Mode":
- Removes `isGuest` flag
- Removes `guestId`
- Removes `guestEvents`
- Redirects to login page

### Usage Example

```
1. User visits /login page
2. Clicks "Continue as Guest"
3. Creates events:
   - "Team Meeting" on Monday at 10am
   - "Lunch with John" on Tuesday at 12pm
4. Uses natural language: "Doctor appointment next Friday at 3pm"
5. Drags events to reschedule
6. Closes browser
7. Reopens browser, visits /login
8. Clicks "Continue as Guest"
9. All previous events still available (from localStorage)
```

### Testing Checklist

- [ ] Guest access from login page
- [ ] Guest access from register page
- [ ] Create events as guest
- [ ] Edit events as guest
- [ ] Delete events as guest
- [ ] Drag and drop events as guest
- [ ] Natural language input as guest
- [ ] Exit guest mode (logout)
- [ ] Re-enter guest mode (data persists)
- [ ] Clear localStorage (data lost)
- [ ] Multiple guest sessions (different IDs)

---

## API Endpoints (For Registered Users)

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Authenticate and get token
- `GET /api/auth/me` - Get current user profile

### Events
- `GET /api/events` - List all user events
- `POST /api/events` - Create new event
- `PUT /api/events/:id` - Update existing event
- `DELETE /api/events/:id` - Delete event
- `PUT /api/events/:id/move` - Move event (drag & drop)

### Calendar
- `GET /api/calendar/export` - Export calendar as ICS
- `POST /api/calendar/import` - Import calendar data

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React + TypeScript + Vite |
| UI Library | FullCalendar |
| Backend | Node.js + Express |
| Database | File-based JSON (MongoDB planned) |
| Auth | JWT (for registered users) |
| Guest Storage | localStorage |

---

## Migration Notes

To migrate from guest mode to registered account:
1. User clicks "Exit Guest Mode"
2. User registers new account
3. User manually recreates events (no automatic migration currently)

Future enhancement: Add "Save to Account" feature that exports guest events and imports to registered account.

---

## Troubleshooting

### Guest Mode Not Working

1. **Check localStorage Support**
   ```javascript
   console.log(typeof localStorage); // Should be 'object'
   ```

2. **Verify Guest Flag**
   ```javascript
   console.log(localStorage.getItem('isGuest')); // Should be 'true'
   ```

3. **Check Guest Events**
   ```javascript
   console.log(JSON.parse(localStorage.getItem('guestEvents')));
   ```

### Registration Still Failing

After ensuring backend is running:

1. Check browser console for network errors
2. Verify backend CORS settings
3. Check backend terminal for error messages
4. Ensure data directory has write permissions

---

## Conclusion

The visitor mode provides a no-friction way for users to try the timetable application without registration. While it has limitations (no cloud sync, potential data loss), it's ideal for:
- Quick testing and evaluation
- Temporary event scheduling
- Users who don't want to create accounts

For long-term use with data persistence across devices, users should register for an account.
