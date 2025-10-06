// ============================================================================
// LOGIN COMPONENT
// ============================================================================
// User login page for the Timetable Management System
// Handles authentication and redirects based on user role
// ============================================================================

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // ============================================================================
  // HOOKS
  // ============================================================================
  const { login, currentUser, userRole } = useAuth();
  const navigate = useNavigate();

  // ============================================================================
  // REDIRECT IF ALREADY LOGGED IN
  // ============================================================================
  useEffect(() => {
    if (currentUser && userRole) {
      // Redirect based on role
      if (userRole === 'admin') {
        navigate('/admin', { replace: true });
      } else if (userRole === 'teacher') {
        navigate('/teacher', { replace: true });
      } else if (userRole === 'student') {
        navigate('/student', { replace: true });
      }
    }
  }, [currentUser, userRole, navigate]);

  // ============================================================================
  // FORM HANDLER
  // ============================================================================
  /**
   * Handle form submission
   * Validates inputs and calls login function from AuthContext
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    // Password length validation
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    
    try {
      setError(null);
      setLoading(true);
      
      // Call login function from AuthContext
      const user = await login(email, password);
      
      console.log('✅ Login successful:', user.email);
      
      // AuthContext will automatically update userRole
      // Navigation will be handled by useEffect above
      
    } catch (err) {
      console.error('❌ Login error:', err);
      setError(err.message || 'Failed to login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ============================================================================
  // INPUT CHANGE HANDLERS
  // ============================================================================
  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (error) setError(null); // Clear error when user starts typing
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (error) setError(null); // Clear error when user starts typing
  };

  // ============================================================================
  // RENDER
  // ============================================================================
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
        maxWidth: '420px',
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
        padding: '40px 35px',
        animation: 'fadeIn 0.5s ease-in'
      }}>
        {/* Logo/Title Section */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{
            fontSize: '48px',
            marginBottom: '15px',
            animation: 'bounce 1s ease-in-out'
          }}>
            📅
          </div>
          <h1 style={{
            color: '#1976D2',
            marginBottom: '8px',
            fontSize: '28px',
            fontWeight: '700',
            letterSpacing: '-0.5px'
          }}>
            Timetable System
          </h1>
          <p style={{
            color: '#666',
            fontSize: '14px',
            fontWeight: '400'
          }}>
            Sign in to your account
          </p>
        </div>

        {/* Error Message Alert */}
        {error && (
          <div style={{
            backgroundColor: '#ffebee',
            border: '1px solid #ef5350',
            color: '#c62828',
            padding: '12px 16px',
            borderRadius: '6px',
            marginBottom: '20px',
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            animation: 'slideDown 0.3s ease-out'
          }}>
            <span style={{ fontSize: '18px' }}>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          {/* Email Input Field */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              color: '#333',
              fontSize: '14px',
              fontWeight: '600'
            }}>
              Email Address <span style={{ color: '#ef5350' }}>*</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={handleEmailChange}
              placeholder="you@example.com"
              required
              autoFocus
              disabled={loading}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '2px solid #e0e0e0',
                borderRadius: '6px',
                fontSize: '14px',
                boxSizing: 'border-box',
                transition: 'all 0.3s',
                backgroundColor: loading ? '#f5f5f5' : 'white',
                outline: 'none'
              }}
              onFocus={(e) => e.target.style.borderColor = '#1976D2'}
              onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
            />
          </div>

          {/* Password Input Field with Toggle */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              marginBottom: '8px',
              color: '#333',
              fontSize: '14px',
              fontWeight: '600'
            }}>
              Password <span style={{ color: '#ef5350' }}>*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={handlePasswordChange}
                placeholder="Enter your password"
                required
                minLength={6}
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '12px 45px 12px 16px',
                  border: '2px solid #e0e0e0',
                  borderRadius: '6px',
                  fontSize: '14px',
                  boxSizing: 'border-box',
                  transition: 'all 0.3s',
                  backgroundColor: loading ? '#f5f5f5' : 'white',
                  outline: 'none'
                }}
                onFocus={(e) => e.target.style.borderColor = '#1976D2'}
                onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontSize: '20px',
                  opacity: loading ? 0.5 : 1,
                  transition: 'opacity 0.3s'
                }}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            <div style={{
              fontSize: '12px',
              color: '#999',
              marginTop: '6px'
            }}>
              Minimum 6 characters
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '14px',
              backgroundColor: loading ? '#90caf9' : '#1976D2',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s',
              boxShadow: loading ? 'none' : '0 4px 12px rgba(25, 118, 210, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px'
            }}
            onMouseEnter={(e) => {
              if (!loading) {
                e.target.style.backgroundColor = '#1565C0';
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 20px rgba(25, 118, 210, 0.4)';
              }
            }}
            onMouseLeave={(e) => {
              if (!loading) {
                e.target.style.backgroundColor = '#1976D2';
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 12px rgba(25, 118, 210, 0.3)';
              }
            }}
          >
            {loading && (
              <div style={{
                width: '16px',
                height: '16px',
                border: '2px solid white',
                borderTopColor: 'transparent',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite'
              }}></div>
            )}
            <span>{loading ? 'Logging in...' : 'Login'}</span>
          </button>
        </form>

        {/* Divider */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          margin: '25px 0',
          gap: '10px'
        }}>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#e0e0e0' }}></div>
          <span style={{ fontSize: '12px', color: '#999' }}>OR</span>
          <div style={{ flex: 1, height: '1px', backgroundColor: '#e0e0e0' }}></div>
        </div>

        {/* Forgot Password Link */}
        <div style={{
          textAlign: 'center',
          marginBottom: '15px'
        }}>
          <Link 
            to="/forgot-password" 
            style={{
              color: '#1976D2',
              textDecoration: 'none',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'color 0.3s'
            }}
            onMouseEnter={(e) => e.target.style.color = '#1565C0'}
            onMouseLeave={(e) => e.target.style.color = '#1976D2'}
          >
            🔑 Forgot your password?
          </Link>
        </div>

        {/* Sign Up Link */}
        <div style={{
          textAlign: 'center',
          fontSize: '14px',
          color: '#666',
          padding: '15px 0',
          borderTop: '1px solid #e0e0e0'
        }}>
          Don't have an account?{' '}
          <Link 
            to="/signup" 
            style={{
              color: '#1976D2',
              textDecoration: 'none',
              fontWeight: '600',
              transition: 'color 0.3s'
            }}
            onMouseEnter={(e) => e.target.style.color = '#1565C0'}
            onMouseLeave={(e) => e.target.style.color = '#1976D2'}
          >
            Sign up here
          </Link>
        </div>

        {/* Footer Info */}
        <div style={{
          marginTop: '20px',
          textAlign: 'center',
          fontSize: '12px',
          color: '#999'
        }}>
          <p style={{ margin: '5px 0' }}>
            🔒 Your data is secure and encrypted
          </p>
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

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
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
            transform: translateY(-10px);
          }
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
};

export default Login;
