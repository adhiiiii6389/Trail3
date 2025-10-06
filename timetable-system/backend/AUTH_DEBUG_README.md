# Authentication Debug Tools

This folder contains scripts to help debug and fix authentication issues.

## Problem
When a user logs in, Firebase Authentication succeeds, but the login fails because there's no corresponding document in the Firestore `USERS` collection.

**Error message:**
```
⚠️ User document not found in Firestore: [uid]
❌ Login error: User role not found. Please contact administrator.
```

## Solution

### Quick Fix (Recommended)
Run this script to fix the admin user immediately:

```bash
cd backend
node fix-admin-user.js
```

This will:
1. Check if `admin@timetable.com` exists in Firebase Auth
2. Create the missing Firestore document with admin role
3. Or create both Auth user and Firestore document if needed

**After running, you can login with:**
- Email: `admin@timetable.com`
- Password: `Admin@1234`
- Role: `admin`

---

### Debug Tool (Advanced)
For more comprehensive debugging, use the interactive tool:

```bash
cd backend
node debug-auth.js
```

**Features:**
1. **Check user by email** - Verify if user exists in Auth and Firestore
2. **List all Firebase Auth users** - See all registered users
3. **List all Firestore USERS documents** - See all user documents
4. **Create user document** - Create Firestore doc for existing Auth user
5. **Create admin user** - Create complete admin user (Auth + Firestore)
6. **Quick fix** - One-click fix for admin@timetable.com

---

## How Authentication Works

### Firebase Auth (Authentication)
- Handles user login credentials
- Stores email, password hash, UID
- Location: Firebase Console → Authentication → Users

### Firestore (User Data)
- Stores user role and profile information
- Collection: `USERS`
- Document ID: Firebase Auth UID
- Fields:
  ```javascript
  {
    userId: "abc123...",
    email: "admin@timetable.com",
    role: "admin",          // admin | teacher | student
    displayName: "System Administrator",
    createdAt: timestamp,
    lastLogin: timestamp,
    isActive: true
  }
  ```

### Login Flow
1. User enters email + password
2. Firebase Auth verifies credentials ✅
3. AuthContext fetches user role from Firestore `USERS` collection
4. **❌ If document doesn't exist → Login fails**
5. ✅ If document exists → Redirect based on role

---

## Common Issues

### Issue 1: User exists in Auth but not in Firestore
**Symptom:** Login fails with "User role not found"

**Fix:**
```bash
node fix-admin-user.js
```

Or manually:
```bash
node debug-auth.js
# Choose option 4: Create user document in Firestore
```

---

### Issue 2: User doesn't exist anywhere
**Symptom:** Login fails with "No account found with this email"

**Fix:**
```bash
node debug-auth.js
# Choose option 5: Create admin user (Auth + Firestore)
```

Or use the quick fix:
```bash
node debug-auth.js
# Choose option 6: Quick fix: Create admin@timetable.com
```

---

## Creating Test Users

### Admin User
```bash
node debug-auth.js
# Option 6: Quick fix
```

### Teacher User
```bash
node debug-auth.js
# Option 5: Create admin user
# Email: teacher@timetable.com
# Password: Teacher@1234
# Role: teacher
# Display Name: John Doe
```

### Student User
```bash
node debug-auth.js
# Option 5: Create admin user
# Email: student@timetable.com
# Password: Student@1234
# Role: student
# Display Name: Jane Smith
```

---

## Verification

After running the fix, verify:

### 1. Check Firebase Auth Console
- Go to Firebase Console
- Authentication → Users
- Verify user exists

### 2. Check Firestore Console
- Go to Firebase Console
- Firestore Database → USERS collection
- Verify document exists with correct role

### 3. Test Login
- Go to http://localhost:3001/login
- Enter credentials
- Should redirect to appropriate dashboard

---

## Troubleshooting

### Script says "User not found"
The user doesn't exist in Firebase Auth. Use option 5 or 6 to create it.

### Script says "User exists in Auth" but still fails
The Firestore document is missing. Run `fix-admin-user.js` or use option 4.

### Permission denied error
Check your `serviceAccountKey.json` is in the backend folder.

### Module not found error
Run `npm install` in the backend folder first.

---

## Prevention

To prevent this issue in the future, make sure the **Signup component** creates BOTH:
1. Firebase Auth user (via `createUserWithEmailAndPassword`)
2. Firestore document (via `setDoc` in `USERS` collection)

The `AuthContext.js` already handles this correctly in the `signup()` function.
