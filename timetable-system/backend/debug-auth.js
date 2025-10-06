// ============================================================================
// FIREBASE AUTH DEBUG SCRIPT
// ============================================================================
// This script helps debug authentication and user data issues
// Run with: node debug-auth.js
// ============================================================================

const admin = require('firebase-admin');
const readline = require('readline');

// Initialize Firebase Admin SDK
const serviceAccount = require('./config/serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const auth = admin.auth();
const db = admin.firestore();

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get user by email from Firebase Auth
 */
async function getUserByEmail(email) {
  try {
    const userRecord = await auth.getUserByEmail(email);
    console.log('\n✅ User found in Firebase Auth:');
    console.log('  UID:', userRecord.uid);
    console.log('  Email:', userRecord.email);
    console.log('  Email Verified:', userRecord.emailVerified);
    console.log('  Display Name:', userRecord.displayName || 'Not set');
    console.log('  Created:', new Date(userRecord.metadata.creationTime));
    console.log('  Last Sign In:', userRecord.metadata.lastSignInTime || 'Never');
    return userRecord;
  } catch (error) {
    console.error('\n❌ User not found in Firebase Auth:', error.message);
    return null;
  }
}

/**
 * Check if user document exists in Firestore
 */
async function checkUserDocument(uid) {
  try {
    const userDoc = await db.collection('USERS').doc(uid).get();
    
    if (userDoc.exists) {
      console.log('\n✅ User document found in Firestore:');
      const data = userDoc.data();
      console.log('  Document ID:', userDoc.id);
      console.log('  Email:', data.email);
      console.log('  Role:', data.role);
      console.log('  Display Name:', data.displayName);
      console.log('  Created At:', data.createdAt);
      console.log('  Is Active:', data.isActive);
      return data;
    } else {
      console.log('\n⚠️  User document NOT found in Firestore USERS collection');
      return null;
    }
  } catch (error) {
    console.error('\n❌ Error checking Firestore:', error.message);
    return null;
  }
}

/**
 * Create user document in Firestore
 */
async function createUserDocument(uid, email, role, displayName) {
  try {
    const userData = {
      userId: uid,
      email: email,
      role: role,
      displayName: displayName,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      lastLogin: admin.firestore.FieldValue.serverTimestamp(),
      isActive: true
    };

    await db.collection('USERS').doc(uid).set(userData);
    console.log('\n✅ User document created successfully in Firestore!');
    console.log('  Collection: USERS');
    console.log('  Document ID:', uid);
    console.log('  Email:', email);
    console.log('  Role:', role);
    console.log('  Display Name:', displayName);
    return true;
  } catch (error) {
    console.error('\n❌ Error creating user document:', error.message);
    return false;
  }
}

/**
 * List all users in Firebase Auth
 */
async function listAllAuthUsers() {
  try {
    console.log('\n📋 Listing all users in Firebase Auth...\n');
    const listUsersResult = await auth.listUsers(1000);
    
    if (listUsersResult.users.length === 0) {
      console.log('⚠️  No users found in Firebase Auth');
      return;
    }

    console.log(`Found ${listUsersResult.users.length} user(s):\n`);
    listUsersResult.users.forEach((userRecord, index) => {
      console.log(`${index + 1}. Email: ${userRecord.email}`);
      console.log(`   UID: ${userRecord.uid}`);
      console.log(`   Display Name: ${userRecord.displayName || 'Not set'}`);
      console.log(`   Created: ${new Date(userRecord.metadata.creationTime).toLocaleString()}`);
      console.log('');
    });
  } catch (error) {
    console.error('❌ Error listing users:', error.message);
  }
}

/**
 * List all documents in USERS collection
 */
async function listAllFirestoreUsers() {
  try {
    console.log('\n📋 Listing all documents in Firestore USERS collection...\n');
    const usersSnapshot = await db.collection('USERS').get();
    
    if (usersSnapshot.empty) {
      console.log('⚠️  No documents found in USERS collection');
      return;
    }

    console.log(`Found ${usersSnapshot.size} document(s):\n`);
    usersSnapshot.forEach((doc, index) => {
      const data = doc.data();
      console.log(`${index + 1}. Email: ${data.email}`);
      console.log(`   Document ID: ${doc.id}`);
      console.log(`   Role: ${data.role}`);
      console.log(`   Display Name: ${data.displayName || 'Not set'}`);
      console.log(`   Active: ${data.isActive}`);
      console.log('');
    });
  } catch (error) {
    console.error('❌ Error listing Firestore users:', error.message);
  }
}

/**
 * Create admin user (Auth + Firestore)
 */
async function createAdminUser(email, password, displayName) {
  try {
    console.log('\n🔧 Creating admin user...');
    
    // Check if user already exists in Auth
    let userRecord;
    try {
      userRecord = await auth.getUserByEmail(email);
      console.log('✅ User already exists in Firebase Auth');
    } catch (error) {
      // User doesn't exist, create it
      userRecord = await auth.createUser({
        email: email,
        password: password,
        displayName: displayName,
        emailVerified: true
      });
      console.log('✅ User created in Firebase Auth');
      console.log('   UID:', userRecord.uid);
    }

    // Create Firestore document
    await createUserDocument(userRecord.uid, email, 'admin', displayName);
    
    console.log('\n🎉 Admin user setup complete!');
    console.log('   Email:', email);
    console.log('   Password:', password);
    console.log('   Role: admin');
    
    return userRecord;
  } catch (error) {
    console.error('\n❌ Error creating admin user:', error.message);
    return null;
  }
}

// ============================================================================
// MAIN MENU
// ============================================================================

function showMenu() {
  console.log('\n' + '='.repeat(60));
  console.log('🔧 FIREBASE AUTH DEBUG TOOL');
  console.log('='.repeat(60));
  console.log('1. Check user by email');
  console.log('2. List all Firebase Auth users');
  console.log('3. List all Firestore USERS documents');
  console.log('4. Create user document in Firestore (for existing Auth user)');
  console.log('5. Create admin user (Auth + Firestore)');
  console.log('6. Quick fix: Create admin@timetable.com');
  console.log('0. Exit');
  console.log('='.repeat(60) + '\n');
}

function promptUser(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

async function mainMenu() {
  showMenu();
  const choice = await promptUser('Enter your choice: ');

  switch (choice) {
    case '1':
      const email = await promptUser('Enter email address: ');
      const userRecord = await getUserByEmail(email);
      if (userRecord) {
        await checkUserDocument(userRecord.uid);
      }
      await promptUser('\nPress Enter to continue...');
      await mainMenu();
      break;

    case '2':
      await listAllAuthUsers();
      await promptUser('\nPress Enter to continue...');
      await mainMenu();
      break;

    case '3':
      await listAllFirestoreUsers();
      await promptUser('\nPress Enter to continue...');
      await mainMenu();
      break;

    case '4':
      const emailForDoc = await promptUser('Enter user email: ');
      const userRec = await getUserByEmail(emailForDoc);
      if (userRec) {
        const role = await promptUser('Enter role (admin/teacher/student): ');
        const name = await promptUser('Enter display name: ');
        await createUserDocument(userRec.uid, userRec.email, role, name);
      }
      await promptUser('\nPress Enter to continue...');
      await mainMenu();
      break;

    case '5':
      const adminEmail = await promptUser('Enter admin email: ');
      const adminPassword = await promptUser('Enter admin password: ');
      const adminName = await promptUser('Enter admin display name: ');
      await createAdminUser(adminEmail, adminPassword, adminName);
      await promptUser('\nPress Enter to continue...');
      await mainMenu();
      break;

    case '6':
      console.log('\n🚀 Quick Fix: Creating admin@timetable.com...');
      await createAdminUser('admin@timetable.com', 'Admin@1234', 'System Administrator');
      await promptUser('\nPress Enter to continue...');
      await mainMenu();
      break;

    case '0':
      console.log('\n👋 Goodbye!\n');
      rl.close();
      process.exit(0);
      break;

    default:
      console.log('\n❌ Invalid choice. Please try again.');
      await promptUser('Press Enter to continue...');
      await mainMenu();
      break;
  }
}

// ============================================================================
// START APPLICATION
// ============================================================================

console.log('\n🚀 Starting Firebase Auth Debug Tool...\n');

// Run main menu
mainMenu().catch((error) => {
  console.error('❌ Fatal error:', error);
  rl.close();
  process.exit(1);
});
