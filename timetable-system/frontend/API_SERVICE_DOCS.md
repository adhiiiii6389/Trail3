# API Service Documentation

## Overview
Centralized API service for making HTTP requests to the Timetable Management System backend.

**File Location:** `src/apiService.js`

---

## Configuration

### Axios Instance
```javascript
baseURL: 'http://localhost:5000/api'
timeout: 10000ms (10 seconds)
headers: { 'Content-Type': 'application/json' }
withCredentials: true (CORS enabled)
```

---

## Available Functions

### 1. `getStudentTimetable(semester, section, batch)`

Get weekly timetable for a specific student.

**Parameters:**
- `semester` (number): Semester number (1-8)
- `section` (string): Section letter (A, B, C)
- `batch` (string): Batch identifier (A1, A2, A3)

**Returns:**
```javascript
{
  success: true,
  semester: 5,
  section: "A",
  batch: "A1",
  count: 36,
  data: [
    {
      day: "Monday",
      periods: [
        {
          periodNumber: 1,
          startTime: "08:30",
          endTime: "09:30",
          courseName: "Computer Networks",
          courseType: "Theory",
          teacherName: "Dr. Prasad A Y",
          roomName: "Classroom 207",
          batch: "All"
        }
      ]
    }
  ]
}
```

**Usage Example:**
```javascript
import { getStudentTimetable } from './apiService';

const fetchTimetable = async () => {
  try {
    const data = await getStudentTimetable(5, 'A', 'A1');
    console.log(data.data); // Array of days with periods
  } catch (error) {
    console.error(error.message);
  }
};
```

---

### 2. `getTeacherTimetable(teacherId)`

Get all classes assigned to a specific teacher.

**Parameters:**
- `teacherId` (string): Teacher's unique ID (e.g., 'TEACH-001')

**Returns:**
```javascript
{
  success: true,
  teacherId: "TEACH-005",
  teacherName: "Dr. Prasad A Y",
  totalClasses: 22,
  totalHoursPerWeek: 11,
  data: [
    {
      day: "Monday",
      classes: [
        {
          startTime: "08:30",
          endTime: "09:30",
          courseName: "Computer Networks",
          courseType: "Theory",
          section: "A",
          batch: "All",
          roomName: "Classroom 207",
          semester: 5
        }
      ]
    }
  ]
}
```

**Usage Example:**
```javascript
import { getTeacherTimetable } from './apiService';

const fetchTeacherSchedule = async (teacherId) => {
  try {
    const data = await getTeacherTimetable(teacherId);
    console.log(`Total hours: ${data.totalHoursPerWeek}`);
  } catch (error) {
    alert(error.message);
  }
};
```

---

### 3. `getSectionTimetable(semester, section)`

Get complete section timetable (admin view, shows all batches).

**Parameters:**
- `semester` (number): Semester number (1-8)
- `section` (string): Section letter (A, B, C)

**Returns:**
```javascript
{
  success: true,
  semester: 5,
  section: "A",
  batches: ["All", "A1", "A2", "A3"],
  count: 62,
  data: [
    {
      day: "Monday",
      schedule: [
        {
          periodNumber: 1,
          startTime: "08:30",
          endTime: "09:30",
          courseName: "HRD",
          courseType: "Activity",
          batch: "All",
          teacherName: "Not Assigned",
          roomName: "Classroom 207"
        }
      ]
    }
  ]
}
```

**Usage Example:**
```javascript
import { getSectionTimetable } from './apiService';

const fetchSectionData = async () => {
  try {
    const data = await getSectionTimetable(5, 'A');
    console.log('Batches:', data.batches);
  } catch (error) {
    console.error(error.message);
  }
};
```

---

### 4. `getDayTimetable(semester, section, day)`

Get timetable for a specific day.

**Parameters:**
- `semester` (number): Semester number (1-8)
- `section` (string): Section letter (A, B, C)
- `day` (string): Day of the week (Monday-Saturday)

**Returns:**
```javascript
{
  success: true,
  semester: 5,
  section: "A",
  day: "Monday",
  date: "2025-10-06",
  count: 10,
  data: [
    {
      startTime: "08:30",
      endTime: "09:30",
      courseName: "HRD",
      courseType: "Activity",
      batch: "All",
      teacherName: "Not Assigned",
      roomName: "Classroom 207",
      periodNumber: 1
    }
  ]
}
```

**Usage Example:**
```javascript
import { getDayTimetable } from './apiService';

const fetchMondaySchedule = async () => {
  try {
    const data = await getDayTimetable(5, 'A', 'Monday');
    console.log(`${data.count} classes on Monday`);
  } catch (error) {
    console.error(error.message);
  }
};
```

---

### 5. `getRoomSchedule(roomId)`

Get room occupancy schedule for the week.

**Parameters:**
- `roomId` (string): Room's unique ID (e.g., 'ROOM-001')

**Returns:**
```javascript
{
  success: true,
  roomId: "ROOM-001",
  roomName: "Classroom 207",
  totalBookings: 18,
  hoursPerWeek: 18,
  utilizationPercentage: 43,
  data: [
    {
      day: "Monday",
      occupancy: [
        {
          startTime: "08:30",
          endTime: "09:30",
          courseName: "HRD",
          courseType: "Activity",
          section: "A",
          batch: "All",
          teacherName: "Not Assigned",
          semester: 5
        }
      ]
    }
  ]
}
```

**Usage Example:**
```javascript
import { getRoomSchedule } from './apiService';

const fetchRoomOccupancy = async (roomId) => {
  try {
    const data = await getRoomSchedule(roomId);
    console.log(`Utilization: ${data.utilizationPercentage}%`);
  } catch (error) {
    alert(error.message);
  }
};
```

---

### 6. `getTimetableStats()`

Get timetable system statistics (admin dashboard).

**Parameters:** None

**Returns:**
```javascript
{
  success: true,
  statistics: {
    totalEntries: 155,
    publishedEntries: 155,
    draftEntries: 0,
    archivedEntries: 0,
    sectionsConfigured: ["A", "B", "C"],
    semestersConfigured: [5],
    teachersAssigned: 20,
    roomsUsed: 13,
    coursesOffered: 13
  }
}
```

**Usage Example:**
```javascript
import { getTimetableStats } from './apiService';

const fetchStats = async () => {
  try {
    const data = await getTimetableStats();
    console.log('Total entries:', data.statistics.totalEntries);
  } catch (error) {
    console.error(error.message);
  }
};
```

---

### 7. `checkAPIHealth()` (Utility Function)

Check if the backend API is running.

**Parameters:** None

**Returns:**
```javascript
{
  success: true,
  message: "Server is running",
  timestamp: "2025-10-06T07:45:52.236Z",
  uptime: 12.67,
  environment: "development"
}
```

**Usage Example:**
```javascript
import { checkAPIHealth } from './apiService';

const verifyBackend = async () => {
  try {
    const health = await checkAPIHealth();
    console.log(health.message); // "Server is running"
  } catch (error) {
    alert('Backend server is not running!');
  }
};
```

---

## Error Handling

All functions include comprehensive error handling:

### Error Types

1. **Server Error (4xx, 5xx)**
   ```javascript
   // Error response from server
   throw new Error('Timetable data not found. Please verify semester and section.');
   ```

2. **Network Error**
   ```javascript
   // No response received
   throw new Error('Unable to connect to server. Please check your internet connection.');
   ```

3. **Unexpected Error**
   ```javascript
   // Request setup error
   throw new Error('An unexpected error occurred. Please try again.');
   ```

### Error Handling Pattern

```javascript
try {
  const data = await getStudentTimetable(5, 'A', 'A1');
  // Use data
} catch (error) {
  // error.message contains user-friendly message
  console.error(error.message);
  // Show to user: error.message
}
```

---

## Usage in React Components

### Example 1: Fetch Data on Component Mount

```javascript
import React, { useState, useEffect } from 'react';
import { getStudentTimetable } from './apiService';

function StudentTimetable() {
  const [timetable, setTimetable] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getStudentTimetable(5, 'A', 'A1');
        setTimetable(data);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div>
      <h2>My Timetable</h2>
      {timetable.data.map(day => (
        <div key={day.day}>
          <h3>{day.day}</h3>
          {/* Render periods */}
        </div>
      ))}
    </div>
  );
}
```

### Example 2: Fetch Data on Button Click

```javascript
import React, { useState } from 'react';
import { getTeacherTimetable } from './apiService';

function TeacherSearch() {
  const [teacherId, setTeacherId] = useState('');
  const [schedule, setSchedule] = useState(null);
  const [error, setError] = useState(null);

  const handleSearch = async () => {
    try {
      const data = await getTeacherTimetable(teacherId);
      setSchedule(data);
      setError(null);
    } catch (err) {
      setError(err.message);
      setSchedule(null);
    }
  };

  return (
    <div>
      <input
        value={teacherId}
        onChange={(e) => setTeacherId(e.target.value)}
        placeholder="Enter Teacher ID"
      />
      <button onClick={handleSearch}>Search</button>
      
      {error && <div className="error">{error}</div>}
      {schedule && (
        <div>
          <h3>{schedule.teacherName}</h3>
          <p>Total Hours: {schedule.totalHoursPerWeek}</p>
        </div>
      )}
    </div>
  );
}
```

---

## Default Export

You can import all functions at once:

```javascript
import apiService from './apiService';

// Use functions
apiService.getStudentTimetable(5, 'A', 'A1');
apiService.checkAPIHealth();
```

Or import individually:

```javascript
import {
  getStudentTimetable,
  getTeacherTimetable,
  getTimetableStats
} from './apiService';
```

---

## Testing the API Service

### Test Backend Connection

```javascript
import { checkAPIHealth } from './apiService';

// Run this first to verify backend is running
checkAPIHealth()
  .then(data => console.log('✅ Backend is running:', data.message))
  .catch(err => console.error('❌ Backend is down:', err.message));
```

### Test Student Timetable

```javascript
import { getStudentTimetable } from './apiService';

getStudentTimetable(5, 'A', 'A1')
  .then(data => {
    console.log('✅ Success:', data.count, 'periods found');
    console.log('Days:', data.data.map(d => d.day));
  })
  .catch(err => console.error('❌ Error:', err.message));
```

### Test Statistics

```javascript
import { getTimetableStats } from './apiService';

getTimetableStats()
  .then(data => {
    console.log('✅ Statistics:', data.statistics);
  })
  .catch(err => console.error('❌ Error:', err.message));
```

---

## Common Issues & Solutions

### Issue 1: "Unable to connect to server"

**Cause:** Backend server is not running

**Solution:**
```bash
cd backend
node server.js
```

### Issue 2: "CORS error"

**Cause:** Frontend and backend on different ports

**Solution:** Already configured with `withCredentials: true` and backend CORS allows `http://localhost:3000`

### Issue 3: "Timetable data not found"

**Cause:** Invalid semester/section/batch

**Solution:** Verify parameters match database data:
- Semester: 1-8
- Section: A, B, C
- Batch: A1, A2, A3

---

## API Endpoints Reference

| Function | Method | Endpoint |
|----------|--------|----------|
| `getStudentTimetable` | GET | `/timetable/student/:semester/:section/:batch` |
| `getTeacherTimetable` | GET | `/timetable/teacher/:teacherId` |
| `getSectionTimetable` | GET | `/timetable/section/:semester/:section` |
| `getDayTimetable` | GET | `/timetable/day/:semester/:section/:day` |
| `getRoomSchedule` | GET | `/timetable/room/:roomId` |
| `getTimetableStats` | GET | `/timetable/all` |
| `checkAPIHealth` | GET | `/health` |

---

## Best Practices

1. **Always use try-catch** when calling API functions
2. **Show loading states** while fetching data
3. **Display user-friendly errors** from `error.message`
4. **Check backend health** before making other calls
5. **Cache data** when appropriate to reduce API calls
6. **Use React hooks** (useState, useEffect) for data management

---

**Last Updated:** October 6, 2025
