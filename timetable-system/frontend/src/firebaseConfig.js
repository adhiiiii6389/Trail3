// ============================================================================
// FIREBASE CONFIGURATION - Frontend
// ============================================================================
// This file initializes Firebase for the React frontend application.
// It provides Firebase Authentication and Firestore database instances
// that can be imported throughout the app.
// ============================================================================

// Import Firebase SDK modules
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// ============================================================================
// FIREBASE PROJECT CONFIGURATION
// ============================================================================
// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCkBBX_7H0dsPv2DvyUwN-TcO-Iw1dcD4s",
  authDomain: "timgen3-363a9.firebaseapp.com",
  projectId: "timgen3-363a9",
  storageBucket: "timgen3-363a9.firebasestorage.app",
  messagingSenderId: "191427122895",
  appId: "1:191427122895:web:cd63b1d1c949cd66f0c9ba",
  measurementId: "G-KPBSHGNN7F"
};

// ============================================================================
// INITIALIZE FIREBASE
// ============================================================================
let app;
let auth;
let db;
let analytics;

try {
  // Initialize Firebase App
  app = initializeApp(firebaseConfig);
  
  // Initialize Firebase Authentication
  auth = getAuth(app);
  
  // Initialize Cloud Firestore
  db = getFirestore(app);
  
  // Initialize Firebase Analytics (optional)
  analytics = getAnalytics(app);
  
  console.log("✅ Firebase initialized successfully");
} catch (error) {
  console.error("❌ Firebase initialization error:", error);
  throw new Error("Failed to initialize Firebase. Check your configuration.");
}

// ============================================================================
// EXPORTS
// ============================================================================
// Export Firebase instances for use throughout the application
export { auth, db, analytics };
export default app;
