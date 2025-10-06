# Timetable System - Quick Start Guide

## First Time Setup:
1. Install Node.js (v18+) and Git
2. Clone/download project
3. Install backend dependencies:
   ```
   cd backend
   npm install
   ```
4. Install frontend dependencies:
   ```
   cd ../frontend
   npm install
   ```

## Running the System:

### Terminal 1 - Backend:
```
cd backend
npm run dev
```
Should show: "🚀 Server running on http://localhost:5000"

### Terminal 2 - Frontend:
```
cd frontend
npm start
```
Browser opens to: http://localhost:3000

## Accessing Views:
- Home: http://localhost:3000/
- Student Timetable: http://localhost:3000/student
- Teacher Timetable: http://localhost:3000/teacher

## Default Test Data:
- Semester: 5
- Sections: A, B, C
- Batches: A1, A2, A3, B1, B2, B3, C1, C2, C3
- Sample Teacher: TEACH-001 (Dr. Prasad A Y)

## Troubleshooting:
- Backend won't start: Check port 5000 is free
- Frontend won't start: Check port 3000 is free
- No data showing: Verify Firebase has data (Stage 2.5)
- CORS error: Restart backend server
