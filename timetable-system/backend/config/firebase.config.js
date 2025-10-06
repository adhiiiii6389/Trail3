const admin = require('firebase-admin');
require('dotenv').config();
const fs = require('fs');
const path = require('path');
// backend/config/firebase.config.js

// Your Firebase Project Configuration
// Project: timgen3-363a9

/**
 * Determine which credential method to use
 * Priority:
 * 1. Service Account JSON file (most secure for production)
 * 2. Environment variables (good for deployment platforms)
 * 3. Application Default Credentials (for Google Cloud)
 */
let firebaseConfig;

// Check if service account file exists
const serviceAccountPath = path.join(__dirname, 'serviceAccountKey.json');

if (fs.existsSync(serviceAccountPath)) {
    // Option 1: Using Service Account JSON file (RECOMMENDED)
    console.log('🔑 Using service account key file for authentication');
    firebaseConfig = {
        credential: admin.credential.cert(require('./serviceAccountKey.json')),
        databaseURL: 'https://timgen3-363a9.firebaseio.com',
        storageBucket: 'timgen3-363a9.firebasestorage.app'
    };
} else if (process.env.FIREBASE_PRIVATE_KEY && 
           process.env.FIREBASE_PRIVATE_KEY !== '-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n') {
    // Option 2: Using environment variables
    console.log('🔑 Using environment variables for authentication');
    firebaseConfig = {
        credential: admin.credential.cert({
            projectId: process.env.FIREBASE_PROJECT_ID || 'timgen3-363a9',
            clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
            privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
        }),
        databaseURL: process.env.FIREBASE_DATABASE_URL || 'https://timgen3-363a9.firebaseio.com',
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET || 'timgen3-363a9.firebasestorage.app'
    };
} else {
    // No valid credentials found
    console.error('\n⚠️  WARNING: No valid Firebase credentials found!');
    console.error('\n📋 Please set up credentials using one of these methods:');
    console.error('   1. Add serviceAccountKey.json to backend/config/');
    console.error('   2. Set FIREBASE_PRIVATE_KEY in backend/.env');
    console.error('\n📖 See docs/FIREBASE_SETUP.md for detailed instructions\n');
    
    // Throw error to prevent initialization with invalid credentials
    throw new Error('Firebase credentials not configured. See docs/FIREBASE_SETUP.md');
}

let db = null;
let adminInstance = null;

/**
 * Initialize Firebase Admin SDK
 * Handles initialization with error checking and prevents duplicate initialization
 */
const initializeFirebase = () => {
    try {
        // Check if Firebase Admin is already initialized
        if (admin.apps.length === 0) {
            // Initialize Firebase Admin
            adminInstance = admin.initializeApp(firebaseConfig);
            console.log('✅ Firebase Admin SDK initialized successfully');
        } else {
            // Use existing instance
            adminInstance = admin.app();
            console.log('ℹ️  Firebase Admin SDK already initialized, using existing instance');
        }

        // Initialize Firestore
        db = admin.firestore();
        
        // Configure Firestore settings (optional)
        db.settings({
            ignoreUndefinedProperties: true,
            timestampsInSnapshots: true
        });

        console.log('✅ Firestore initialized successfully');

        return { admin: adminInstance, db };

    } catch (error) {
        console.error('❌ Error initializing Firebase Admin SDK:', error.message);
        console.error('Full error:', error);
        
        // Exit process if Firebase initialization fails in production
        if (process.env.NODE_ENV === 'production') {
            console.error('🛑 Critical error: Unable to initialize Firebase. Exiting...');
            process.exit(1);
        }
        
        throw error;
    }
};

/**
 * Test Firebase connection by attempting a simple Firestore operation
 * @returns {Promise<boolean>} True if connection successful, false otherwise
 */
const testFirebaseConnection = async () => {
    try {
        console.log('🔄 Testing Firebase connection...');
        
        // Attempt to list collections (lightweight operation)
        const collections = await db.listCollections();
        
        console.log(`✅ Firebase connection successful. Found ${collections.length} collections.`);
        return true;

    } catch (error) {
        console.error('❌ Firebase connection test failed:', error.message);
        return false;
    }
};

/**
 * Get Firestore timestamp
 * @returns {admin.firestore.Timestamp} Current timestamp
 */
const getTimestamp = () => {
    return admin.firestore.Timestamp.now();
};

/**
 * Get FieldValue helpers
 */
const FieldValue = admin.firestore.FieldValue;

// Initialize Firebase on module load
initializeFirebase();

// Export initialized instances and utilities
module.exports = {
    admin: adminInstance,
    db,
    testFirebaseConnection,
    getTimestamp,
    FieldValue,
    // Export Firestore types for convenience
    Timestamp: admin.firestore.Timestamp,
    FieldPath: admin.firestore.FieldPath
};