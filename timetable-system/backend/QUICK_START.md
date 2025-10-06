# Timetable Backend - Quick Start Guide

## 🚀 Server Setup Complete!

Your Express.js backend server is fully configured and ready to use!

---

## ✅ What's Been Set Up

### 1. **Server Configuration** (`server.js`)
- ✅ Express.js server running on port 5000
- ✅ CORS enabled for React frontend (port 3000)
- ✅ Request logging with timestamps
- ✅ Global error handling
- ✅ Graceful shutdown handlers
- ✅ Health check endpoints

### 2. **API Routes** (`routes/timetable.routes.js`)
- ✅ 6 main timetable endpoints
- ✅ Student timetable view
- ✅ Teacher schedule view
- ✅ Section timetable (admin)
- ✅ Daily schedule view
- ✅ Room occupancy tracking
- ✅ System statistics

### 3. **Database**
- ✅ Firebase Firestore connected
- ✅ 155 timetable entries populated
- ✅ 19 courses configured
- ✅ 13 rooms configured
- ✅ 20 teachers assigned

---

## 🏃 Running the Server

### Start the Server
```powershell
cd "d:\major project\timGen\trail3\timetable-system\backend"
node server.js
```

**Or** use npm script:
```powershell
npm start
```

### For Development (with auto-restart)
```powershell
npm run dev
```

---

## 🧪 Testing the API

### Quick Health Check
```powershell
curl http://localhost:5000/api/health
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2025-10-06T07:45:52.236Z",
  "uptime": 12.67,
  "environment": "development"
}
```

### Test Student Timetable
```powershell
(Invoke-WebRequest -Uri "http://localhost:5000/api/timetable/student/5/A/A1" -UseBasicParsing).Content | ConvertFrom-Json
```

**Expected Response:**
```json
{
  "success": true,
  "semester": 5,
  "section": "A",
  "batch": "A1",
  "count": 36,
  "data": [...]
}
```

### Test Statistics
```powershell
(Invoke-WebRequest -Uri "http://localhost:5000/api/timetable/all" -UseBasicParsing).Content | ConvertFrom-Json
```

**Expected Response:**
```json
{
  "success": true,
  "statistics": {
    "totalEntries": 155,
    "publishedEntries": 155,
    "sectionsConfigured": ["A", "B", "C"],
    "teachersAssigned": 20,
    "roomsUsed": 13
  }
}
```

---

## 📚 Available Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | API information |
| `/api/health` | GET | Server health check |
| `/api/timetable/health` | GET | Timetable API health |
| `/api/timetable/student/:semester/:section/:batch` | GET | Student timetable |
| `/api/timetable/teacher/:teacherId` | GET | Teacher schedule |
| `/api/timetable/section/:semester/:section` | GET | Section timetable |
| `/api/timetable/day/:semester/:section/:day` | GET | Daily schedule |
| `/api/timetable/room/:roomId` | GET | Room occupancy |
| `/api/timetable/all` | GET | System statistics |

**Full documentation:** See `API_DOCUMENTATION.md`

---

## 🔧 Configuration

### Environment Variables (`.env`)
```env
PORT=5000
NODE_ENV=development
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email
```

### CORS Settings
- **Allowed Origin**: `http://localhost:3000`
- **Allowed Methods**: GET, POST, PUT, DELETE
- **Allowed Headers**: Content-Type, Authorization

---

## 📊 Database Status

### Current Data:
- **Timetable Entries**: 155 (all published)
- **Courses**: 19 (7 theory + 4 labs + 8 activities)
- **Rooms**: 13 (3 classrooms + 10 labs)
- **Teachers**: 20
- **Sections**: A, B, C (Semester 5)

### Verify Data:
```powershell
cd backend
node scripts/listData.js
```

---

## 🛑 Stopping the Server

Press **Ctrl+C** in the terminal where the server is running.

The server will perform a graceful shutdown:
```
🛑 SIGINT received. Starting graceful shutdown...
✅ Server closed successfully
👋 Process terminated gracefully
```

---

## 🐛 Troubleshooting

### Port Already in Use
**Error:**
```
❌ Port 5000 is already in use. Please use a different port.
```

**Solution:**
```powershell
# Kill process using port 5000
Get-NetTCPConnection -LocalPort 5000 -State Listen | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force }
```

### Firebase Connection Error
**Error:**
```
❌ Failed to initialize Firebase Admin SDK
```

**Solution:**
1. Check `.env` file exists
2. Verify Firebase credentials are correct
3. Ensure `timetable-system-firebase-key.json` exists

### No Data Returned
**Error:**
```json
{
  "success": false,
  "error": "No timetable found"
}
```

**Solution:**
```powershell
# Repopulate database
cd backend
node scripts/populateData.js
```

---

## 📝 Console Logs

### Server Startup
```
============================================================
🚀 Server running on http://localhost:5000
📊 API endpoints available at http://localhost:5000/api
🏥 Health check: http://localhost:5000/api/health
🌍 Environment: development
============================================================
```

### Request Logs
```
[2025-10-06 07:45:52] GET /api/timetable/student/5/A/A1
Fetching timetable for student: Semester 5, Section A, Batch A1
Found 36 timetable entries for student
```

---

## 🔐 Security Notes

### Current Setup (Development)
- ✅ CORS configured for localhost:3000
- ✅ Error messages include details in dev mode
- ✅ Request logging enabled
- ⚠️ No authentication (yet)
- ⚠️ No rate limiting (yet)

### For Production (TODO)
- [ ] Add JWT authentication
- [ ] Implement rate limiting
- [ ] Enable HTTPS
- [ ] Hide error details
- [ ] Add API key validation
- [ ] Configure production CORS

---

## 🎯 Next Steps

### 1. Frontend Development
Start building the React frontend:
```powershell
cd frontend
npm start
```
Frontend will run on: `http://localhost:3000`

### 2. Test Integration
Use the API in your React components:
```javascript
// Example: Fetch student timetable
const response = await fetch('http://localhost:5000/api/timetable/student/5/A/A1');
const data = await response.json();
console.log(data);
```

### 3. Add Authentication
Implement JWT-based authentication for protected routes.

### 4. Deploy to Production
- Set up environment variables
- Configure production database
- Deploy to cloud (Heroku, AWS, Google Cloud, etc.)

---

## 📖 Additional Resources

- **API Documentation**: `API_DOCUMENTATION.md`
- **Firebase Setup**: `SETUP_FIREBASE.md`
- **Schema Documentation**: `docs/SCHEMA_SUMMARY.md`
- **Population Summary**: `docs/POPULATION_SUMMARY.md`

---

## ✨ Features Implemented

- [x] Express.js server with error handling
- [x] Firebase Firestore integration
- [x] CORS configuration
- [x] Request logging
- [x] 6 timetable API endpoints
- [x] Student timetable view
- [x] Teacher schedule view
- [x] Section timetable (admin)
- [x] Daily schedule view
- [x] Room occupancy tracking
- [x] System statistics
- [x] Graceful shutdown
- [x] Health check endpoints
- [x] Comprehensive error handling

---

## 🎉 Success!

Your backend server is fully operational and ready for frontend integration!

**Server URL**: `http://localhost:5000`

**Test it now:**
```powershell
curl http://localhost:5000/api/health
```

---

**Happy Coding! 🚀**
