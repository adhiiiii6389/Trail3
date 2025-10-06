// ============================================================================
// ADMIN DASHBOARD - Main Layout Component
// ============================================================================
// Complete admin interface with sidebar navigation, header, and content area
// Features: Responsive sidebar, role-based access, nested routing
// ============================================================================

import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Import admin components
import DashboardHome from './DashboardHome';
import CourseManagement from './CourseManagement';
import TeacherManagement from './TeacherManagement';
import RoomManagement from './RoomManagement';
import StudentManagement from './StudentManagement';
import TimetableView from './TimetableView';
import TimetableEdit from './TimetableEdit';

// ============================================================================
// ADMIN DASHBOARD COMPONENT
// ============================================================================

const AdminDashboard = () => {
  // State Management
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  
  // Hooks
  const { currentUser, userRole, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // ============================================================================
  // RESPONSIVE BEHAVIOR
  // ============================================================================
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      // Auto-close sidebar on mobile
      if (mobile) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };

    // Initial check
    handleResize();

    // Add event listener
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Close sidebar when route changes on mobile
  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [location.pathname, isMobile]);

  // ============================================================================
  // LOGOUT HANDLER
  // ============================================================================
  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout failed:', err);
      alert('Failed to logout. Please try again.');
    }
  };

  // ============================================================================
  // MENU ITEMS CONFIGURATION
  // ============================================================================
  // Add Courses navigation link as requested
  const menuItems = [
    { path: '/admin', icon: '🏠', label: 'Dashboard Home', exact: true },
    { path: '/admin/courses', icon: '📚', label: 'Courses' },
    { path: '/admin/teachers', icon: '👨‍🏫', label: 'Manage Teachers' },
    { path: '/admin/rooms', icon: '🏫', label: 'Manage Rooms' },
    { path: '/admin/students', icon: '👨‍🎓', label: 'Manage Students' },
    { path: '/admin/timetable-view', icon: '📅', label: 'View Timetables' },
    { path: '/admin/timetable-edit', icon: '✏️', label: 'Edit Timetable' },
    { path: '/admin/settings', icon: '⚙️', label: 'Settings' }
  ];

  // ============================================================================
  // ACTIVE LINK DETECTION
  // ============================================================================
  const isActive = (path, exact = false) => {
    if (exact) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path) && location.pathname !== '/admin';
  };

  // ============================================================================
  // TOGGLE SIDEBAR
  // ============================================================================
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // ============================================================================
  // GET USER INITIALS
  // ============================================================================
  const getUserInitials = () => {
    if (currentUser?.displayName) {
      return currentUser.displayName
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .substring(0, 2);
    }
    if (currentUser?.email) {
      return currentUser.email.charAt(0).toUpperCase();
    }
    return 'A';
  };

  // ============================================================================
  // RENDER
  // ============================================================================
  return (
    <div style={{ display: 'flex', minHeight: '100vh', position: 'relative' }}>
      {/* ====================================================================== */}
      {/* MOBILE OVERLAY */}
      {/* ====================================================================== */}
      {isMobile && sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 999,
            transition: 'opacity 0.3s'
          }}
        />
      )}

      {/* ====================================================================== */}
      {/* SIDEBAR */}
      {/* ====================================================================== */}
      <aside
        style={{
          width: '250px',
          backgroundColor: '#2c3e50',
          color: 'white',
          position: isMobile ? 'fixed' : 'fixed',
          left: sidebarOpen ? 0 : '-250px',
          top: 0,
          bottom: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
          transition: 'left 0.3s ease-in-out',
          boxShadow: '2px 0 5px rgba(0,0,0,0.1)',
          zIndex: 1000
        }}
      >
        {/* Logo/Brand Section */}
        <div
          style={{
            padding: '25px 20px',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            textAlign: 'center',
            backgroundColor: '#1a252f'
          }}
        >
          <h2 style={{ 
            margin: 0, 
            fontSize: '22px',
            fontWeight: '700',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px'
          }}>
            <span style={{ fontSize: '28px' }}>📅</span>
            <span>Timetable Admin</span>
          </h2>
          <p style={{
            margin: '8px 0 0 0',
            fontSize: '12px',
            opacity: 0.7,
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            Management Portal
          </p>
        </div>

        {/* Navigation Menu */}
        <nav style={{ padding: '20px 0' }}>
          {menuItems.map((item) => {
            const active = isActive(item.path, item.exact);
            return (
              <Link
                key={item.path}
                to={item.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '14px 20px',
                  color: 'white',
                  textDecoration: 'none',
                  backgroundColor: active ? '#1976D2' : 'transparent',
                  borderLeft: active ? '4px solid #64B5F6' : '4px solid transparent',
                  margin: '2px 0',
                  transition: 'all 0.3s ease',
                  fontSize: '15px',
                  fontWeight: active ? '600' : '400'
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)';
                    e.currentTarget.style.borderLeft = '4px solid rgba(255,255,255,0.3)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.borderLeft = '4px solid transparent';
                  }
                }}
              >
                <span style={{ 
                  fontSize: '22px', 
                  marginRight: '15px',
                  width: '28px',
                  textAlign: 'center'
                }}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: '20px',
          borderTop: '1px solid rgba(255,255,255,0.1)',
          backgroundColor: '#1a252f',
          fontSize: '12px',
          textAlign: 'center',
          opacity: 0.7
        }}>
          <p style={{ margin: 0 }}>Admin Portal v1.0</p>
          <p style={{ margin: '5px 0 0 0' }}>© 2025 Timetable System</p>
        </div>
      </aside>

      {/* ====================================================================== */}
      {/* MAIN CONTENT AREA */}
      {/* ====================================================================== */}
      <div
        style={{
          marginLeft: isMobile ? 0 : (sidebarOpen ? '250px' : '0'),
          flex: 1,
          transition: 'margin-left 0.3s ease-in-out',
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh'
        }}
      >
        {/* ================================================================== */}
        {/* HEADER */}
        {/* ================================================================== */}
        <header
          style={{
            backgroundColor: 'white',
            borderBottom: '2px solid #e0e0e0',
            padding: '15px 30px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            position: 'sticky',
            top: 0,
            zIndex: 998,
            boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
          }}
        >
          {/* Left Side - Hamburger and Welcome Message */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {/* Hamburger Menu Button */}
            <button
              onClick={toggleSidebar}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '28px',
                cursor: 'pointer',
                color: '#333',
                padding: '5px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '4px',
                transition: 'background-color 0.3s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#f0f0f0';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
              title="Toggle Sidebar"
            >
              ☰
            </button>

            {/* Welcome Message */}
            <div>
              <h1 style={{ 
                margin: 0, 
                fontSize: '20px', 
                color: '#333',
                fontWeight: '600'
              }}>
                Welcome, {currentUser?.displayName || 'Admin'}
              </h1>
              <p style={{
                margin: '2px 0 0 0',
                fontSize: '13px',
                color: '#666'
              }}>
                {new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>
          </div>

          {/* Right Side - User Profile and Logout */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '20px',
            flexWrap: 'wrap'
          }}>
            {/* User Profile Section */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '8px 15px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px',
                border: '1px solid #e0e0e0'
              }}
            >
              {/* Avatar */}
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  backgroundColor: '#1976D2',
                  color: 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}
              >
                {getUserInitials()}
              </div>

              {/* User Info */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ 
                  fontSize: '14px', 
                  fontWeight: '600',
                  color: '#333',
                  maxWidth: '150px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}>
                  {currentUser?.email || 'admin@example.com'}
                </div>
                <div
                  style={{
                    fontSize: '11px',
                    color: '#1976D2',
                    backgroundColor: '#E3F2FD',
                    padding: '2px 10px',
                    borderRadius: '12px',
                    display: 'inline-block',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginTop: '3px'
                  }}
                >
                  {userRole || 'Admin'}
                </div>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              style={{
                padding: '10px 20px',
                backgroundColor: '#d32f2f',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.3s ease',
                boxShadow: '0 2px 4px rgba(211, 47, 47, 0.2)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#b71c1c';
                e.currentTarget.style.transform = 'translateY(-1px)';
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(211, 47, 47, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#d32f2f';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(211, 47, 47, 0.2)';
              }}
            >
              <span style={{ fontSize: '16px' }}>🚪</span>
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* ================================================================== */}
        {/* CONTENT AREA */}
        {/* ================================================================== */}
        <main
          style={{
            flex: 1,
            backgroundColor: '#f5f7fa',
            padding: isMobile ? '20px' : '30px',
            minHeight: 'calc(100vh - 90px)',
            overflowX: 'auto'
          }}
        >
          {/* Nested Routes */}
          <Routes>
            <Route path="/" element={<DashboardHome />} />
            {/* Add nested route for CourseManagement */}
            <Route path="courses" element={<CourseManagement />} />
            <Route path="teachers" element={<TeacherManagement />} />
            <Route path="rooms" element={<RoomManagement />} />
            <Route path="students" element={<StudentManagement />} />
            <Route path="timetable-view" element={<TimetableView />} />
            <Route path="timetable-edit" element={<TimetableEdit />} />
            <Route path="settings" element={<SettingsPlaceholder />} />
            <Route path="*" element={<NotFoundAdmin />} />
          </Routes>
        </main>

        {/* ================================================================== */}
        {/* FOOTER */}
        {/* ================================================================== */}
        <footer
          style={{
            backgroundColor: '#2c3e50',
            color: 'white',
            padding: '20px 30px',
            textAlign: 'center',
            fontSize: '13px'
          }}
        >
          <p style={{ margin: 0, opacity: 0.9 }}>
            Timetable Management System - Admin Portal
          </p>
          <p style={{ margin: '5px 0 0 0', opacity: 0.7, fontSize: '12px' }}>
            © 2025 | All Rights Reserved | Built with React & Firebase
          </p>
        </footer>
      </div>
    </div>
  );
};

// ============================================================================
// PLACEHOLDER COMPONENTS
// ============================================================================

const SettingsPlaceholder = () => {
  return (
    <div>
      <h2 style={{ color: '#1976D2', marginBottom: '20px' }}>
        ⚙️ Settings
      </h2>
      <div
        style={{
          backgroundColor: 'white',
          padding: '30px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}
      >
        <p style={{ color: '#666', fontSize: '16px', marginBottom: '20px' }}>
          System settings and configuration options.
        </p>
        <div
          style={{
            backgroundColor: '#FFF3E0',
            padding: '20px',
            borderRadius: '4px',
            border: '1px solid #FF9800',
            textAlign: 'center'
          }}
        >
          <div style={{ fontSize: '48px', marginBottom: '10px' }}>🚧</div>
          <p style={{ margin: 0, color: '#F57C00', fontWeight: '500' }}>
            Settings Interface Coming Soon
          </p>
        </div>
      </div>
    </div>
  );
};

const NotFoundAdmin = () => {
  return (
    <div
      style={{
        backgroundColor: 'white',
        padding: '60px 30px',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        textAlign: 'center'
      }}
    >
      <div style={{ fontSize: '80px', marginBottom: '20px' }}>🔍</div>
      <h2 style={{ color: '#333', fontSize: '32px', marginBottom: '15px' }}>
        Page Not Found
      </h2>
      <p style={{ color: '#666', fontSize: '16px', marginBottom: '30px' }}>
        The page you're looking for doesn't exist in the admin panel.
      </p>
      <Link
        to="/admin"
        style={{
          display: 'inline-block',
          padding: '12px 30px',
          backgroundColor: '#1976D2',
          color: 'white',
          textDecoration: 'none',
          borderRadius: '6px',
          fontWeight: '600',
          transition: 'background-color 0.3s'
        }}
        onMouseEnter={(e) => (e.target.style.backgroundColor = '#1565C0')}
        onMouseLeave={(e) => (e.target.style.backgroundColor = '#1976D2')}
      >
        ← Back to Dashboard
      </Link>
    </div>
  );
};

export default AdminDashboard;
