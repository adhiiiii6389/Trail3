// ============================================================================
// DASHBOARD HOME - Admin Overview
// ============================================================================

import React, { useState, useEffect } from 'react';
import axios from 'axios';

const DashboardHome = () => {
  const [stats, setStats] = useState({
    courses: 0,
    teachers: 0,
    rooms: 0,
    students: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        
        // Fetch all data in parallel
        const [coursesRes, teachersRes, roomsRes, studentsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/courses'),
          axios.get('http://localhost:5000/api/teachers'),
          axios.get('http://localhost:5000/api/rooms'),
          axios.get('http://localhost:5000/api/students')
        ]);

        setStats({
          courses: coursesRes.data?.count || coursesRes.data?.data?.length || 0,
          teachers: teachersRes.data?.count || teachersRes.data?.data?.length || 0,
          rooms: roomsRes.data?.count || roomsRes.data?.data?.length || 0,
          students: studentsRes.data?.count || studentsRes.data?.data?.length || 0
        });
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        // Keep default values on error
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div>
      <h2 style={{ color: '#1976D2', marginBottom: '20px' }}>
        📊 Dashboard Overview
      </h2>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
      }}>
        {/* Stats Cards */}
        <StatCard 
          title="Total Courses" 
          value={loading ? '...' : stats.courses} 
          icon="📚" 
          color="#4caf50" 
        />
        <StatCard 
          title="Teachers" 
          value={loading ? '...' : stats.teachers} 
          icon="👨‍🏫" 
          color="#2196F3" 
        />
        <StatCard 
          title="Rooms" 
          value={loading ? '...' : stats.rooms} 
          icon="🏫" 
          color="#ff9800" 
        />
        <StatCard 
          title="Students" 
          value={loading ? '...' : stats.students} 
          icon="👨‍🎓" 
          color="#9c27b0" 
        />
      </div>

      <div style={{
        backgroundColor: 'white',
        padding: '30px',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h3 style={{ marginBottom: '15px', color: '#333' }}>Quick Actions</h3>
        <p style={{ color: '#666', marginBottom: '20px' }}>
          Select an option from the sidebar to manage courses, teachers, rooms, students, or timetables.
        </p>
        <div style={{
          backgroundColor: '#E3F2FD',
          padding: '15px',
          borderRadius: '4px',
          border: '1px solid #2196F3'
        }}>
          <p style={{ margin: 0, color: '#1976D2' }}>
            💡 <strong>Tip:</strong> Use the navigation menu to access different management sections.
          </p>
        </div>
      </div>
    </div>
  );
};

// Helper Component
const StatCard = ({ title, value, icon, color }) => {
  return (
    <div style={{
      backgroundColor: 'white',
      padding: '25px',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      borderLeft: `4px solid ${color}`
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>
            {title}
          </div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#333' }}>
            {value}
          </div>
        </div>
        <div style={{ fontSize: '48px', opacity: 0.3 }}>
          {icon}
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
