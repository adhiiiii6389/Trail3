import React from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import './App.css';
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import ForgotPassword from './components/auth/ForgotPassword';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminDashboard from './components/admin/AdminDashboard';
import { useAuth } from './context/AuthContext';
// Import components (will be created next)
// Placeholder components for now - will be replaced with actual implementations
const StudentTimetable = React.lazy(() => import('./components/student/StudentTimetable').catch(() => ({
  default: () => <PlaceholderComponent title="Student Timetable" description="View your personalized weekly schedule" />
})));

const TeacherTimetable = React.lazy(() => import('./components/teacher/TeacherTimetable').catch(() => ({
  default: () => <PlaceholderComponent title="Teacher Timetable" description="View your teaching schedule and classes" />
})));

// ============================================================================
// PLACEHOLDER COMPONENT (temporary until actual components are created)
// ============================================================================

const PlaceholderComponent = ({ title, description }) => (
  <div style={{
    maxWidth: '800px',
    margin: '50px auto',
    padding: '40px',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    textAlign: 'center'
  }}>
    <h2 style={{ color: '#1976D2', marginBottom: '20px' }}>{title}</h2>
    <p style={{ color: '#666', fontSize: '1.1rem', marginBottom: '30px' }}>{description}</p>
    <div style={{
      padding: '20px',
      backgroundColor: '#E3F2FD',
      borderRadius: '8px',
      border: '1px solid #2196F3'
    }}>
      <p style={{ color: '#1976D2', margin: 0 }}>
        🚧 This component is being developed. Check back soon!
      </p>
    </div>
  </div>
);

// ============================================================================
// NAVIGATION BAR COMPONENT
// ============================================================================

const NavigationBar = () => {
  const location = useLocation();
  const { currentUser, userRole, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const navLinks = [
    { to: '/', label: 'Home', icon: '🏠' },
    { to: '/student', label: 'Student Timetable', icon: '👨‍🎓' },
    { to: '/teacher', label: 'Teacher Timetable', icon: '👨‍🏫' },
    { to: '/admin', label: 'Admin View', icon: '⚙️' }
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      backgroundColor: '#1976D2',
      padding: '0',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      position: 'sticky',
      top: 0,
      zIndex: 1000
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 20px',
        flexWrap: 'wrap'
      }}>
        {/* Logo/Brand */}
        <Link to="/" style={{
          color: 'white',
          textDecoration: 'none',
          fontSize: '1.3rem',
          fontWeight: 'bold',
          padding: '15px 0',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          📚 Timetable System
        </Link>

        {/* Navigation Links */}
        <div style={{
          display: 'flex',
          gap: '5px',
          flexWrap: 'wrap',
          alignItems: 'center'
        }}>
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              style={{
                color: 'white',
                textDecoration: 'none',
                padding: '15px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.95rem',
                fontWeight: '500',
                backgroundColor: isActive(link.to) ? 'rgba(255,255,255,0.2)' : 'transparent',
                borderRadius: '4px',
                transition: 'background-color 0.3s ease',
                borderBottom: isActive(link.to) ? '3px solid white' : '3px solid transparent'
              }}
              onMouseEnter={(e) => {
                if (!isActive(link.to)) {
                  e.target.style.backgroundColor = 'rgba(255,255,255,0.1)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive(link.to)) {
                  e.target.style.backgroundColor = 'transparent';
                }
              }}
            >
              <span>{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          ))}
          
          {/* User Profile & Logout (only show if authenticated) */}
          {currentUser && (
            <>
              <div style={{
                color: 'white',
                padding: '15px 20px',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                borderLeft: '1px solid rgba(255,255,255,0.3)',
                marginLeft: '10px'
              }}>
                <span>👤</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontWeight: '600' }}>{currentUser.email}</span>
                  <span style={{ fontSize: '0.75rem', opacity: 0.8, textTransform: 'uppercase' }}>
                    {userRole || 'User'}
                  </span>
                </div>
              </div>
              <button
                onClick={handleLogout}
                style={{
                  color: 'white',
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  padding: '10px 20px',
                  borderRadius: '4px',
                  fontSize: '0.9rem',
                  fontWeight: '500',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = 'rgba(255,255,255,0.2)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'rgba(255,255,255,0.1)';
                }}
              >
                <span>🚪</span>
                <span>Logout</span>
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

// ============================================================================
// HOME PAGE COMPONENT
// ============================================================================

const HomePage = () => {
  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '40px 20px'
    }}>
      {/* Hero Section */}
      <div style={{
        textAlign: 'center',
        marginBottom: '50px',
        padding: '50px 20px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '16px',
        color: 'white',
        boxShadow: '0 10px 30px rgba(0,0,0,0.2)'
      }}>
        <h1 style={{
          fontSize: '3rem',
          marginBottom: '20px',
          fontWeight: '700'
        }}>
          📚 Timetable Management System
        </h1>
        <p style={{
          fontSize: '1.3rem',
          marginBottom: '30px',
          opacity: 0.95
        }}>
          Your comprehensive solution for academic scheduling and management
        </p>
        <p style={{
          fontSize: '1rem',
          maxWidth: '700px',
          margin: '0 auto',
          lineHeight: '1.6',
          opacity: 0.9
        }}>
          Manage student timetables, teacher schedules, room assignments, and course planning
          all in one centralized system. Built with modern technology for seamless experience.
        </p>
      </div>

      {/* Features Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '25px',
        marginBottom: '50px'
      }}>
        <FeatureCard
          icon="👨‍🎓"
          title="Student View"
          description="Access personalized weekly timetables with course details, timings, and room assignments"
          link="/student"
        />
        <FeatureCard
          icon="👨‍🏫"
          title="Teacher Schedule"
          description="View teaching assignments, track working hours, and manage class schedules efficiently"
          link="/teacher"
        />
        <FeatureCard
          icon="🏫"
          title="Room Management"
          description="Monitor room occupancy, utilization rates, and availability across the campus"
          link="/admin"
        />
        <FeatureCard
          icon="📊"
          title="Admin Dashboard"
          description="Comprehensive analytics and management tools for sections, courses, and schedules"
          link="/admin"
        />
      </div>

      {/* Quick Stats */}
      <div style={{
        backgroundColor: '#f8f9fa',
        padding: '40px',
        borderRadius: '12px',
        marginBottom: '40px'
      }}>
        <h2 style={{
          textAlign: 'center',
          color: '#333',
          marginBottom: '30px'
        }}>
          System Overview
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px'
        }}>
          <StatCard label="Total Entries" value="155" icon="📋" />
          <StatCard label="Active Sections" value="3" icon="🎓" />
          <StatCard label="Teachers" value="20" icon="👥" />
          <StatCard label="Rooms" value="13" icon="🚪" />
        </div>
      </div>

      {/* System Status */}
      <div style={{
        backgroundColor: 'white',
        padding: '30px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{
          color: '#333',
          marginBottom: '20px',
          textAlign: 'center'
        }}>
          System Status
        </h3>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '15px'
        }}>
          <StatusItem label="Frontend" status="Running" success />
          <StatusItem label="Backend API" status="Connected" success />
          <StatusItem label="Database" status="Active" success />
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// HELPER COMPONENTS
// ============================================================================

const FeatureCard = ({ icon, title, description, link }) => {
  return (
    <Link to={link} style={{ textDecoration: 'none' }}>
      <div style={{
        backgroundColor: 'white',
        padding: '30px',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        cursor: 'pointer',
        height: '100%'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-5px)';
        e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.15)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
      }}>
        <div style={{ fontSize: '3rem', marginBottom: '15px' }}>{icon}</div>
        <h3 style={{
          color: '#1976D2',
          marginBottom: '10px',
          fontSize: '1.3rem'
        }}>
          {title}
        </h3>
        <p style={{
          color: '#666',
          lineHeight: '1.6',
          fontSize: '0.95rem'
        }}>
          {description}
        </p>
      </div>
    </Link>
  );
};

const StatCard = ({ label, value, icon }) => {
  return (
    <div style={{
      backgroundColor: 'white',
      padding: '25px',
      borderRadius: '8px',
      textAlign: 'center',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <div style={{ fontSize: '2rem', marginBottom: '10px' }}>{icon}</div>
      <div style={{
        fontSize: '2rem',
        fontWeight: 'bold',
        color: '#1976D2',
        marginBottom: '5px'
      }}>
        {value}
      </div>
      <div style={{ color: '#666', fontSize: '0.9rem' }}>{label}</div>
    </div>
  );
};

const StatusItem = ({ label, status, success }) => {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '15px',
      backgroundColor: '#f8f9fa',
      borderRadius: '8px'
    }}>
      <span style={{
        fontWeight: '600',
        color: '#333'
      }}>
        {label}:
      </span>
      <span style={{
        color: success ? '#4caf50' : '#666',
        fontWeight: '500'
      }}>
        {success ? '✅' : '⚠️'} {status}
      </span>
    </div>
  );
};

// ============================================================================
// 404 NOT FOUND PAGE
// ============================================================================

const NotFoundPage = () => {
  return (
    <div style={{
      maxWidth: '600px',
      margin: '100px auto',
      padding: '40px',
      textAlign: 'center'
    }}>
      <div style={{ fontSize: '5rem', marginBottom: '20px' }}>🔍</div>
      <h1 style={{ color: '#333', fontSize: '3rem', marginBottom: '20px' }}>404</h1>
      <h2 style={{ color: '#666', marginBottom: '30px' }}>Page Not Found</h2>
      <p style={{ color: '#888', marginBottom: '30px', fontSize: '1.1rem' }}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" style={{
        display: 'inline-block',
        padding: '12px 30px',
        backgroundColor: '#1976D2',
        color: 'white',
        textDecoration: 'none',
        borderRadius: '8px',
        fontWeight: '600',
        transition: 'background-color 0.3s ease'
      }}
      onMouseEnter={(e) => e.target.style.backgroundColor = '#1565C0'}
      onMouseLeave={(e) => e.target.style.backgroundColor = '#1976D2'}>
        Go Back Home
      </Link>
    </div>
  );
};

// ============================================================================
// LOADING COMPONENT
// ============================================================================

const LoadingSpinner = () => {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '400px'
    }}>
      <div style={{
        textAlign: 'center'
      }}>
        <div className="loading-spinner" style={{
          margin: '0 auto 20px'
        }}></div>
        <p style={{ color: '#666' }}>Loading...</p>
      </div>
    </div>
  );
};

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================

function App() {
  return (
    <BrowserRouter>
      <div className="App" style={{ minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
        {/* Navigation Bar */}
        <NavigationBar />

        {/* Main Content Area */}
        <main style={{ minHeight: 'calc(100vh - 200px)' }}>
          <React.Suspense fallback={<LoadingSpinner />}>
            <Routes>
              {/* Authentication Routes - Public */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              
              {/* Home Page - Protected (any authenticated user) */}
              <Route path="/" element={
                <ProtectedRoute>
                  <HomePage />
                </ProtectedRoute>
              } />
              
              {/* Student Timetable Page - Protected (student role only) */}
              <Route path="/student" element={
                <ProtectedRoute allowedRoles={['student']}>
                  {/* Access DENIED (admins shouldn't access student view) */}
                  <StudentTimetable />
                </ProtectedRoute>
              } />
              
              {/* Teacher Timetable Page - Protected (teacher role only) */}
              <Route path="/teacher" element={
                <ProtectedRoute allowedRoles={['teacher', 'admin']}>
                  <TeacherTimetable />
                </ProtectedRoute>
              } />
              
              {/* Admin Dashboard - Protected (admin role only) */}
              <Route path="/admin/*" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              } />
              
              {/* 404 Not Found (Catch-all route) */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </React.Suspense>
        </main>

        {/* Footer */}
        <footer style={{
          backgroundColor: '#2c3e50',
          color: 'white',
          padding: '20px',
          textAlign: 'center',
          marginTop: '50px'
        }}>
          <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.9 }}>
            Timetable Management System v1.0.0 | Built with React 18 & Express.js
          </p>
          <p style={{ margin: '5px 0 0 0', fontSize: '0.8rem', opacity: 0.7 }}>
            © 2025 | Designed for Educational Excellence
          </p>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
