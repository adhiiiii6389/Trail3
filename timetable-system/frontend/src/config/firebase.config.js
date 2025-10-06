// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "AIzaSyCkBBX_7H0dsPv2DvyUwN-TcO-Iw1dcD4s",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "timgen3-363a9.firebaseapp.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "timgen3-363a9",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "timgen3-363a9.firebasestorage.app",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "191427122895",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "1:191427122895:web:cd63b1d1c949cd66f0c9ba",
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID || "G-KPBSHGNN7F"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Export initialized services
export { app, analytics, auth, db, storage };
export default app;
