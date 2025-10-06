# 🎓 Timetable Management System

A complete, production-ready timetable management system with Firebase backend, designed for educational institutions to manage complex scheduling with smart conflict detection.

## ✨ Key Features

- ✅ **Automated Database Population** from CSV data (155 timetable entries)
- ✅ **Period Number System** (1-42) for unique time slot identification
- ✅ **Smart Conflict Detection**: Teacher, Room, and Student overlaps
- ✅ **Multi-Section Support**: 3 sections × 3 batches = 9 groups, 225 students
- ✅ **Flexible Scheduling**: Theory classes, Labs (batch-specific), Activities  
- ✅ **Constraint System**: 14 Hard + 10 Soft constraints
- ✅ **Firebase Firestore**: 9 collections with 24 constraints
- ✅ **Complete Audit Trail**: All operations logged

## 🚀 Quick Start

### Installation
```bash
cd backend
npm install
npm run test:connection    # Test Firebase connection
npm run populate:data      # Import CSV data (155 entries)
npm run verify:data        # Check for conflicts
```

### Configuration
1. Create Firebase project at https://console.firebase.google.com
2. Download service account key → Save as `backend/config/firebase-service-account-key.json`
3. Create `.env` file with your Firebase project ID
4. Create Firestore indexes (see terminal output from verify:data)

## 📊 Database Status

**Last Population:** October 6, 2025

| Collection | Documents | Status |
|------------|-----------|--------|
| Users | 246 | ✅ |
| Teachers | 20 | ✅ |
| Students | 225 | ✅ |
| **Courses** | **19** | ✅ |
| **Rooms** | **13** | ✅ |
| Timetable | 155 | ✅ |
| Constraints | 24 | ✅ |
| Audit Logs | 1 | ✅ |

**Course Breakdown:** 7 theory + 4 labs + 8 activities  
**Room Breakdown:** 3 classrooms + 10 labs (normalized duplicates)

## 🔢 Period Number System

Every time slot has a unique number (1-42):

**Formula:** `periodNumber = (dayIndex × 7) + periodOfDay`

| Day | Period Range | Example: 08:30 | Example: 13:30 |
|-----|--------------|----------------|----------------|
| Monday | 1-7 | Period 1 | Period 5 |
| Tuesday | 8-14 | Period 8 | Period 12 |
| Wednesday | 15-21 | Period 15 | Period 19 |
| Thursday | 22-28 | Period 22 | Period 26 |
| Friday | 29-35 | Period 29 | Period 33 |
| Saturday | 36-42 | Period 36 | Period 40 |

**Time Slots:** 08:30, 09:30, 10:45, 11:45, 13:30, 14:30, 15:30  
**Breaks:** 10:30-10:45 (short), 12:45-13:30 (lunch)

## 📝 NPM Scripts

```bash
npm run setup:firebase     # Interactive Firebase setup
npm run test:connection    # Test Firebase (4 tests)
npm run populate:data      # Import CSV data
npm run verify:data        # Check conflicts
npm run test:periods       # Test period calculations
```

## 🗂️ Project Structure

```
timetable-system/
├── backend/
│   ├── config/           # Firebase configuration
│   ├── data/            # CSV source data
│   ├── scripts/         # Population & verification scripts
│   │   ├── populateData.js    ⭐ Complete import script
│   │   ├── verifyData.js      ⭐ Conflict detection
│   │   └── createCollections.js (1,588 lines schema)
│   ├── utils/           # Period calculation utilities
│   └── docs/            # Detailed documentation
└── README.md            # This file
```

## 📚 Sample Queries

### Get Monday schedule for Section A
```javascript
const monday = await db.collection('timetable')
  .where('section', '==', 'A')
  .where('day', '==', 'Monday')
  .orderBy('periodNumber')
  .get();
```

### Check teacher conflicts
```javascript
const conflicts = await db.collection('timetable')
  .where('teacherId', '==', teacherId)
  .where('periodNumber', '==', 15)  // Wednesday 08:30
  .get();
```

## ⚠️ Important: Create Firestore Indexes

After running `npm run verify:data`, create the required composite index:
- Collection: `timetable`
- Fields: `section` (Asc) + `day` (Asc) + `periodNumber` (Asc)

**Or click the auto-generated link in terminal output.**

## 📖 Full Documentation

- **Population Summary:** `backend/docs/POPULATION_SUMMARY.md`
- **Database Schema:** See `backend/scripts/createCollections.js`
- **Period Utilities:** `backend/utils/periodUtils.js`

## 🐛 Known Issues

1. **Teacher Conflict:** Jyothi P.K has 2 classes on Friday 11:45 (inherited from CSV)
2. **Missing Index:** Compound queries require manual index creation (see above)

## 🔮 Roadmap

- [x] Database schema with 9 collections
- [x] CSV import with 155 entries
- [x] Period number calculation (1-42)
- [x] Conflict detection system
- [ ] REST API endpoints
- [ ] React frontend dashboard
- [ ] Drag-and-drop timetable editor
- [ ] PDF/Excel export

## 🔗 Links

- **Firebase Console:** https://console.firebase.google.com/project/timgen3-363a9
- **Firestore Data:** https://console.firebase.google.com/project/timgen3-363a9/firestore

## 📄 License

MIT License

---

**Version:** 1.0.0  
**Status:** ✅ Database populated, ready for API development  
**Last Updated:** October 6, 2025
