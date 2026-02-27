# Quick Add Feature - Complete Testing Guide

## ✅ Updates Applied
- Completely rewritten parser with better date extraction
- Added console logging for debugging
- Improved error handling
- No lint errors

---

## How to Test

### Step 1: Open Application
1. Go to http://localhost:5175/
2. Click "Continue as Guest"
3. Open browser console (F12) to see debug logs

### Step 2: Try Different Input Formats

#### ✅ Test 1: Time Range (Today)
**Input:**
```
Meeting, 14:00-15:00
```

**Expected Output in Console:**
```
🔍 Parsing: Meeting, 14:00-15:00
⏰ Time range found: 14:00 - 15:00
📝 Result: { title: "Meeting", startTime: "14:00", endTime: "15:00" }
📝 Parsed input: { title: "Meeting", startTime: "14:00", endTime: "15:00" }
⏰ Time only (today): 2026-02-24T14:00:00.000Z - 2026-02-24T15:00:00.000Z
✅ Creating event: { title: "Meeting", start: "...", end: "..." }
💾 Guest event saved to localStorage
```

**Expected on Calendar:**
- Event "Meeting" appears today at 2:00 PM - 3:00 PM

---

#### ✅ Test 2: Date Only (All Day)
**Input:**
```
Birthday party, March 6, 2026
```

**Expected Output in Console:**
```
🔍 Parsing: Birthday party, March 6, 2026
📅 Date only (all-day): Fri Mar 06 2026
📝 Result: { title: "Birthday party", date: ..., allDay: true }
📝 Parsed input: { ... }
📅 All-day event: ...
✅ Creating event: ...
```

**Expected on Calendar:**
- All-day event "Birthday party" on March 6, 2026

---

#### ✅ Test 3: Date + Time Range
**Input:**
```
Conference call, March 10, 2026, 10:00-11:30
```

**Expected Output in Console:**
```
🔍 Parsing: Conference call, March 10, 2026, 10:00-11:30
⏰ Time range found: 10:00 - 11:30
📅 Date found: Tue Mar 10 2026
📝 Result: { title: "Conference call", date: ..., startTime: "10:00", endTime: "11:30" }
📝 Parsed input: { ... }
🕐 Date + Time: ...
✅ Creating event: ...
```

**Expected on Calendar:**
- Event "Conference call" on March 10, 2026, 10:00 AM - 11:30 AM

---

#### ✅ Test 4: Time Only (Today)
**Input:**
```
Lunch, 12:30
```

**Expected Output in Console:**
```
🔍 Parsing: Lunch, 12:30
⏰ Single time found: 12:30 - 13:30
📝 Result: { title: "Lunch", startTime: "12:30", endTime: "13:30" }
📝 Parsed input: { ... }
⏰ Time only (today): ...
✅ Creating event: ...
```

**Expected on Calendar:**
- Event "Lunch" today at 12:30 PM - 1:30 PM

---

#### ✅ Test 5: ISO Date Format
**Input:**
```
Project deadline, 2026-03-15, 14:00-16:00
```

**Expected Output in Console:**
```
🔍 Parsing: Project deadline, 2026-03-15, 14:00-16:00
⏰ Time range found: 14:00 - 16:00
📅 Date found: Sun Mar 15 2026
📝 Result: { title: "Project deadline", date: ..., startTime: "14:00", endTime: "16:00" }
✅ Creating event: ...
```

**Expected on Calendar:**
- Event "Project deadline" on March 15, 2026, 2:00 PM - 4:00 PM

---

#### ✅ Test 6: Short Date (MM/DD)
**Input:**
```
Meeting, 03/20/2026, 10:00-11:00
```

**Expected Output in Console:**
```
🔍 Parsing: Meeting, 03/20/2026, 10:00-11:00
⏰ Time range found: 10:00 - 11:00
📅 Date found: Fri Mar 20 2026
📝 Result: { title: "Meeting", date: ..., startTime: "10:00", endTime: "11:00" }
✅ Creating event: ...
```

**Expected on Calendar:**
- Event "Meeting" on March 20, 2026, 10:00 AM - 11:00 AM

---

#### ✅ Test 7: Title Only (Default)
**Input:**
```
Quick sync
```

**Expected Output in Console:**
```
🔍 Parsing: Quick sync
🎯 Default (today all-day): Tue Feb 24 2026
📝 Result: { title: "Quick sync", date: ..., allDay: true }
✅ Creating event: ...
```

**Expected on Calendar:**
- All-day event "Quick sync" today

---

## All Supported Formats

### Time Range Formats
- `Meeting, 14:00-15:00` → Today 2-3 PM
- `Meeting, 14:00-15:00` → Today 2-3 PM
- `Lunch, 12:00-13:30` → Today 12-1:30 PM

### Single Time Formats
- `Meeting, 14:00` → Today 2-3 PM
- `Lunch, 12:30` → Today 12:30-1:30 PM
- `Call, 09:00` → Today 9-10 AM

### Date Formats
- `Party, March 6, 2026` → All day March 6, 2026
- `Meeting, March 6` → All day March 6 (this year)
- `Deadline, 2026-03-15` → All day March 15, 2026
- `Meeting, 03/20/2026` → All day March 20, 2026

### Date + Time Formats
- `Meeting, March 6, 2026, 14:00-15:00` → March 6, 2-3 PM
- `Call, 2026-03-10, 10:00-11:00` → March 10, 10-11 AM
- `Sync, 03/15/2026, 14:00-16:00` → March 15, 2-4 PM

### Default (No Date/Time)
- `Quick meeting` → Today, all day (9 AM default used internally)

---

## Troubleshooting

### Event doesn't appear
1. **Check console for errors**
   - Open browser console (F12)
   - Look for red error messages
   - Check if you see the debug logs (🔍, ⏰, 📅, ✅)

2. **Verify input format**
   - Use colon in time: `14:00` not `14 00`
   - Use hyphen in time range: `14:00-15:00` not `14:00 15:00`
   - Date should come before time: `March 6, 14:00-15:00`

3. **Check calendar view**
   - Make sure you're looking at the correct date
   - Try switching between month/week/day views
   - Use the calendar navigation to go to the event date

4. **Check localStorage**
   - Open browser console
   - Type: `localStorage.getItem('guestEvents')`
   - You should see your events in JSON format

### Wrong date/time
1. **Check console output**
   - Look at the date being created
   - Verify the ISO date string looks correct
   - Example: `2026-03-06T14:00:00.000Z`

2. **Time zone issues**
   - Events are stored in UTC (ISO format)
   - Calendar should display in your local time
   - Check your browser's time zone settings

3. **Date parsing errors**
   - Check console for "📅 Date found" messages
   - If missing, date format not recognized
   - Try a different date format

### All-day event when not expected
1. **Make sure time has colon**
   - ✅ Correct: `14:00-15:00`
   - ❌ Wrong: `1400-1500` or `2pm-3pm`

2. **Check time range format**
   - ✅ Correct: `14:00-15:00`
   - ❌ Wrong: `14:00 to 15:00` or `14:00 - 15:00`

---

## Debug Checklist

Use this checklist to diagnose issues:

- [ ] Console shows "🔍 Parsing:" with your input?
- [ ] Console shows one of: "⏰ Time range", "⏰ Single time", "📅 Date", "🎯 Default"?
- [ ] Console shows "📝 Result:" with parsed data?
- [ ] Console shows "📝 Parsed input:"?
- [ ] Console shows "✅ Creating event:" with event data?
- [ ] Console shows "💾 Guest event saved" (if guest mode)?
- [ ] Event appears in calendar after submission?
- [ ] localStorage contains the event (`localStorage.getItem('guestEvents')`)?

---

## Console Log Reference

| Emoji | Meaning |
|--------|---------|
| 🔍 | Parser started processing input |
| ⏰ | Time found in input |
| 📅 | Date found in input |
| 📝 | Parser result |
| 📝 | Parsed input received by Calendar |
| 🕐 | Date + Time being used |
| ⏰ | Time only (today) being used |
| 📅 | All-day event being created |
| 🎯 | Default (today 9-10 AM) being used |
| ✅ | Event creation started |
| 💾 | Event saved to localStorage (guest mode) |

---

## Testing Examples - Copy & Paste

### Test 1: Simple time range
```
Team meeting, 14:00-15:00
```

### Test 2: Date with time
```
Doctor appointment, March 10, 2026, 10:30-11:00
```

### Test 3: All-day event
```
Birthday, March 6, 2026
```

### Test 4: ISO date format
```
Project launch, 2026-04-01, 09:00-10:00
```

### Test 5: Short date format
```
Sync, 03/15/2026, 15:00-16:00
```

### Test 6: Single time
```
Lunch, 12:00
```

### Test 7: Title only
```
Team sync
```

---

## Expected Behavior Summary

| Input | Output |
|--------|--------|
| `Meeting, 14:00-15:00` | Today 2-3 PM |
| `Lunch, 12:30` | Today 12:30-1:30 PM |
| `Party, March 6` | All day March 6 |
| `Call, March 10, 2026, 14:00-16:00` | March 10, 2-4 PM |
| `Deadline, 2026-03-15` | All day March 15, 2026 |
| `Meeting, 03/20/2026, 10:00-11:00` | March 20, 10-11 AM |
| `Quick sync` | Today, all day |

---

## Status
✅ **Updated and Ready to Test**
- Parser completely rewritten
- Debug logging added
- All formats supported
- No lint errors

**Test Now at:** http://localhost:5175/
