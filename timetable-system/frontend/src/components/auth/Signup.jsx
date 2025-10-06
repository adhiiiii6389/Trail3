// ============================================================================
// SIGNUP COMPONENT (Under Construction)
// ============================================================================
// User registration page - Coming soon
// ============================================================================

import React from 'react';
import { Link } from 'react-router-dom';

const Signup = () => {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#f5f5f5',
      padding: '20px',
      backgroundImage: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      backgroundAttachment: 'fixed'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '500px',
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
        padding: '60px 40px',
        textAlign: 'center',
        animation: 'fadeIn 0.5s ease-in'
      }}>
        {/* Construction Icon */}
        <div style={{
          fontSize: '80px',
          marginBottom: '20px',
          animation: 'bounce 2s ease-in-out infinite'
        }}>
          🚧
        </div>

        {/* Title */}
        <h1 style={{
          color: '#1976D2',
          fontSize: '32px',
          fontWeight: '700',
          marginBottom: '15px'
        }}>
          Under Construction
        </h1>

        {/* Subtitle */}
        <h2 style={{
          color: '#666',
          fontSize: '18px',
          fontWeight: '500',
          marginBottom: '20px'
        }}>
          Signup Page
        </h2>

        {/* Message */}
        <p style={{
          color: '#888',
          fontSize: '16px',
          lineHeight: '1.6',
          marginBottom: '30px'
        }}>
          We're working hard to bring you the user registration feature. 
          Check back soon!
        </p>

        {/* Features Coming Soon */}
        <div style={{
          backgroundColor: '#f5f5f5',
          borderRadius: '8px',
          padding: '20px',
          marginBottom: '30px',
          textAlign: 'left'
        }}>
          <h3 style={{
            color: '#333',
            fontSize: '14px',
            fontWeight: '600',
            marginBottom: '15px'
          }}>
            Coming Soon:
          </h3>
          <ul style={{
            listStyle: 'none',
            padding: 0,
            margin: 0,
            color: '#666',
            fontSize: '14px'
          }}>
            <li style={{ marginBottom: '10px' }}>✅ User registration with email & password</li>
            <li style={{ marginBottom: '10px' }}>✅ Role selection (Admin/Teacher/Student)</li>
            <li style={{ marginBottom: '10px' }}>✅ Email verification</li>
            <li style={{ marginBottom: '10px' }}>✅ Profile setup</li>
          </ul>
        </div>

        {/* Back to Login Button */}
        <Link 
          to="/login"
          style={{
            display: 'inline-block',
            width: '100%',
            padding: '14px',
            backgroundColor: '#1976D2',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '6px',
            fontSize: '16px',
            fontWeight: '600',
            transition: 'all 0.3s',
            boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)'
          }}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#1565C0';
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 6px 20px rgba(25, 118, 210, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = '#1976D2';
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 4px 12px rgba(25, 118, 210, 0.3)';
          }}
        >
          ← Back to Login
        </Link>

        {/* Footer */}
        <div style={{
          marginTop: '30px',
          fontSize: '12px',
          color: '#999'
        }}>
          <p>Already have an account? <Link to="/login" style={{ color: '#1976D2', textDecoration: 'none' }}>Login here</Link></p>
        </div>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes bounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-15px);
          }
        }
      `}</style>
    </div>
  );
};

export default Signup;
