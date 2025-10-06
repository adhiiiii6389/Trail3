// ============================================================================
// AUTHENTICATION CONTEXT
// ============================================================================
// This file provides a React Context for managing authentication state
// throughout the application using Firebase Authentication and Firestore.
// It handles user signup, login, logout, and role-based access control.
// ============================================================================

import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../firebaseConfig';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  sendPasswordResetEmail,
  updateProfile
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

// ============================================================================
// CREATE CONTEXT
// ============================================================================
const AuthContext = createContext(null);

// ============================================================================
// CUSTOM HOOK - useAuth
// ============================================================================
/**
 * Custom hook to access authentication context
 * @throws {Error} If used outside of AuthProvider
 * @returns {Object} Authentication context value
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

// ============================================================================
// AUTH PROVIDER COMPONENT
// ============================================================================
/**
 * Authentication Provider Component
 * Wraps the application to provide authentication state and methods
 * @param {Object} props - Component props
 * @param {ReactNode} props.children - Child components
 */
export const AuthProvider = ({ children }) => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ============================================================================
  // AUTHENTICATION FUNCTIONS
  // ============================================================================

  /**
   * Sign up a new user with email and password
   * Creates user in Firebase Auth and stores additional info in Firestore
   * @param {string} email - User's email address
   * @param {string} password - User's password (min 6 characters)
   * @param {string} role - User role ("admin", "teacher", or "student")
   * @param {string} displayName - User's display name
   * @returns {Promise<Object>} The created user object
   * @throws {Error} If signup fails
   */
  const signup = async (email, password, role, displayName) => {
    try {
      setError(null);
      
      // Validate role
      const validRoles = ['admin', 'teacher', 'student'];
      if (!validRoles.includes(role)) {
        throw new Error('Invalid role. Must be admin, teacher, or student');
      }

      // Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Update user profile with display name
      await updateProfile(user, {
        displayName: displayName
      });
      
      // Create user document in Firestore
      await setDoc(doc(db, 'USERS', user.uid), {
        userId: user.uid,
        email: email,
        role: role,
        displayName: displayName,
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp(),
        isActive: true
      });
      
      setUserRole(role);
      console.log('✅ User created successfully:', email, 'Role:', role);
      
      return user;
    } catch (err) {
      console.error('❌ Signup error:', err);
      
      // Handle specific Firebase errors
      let errorMessage = 'Failed to create account';
      
      if (err.code === 'auth/email-already-in-use') {
        errorMessage = 'Email already registered. Please login or use a different email.';
      } else if (err.code === 'auth/weak-password') {
        errorMessage = 'Password should be at least 6 characters';
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address format';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  /**
   * Login an existing user with email and password
   * Fetches user role from Firestore after successful authentication
   * @param {string} email - User's email address
   * @param {string} password - User's password
   * @returns {Promise<Object>} The logged-in user object
   * @throws {Error} If login fails
   */
  const login = async (email, password) => {
    try {
      setError(null);
      
      // Sign in with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Fetch user role from Firestore
      const role = await getUserRole(user.uid);
      
      if (!role) {
        throw new Error('User role not found. Please contact administrator.');
      }
      
      setUserRole(role);
      
      // Update last login timestamp
      await setDoc(doc(db, 'USERS', user.uid), {
        lastLogin: serverTimestamp()
      }, { merge: true });
      
      console.log('✅ User logged in successfully:', email, 'Role:', role);
      
      return user;
    } catch (err) {
      console.error('❌ Login error:', err);
      
      // Handle specific Firebase errors
      let errorMessage = 'Failed to login';
      
      if (err.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email. Please sign up first.';
      } else if (err.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password. Please try again.';
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address format';
      } else if (err.code === 'auth/user-disabled') {
        errorMessage = 'This account has been disabled. Contact administrator.';
      } else if (err.code === 'auth/too-many-requests') {
        errorMessage = 'Too many failed login attempts. Please try again later.';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  /**
   * Logout the current user
   * Clears authentication state and redirects to login
   * @returns {Promise<void>}
   * @throws {Error} If logout fails
   */
  const logout = async () => {
    try {
      setError(null);
      
      await signOut(auth);
      setCurrentUser(null);
      setUserRole(null);
      
      console.log('✅ User logged out successfully');
      
      // Optional: Redirect to login page
      // window.location.href = '/login';
    } catch (err) {
      console.error('❌ Logout error:', err);
      setError('Failed to logout. Please try again.');
      throw err;
    }
  };

  /**
   * Send password reset email to user
   * @param {string} email - User's email address
   * @returns {Promise<void>}
   * @throws {Error} If sending email fails
   */
  const resetPassword = async (email) => {
    try {
      setError(null);
      
      await sendPasswordResetEmail(auth, email);
      
      console.log('✅ Password reset email sent to:', email);
    } catch (err) {
      console.error('❌ Password reset error:', err);
      
      let errorMessage = 'Failed to send password reset email';
      
      if (err.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email';
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address format';
      }
      
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  /**
   * Get user role from Firestore
   * @param {string} uid - User's unique ID
   * @returns {Promise<string|null>} User role or null if not found
   */
  const getUserRole = async (uid) => {
    try {
      const userDocRef = doc(db, 'USERS', uid);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        const userData = userDoc.data();
        return userData.role || null;
      } else {
        console.warn('⚠️ User document not found in Firestore:', uid);
        return null;
      }
    } catch (err) {
      console.error('❌ Error fetching user role:', err);
      return null;
    }
  };

  /**
   * Get complete user data from Firestore
   * @param {string} uid - User's unique ID
   * @returns {Promise<Object|null>} User data object or null if not found
   */
  const getUserData = async (uid) => {
    try {
      const userDocRef = doc(db, 'USERS', uid);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        return userDoc.data();
      } else {
        console.warn('⚠️ User document not found in Firestore:', uid);
        return null;
      }
    } catch (err) {
      console.error('❌ Error fetching user data:', err);
      return null;
    }
  };

  // ============================================================================
  // AUTH STATE LISTENER
  // ============================================================================
  /**
   * Subscribe to authentication state changes
   * Automatically fetches user role when user logs in
   * Cleans up subscription on component unmount
   */
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      
      if (user) {
        // User is signed in, fetch their role
        const role = await getUserRole(user.uid);
        setUserRole(role);
        
        console.log('👤 Auth state changed: User logged in', user.email, 'Role:', role);
      } else {
        // User is signed out
        setUserRole(null);
        console.log('👤 Auth state changed: User logged out');
      }
      
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => {
      unsubscribe();
    };
  }, []);

  // ============================================================================
  // CONTEXT VALUE
  // ============================================================================
  const value = {
    // State
    currentUser,
    userRole,
    loading,
    error,
    
    // Methods
    signup,
    login,
    logout,
    resetPassword,
    getUserRole,
    getUserData
  };

  // ============================================================================
  // RENDER
  // ============================================================================
  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
