# Quick Add Feature - Complete Troubleshooting Guide

## ✅ Current Status
- **Application Running**: http://localhost:5175/
- **Parser**: Completely rewritten and optimized
- **Debug Logging**: Fully enabled
- **Lint Status**: No errors
- **Files Modified**: `Calendar.tsx`, `naturalLanguageParser.ts`, `NaturalLanguageInput.tsx`

---

## Quick Start Test

### Step 1: Open Application
```
URL: http://localhost:5175/
Action: Click "Continue as Guest"
```

### Step 2: Open Browser Console
```
Press F12 or Right-click → Inspect → Console tab
```

### Step 3: Test Simple Input
```
Input: Meeting, 14:00-15:00
Click: "Quick Add" button
```

### Step 4: Check Console Output
You should see:
```
📝 Quick add input: Meeting, 14:00-15:00
🔍 Parsing: Meeting, 14:00-15:00
⏰ Time range found: 14:00 - 15:00
📝 Result: { title: "Meeting", startTime: "14:00", endTime: "15:00" }
📝 Parsed input: { title: "Meeting", startTime: "14:00", endTime: "15:00" }
👤 isGuest mode: true
⏰ Time only (today): 2026-02-24T14:00:00.000Z - 2026-02-24T15:00:00.000Z
✅ Creating event: { title: "Meeting", start: "...", end: "..." }
💾 Saving guest event to localStorage...
📦 Events in localStorage: 1 events
```

### Step 5: Verify on Calendar
- Event "Meeting" should appear in today's calendar
- Time: 2:00 PM - 3:00 PM
- Click on event to see details

---

## All Supported Input Formats

### Format 1: Time Range (Today)
```
Input: Meeting, 14:00-15:00
Result: Today 2-3 PM
```

### Format 2: Single Time (Today)
```
Input: Lunch, 12:30
Result: Today 12:30-1:30 PM
```

### Format 3: Date Only (All Day)
```
Input: Birthday, March 6, 2026
Result: All day March 6, 2026
```

### Format 4: Date + Time Range
```
Input: Call, March 10, 2026, 10:00-11:00
Result: March 10, 10-11 AM
```

### Format 5: ISO Date Format
```
Input: Deadline, 2026-03-15
Result: All day March 15, 2026
```

### Format 6: MM/DD Format
```
Input: Meeting, 03/20/2026, 14:00-15:00
Result: March 20, 2-3 PM
```

### Format 7: Title Only
```
Input: Quick sync
Result: Today, all day
```

---

## Troubleshooting Checklist

### Issue: Event Doesn't Appear

#### ✅ Check Console for Errors
1. Open browser console (F12)
2. Look for red error messages
3. Check if you see debug logs (🔍, ⏰, 📅, ✅)

**If no console logs appear:**
- Quick Add button might not be working
- Check browser console for JavaScript errors
- Try refreshing the page

**If you see "🔍 Parsing" but nothing else:**
- Parser might be returning null
- Check input format
- Try a simpler input like "Meeting, 14:00-15:00"

#### ✅ Check Guest Mode Status
In browser console, type:
```javascript
localStorage.getItem('isGuest')
```
Expected output: `"true"`

If not `"true"`:
- Click "Continue as Guest" on login page
- Or clear localStorage and try again

#### ✅ Check localStorage Events
In browser console, type:
```javascript
JSON.parse(localStorage.getItem('guestEvents') || '[]')
```

Expected output: Array of events
```javascript
[
  {
    "_id": "guest_1740331200000_abc123",
    "title": "Meeting",
    "start": "2026-02-24T14:00:00.000Z",
    "end": "2026-02-24T15:00:00.000Z",
    "allDay": false,
    "category": "General",
    "color": "#3174ad"
  }
]
```

If empty array `[]`:
- Event wasn't saved
- Check console for errors
- Try again

#### ✅ Check Calendar View
- Make sure you're looking at the correct date
- Try switching between month/week/day views
- Use calendar navigation to go to the event date
- Refresh the page

---

### Issue: Wrong Date or Time

#### ✅ Check Console for Parsed Values
Look for these messages in console:
```
🕐 Date + Time: 2026-03-10T10:00:00.000Z - 2026-03-10T11:00:00.000Z
```

Verify:
- Year is correct (should be 2026 for future dates)
- Month and day match your input
- Time values are correct (in 24-hour format)

#### ✅ Time Zone Issues
Events are stored in UTC (ISO format). Calendar displays in your local time.

**Example:**
- You input: `14:00-15:00` (2-3 PM your time)
- Stored as: `2026-02-24T14:00:00.000Z` (UTC)
- Displayed as: 2-3 PM (your local time)

If times look wrong:
- Check your browser's time zone settings
- Verify calendar is using correct time zone

#### ✅ Date Parsing Errors
Look for console message:
```
📅 Date found: Tue Mar 10 2026
```

If missing "📅 Date found":
- Date format not recognized
- Try a different date format
- Use one of the supported formats listed above

---

### Issue: All-Day Event When Not Expected

#### ✅ Check Input Format
- ✅ Correct: `14:00-15:00`
- ❌ Wrong: `1400-1500`
- ❌ Wrong: `2pm-3pm`
- ❌ Wrong: `14:00 to 15:00`

**Requirements:**
- Must use colon `:` in time
- Must use hyphen `-` between start and end times
- No spaces around hyphen

#### ✅ Check Parser Output
Look for:
```
⏰ Time range found: 14:00 - 15:00
```

If you see:
```
📅 Date only (all-day): ...
```
or
```
🎯 Default (today all-day): ...
```

Then:
- Time wasn't recognized
- Check your time format
- Use `HH:MM-HH:MM` format

---

### Issue: Console Shows "Could not parse input"

#### ✅ Check Input Value
In browser console, type:
```javascript
document.querySelector('input[placeholder*="Quick add"]').value
```

Verify input is correct.

#### ✅ Check Parser is Being Called
Look for console message:
```
📝 Quick add input: ...
```

If missing:
- Button click not working
- JavaScript error preventing execution
- Check browser console for errors

#### ✅ Check Parser Returns Value
Look for:
```
✅ Parsed result: { ... }
```

If you see:
```
❌ Parser returned null
```

Then:
- Input format not recognized
- Try a simpler format
- Check for typos

---

## Debug Commands for Browser Console

### Check Application Status
```javascript
// Check if in guest mode
localStorage.getItem('isGuest')

// Check guest events
JSON.parse(localStorage.getItem('guestEvents') || '[]')

// Check guest ID
localStorage.getItem('guestId')

// Count events
JSON.parse(localStorage.getItem('guestEvents') || '[]').length
```

### Test Parser Directly
```javascript
// Import and test parser (won't work in browser console, use test-parser.html)
// Open: /Users/yuiqin/Desktop/MIS2001project/Demo 1/test-parser.html
```

### Manual Event Creation
```javascript
// Create test event manually
const testEvent = {
  _id: 'manual_test_' + Date.now(),
  title: 'Manual Test Event',
  start: new Date().toISOString(),
  end: new Date(Date.now() + 3600000).toISOString(),
  allDay: false,
  category: 'General',
  color: '#3174ad'
};

const events = JSON.parse(localStorage.getItem('guestEvents') || '[]');
localStorage.setItem('guestEvents', JSON.stringify([...events, testEvent]));
location.reload();
```

### Reset Everything
```javascript
// Clear all localStorage data
localStorage.clear();

// Reload page
location.reload();
```

### View All localStorage Data
```javascript
// Show all localStorage keys and values
Object.keys(localStorage).forEach(key => {
  console.log(key, ':', localStorage.getItem(key));
});
```

---

## Common Mistakes and Solutions

### ❌ Mistake 1: Using AM/PM without colon
```
Wrong: Meeting, 2pm-3pm
Fix: Meeting, 14:00-15:00
```

### ❌ Mistake 2: Using "to" instead of hyphen
```
Wrong: Meeting, 14:00 to 15:00
Fix: Meeting, 14:00-15:00
```

### ❌ Mistake 3: Date at the end
```
Wrong: 14:00-15:00, Meeting
Fix: Meeting, 14:00-15:00
```

### ❌ Mistake 4: Not in guest mode
```
Symptom: Events don't appear
Fix: Click "Continue as Guest" on login page
```

### ❌ Mistake 5: Browser cache issues
```
Symptom: Old events persist
Fix: localStorage.clear() then reload
```

---

## Step-by-Step Debugging Process

### Step 1: Verify Frontend is Running
```bash
curl http://localhost:5175
```
Should return HTML content.

### Step 2: Verify Guest Mode
```
1. Open http://localhost:5175/
2. Click "Continue as Guest"
3. In console: localStorage.getItem('isGuest')
4. Should return: "true"
```

### Step 3: Test Simple Input
```
Input: Test, 10:00-11:00
Click: Quick Add
```

### Step 4: Check Console Logs
Look for:
```
📝 Quick add input: Test, 10:00-11:00
🔍 Parsing: Test, 10:00-11:00
⏰ Time range found: 10:00 - 11:00
📝 Result: { title: "Test", startTime: "10:00", endTime: "11:00" }
...
✅ Creating event: ...
💾 Saving guest event to localStorage...
```

### Step 5: Verify localStorage
```
In console: JSON.parse(localStorage.getItem('guestEvents') || '[]')
Should return array with 1 event
```

### Step 6: Check Calendar
```
Event should appear in today's calendar at 10-11 AM
```

### Step 7: If Still Not Working
```
1. Refresh the page
2. Clear localStorage
3. Try again
4. Check for console errors
5. Contact support with console logs
```

---

## File Locations

### Source Files
- **Parser**: `/Demo 1/timetable-app/frontend/src/utils/naturalLanguageParser.ts`
- **Calendar**: `/Demo 1/timetable-app/frontend/src/components/Calendar.tsx`
- **Input Component**: `/Demo 1/timetable-app/frontend/src/components/NaturalLanguageInput.tsx`

### Test Files
- **Test HTML**: `/Demo 1/timetable-app/test-parser.html`
- **Test Script**: `/Demo 1/timetable-app/test-quick-add.sh`

### Documentation
- **Debugging Guide**: `/Demo 1/timetable-app/QUICK_ADD_DEBUGGING_GUIDE.md`
- **Testing Guide**: `/Demo 1/timetable-app/QUICK_ADD_TESTING_GUIDE.md`

---

## Support

If you're still having issues:

1. Run the test script:
   ```bash
   cd /Users/yuiqin/Desktop/MIS2001project/Demo\ 1
   ./test-quick-add.sh
   ```

2. Open the parser test:
   ```
   file:///Users/yuiqin/Desktop/MIS2001project/Demo%201/test-parser.html
   ```

3. Check console logs and provide:
   - Input you tried
   - Console output
   - Any error messages
   - localStorage content

---

## Summary

✅ **Parser Working**: All formats supported
✅ **Debug Logging**: Enabled and comprehensive
✅ **No Lint Errors**: Clean codebase
✅ **Application Running**: http://localhost:5175/

**Next Steps:**
1. Open application in browser
2. Open console (F12)
3. Try simple input: `Meeting, 14:00-15:00`
4. Check console logs
5. Verify event appears on calendar

**If issues persist:** Use the troubleshooting checklist above and check console for specific error messages.
