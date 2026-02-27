# Quick Add - Test Examples

## How to Test

1. **Open Application**: http://localhost:5175/
2. **Click "Continue as Guest"**
3. **Open Browser Console**: Press F12
4. **Copy and paste** each test case below
5. **Check console** for debug messages
6. **Verify event** appears on calendar

---

## ✅ Test Case 1: Time Range (Today)

### Input
```
Team meeting, 14:00-15:00
```

### Expected Console Output
```
🔍 Parsing: Team meeting, 14:00-15:00
⏰ Time range found: 14:00 - 15:00
📝 Result: { title: "Team meeting", startTime: "14:00", endTime: "15:00" }
```

### Expected Result
- **Title**: Team meeting
- **Date**: Today
- **Time**: 2:00 PM - 3:00 PM
- **Duration**: 1 hour

---

## ✅ Test Case 2: Single Time (Today)

### Input
```
Lunch break, 12:30
```

### Expected Console Output
```
🔍 Parsing: Lunch break, 12:30
⏰ Single time found: 12:30 - 13:30
📝 Result: { title: "Lunch break", startTime: "12:30", endTime: "13:30" }
```

### Expected Result
- **Title**: Lunch break
- **Date**: Today
- **Time**: 12:30 PM - 1:30 PM
- **Duration**: 1 hour (automatic)

---

## ✅ Test Case 3: Date Only (All Day)

### Input
```
Birthday party, March 6, 2026
```

### Expected Console Output
```
🔍 Parsing: Birthday party, March 6, 2026
📅 Date only (all-day): Fri Mar 06 2026
📝 Result: { title: "Birthday party", date: ..., allDay: true }
```

### Expected Result
- **Title**: Birthday party
- **Date**: March 6, 2026
- **Time**: All day (entire day)
- **Duration**: 24 hours

---

## ✅ Test Case 4: Date + Time Range

### Input
```
Conference call, March 10, 2026, 10:00-11:30
```

### Expected Console Output
```
🔍 Parsing: Conference call, March 10, 2026, 10:00-11:30
⏰ Time range found: 10:00 - 11:30
📅 Date found: Tue Mar 10 2026
📝 Result: { title: "Conference call", date: ..., startTime: "10:00", endTime: "11:30" }
```

### Expected Result
- **Title**: Conference call
- **Date**: March 10, 2026
- **Time**: 10:00 AM - 11:30 AM
- **Duration**: 1.5 hours

---

## ✅ Test Case 5: ISO Date Format

### Input
```
Project deadline, 2026-03-15
```

### Expected Console Output
```
🔍 Parsing: Project deadline, 2026-03-15
📅 Date only (all-day): Sun Mar 15 2026
📝 Result: { title: "Project deadline", date: ..., allDay: true }
```

### Expected Result
- **Title**: Project deadline
- **Date**: March 15, 2026
- **Time**: All day
- **Duration**: 24 hours

---

## ✅ Test Case 6: ISO Date + Time

### Input
```
Team sync, 2026-03-20, 14:00-15:30
```

### Expected Console Output
```
🔍 Parsing: Team sync, 2026-03-20, 14:00-15:30
⏰ Time range found: 14:00 - 15:30
📅 Date found: Fri Mar 20 2026
📝 Result: { title: "Team sync", date: ..., startTime: "14:00", endTime: "15:30" }
```

### Expected Result
- **Title**: Team sync
- **Date**: March 20, 2026
- **Time**: 2:00 PM - 3:30 PM
- **Duration**: 1.5 hours

---

## ✅ Test Case 7: MM/DD Format

### Input
```
Monthly review, 03/25/2026, 10:00-11:00
```

### Expected Console Output
```
🔍 Parsing: Monthly review, 03/25/2026, 10:00-11:00
⏰ Time range found: 10:00 - 11:00
📅 Date found: Wed Mar 25 2026
📝 Result: { title: "Monthly review", date: ..., startTime: "10:00", endTime: "11:00" }
```

### Expected Result
- **Title**: Monthly review
- **Date**: March 25, 2026
- **Time**: 10:00 AM - 11:00 AM
- **Duration**: 1 hour

---

## ✅ Test Case 8: Short Date (No Year)

### Input
```
Doctor appointment, March 15, 09:00-10:00
```

### Expected Console Output
```
🔍 Parsing: Doctor appointment, March 15, 09:00-10:00
⏰ Time range found: 09:00 - 10:00
📅 Date found: Sun Mar 15 2026
📝 Result: { title: "Doctor appointment", date: ..., startTime: "09:00", endTime: "10:00" }
```

### Expected Result
- **Title**: Doctor appointment
- **Date**: March 15, 2026 (current year)
- **Time**: 9:00 AM - 10:00 AM
- **Duration**: 1 hour

---

## ✅ Test Case 9: Title Only (Default)

### Input
```
Quick sync
```

### Expected Console Output
```
🔍 Parsing: Quick sync
🎯 Default (today all-day): Tue Feb 24 2026
📝 Result: { title: "Quick sync", date: ..., allDay: true }
```

### Expected Result
- **Title**: Quick sync
- **Date**: Today
- **Time**: All day
- **Duration**: 24 hours

---

## ✅ Test Case 10: Evening Time

### Input
```
Dinner with team, 18:30-20:00
```

### Expected Console Output
```
🔍 Parsing: Dinner with team, 18:30-20:00
⏰ Time range found: 18:30 - 20:00
📝 Result: { title: "Dinner with team", startTime: "18:30", endTime: "20:00" }
```

### Expected Result
- **Title**: Dinner with team
- **Date**: Today
- **Time**: 6:30 PM - 8:00 PM
- **Duration**: 1.5 hours

---

## ✅ Test Case 11: Early Morning Time

### Input
```
Morning standup, 09:00-09:15
```

### Expected Console Output
```
🔍 Parsing: Morning standup, 09:00-09:15
⏰ Time range found: 09:00 - 09:15
📝 Result: { title: "Morning standup", startTime: "09:00", endTime: "09:15" }
```

### Expected Result
- **Title**: Morning standup
- **Date**: Today
- **Time**: 9:00 AM - 9:15 AM
- **Duration**: 15 minutes

---

## ✅ Test Case 12: Long Meeting

### Input
```
Workshop, March 18, 2026, 09:00-17:00
```

### Expected Console Output
```
🔍 Parsing: Workshop, March 18, 2026, 09:00-17:00
⏰ Time range found: 09:00 - 17:00
📅 Date found: Wed Mar 18 2026
📝 Result: { title: "Workshop", date: ..., startTime: "09:00", endTime: "17:00" }
```

### Expected Result
- **Title**: Workshop
- **Date**: March 18, 2026
- **Time**: 9:00 AM - 5:00 PM
- **Duration**: 8 hours

---

## ✅ Test Case 13: Multi-word Title

### Input
```
Team retro and planning, 15:00-16:30
```

### Expected Console Output
```
🔍 Parsing: Team retro and planning, 15:00-16:30
⏰ Time range found: 15:00 - 16:30
📝 Result: { title: "Team retro and planning", startTime: "15:00", endTime: "16:30" }
```

### Expected Result
- **Title**: Team retro and planning
- **Date**: Today
- **Time**: 3:00 PM - 4:30 PM
- **Duration**: 1.5 hours

---

## ✅ Test Case 14: Same Day Multiple Events

### Test multiple events on same day:

#### Event 1:
```
Morning coffee, 08:00-09:00
```

#### Event 2:
```
Lunch, 12:00-13:00
```

#### Event 3:
```
Afternoon meeting, 14:00-15:00
```

### Expected Result
All three events appear on today's calendar at their respective times.

---

## ✅ Test Case 15: Future Date with Time

### Input
```
Project launch, 2026-06-01, 10:00-12:00
```

### Expected Console Output
```
🔍 Parsing: Project launch, 2026-06-01, 10:00-12:00
⏰ Time range found: 10:00 - 12:00
📅 Date found: Mon Jun 01 2026
📝 Result: { title: "Project launch", date: ..., startTime: "10:00", endTime: "12:00" }
```

### Expected Result
- **Title**: Project launch
- **Date**: June 1, 2026
- **Time**: 10:00 AM - 12:00 PM
- **Duration**: 2 hours

---

## Quick Reference Table

| # | Input | Date | Time | Duration |
|---|--------|-------|----------|
| 1 | `Team meeting, 14:00-15:00` | Today | 2-3 PM | 1 hour |
| 2 | `Lunch break, 12:30` | Today | 12:30-1:30 PM | 1 hour |
| 3 | `Birthday party, March 6, 2026` | Mar 6, 2026 | All day | 24 hours |
| 4 | `Conference call, March 10, 2026, 10:00-11:30` | Mar 10, 2026 | 10-11:30 AM | 1.5 hours |
| 5 | `Project deadline, 2026-03-15` | Mar 15, 2026 | All day | 24 hours |
| 6 | `Team sync, 2026-03-20, 14:00-15:30` | Mar 20, 2026 | 2-3:30 PM | 1.5 hours |
| 7 | `Monthly review, 03/25/2026, 10:00-11:00` | Mar 25, 2026 | 10-11 AM | 1 hour |
| 8 | `Doctor appointment, March 15, 09:00-10:00` | Mar 15, 2026 | 9-10 AM | 1 hour |
| 9 | `Quick sync` | Today | All day | 24 hours |
| 10 | `Dinner with team, 18:30-20:00` | Today | 6:30-8 PM | 1.5 hours |
| 11 | `Morning standup, 09:00-09:15` | Today | 9:00-9:15 AM | 15 min |
| 12 | `Workshop, March 18, 2026, 09:00-17:00` | Mar 18, 2026 | 9 AM-5 PM | 8 hours |
| 13 | `Team retro, 15:00-16:30` | Today | 3-4:30 PM | 1.5 hours |
| 14 | Multiple events | Today | Various | Various |
| 15 | `Project launch, 2026-06-01, 10:00-12:00` | Jun 1, 2026 | 10 AM-12 PM | 2 hours |

---

## Format Rules

### ✅ Required Format Elements

#### Time Format
- Use 24-hour format: `HH:MM`
- Examples: `09:00`, `14:30`, `18:45`
- **NOT supported**: `9am`, `2pm`, `9:00 AM`

#### Time Range Format
- Use hyphen between times: `HH:MM-HH:MM`
- Examples: `09:00-10:00`, `14:00-15:30`
- **NOT supported**: `09:00 to 10:00`, `9-10`, `9am-10am`

#### Date Format
Options:
1. Month Day, Year: `March 6, 2026`
2. Month Day: `March 6` (uses current year)
3. ISO Format: `2026-03-15`
4. MM/DD/YYYY: `03/15/2026` or `03/15`

#### Date + Time Format
- Date first, then time
- Examples:
  - `Meeting, March 6, 2026, 14:00-15:00`
  - `Call, 2026-03-10, 10:00-11:00`
  - `Sync, 03/15/2026, 14:00-15:00`

---

## Troubleshooting Quick Steps

### If events don't appear:

1. **Check browser console (F12)**
   - Look for error messages (red text)
   - Verify you see debug emojis (🔍, ⏰, 📅)

2. **Check guest mode**
   - In console: `localStorage.getItem('isGuest')`
   - Should return: `"true"`
   - If not, click "Continue as Guest" again

3. **Check localStorage**
   - In console: `JSON.parse(localStorage.getItem('guestEvents') || '[]')`
   - Should see array of events
   - If empty, event wasn't saved

4. **Verify input format**
   - Check time has colon: `14:00` not `1400`
   - Check range has hyphen: `14:00-15:00` not `14:00 15:00`
   - Check date comes before time: `March 6, 14:00-15:00`

5. **Check calendar view**
   - Make sure you're looking at correct date
   - Try different views (day/week/month)
   - Refresh page (F5)

---

## Test Results Checklist

Use this checklist to verify each test:

- [ ] Test 1: Time range today
- [ ] Test 2: Single time today
- [ ] Test 3: Date only
- [ ] Test 4: Date + time range
- [ ] Test 5: ISO date format
- [ ] Test 6: ISO date + time
- [ ] Test 7: MM/DD format
- [ ] Test 8: Short date (no year)
- [ ] Test 9: Title only
- [ ] Test 10: Evening time
- [ ] Test 11: Early morning time
- [ ] Test 12: Long meeting
- [ ] Test 13: Multi-word title
- [ ] Test 14: Multiple events same day
- [ ] Test 15: Future date with time

---

## Summary

All 15 test cases cover:
- ✅ Time ranges (today and future)
- ✅ Single times (automatic 1-hour duration)
- ✅ Date formats (Month name, ISO, MM/DD)
- ✅ All-day events
- ✅ Multi-word titles
- ✅ Various times (morning, afternoon, evening)
- ✅ Short and long durations
- ✅ Default behavior (title only)

**Copy and paste any test case above to verify the quick add feature is working correctly!**
