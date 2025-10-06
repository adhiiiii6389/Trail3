// ============================================================================
// PROTECTED ROUTE COMPONENT
// ============================================================================
// Wrapper component that protects routes requiring authentication
// Supports role-based access control (RBAC)
// ============================================================================

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * ProtectedRoute Component
 * Wraps routes that require authentication and optional role-based access
 * 
 * @param {Object} props - Component props
 * @param {ReactNode} props.children - Child components to render if authorized
 * @param {Array<string>} props.allowedRoles - Array of roles that can access (optional)
 * @returns {ReactNode} Protected content or redirect
 */
const ProtectedRoute = ({ children, allowedRoles = null }) => {
  const { currentUser, userRole, loading } = useAuth();

  // ============================================================================
  // LOADING STATE
  // ============================================================================
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        flexDirection: 'column',
        backgroundColor: '#f5f5f5'
      }}>
        {/* Loading Spinner */}
        <div style={{
          width: '60px',
          height: '60px',
          border: '6px solid #E3F2FD',
          borderTop: '6px solid #1976D2',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          marginBottom: '20px'
        }}></div>
        
        {/* Loading Message */}
        <div style={{
          fontSize: '18px',
          color: '#666',
          fontWeight: '500',
          marginBottom: '10px'
        }}>
          Checking authentication...
        </div>
        
        <div style={{
          fontSize: '14px',
          color: '#999'
        }}>
          Please wait
        </div>

        {/* CSS Animation */}
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // ============================================================================
  // AUTHENTICATION CHECK
  // ============================================================================
  if (!currentUser) {
    // User is not authenticated - redirect to login
    console.log('🚫 Access denied: User not authenticated');
    return <Navigate to="/login" replace />;
  }

  // ============================================================================
  // ROLE-BASED ACCESS CHECK
  // ============================================================================
  if (allowedRoles && allowedRoles.length > 0) {
    if (!userRole) {
      // User has no role assigned
      console.log('🚫 Access denied: User role not found');
      return <Navigate to="/login" replace />;
    }

    if (!allowedRoles.includes(userRole)) {
      // User's role is not in the allowed roles list
      console.log(`🚫 Access denied: Role "${userRole}" not authorized. Required: ${allowedRoles.join(', ')}`);
      
      return (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
          backgroundColor: '#f5f5f5',
          padding: '20px'
        }}>
          <div style={{
            maxWidth: '500px',
            backgroundColor: 'white',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            padding: '50px 40px',
            textAlign: 'center'
          }}>
            {/* Access Denied Icon */}
            <div style={{
              fontSize: '80px',
              marginBottom: '20px',
              animation: 'shake 0.5s'
            }}>
              🚫
            </div>

            {/* Title */}
            <h1 style={{
              color: '#d32f2f',
              fontSize: '28px',
              fontWeight: '700',
              marginBottom: '15px'
            }}>
              Access Denied
            </h1>

            {/* Message */}
            <p style={{
              color: '#666',
              fontSize: '16px',
              lineHeight: '1.6',
              marginBottom: '10px'
            }}>
              You don't have permission to view this page.
            </p>

            {/* Role Info */}
            <div style={{
              backgroundColor: '#fff3e0',
              border: '1px solid #ff9800',
              borderRadius: '6px',
              padding: '15px',
              marginBottom: '30px',
              fontSize: '14px',
              color: '#e65100'
            }}>
              <strong>Your Role:</strong> {userRole}<br />
              <strong>Required:</strong> {allowedRoles.join(' or ')}
            </div>

            {/* Action Buttons */}
            <div style={{
              display: 'flex',
              gap: '10px',
              justifyContent: 'center',
              flexWrap: 'wrap'
            }}>
              <button
                onClick={() => window.history.back()}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#757575',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: '500',
                  transition: 'background-color 0.3s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#616161'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#757575'}
              >
                ← Go Back
              </button>

              <button
                onClick={() => {
                  // Redirect to appropriate dashboard based on role
                  if (userRole === 'admin') {
                    window.location.href = '/admin';
                  } else if (userRole === 'teacher') {
                    window.location.href = '/teacher';
                  } else if (userRole === 'student') {
                    window.location.href = '/student';
                  } else {
                    window.location.href = '/';
                  }
                }}
                style={{
                  padding: '12px 24px',
                  backgroundColor: '#1976D2',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: '500',
                  transition: 'background-color 0.3s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#1565C0'}
                onMouseLeave={(e) => e.target.style.backgroundColor = '#1976D2'}
              >
                Go to Dashboard
              </button>
            </div>

            {/* CSS Animation for shake effect */}
            <style>{`
              @keyframes shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-10px); }
                75% { transform: translateX(10px); }
              }
            `}</style>
          </div>
        </div>
      );
    }
  }

  // ============================================================================
  // AUTHORIZED - RENDER CHILDREN
  // ============================================================================
  console.log(`✅ Access granted: User "${currentUser.email}" with role "${userRole}"`);
  return children;
};

export default ProtectedRoute;
