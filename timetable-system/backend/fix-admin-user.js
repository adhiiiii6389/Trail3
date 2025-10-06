// ============================================================================
// QUICK FIX: Create Admin User Document
// ============================================================================
// This script creates the Firestore document for admin@timetable.com
// Run with: node fix-admin-user.js
// ============================================================================

const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
const serviceAccount = require('./config/serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const auth = admin.auth();
const db = admin.firestore();

async function fixAdminUser() {
  const adminEmail = 'admin@timetable.com';
  
  console.log('🔧 Fixing admin user...\n');
  
  try {
    // Step 1: Get user from Firebase Auth
    console.log('Step 1: Checking Firebase Auth...');
    const userRecord = await auth.getUserByEmail(adminEmail);
    console.log('✅ Found user in Firebase Auth');
    console.log('   UID:', userRecord.uid);
    console.log('   Email:', userRecord.email);
    
    // Step 2: Check if Firestore document exists
    console.log('\nStep 2: Checking Firestore...');
    const userDoc = await db.collection('USERS').doc(userRecord.uid).get();
    
    if (userDoc.exists) {
      console.log('✅ User document already exists in Firestore');
      console.log('   Role:', userDoc.data().role);
      console.log('\n🎉 No fix needed! User is properly configured.');
      return;
    }
    
    console.log('⚠️  User document NOT found in Firestore');
    
    // Step 3: Create Firestore document
    console.log('\nStep 3: Creating Firestore document...');
    await db.collection('USERS').doc(userRecord.uid).set({
      userId: userRecord.uid,
      email: adminEmail,
      role: 'admin',
      displayName: 'System Administrator',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      lastLogin: admin.firestore.FieldValue.serverTimestamp(),
      isActive: true
    });
    
    console.log('✅ User document created successfully!');
    console.log('\n🎉 Admin user is now properly configured!');
    console.log('\nYou can now login with:');
    console.log('   Email: admin@timetable.com');
    console.log('   Password: Admin@1234');
    console.log('   Role: admin');
    
  } catch (error) {
    if (error.code === 'auth/user-not-found') {
      console.log('\n❌ User not found in Firebase Auth');
      console.log('\nCreating new admin user...');
      
      // Create user in Firebase Auth
      const newUser = await auth.createUser({
        email: adminEmail,
        password: 'Admin@1234',
        displayName: 'System Administrator',
        emailVerified: true
      });
      
      console.log('✅ User created in Firebase Auth');
      console.log('   UID:', newUser.uid);
      
      // Create Firestore document
      await db.collection('USERS').doc(newUser.uid).set({
        userId: newUser.uid,
        email: adminEmail,
        role: 'admin',
        displayName: 'System Administrator',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        lastLogin: admin.firestore.FieldValue.serverTimestamp(),
        isActive: true
      });
      
      console.log('✅ User document created in Firestore');
      console.log('\n🎉 Admin user created successfully!');
      console.log('\nYou can now login with:');
      console.log('   Email: admin@timetable.com');
      console.log('   Password: Admin@1234');
      console.log('   Role: admin');
    } else {
      console.error('\n❌ Error:', error.message);
    }
  }
}

// Run the fix
fixAdminUser()
  .then(() => {
    console.log('\n✅ Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Script failed:', error);
    process.exit(1);
  });
