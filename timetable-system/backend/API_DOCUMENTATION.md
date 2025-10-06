# Timetable Management System - API Documentation

## Base URL
```
http://localhost:5000
```

## Table of Contents
- [General Endpoints](#general-endpoints)
- [Timetable Endpoints](#timetable-endpoints)
- [Response Format](#response-format)
- [Error Handling](#error-handling)
- [Testing Examples](#testing-examples)

---

## General Endpoints

### Root Endpoint
**GET** `/`

Get API information and available endpoints.

**Response:**
```json
{
  "success": true,
  "message": "Timetable Management System API",
  "version": "1.0.0",
  "endpoints": {
    "health": "/api/health",
    "timetable": "/api/timetable",
    "docs": "https://github.com/adhiiiii6389/Trail3"
  }
}
```

---

### Health Check
**GET** `/api/health`

Check if the server is running and get system information.

**Response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2025-10-06T07:45:52.236Z",
  "uptime": 12.6733708,
  "environment": "development"
}
```

---

## Timetable Endpoints

### 1. Get Student Timetable
**GET** `/api/timetable/student/:semester/:section/:batch`

Get weekly timetable for a specific student.

**Parameters:**
- `semester` (number): Semester number (1-8)
- `section` (string): Section letter (A/B/C)
- `batch` (string): Batch identifier (A1/A2/A3)

**Example Request:**
```bash
GET /api/timetable/student/5/A/A1
```

**Example Response:**
```json
{
  "success": true,
  "semester": 5,
  "section": "A",
  "batch": "A1",
  "count": 36,
  "data": [
    {
      "day": "Monday",
      "periods": [
        {
          "periodNumber": 1,
          "startTime": "08:30",
          "endTime": "09:30",
          "courseName": "Computer Networks",
          "courseType": "Theory",
          "teacherName": "Dr. Prasad A Y",
          "roomName": "Classroom 207",
          "batch": "All"
        }
      ]
    }
  ]
}
```

**PowerShell Test:**
```powershell
(Invoke-WebRequest -Uri "http://localhost:5000/api/timetable/student/5/A/A1" -UseBasicParsing).Content | ConvertFrom-Json
```

---

### 2. Get Teacher Timetable
**GET** `/api/timetable/teacher/:teacherId`

Get all classes assigned to a specific teacher.

**Parameters:**
- `teacherId` (string): Teacher's unique identifier (e.g., TEACH-001)

**Example Request:**
```bash
GET /api/timetable/teacher/TEACH-005
```

**Example Response:**
```json
{
  "success": true,
  "teacherId": "TEACH-005",
  "teacherName": "Dr. Prasad A Y",
  "totalClasses": 22,
  "totalHoursPerWeek": 11,
  "data": [
    {
      "day": "Monday",
      "classes": [
        {
          "startTime": "08:30",
          "endTime": "09:30",
          "courseName": "Computer Networks",
          "courseType": "Theory",
          "section": "A",
          "batch": "All",
          "roomName": "Classroom 207",
          "semester": 5
        }
      ]
    }
  ]
}
```

**PowerShell Test:**
```powershell
(Invoke-WebRequest -Uri "http://localhost:5000/api/timetable/teacher/TEACH-005" -UseBasicParsing).Content | ConvertFrom-Json
```

---

### 3. Get Section Timetable
**GET** `/api/timetable/section/:semester/:section`

Get full section timetable showing all batches (admin view).

**Parameters:**
- `semester` (number): Semester number (1-8)
- `section` (string): Section letter (A/B/C)

**Example Request:**
```bash
GET /api/timetable/section/5/A
```

**Example Response:**
```json
{
  "success": true,
  "semester": 5,
  "section": "A",
  "batches": ["All", "A1", "A2", "A3"],
  "count": 62,
  "data": [
    {
      "day": "Monday",
      "schedule": [
        {
          "periodNumber": 1,
          "startTime": "08:30",
          "endTime": "09:30",
          "courseName": "HRD",
          "courseType": "Activity",
          "batch": "All",
          "teacherName": "Not Assigned",
          "roomName": "Classroom 207"
        }
      ]
    }
  ]
}
```

**PowerShell Test:**
```powershell
(Invoke-WebRequest -Uri "http://localhost:5000/api/timetable/section/5/A" -UseBasicParsing).Content | ConvertFrom-Json
```

---

### 4. Get Day Timetable
**GET** `/api/timetable/day/:semester/:section/:day`

Get timetable for a specific day.

**Parameters:**
- `semester` (number): Semester number (1-8)
- `section` (string): Section letter (A/B/C)
- `day` (string): Day of the week (Monday/Tuesday/Wednesday/Thursday/Friday/Saturday)

**Example Request:**
```bash
GET /api/timetable/day/5/A/Monday
```

**Example Response:**
```json
{
  "success": true,
  "semester": 5,
  "section": "A",
  "day": "Monday",
  "date": "2025-10-06",
  "count": 10,
  "data": [
    {
      "startTime": "08:30",
      "endTime": "09:30",
      "courseName": "HRD",
      "courseType": "Activity",
      "batch": "All",
      "teacherName": "Not Assigned",
      "roomName": "Classroom 207",
      "periodNumber": 1
    }
  ]
}
```

**PowerShell Test:**
```powershell
(Invoke-WebRequest -Uri "http://localhost:5000/api/timetable/day/5/A/Monday" -UseBasicParsing).Content | ConvertFrom-Json
```

---

### 5. Get Room Occupancy
**GET** `/api/timetable/room/:roomId`

Get room occupancy schedule for the week.

**Parameters:**
- `roomId` (string): Room's unique identifier (e.g., ROOM-001)

**Example Request:**
```bash
GET /api/timetable/room/ROOM-001
```

**Example Response:**
```json
{
  "success": true,
  "roomId": "ROOM-001",
  "roomName": "Classroom 207",
  "totalBookings": 18,
  "hoursPerWeek": 18,
  "utilizationPercentage": 43,
  "data": [
    {
      "day": "Monday",
      "occupancy": [
        {
          "startTime": "08:30",
          "endTime": "09:30",
          "courseName": "HRD",
          "courseType": "Activity",
          "section": "A",
          "batch": "All",
          "teacherName": "Not Assigned",
          "semester": 5
        }
      ]
    }
  ]
}
```

**PowerShell Test:**
```powershell
(Invoke-WebRequest -Uri "http://localhost:5000/api/timetable/room/ROOM-001" -UseBasicParsing).Content | ConvertFrom-Json
```

---

### 6. Get Timetable Statistics
**GET** `/api/timetable/all`

Get overview statistics for the entire timetable system (admin only).

**Example Request:**
```bash
GET /api/timetable/all
```

**Example Response:**
```json
{
  "success": true,
  "statistics": {
    "totalEntries": 155,
    "publishedEntries": 155,
    "draftEntries": 0,
    "archivedEntries": 0,
    "sectionsConfigured": ["A", "B", "C"],
    "semestersConfigured": [5],
    "teachersAssigned": 20,
    "roomsUsed": 13,
    "coursesOffered": 13
  }
}
```

**PowerShell Test:**
```powershell
(Invoke-WebRequest -Uri "http://localhost:5000/api/timetable/all" -UseBasicParsing).Content | ConvertFrom-Json
```

---

### 7. Timetable Health Check
**GET** `/api/timetable/health`

Check if the timetable API routes are working.

**Example Response:**
```json
{
  "success": true,
  "message": "Timetable API is running",
  "timestamp": "2025-10-06T07:45:52.236Z"
}
```

---

## Response Format

### Success Response
All successful responses follow this format:
```json
{
  "success": true,
  // ... additional data
}
```

### Error Response
All error responses follow this format:
```json
{
  "success": false,
  "error": "Error message",
  "message": "Detailed explanation (optional)",
  "details": "Technical details (development only)"
}
```

---

## Error Handling

### HTTP Status Codes

| Code | Description | When Used |
|------|-------------|-----------|
| 200 | OK | Successful request |
| 400 | Bad Request | Invalid parameters or validation error |
| 404 | Not Found | Resource not found or no data available |
| 500 | Internal Server Error | Server-side error |

### Common Errors

#### 400 - Bad Request
```json
{
  "success": false,
  "error": "Missing required parameters: semester, section, and batch are required"
}
```

#### 404 - Not Found
```json
{
  "success": false,
  "error": "No timetable found for the specified student",
  "message": "Please check if the semester, section, and batch are correct"
}
```

#### 404 - Route Not Found
```json
{
  "success": false,
  "error": "Route not found",
  "requestedUrl": "/api/invalid-endpoint",
  "message": "The endpoint you are trying to access does not exist"
}
```

#### 500 - Internal Server Error
```json
{
  "success": false,
  "error": "Internal server error",
  "timestamp": "2025-10-06T07:45:52.236Z"
}
```

---

## Testing Examples

### Using PowerShell

#### Test All Endpoints
```powershell
# Health Check
curl http://localhost:5000/api/health

# Student Timetable
(Invoke-WebRequest -Uri "http://localhost:5000/api/timetable/student/5/A/A1" -UseBasicParsing).Content | ConvertFrom-Json

# Teacher Timetable (find valid teacher ID first from statistics)
(Invoke-WebRequest -Uri "http://localhost:5000/api/timetable/teacher/TEACH-005" -UseBasicParsing).Content | ConvertFrom-Json

# Section Timetable
(Invoke-WebRequest -Uri "http://localhost:5000/api/timetable/section/5/A" -UseBasicParsing).Content | ConvertFrom-Json

# Day Timetable
(Invoke-WebRequest -Uri "http://localhost:5000/api/timetable/day/5/A/Monday" -UseBasicParsing).Content | ConvertFrom-Json

# Room Occupancy
(Invoke-WebRequest -Uri "http://localhost:5000/api/timetable/room/ROOM-001" -UseBasicParsing).Content | ConvertFrom-Json

# Statistics
(Invoke-WebRequest -Uri "http://localhost:5000/api/timetable/all" -UseBasicParsing).Content | ConvertFrom-Json
```

### Using cURL

```bash
# Health Check
curl http://localhost:5000/api/health

# Student Timetable
curl http://localhost:5000/api/timetable/student/5/A/A1

# Teacher Timetable
curl http://localhost:5000/api/timetable/teacher/TEACH-005

# Section Timetable
curl http://localhost:5000/api/timetable/section/5/A

# Day Timetable
curl http://localhost:5000/api/timetable/day/5/A/Monday

# Room Occupancy
curl http://localhost:5000/api/timetable/room/ROOM-001

# Statistics
curl http://localhost:5000/api/timetable/all
```

### Using Postman

1. **Import Collection**: Create a new collection named "Timetable API"
2. **Set Base URL**: Create an environment variable `baseUrl` = `http://localhost:5000`
3. **Add Requests**: Add each endpoint as a new request
4. **Test**: Run the entire collection to test all endpoints

---

## CORS Configuration

The API is configured to accept requests from:
- **Origin**: `http://localhost:3000` (React frontend)
- **Methods**: GET, POST, PUT, DELETE
- **Headers**: Content-Type, Authorization
- **Credentials**: true

---

## Environment Variables

Required environment variables in `.env`:
```env
PORT=5000
NODE_ENV=development
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email
```

---

## Logging

All requests are logged with timestamp:
```
[2025-10-06 07:45:52] GET /api/timetable/student/5/A/A1
```

---

## Graceful Shutdown

The server handles graceful shutdown on:
- **SIGTERM**: Termination signal
- **SIGINT**: Interrupt signal (Ctrl+C)
- **Uncaught Exceptions**: Logs and shuts down
- **Unhandled Rejections**: Logs and shuts down

---

## Database Collections

The API interacts with the following Firestore collections:

### TIMETABLE Collection
- **Documents**: 155-156 entries
- **Fields**:
  - semester, section, batch
  - day, periodNumber, startTime, endTime
  - courseId, courseName, courseType
  - teacherId, teacherName
  - roomId, roomName, roomType
  - status (Published/Draft/Archived)

### TEACHERS Collection
- **Documents**: 20 teachers
- **Fields**: teacherId, teacherName, department, etc.

### STUDENTS Collection
- **Documents**: 450 students
- **Fields**: studentId, name, semester, section, batch, etc.

### COURSES Collection
- **Documents**: 19 courses
- **Fields**: courseId, courseName, credits, type, etc.

### ROOMS Collection
- **Documents**: 13 rooms
- **Fields**: roomId, roomName, capacity, floor, type, etc.

---

## API Versioning

Current version: **v1.0.0**

Future versions will be prefixed with version number:
- `/api/v1/timetable/...`
- `/api/v2/timetable/...`

---

## Future Enhancements

- [ ] Authentication middleware (JWT)
- [ ] Rate limiting
- [ ] Caching with Redis
- [ ] WebSocket support for real-time updates
- [ ] Pagination for large datasets
- [ ] Advanced filtering and sorting
- [ ] Export to PDF/Excel
- [ ] Email notifications
- [ ] Admin dashboard endpoints

---

## Support

For issues or questions:
- **GitHub**: [adhiiiii6389/Trail3](https://github.com/adhiiiii6389/Trail3)
- **Email**: Contact your system administrator

---

## License

MIT License - See LICENSE file for details

---

**Last Updated**: October 6, 2025
