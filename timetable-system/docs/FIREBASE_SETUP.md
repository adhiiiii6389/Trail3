# Firebase Setup Guide for Timetable Management System

## Overview
This project uses:
- **Frontend**: Firebase Web SDK (Client-side authentication, Firestore)
- **Backend**: Firebase Admin SDK (Server-side operations, privileged access)

---

## 🔥 Firebase Project Details
- **Project ID**: `timgen3-363a9`
- **Auth Domain**: `timgen3-363a9.firebaseapp.com`
- **Storage Bucket**: `timgen3-363a9.firebasestorage.app`

---

## ⚙️ Backend Setup (Firebase Admin SDK)

### Step 1: Get Service Account Key

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **timgen3-363a9**
3. Click the **gear icon** ⚙️ → **Project Settings**
4. Go to **Service Accounts** tab
5. Click **Generate New Private Key**
6. Download the JSON file (keep it SECURE - never commit to Git!)

### Step 2: Configure Backend

You have **3 options** to configure the backend:

#### **Option A: Using Service Account JSON File (Recommended)**

1. Save the downloaded JSON file as `serviceAccountKey.json` in `backend/config/`
2. Update `backend/config/firebase.config.js`:

```javascript
const firebaseConfig = {
    credential: admin.credential.cert(require('./serviceAccountKey.json')),
    databaseURL: 'https://timgen3-363a9.firebaseio.com',
    storageBucket: 'timgen3-363a9.firebasestorage.app'
};
```

3. Add to `.gitignore`:
```
backend/config/serviceAccountKey.json
```

#### **Option B: Using Environment Variables (More Secure)**

1. Open the downloaded JSON file
2. Copy the values to `backend/.env`:

```env
FIREBASE_PROJECT_ID=timgen3-363a9
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@timgen3-363a9.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYourActualPrivateKeyHere\n-----END PRIVATE KEY-----\n"
FIREBASE_DATABASE_URL=https://timgen3-363a9.firebaseio.com
FIREBASE_STORAGE_BUCKET=timgen3-363a9.firebasestorage.app
```

**Important**: The private key must:
- Be wrapped in double quotes
- Have actual `\n` characters (not literal newlines)
- Include BEGIN and END markers

#### **Option C: Using Firebase Emulator (Development Only)**

For local development without credentials:

```bash
npm install -g firebase-tools
firebase login
firebase emulators:start
```

---

## 🌐 Frontend Setup (Firebase Web SDK)

### Already Configured! ✅

Your frontend is already set up with the web config:

**File**: `frontend/src/config/firebase.config.js`

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyCkBBX_7H0dsPv2DvyUwN-TcO-Iw1dcD4s",
  authDomain: "timgen3-363a9.firebaseapp.com",
  projectId: "timgen3-363a9",
  storageBucket: "timgen3-363a9.firebasestorage.app",
  messagingSenderId: "191427122895",
  appId: "1:191427122895:web:cd63b1d1c949cd66f0c9ba",
  measurementId: "G-KPBSHGNN7F"
};
```

---

## 🧪 Testing Connection

After setting up credentials, test the connection:

```bash
cd backend
npm run test:connection
```

Expected output:
```
✅ Firebase Admin SDK initialized successfully
✅ Firestore initialized successfully
✅ Test 1: Document read access - OK
✅ Test 2: Document write access - OK
✅ Test 3: Document delete access - OK
✅ Test 4: List collections - OK
```

---

## 🔒 Security Rules

### Firestore Rules (Set in Firebase Console)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper functions
    function isSignedIn() {
      return request.auth != null;
    }
    
    function isAdmin() {
      return isSignedIn() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    function isTeacher() {
      return isSignedIn() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'teacher';
    }
    
    function isStudent() {
      return isSignedIn() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'student';
    }
    
    // Users collection
    match /users/{userId} {
      allow read: if isSignedIn();
      allow create: if isAdmin();
      allow update: if isAdmin() || request.auth.uid == userId;
      allow delete: if isAdmin();
    }
    
    // Teachers collection
    match /teachers/{teacherId} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
    
    // Students collection
    match /students/{studentId} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
    
    // Courses collection
    match /courses/{courseId} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
    
    // Rooms collection
    match /rooms/{roomId} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
    
    // Timetable collection
    match /timetable/{timetableId} {
      allow read: if isSignedIn();
      allow write: if isAdmin();
    }
    
    // Constraints collection
    match /constraints/{constraintId} {
      allow read: if isAdmin();
      allow write: if isAdmin();
    }
    
    // Audit logs
    match /audit_logs/{logId} {
      allow read: if isAdmin();
      allow write: if false; // Only backend can write
    }
    
    // Notifications
    match /notifications/{notificationId} {
      allow read: if isSignedIn() && 
                   resource.data.recipientId == request.auth.uid;
      allow write: if isAdmin();
    }
  }
}
```

### Storage Rules (Set in Firebase Console)

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /syllabi/{courseId}/{fileName} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
                    request.auth.token.role == 'admin';
    }
    
    match /profiles/{userId}/{fileName} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
                    (request.auth.uid == userId || 
                     request.auth.token.role == 'admin');
    }
  }
}
```

---

## 📊 Firestore Indexes

Required composite indexes (create in Firebase Console):

### Collection: `users`
- `role` (Ascending) + `isActive` (Ascending)

### Collection: `students`
- `semester` (Ascending) + `section` (Ascending) + `batch` (Ascending)

### Collection: `courses`
- `semester` (Ascending) + `courseType` (Ascending)
- `semester` (Ascending) + `isElective` (Ascending)

### Collection: `rooms`
- `building` (Ascending) + `floor` (Ascending)

### Collection: `timetable`
- `semester` (Ascending) + `section` (Ascending) + `day` (Ascending) + `startTime` (Ascending)
- `teacherId` (Ascending) + `day` (Ascending) + `startTime` (Ascending)
- `roomId` (Ascending) + `day` (Ascending) + `startTime` (Ascending)
- `semester` (Ascending) + `section` (Ascending) + `batch` (Ascending) + `status` (Ascending)

### Collection: `constraints`
- `constraintType` (Ascending) + `isActive` (Ascending)

### Collection: `notifications`
- `recipientId` (Ascending) + `isRead` (Ascending) + `createdAt` (Descending)

---

## 🚀 Quick Start Commands

```bash
# Backend
cd backend
npm install
npm run test:connection      # Test Firebase connection
npm run init:collections     # Initialize collection schemas
npm run populate:data        # Populate sample data
npm run dev                  # Start development server

# Frontend
cd frontend
npm install
npm start                    # Start React app
```

---

## 🐛 Troubleshooting

### Error: "Invalid PEM formatted message"
- **Cause**: Missing or incorrect private key
- **Solution**: Follow Step 1 & 2 above to get proper credentials

### Error: "Permission denied"
- **Cause**: Firestore security rules too restrictive
- **Solution**: Update rules in Firebase Console or use Admin SDK

### Error: "Project not found"
- **Cause**: Incorrect project ID
- **Solution**: Verify `FIREBASE_PROJECT_ID=timgen3-363a9`

### Connection timeout
- **Cause**: Network issues or firewall
- **Solution**: Check internet connection, try VPN if blocked

---

## 📝 Next Steps

1. ✅ Get service account key from Firebase Console
2. ✅ Configure backend/.env with credentials
3. ✅ Run connection test
4. ✅ Initialize collections
5. ✅ Populate sample data
6. ✅ Set up Firestore security rules
7. ✅ Create composite indexes
8. ✅ Start development!

---

## 🔗 Useful Links

- [Firebase Console](https://console.firebase.google.com/project/timgen3-363a9)
- [Firebase Admin SDK Docs](https://firebase.google.com/docs/admin/setup)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)
- [Firebase Authentication](https://firebase.google.com/docs/auth)

---

**Last Updated**: October 3, 2025
