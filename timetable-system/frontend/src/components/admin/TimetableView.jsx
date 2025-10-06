// ============================================================================
// TIMETABLE VIEW - Admin Panel
// ============================================================================

import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const TimetableView = () => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  const [timetableData, setTimetableData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    semester: 5,
    section: 'A',
    batch: 'All',
    viewType: 'student'
  });
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [teachersList, setTeachersList] = useState([]);
  const [roomsList, setRoomsList] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  // ============================================================================
  // CONSTANTS
  // ============================================================================
  const TIME_SLOTS = [
    { period: 1, start: '08:30', end: '09:30', isBreak: false },
    { period: 2, start: '09:30', end: '10:30', isBreak: false },
    { period: null, start: '10:30', end: '10:45', isBreak: true, label: 'SHORT BREAK' },
    { period: 3, start: '10:45', end: '11:45', isBreak: false },
    { period: 4, start: '11:45', end: '12:45', isBreak: false },
    { period: null, start: '12:45', end: '13:30', isBreak: true, label: 'LUNCH BREAK' },
    { period: 5, start: '13:30', end: '14:30', isBreak: false },
    { period: 6, start: '14:30', end: '15:30', isBreak: false },
    { period: 7, start: '15:30', end: '16:30', isBreak: false }
  ];

  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // ============================================================================
  // HELPER FUNCTIONS
  // ============================================================================
  
  const getCurrentDay = () => {
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return dayNames[new Date().getDay()];
  };

  const getCurrentTimeSlot = () => {
    const now = currentTime;
    const currentTimeString = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    return TIME_SLOTS.find(slot => {
      if (slot.isBreak) return false;
      return currentTimeString >= slot.start && currentTimeString < slot.end;
    });
  };

  const isCurrentTimeSlot = (timeSlot) => {
    const current = getCurrentTimeSlot();
    return current && current.start === timeSlot.start && current.end === timeSlot.end;
  };

  const getCourseTypeColor = (courseType) => {
    const colors = {
      'Theory': '#E3F2FD',
      'Lab': '#E8F5E9',
      'Activity': '#FFF3E0',
      'Free': '#F5F5F5'
    };
    return colors[courseType] || colors.Free;
  };

  const getCourseTypeBorderColor = (courseType) => {
    const colors = {
      'Theory': '#2196F3',
      'Lab': '#4CAF50',
      'Activity': '#FF9800',
      'Free': '#E0E0E0'
    };
    return colors[courseType] || colors.Free;
  };

  const formatTime = (time) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getCourseIcon = (courseType) => {
    const icons = {
      'Theory': '📚',
      'Lab': '💻',
      'Activity': '🎯'
    };
    return icons[courseType] || '📖';
  };

  // ============================================================================
  // DATA FETCHING
  // ============================================================================
  
  const fetchDropdownData = async () => {
    try {
      const [teachersRes, roomsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/teachers'),
        axios.get('http://localhost:5000/api/rooms')
      ]);
      
      // Handle the response structure - API returns { success, data, count }
      const teachers = Array.isArray(teachersRes.data?.data) 
        ? teachersRes.data.data 
        : Array.isArray(teachersRes.data) 
          ? teachersRes.data 
          : [];
      
      const rooms = Array.isArray(roomsRes.data?.data) 
        ? roomsRes.data.data 
        : Array.isArray(roomsRes.data) 
          ? roomsRes.data 
          : [];
      
      setTeachersList(teachers);
      setRoomsList(rooms);
      
      console.log('Fetched teachers:', teachers.length);
      console.log('Fetched rooms:', rooms.length);      console.log('Fetched teachers:', teachers.length, 'Fetched rooms:', rooms.length);
    } catch (err) {
      console.error('Error fetching dropdown data:', err);
      setError('Failed to load teachers and rooms data');
      // Ensure arrays are set even on error
      setTeachersList([]);
      setRoomsList([]);
    }
  };

  const fetchTimetable = useCallback(async () => {
    setLoading(true);
    setError('');
    
    try {
      let response;
      
      if (filters.viewType === 'student') {
        const { semester, section, batch } = filters;
        response = await axios.get(
          `http://localhost:5000/api/timetable/student/${semester}/${section}/${batch}`
        );
      } else if (filters.viewType === 'teacher') {
        if (!selectedTeacherId) {
          setLoading(false);
          setTimetableData([]);
          return;
        }
        response = await axios.get(
          `http://localhost:5000/api/timetable/teacher/${selectedTeacherId}`
        );
      } else if (filters.viewType === 'room') {
        if (!selectedRoomId) {
          setLoading(false);
          setTimetableData([]);
          return;
        }
        response = await axios.get(
          `http://localhost:5000/api/timetable/rooms/${selectedRoomId}`
        );
      }
      
      // The API returns grouped data, we need to flatten it
      if (response.data && response.data.data) {
        const flattenedData = [];
        response.data.data.forEach(dayGroup => {
          const day = dayGroup.day;
          const items = dayGroup.periods || dayGroup.classes || dayGroup.schedule || dayGroup.occupancy || [];
          items.forEach(item => {
            flattenedData.push({
              ...item,
              day: day
            });
          });
        });
        setTimetableData(flattenedData);
      } else {
        setTimetableData([]);
      }
    } catch (err) {
      console.error('Error fetching timetable:', err);
      setError(err.response?.data?.error || 'Failed to fetch timetable data');
      setTimetableData([]);
    } finally {
      setLoading(false);
    }
  }, [filters, selectedTeacherId, selectedRoomId]);

  useEffect(() => {
    fetchDropdownData();
  }, []);

  useEffect(() => {
    fetchTimetable();
  }, [fetchTimetable]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================
  
  const handleFilterChange = (name, value) => {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleViewTypeChange = (newViewType) => {
    setFilters(prev => ({
      ...prev,
      viewType: newViewType
    }));
    
    if (newViewType === 'teacher') {
      setSelectedTeacherId('');
    } else if (newViewType === 'room') {
      setSelectedRoomId('');
    }
  };

  // ============================================================================
  // DATA TRANSFORMATION
  // ============================================================================
  
  const transformDataToGrid = () => {
    const grid = {};
    
    DAYS.forEach(day => {
      grid[day] = {};
    });
    
    if (!Array.isArray(timetableData)) {
      return grid;
    }
    
    timetableData.forEach(entry => {
      if (!grid[entry.day]) {
        grid[entry.day] = {};
      }
      
      // Convert global periodNumber (1-42) to day-specific period (1-7)
      // Formula: periodNumber = (dayIndex * 7) + periodOfDay
      // Reverse: periodOfDay = periodNumber % 7, but if remainder is 0, it's period 7
      const dayIndexMap = {
        'Monday': 0, 'Tuesday': 1, 'Wednesday': 2,
        'Thursday': 3, 'Friday': 4, 'Saturday': 5
      };
      const dayIndex = dayIndexMap[entry.day];
      const periodOfDay = entry.periodNumber - (dayIndex * 7);
      
      // Use the calculated day-specific period number (1-7)
      grid[entry.day][periodOfDay] = entry;
    });
    
    return grid;
  };

  const calculateStatistics = () => {
    const stats = {
      total: 0,
      theory: 0,
      lab: 0,
      activity: 0,
      totalHours: 0
    };
    
    if (!Array.isArray(timetableData)) {
      return stats;
    }
    
    stats.total = timetableData.length;
    
    timetableData.forEach(entry => {
      if (entry.courseType === 'Theory') stats.theory++;
      else if (entry.courseType === 'Lab') stats.lab++;
      else if (entry.courseType === 'Activity') stats.activity++;
      
      stats.totalHours += (entry.durationMinutes || 60) / 60;
    });
    
    return stats;
  };

  const findPeriod = (dayName, timeSlot) => {
    const grid = transformDataToGrid();
    return grid[dayName]?.[timeSlot.period] || null;
  };

  // ============================================================================
  // LOADING STATE
  // ============================================================================
  
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '500px',
        gap: '20px'
      }}>
        <div style={{
          width: '60px',
          height: '60px',
          border: '5px solid #E3F2FD',
          borderTop: '5px solid #1976D2',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }}></div>
        <p style={{
          fontSize: '18px',
          color: '#666',
          fontWeight: '500'
        }}>
          Loading timetable...
        </p>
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
  // MAIN RENDER
  // ============================================================================
  
  const stats = calculateStatistics();
  const today = getCurrentDay();
  const currentTimeSlot = getCurrentTimeSlot();

  return (
    <div style={{
      padding: '20px',
      maxWidth: '1400px',
      margin: '0 auto',
      backgroundColor: '#F5F5F5',
      minHeight: '100vh'
    }}>
      {/* Header Section */}
      <div style={{
        backgroundColor: 'white',
        padding: '25px',
        borderRadius: '12px',
        marginBottom: '25px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '15px',
          marginBottom: '20px'
        }}>
          <div>
            <h1 style={{
              margin: 0,
              fontSize: '28px',
              color: '#212529',
              fontWeight: '700',
              marginBottom: '8px'
            }}>
              📅 Timetable View (Admin)
            </h1>
            <p style={{
              margin: 0,
              fontSize: '16px',
              color: '#1976D2',
              fontWeight: '600'
            }}>
              {filters.viewType === 'student' && `Semester ${filters.semester} • Section ${filters.section} • ${filters.batch === 'All' ? 'All Batches' : `Batch ${filters.batch}`}`}
              {filters.viewType === 'teacher' && selectedTeacherId && `Teacher View: ${teachersList.find(t => t.id === selectedTeacherId)?.facultyCode || 'Selected Teacher'}`}
              {filters.viewType === 'room' && selectedRoomId && `Room View: ${roomsList.find(r => r.id === selectedRoomId)?.roomName || roomsList.find(r => r.id === selectedRoomId)?.roomCode || 'Selected Room'}`}
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button 
              onClick={() => window.location.reload()}
              style={{
                padding: '10px 20px',
                backgroundColor: '#1976D2',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '15px',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.3s',
                boxShadow: '0 2px 4px rgba(25,118,210,0.3)'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#1565C0';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#1976D2';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              <span>🔄</span>
              <span>Refresh</span>
            </button>
            
            <button 
              onClick={() => window.print()}
              style={{
                padding: '10px 20px',
                backgroundColor: '#4CAF50',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontSize: '15px',
                fontWeight: '500',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.3s',
                boxShadow: '0 2px 4px rgba(76,175,80,0.3)'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#45A049';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#4CAF50';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              <span>🖨️</span>
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div style={{
            padding: '12px 20px',
            backgroundColor: '#FFEBEE',
            borderRadius: '8px',
            border: '2px solid #EF5350',
            marginBottom: '20px',
            color: '#C62828'
          }}>
            ❌ {error}
          </div>
        )}

        {/* View Type Selector */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{
            display: 'block',
            marginBottom: '8px',
            fontSize: '14px',
            fontWeight: '600',
            color: '#424242'
          }}>
            View Type
          </label>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={() => handleViewTypeChange('student')}
              style={{
                padding: '10px 20px',
                backgroundColor: filters.viewType === 'student' ? '#1976D2' : '#E0E0E0',
                color: filters.viewType === 'student' ? 'white' : '#424242',
                border: 'none',
                borderRadius: '6px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              👨‍🎓 Student View
            </button>
            <button
              onClick={() => handleViewTypeChange('teacher')}
              style={{
                padding: '10px 20px',
                backgroundColor: filters.viewType === 'teacher' ? '#1976D2' : '#E0E0E0',
                color: filters.viewType === 'teacher' ? 'white' : '#424242',
                border: 'none',
                borderRadius: '6px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              👨‍🏫 Teacher View
            </button>
            <button
              onClick={() => handleViewTypeChange('room')}
              style={{
                padding: '10px 20px',
                backgroundColor: filters.viewType === 'room' ? '#1976D2' : '#E0E0E0',
                color: filters.viewType === 'room' ? 'white' : '#424242',
                border: 'none',
                borderRadius: '6px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s'
              }}
            >
              🏫 Room View
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        <div style={{
          display: 'flex',
          gap: '20px',
          flexWrap: 'wrap',
          alignItems: 'flex-end'
        }}>
          {filters.viewType === 'student' && (
            <>
              <div style={{ flex: '1', minWidth: '150px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#424242'
                }}>
                  Semester
                </label>
                <select 
                  value={filters.semester} 
                  onChange={(e) => handleFilterChange('semester', parseInt(e.target.value))}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '2px solid #E0E0E0',
                    fontSize: '15px',
                    backgroundColor: 'white',
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  {[1,2,3,4,5,6,7,8].map(sem => (
                    <option key={sem} value={sem}>Semester {sem}</option>
                  ))}
                </select>
              </div>

              <div style={{ flex: '1', minWidth: '150px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#424242'
                }}>
                  Section
                </label>
                <select 
                  value={filters.section} 
                  onChange={(e) => handleFilterChange('section', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '2px solid #E0E0E0',
                    fontSize: '15px',
                    backgroundColor: 'white',
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  {['A', 'B', 'C'].map(sec => (
                    <option key={sec} value={sec}>Section {sec}</option>
                  ))}
                </select>
              </div>

              <div style={{ flex: '1', minWidth: '150px' }}>
                <label style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#424242'
                }}>
                  Batch
                </label>
                <select 
                  value={filters.batch} 
                  onChange={(e) => handleFilterChange('batch', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '6px',
                    border: '2px solid #E0E0E0',
                    fontSize: '15px',
                    backgroundColor: 'white',
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  <option value="All">All Batches</option>
                  {['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3'].map(b => (
                    <option key={b} value={b}>Batch {b}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          {filters.viewType === 'teacher' && (
            <div style={{ flex: '1', minWidth: '300px' }}>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#424242'
              }}>
                Select Teacher
              </label>
              <select
                value={selectedTeacherId}
                onChange={(e) => setSelectedTeacherId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '6px',
                  border: '2px solid #E0E0E0',
                  fontSize: '15px',
                  backgroundColor: 'white',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                <option value="">-- Select a teacher --</option>
                {Array.isArray(teachersList) && teachersList.map(teacher => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.facultyCode} - {teacher.department}
                  </option>
                ))}
              </select>
            </div>
          )}

          {filters.viewType === 'room' && (
            <div style={{ flex: '1', minWidth: '300px' }}>
              <label style={{
                display: 'block',
                marginBottom: '8px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#424242'
              }}>
                Select Room
              </label>
              <select
                value={selectedRoomId}
                onChange={(e) => setSelectedRoomId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '6px',
                  border: '2px solid #E0E0E0',
                  fontSize: '15px',
                  backgroundColor: 'white',
                  cursor: 'pointer',
                  fontWeight: '500'
                }}
              >
                <option value="">-- Select a room --</option>
                {Array.isArray(roomsList) && roomsList.map(room => (
                  <option key={room.id} value={room.id}>
                    {room.roomName} ({room.roomCode})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Current Status Banner */}
        {today !== 'Sunday' && DAYS.includes(today) && (
          <div style={{
            marginTop: '20px',
            padding: '12px 20px',
            backgroundColor: '#E3F2FD',
            borderRadius: '8px',
            border: '2px solid #2196F3',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <span style={{ fontSize: '24px' }}>📅</span>
            <div>
              <p style={{
                margin: 0,
                fontSize: '15px',
                fontWeight: '600',
                color: '#1976D2'
              }}>
                Today is {today}
              </p>
              {currentTimeSlot && (
                <p style={{
                  margin: '4px 0 0 0',
                  fontSize: '14px',
                  color: '#1565C0'
                }}>
                  Current Period: {formatTime(currentTimeSlot.start)} - {formatTime(currentTimeSlot.end)}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Statistics Summary */}
      {Array.isArray(timetableData) && timetableData.length > 0 && (
        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '12px',
          marginBottom: '25px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{
            margin: '0 0 15px 0',
            fontSize: '18px',
            fontWeight: '700',
            color: '#424242'
          }}>
            📊 Statistics
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
            gap: '15px'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#1976D2' }}>{stats.total}</div>
              <div style={{ fontSize: '13px', color: '#757575', marginTop: '4px' }}>Total Classes</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#2196F3' }}>{stats.theory}</div>
              <div style={{ fontSize: '13px', color: '#757575', marginTop: '4px' }}>Theory</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#4CAF50' }}>{stats.lab}</div>
              <div style={{ fontSize: '13px', color: '#757575', marginTop: '4px' }}>Lab</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#FF9800' }}>{stats.activity}</div>
              <div style={{ fontSize: '13px', color: '#757575', marginTop: '4px' }}>Activity</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '28px', fontWeight: '700', color: '#E91E63' }}>{stats.totalHours.toFixed(1)}</div>
              <div style={{ fontSize: '13px', color: '#757575', marginTop: '4px' }}>Total Hours</div>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {(!Array.isArray(timetableData) || timetableData.length === 0) && (
        <div style={{
          backgroundColor: 'white',
          padding: '60px 40px',
          borderRadius: '12px',
          textAlign: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '80px', marginBottom: '20px' }}>📭</div>
          <h2 style={{
            color: '#424242',
            marginBottom: '15px',
            fontSize: '24px'
          }}>
            No Timetable Data Found
          </h2>
          <p style={{
            color: '#757575',
            fontSize: '16px',
            lineHeight: '1.6'
          }}>
            {filters.viewType === 'student' && 'No timetable entries found for the selected semester, section, and batch.'}
            {filters.viewType === 'teacher' && (selectedTeacherId ? 'No timetable entries found for the selected teacher.' : 'Please select a teacher to view their timetable.')}
            {filters.viewType === 'room' && (selectedRoomId ? 'No timetable entries found for the selected room.' : 'Please select a room to view its timetable.')}
          </p>
        </div>
      )}

      {/* Timetable Grid */}
      {Array.isArray(timetableData) && timetableData.length > 0 && (
        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          overflowX: 'auto'
        }}>
          <table style={{
            width: '100%',
            borderCollapse: 'separate',
            borderSpacing: '0',
            minWidth: '900px'
          }}>
            {/* Table Header */}
            <thead>
              <tr>
                <th style={{
                  padding: '16px 12px',
                  backgroundColor: '#424242',
                  color: 'white',
                  textAlign: 'left',
                  fontSize: '15px',
                  fontWeight: '700',
                  minWidth: '120px',
                  position: 'sticky',
                  left: 0,
                  zIndex: 10,
                  borderTopLeftRadius: '8px'
                }}>
                  ⏰ Time
                </th>
                {DAYS.map((day, index) => {
                  const isToday = day === today;
                  return (
                    <th key={day} style={{
                      padding: '16px 12px',
                      backgroundColor: isToday ? '#1976D2' : '#424242',
                      color: 'white',
                      textAlign: 'center',
                      fontSize: '15px',
                      fontWeight: '700',
                      minWidth: '180px',
                      borderTopRightRadius: index === DAYS.length - 1 ? '8px' : '0'
                    }}>
                      <div>{day}</div>
                      {isToday && (
                        <div style={{
                          marginTop: '4px',
                          fontSize: '11px',
                          fontWeight: '600',
                          backgroundColor: 'rgba(255,255,255,0.3)',
                          padding: '2px 8px',
                          borderRadius: '10px',
                          display: 'inline-block'
                        }}>
                          TODAY
                        </div>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>

            {/* Table Body */}
            <tbody>
              {TIME_SLOTS.map((timeSlot, rowIndex) => {
                const isCurrent = isCurrentTimeSlot(timeSlot);

                // Break Row
                if (timeSlot.isBreak) {
                  return (
                    <tr key={rowIndex}>
                      <td style={{
                        padding: '12px',
                        backgroundColor: '#FFF9C4',
                        fontWeight: '600',
                        fontSize: '13px',
                        color: '#F57C00',
                        borderLeft: '4px solid #FF9800',
                        position: 'sticky',
                        left: 0,
                        zIndex: 5
                      }}>
                        {formatTime(timeSlot.start)} - {formatTime(timeSlot.end)}
                      </td>
                      <td colSpan={6} style={{
                        padding: '12px',
                        textAlign: 'center',
                        backgroundColor: '#FFF9C4',
                        fontWeight: '700',
                        fontSize: '15px',
                        color: '#F57C00'
                      }}>
                        <span style={{ fontSize: '18px', marginRight: '8px' }}>☕</span>
                        {timeSlot.label}
                      </td>
                    </tr>
                  );
                }

                // Regular Period Row
                return (
                  <tr key={rowIndex}>
                    <td style={{
                      padding: '12px',
                      backgroundColor: isCurrent ? '#FFE0B2' : '#FAFAFA',
                      fontWeight: '600',
                      fontSize: '14px',
                      color: '#424242',
                      borderLeft: isCurrent ? '4px solid #FF9800' : '1px solid #E0E0E0',
                      borderBottom: '1px solid #E0E0E0',
                      position: 'sticky',
                      left: 0,
                      zIndex: 5
                    }}>
                      <div>{formatTime(timeSlot.start)}</div>
                      <div style={{ fontSize: '12px', color: '#757575', marginTop: '2px' }}>
                        {formatTime(timeSlot.end)}
                      </div>
                      {isCurrent && (
                        <div style={{
                          marginTop: '6px',
                          fontSize: '10px',
                          fontWeight: '700',
                          color: '#FF6F00',
                          backgroundColor: '#FFE0B2',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          textAlign: 'center'
                        }}>
                          ONGOING
                        </div>
                      )}
                    </td>
                    {DAYS.map((day) => {
                      const period = findPeriod(day, timeSlot);
                      const isToday = day === today;

                      if (!period) {
                        return (
                          <td key={day} style={{
                            padding: '16px 12px',
                            textAlign: 'center',
                            backgroundColor: '#FAFAFA',
                            color: '#BDBDBD',
                            fontSize: '14px',
                            fontStyle: 'italic',
                            borderLeft: isToday ? '3px solid #1976D2' : '1px solid #E0E0E0',
                            borderRight: isToday ? '3px solid #1976D2' : '1px solid #E0E0E0',
                            borderBottom: '1px solid #E0E0E0'
                          }}>
                            Free Period
                          </td>
                        );
                      }

                      const bgColor = getCourseTypeColor(period.courseType);
                      const borderColor = getCourseTypeBorderColor(period.courseType);

                      return (
                        <td key={day} style={{
                          padding: '14px 12px',
                          backgroundColor: bgColor,
                          borderLeft: isToday ? '3px solid #1976D2' : `2px solid ${borderColor}`,
                          borderRight: isToday ? '3px solid #1976D2' : '1px solid #E0E0E0',
                          borderBottom: '1px solid #E0E0E0',
                          cursor: 'pointer',
                          transition: 'all 0.3s',
                          position: 'relative'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.transform = 'scale(1.03)';
                          e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.15)';
                          e.currentTarget.style.zIndex = '3';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'scale(1)';
                          e.currentTarget.style.boxShadow = 'none';
                          e.currentTarget.style.zIndex = '1';
                        }}>
                          <div style={{
                            position: 'absolute',
                            top: '8px',
                            right: '8px',
                            fontSize: '16px'
                          }}>
                            {getCourseIcon(period.courseType)}
                          </div>

                          <div style={{
                            fontWeight: '700',
                            fontSize: '15px',
                            color: '#212529',
                            marginBottom: '6px',
                            lineHeight: '1.3',
                            paddingRight: '24px'
                          }}>
                            {period.courseName}
                          </div>

                          <div style={{
                            fontSize: '13px',
                            color: '#555',
                            marginBottom: '4px',
                            fontWeight: '500'
                          }}>
                            👤 {period.teacherName || 'Not Assigned'}
                          </div>

                          <div style={{
                            fontSize: '12px',
                            color: '#777',
                            fontStyle: 'italic',
                            marginBottom: '6px'
                          }}>
                            📍 {period.roomName}
                          </div>

                          {period.batch && period.batch !== 'All' && (
                            <div style={{
                              display: 'inline-block',
                              fontSize: '11px',
                              fontWeight: '700',
                              backgroundColor: '#1976D2',
                              color: 'white',
                              padding: '3px 8px',
                              borderRadius: '12px',
                              marginTop: '4px'
                            }}>
                              {period.batch}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Legend */}
      {Array.isArray(timetableData) && timetableData.length > 0 && (
        <div style={{
          marginTop: '25px',
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{
            margin: '0 0 15px 0',
            fontSize: '18px',
            fontWeight: '700',
            color: '#424242'
          }}>
            📋 Legend
          </h3>
          <div style={{
            display: 'flex',
            gap: '20px',
            flexWrap: 'wrap',
            alignItems: 'center'
          }}>
            {[
              { type: 'Theory', color: '#E3F2FD', icon: '📚', border: '#2196F3' },
              { type: 'Lab', color: '#E8F5E9', icon: '💻', border: '#4CAF50' },
              { type: 'Activity', color: '#FFF3E0', icon: '🎯', border: '#FF9800' },
              { type: 'Break', color: '#FFF9C4', icon: '☕', border: '#FFE082' },
              { type: 'Free Period', color: '#FAFAFA', icon: '🔓', border: '#E0E0E0' }
            ].map((item) => (
              <div key={item.type} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  backgroundColor: item.color,
                  border: `2px solid ${item.border}`,
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px'
                }}>
                  {item.icon}
                </div>
                <span style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#424242'
                }}>
                  {item.type}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div style={{
        marginTop: '20px',
        textAlign: 'center',
        color: '#757575',
        fontSize: '14px'
      }}>
        <p style={{ margin: 0 }}>
          Last updated: {new Date().toLocaleString()}
        </p>
      </div>
    </div>
  );
};

export default TimetableView;
