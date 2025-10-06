import React, { useState, useEffect } from 'react';
import { getTeacherTimetable } from '../../apiService';

/**
 * TeacherTimetable Component
 * Displays comprehensive teacher schedule with statistics
 * Features: Weekly/daily views, statistics, teacher selection
 */
const TeacherTimetable = () => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  const [teacherData, setTeacherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [teacherId, setTeacherId] = useState('87XTylKLuiQ34wpet72w'); // Default: Dhananjaya M
  const [viewMode, setViewMode] = useState('weekly'); // 'weekly' or 'daily'
  const [currentTime, setCurrentTime] = useState(new Date());

  // ============================================================================
  // CONFIGURATION DATA - HARDCODED TEACHER LIST
  // ============================================================================
  
  // Static list of all 20 teachers from database (for development)
  const teachersList = [
    { id: "87XTylKLuiQ34wpet72w", name: "Dhananjaya M" },
    { id: "ixyU0LiD57c4HJbMk8N9", name: "Dr. Ajay B N" },
    { id: "p3T6q0Ip1WgEcBbhf6RE", name: "Dr. Ajay BN" },
    { id: "RUHynhzswqNWLDsthPs7", name: "Dr. Arun kumar D R" },
    { id: "QrSQBEuuszxraE1mRCkZ", name: "Dr. Banu Prakash" },
    { id: "b69O5GiskbkKPrHTejah", name: "Dr. Bindiya M K" },
    { id: "Tt5M8CCdt4imOZ6kbdoe", name: "Dr. Prakruthi M K" },
    { id: "kAEJamZ0bXJPUNaKjZlQ", name: "Dr. Prasad A Y" },
    { id: "mx7Gn68YrF4bK5BSoVYi", name: "Dr. Savitha" },
    { id: "R6rn6qpep64VTEdQ7cJ8", name: "Dr. Shaethakumar H C" },
    { id: "agAkIPg5NG9oa0bdBFZG", name: "Dr. Shantha Kumar H C" },
    { id: "agen4cb2uh7rFxMNswF5", name: "Jyothi P.K" },
    { id: "LHQo37Z1aFMDEMXp9PIL", name: "Kavya G" },
    { id: "jpltXYzCcCpIC8iECz8O", name: "Lochan Gowda M" },
    { id: "cd98Zxd5rMsTvJQX2LWV", name: "Paramesh" },
    { id: "KcGTFAUVVIzbTNGPQ9uT", name: "Rajani" },
    { id: "rr4mqjXecCuyvpXohTSL", name: "Shubha T V" },
    { id: "ujFMB9UOBYh1Hzx9hVnD", name: "Srinidhi K S" },
    { id: "r4Ire1YEe1XMVlBqqiOS", name: "Vijayalaxmi Joshi" },
    { id: "8LKSutNuEliI4VC7Z7ky", name: "Vinutha K" }
  ];

  // ============================================================================
  // HELPER FUNCTIONS
  // ============================================================================

  /**
   * Get current day name
   */
  const getCurrentDay = () => {
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return dayNames[new Date().getDay()];
  };

  /**
   * Check if a class is currently happening
   */
  const isCurrentClass = (startTime, endTime) => {
    const now = currentTime;
    const currentTimeString = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    return currentTimeString >= startTime && currentTimeString < endTime;
  };

  /**
   * Check if a class is in the past
   */
  const isPastClass = (endTime) => {
    const now = currentTime;
    const currentTimeString = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    return currentTimeString > endTime;
  };

  /**
   * Calculate time until class starts (in minutes)
   */
  const getTimeUntilClass = (startTime) => {
    const now = currentTime;
    const [startHour, startMin] = startTime.split(':').map(Number);
    const startDate = new Date(now);
    startDate.setHours(startHour, startMin, 0, 0);
    
    const diffMs = startDate - now;
    return Math.floor(diffMs / 60000); // Convert to minutes
  };

  /**
   * Format time from 24h to 12h format
   */
  const formatTime = (time) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  /**
   * Format time range
   */
  const formatTimeRange = (start, end) => {
    return `${formatTime(start)} - ${formatTime(end)}`;
  };

  /**
   * Calculate comprehensive statistics
   */
  const calculateStats = () => {
    if (!teacherData || !teacherData.data) return null;
    
    const allClasses = teacherData.data.flatMap(day => day.classes || []);
    const totalClasses = allClasses.length;
    
    // Get unique sections
    const sections = [...new Set(allClasses.map(c => c.section))].sort();
    
    // Find most frequent room
    const rooms = allClasses.map(c => c.roomName);
    const roomCounts = {};
    rooms.forEach(room => {
      roomCounts[room] = (roomCounts[room] || 0) + 1;
    });
    const mostFrequentRoom = Object.keys(roomCounts).length > 0 
      ? Object.keys(roomCounts).reduce((a, b) => roomCounts[a] > roomCounts[b] ? a : b, '')
      : 'N/A';

    // Get unique courses
    const courses = [...new Set(allClasses.map(c => c.courseName))];

    return { 
      totalClasses, 
      sections, 
      mostFrequentRoom,
      totalCourses: courses.length 
    };
  };

  /**
   * Get section color
   */
  const getSectionColor = (section) => {
    const colors = {
      'A': { bg: '#E3F2FD', text: '#1976D2' },
      'B': { bg: '#E8F5E9', text: '#2E7D32' },
      'C': { bg: '#FFF3E0', text: '#E65100' }
    };
    return colors[section] || { bg: '#F5F5F5', text: '#666' };
  };

  // ============================================================================
  // DATA FETCHING
  // ============================================================================

  /**
   * Fetch teacher schedule from API
   */
  const fetchTeacherSchedule = async () => {
    if (!teacherId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const response = await getTeacherTimetable(teacherId);
      
      if (response && response.data) {
        setTeacherData(response);
      } else {
        setTeacherData(null);
      }
    } catch (err) {
      console.error('Error fetching teacher schedule:', err);
      setError(err.message || 'Failed to load teacher schedule. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch schedule when teacherId changes
  useEffect(() => {
    if (teacherId) {
      fetchTeacherSchedule();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teacherId]);

  // Update current time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  // ============================================================================
  // RENDER: LOADING STATE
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
          Loading teacher schedule...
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
  // RENDER: ERROR STATE
  // ============================================================================
  if (error) {
    return (
      <div style={{
        maxWidth: '600px',
        margin: '50px auto',
        padding: '40px',
        backgroundColor: '#FFEBEE',
        borderRadius: '12px',
        textAlign: 'center',
        border: '2px solid #EF5350'
      }}>
        <div style={{ fontSize: '64px', marginBottom: '20px' }}>❌</div>
        <h2 style={{
          color: '#C62828',
          marginBottom: '15px',
          fontSize: '24px'
        }}>
          Error Loading Schedule
        </h2>
        <p style={{
          color: '#D32F2F',
          marginBottom: '25px',
          fontSize: '16px',
          lineHeight: '1.6'
        }}>
          {error}
        </p>
        <button 
          onClick={() => window.location.reload()}
          style={{
            padding: '12px 24px',
            backgroundColor: '#1976D2',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontSize: '16px',
            fontWeight: '500',
            cursor: 'pointer',
            transition: 'background-color 0.3s'
          }}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#1565C0'}
          onMouseLeave={(e) => e.target.style.backgroundColor = '#1976D2'}
        >
          🔄 Retry
        </button>
      </div>
    );
  }

  // ============================================================================
  // RENDER: EMPTY STATE
  // ============================================================================
  if (!teacherData && !loading) {
    return (
      <div style={{
        maxWidth: '600px',
        margin: '50px auto',
        padding: '50px 40px',
        backgroundColor: 'white',
        borderRadius: '12px',
        textAlign: 'center',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <div style={{ fontSize: '80px', marginBottom: '20px' }}>👨‍🏫</div>
        <h2 style={{
          color: '#424242',
          marginBottom: '15px',
          fontSize: '26px'
        }}>
          No Schedule Found
        </h2>
        <p style={{
          color: '#757575',
          fontSize: '16px',
          marginBottom: '30px'
        }}>
          No schedule data available for the selected teacher.
        </p>
        <button 
          onClick={() => window.location.reload()}
          style={{
            padding: '12px 28px',
            backgroundColor: '#1976D2',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontSize: '16px',
            fontWeight: '500',
            cursor: 'pointer'
          }}
        >
          🔄 Reload
        </button>
      </div>
    );
  }

  // ============================================================================
  // RENDER: MAIN COMPONENT
  // ============================================================================
  
  const stats = calculateStats();
  const today = getCurrentDay();
  const todaySchedule = teacherData.data?.find(d => d.day === today);

  return (
    <div style={{
      padding: '20px',
      maxWidth: '1200px',
      margin: '0 auto',
      backgroundColor: '#F5F5F5',
      minHeight: '100vh'
    }}>
      {/* Header Section */}
      <div style={{
        background: 'linear-gradient(135deg, #1976D2 0%, #1565C0 100%)',
        color: 'white',
        padding: '35px',
        borderRadius: '12px',
        marginBottom: '25px',
        boxShadow: '0 6px 20px rgba(25,118,210,0.3)'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '15px'
        }}>
          <div>
            <div style={{
              fontSize: '14px',
              opacity: 0.9,
              marginBottom: '8px',
              fontWeight: '500'
            }}>
              👨‍🏫 Teacher ID: {teacherData.teacherId}
            </div>
            <h1 style={{
              margin: '0 0 15px 0',
              fontSize: '36px',
              fontWeight: '700'
            }}>
              {teacherData.teacherName}
            </h1>
            <div style={{
              display: 'inline-block',
              backgroundColor: '#FFC107',
              color: '#000',
              padding: '10px 24px',
              borderRadius: '24px',
              fontWeight: '700',
              fontSize: '20px',
              boxShadow: '0 4px 12px rgba(255,193,7,0.4)'
            }}>
              📊 {teacherData.totalHoursPerWeek} hours/week
            </div>
          </div>
          
          <button 
            onClick={() => window.print()}
            style={{
              padding: '12px 24px',
              backgroundColor: 'rgba(255,255,255,0.2)',
              color: 'white',
              border: '2px solid white',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = 'white';
              e.target.style.color = '#1976D2';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = 'rgba(255,255,255,0.2)';
              e.target.style.color = 'white';
            }}
          >
            <span>🖨️</span>
            <span>Print Schedule</span>
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '20px',
          marginBottom: '30px'
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '25px',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            textAlign: 'center',
            transition: 'transform 0.3s',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
            <div style={{
              fontSize: '40px',
              fontWeight: '700',
              color: '#1976D2',
              marginBottom: '8px'
            }}>
              {stats.totalClasses}
            </div>
            <div style={{
              color: '#666',
              fontSize: '15px',
              fontWeight: '600'
            }}>
              Total Classes
            </div>
          </div>

          <div style={{
            backgroundColor: 'white',
            padding: '25px',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            textAlign: 'center',
            transition: 'transform 0.3s',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
            <div style={{
              fontSize: '40px',
              fontWeight: '700',
              color: '#4CAF50',
              marginBottom: '8px'
            }}>
              {stats.sections.length}
            </div>
            <div style={{
              color: '#666',
              fontSize: '15px',
              fontWeight: '600',
              marginBottom: '8px'
            }}>
              Sections Taught
            </div>
            <div style={{
              fontSize: '13px',
              color: '#999'
            }}>
              {stats.sections.join(', ')}
            </div>
          </div>

          <div style={{
            backgroundColor: 'white',
            padding: '25px',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            textAlign: 'center',
            transition: 'transform 0.3s',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
            <div style={{
              fontSize: '18px',
              fontWeight: '700',
              color: '#FF9800',
              marginBottom: '8px',
              minHeight: '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {stats.mostFrequentRoom}
            </div>
            <div style={{
              color: '#666',
              fontSize: '15px',
              fontWeight: '600'
            }}>
              Most Used Room
            </div>
          </div>

          <div style={{
            backgroundColor: 'white',
            padding: '25px',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            textAlign: 'center',
            transition: 'transform 0.3s',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
          onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
            <div style={{
              fontSize: '40px',
              fontWeight: '700',
              color: '#9C27B0',
              marginBottom: '8px'
            }}>
              {stats.totalCourses}
            </div>
            <div style={{
              color: '#666',
              fontSize: '15px',
              fontWeight: '600'
            }}>
              Different Courses
            </div>
          </div>
        </div>
      )}

      {/* Controls Section */}
      <div style={{
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '12px',
        marginBottom: '25px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '20px',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Teacher Selector */}
        <div style={{ flex: '1', minWidth: '250px' }}>
          <label style={{
            display: 'block',
            marginBottom: '8px',
            fontSize: '14px',
            fontWeight: '600',
            color: '#424242'
          }}>
            Select Teacher: ({teachersList.length} teachers)
          </label>
          <select 
            value={teacherId} 
            onChange={(e) => setTeacherId(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 14px',
              borderRadius: '6px',
              border: '2px solid #E0E0E0',
              fontSize: '15px',
              backgroundColor: 'white',
              cursor: 'pointer',
              fontWeight: '500',
              transition: 'border-color 0.3s'
            }}
            onFocus={(e) => e.target.style.borderColor = '#1976D2'}
            onBlur={(e) => e.target.style.borderColor = '#E0E0E0'}
          >
            {teachersList.map(teacher => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.name}
              </option>
            ))}
          </select>
          <div style={{
            marginTop: '8px',
            fontSize: '12px',
            color: '#666'
          }}>
            💡 Select a teacher to view their schedule
          </div>
        </div>

        {/* View Mode Toggle */}
        <div>
          <label style={{
            display: 'block',
            marginBottom: '8px',
            fontSize: '14px',
            fontWeight: '600',
            color: '#424242'
          }}>
            View Mode:
          </label>
          <div style={{
            display: 'inline-flex',
            borderRadius: '6px',
            overflow: 'hidden',
            border: '2px solid #E0E0E0'
          }}>
            <button
              onClick={() => setViewMode('weekly')}
              style={{
                padding: '10px 24px',
                backgroundColor: viewMode === 'weekly' ? '#1976D2' : 'white',
                color: viewMode === 'weekly' ? 'white' : '#424242',
                border: 'none',
                cursor: 'pointer',
                fontSize: '15px',
                fontWeight: '600',
                transition: 'all 0.3s'
              }}
            >
              📅 Weekly
            </button>
            <button
              onClick={() => setViewMode('daily')}
              style={{
                padding: '10px 24px',
                backgroundColor: viewMode === 'daily' ? '#1976D2' : 'white',
                color: viewMode === 'daily' ? 'white' : '#424242',
                border: 'none',
                borderLeft: '2px solid #E0E0E0',
                cursor: 'pointer',
                fontSize: '15px',
                fontWeight: '600',
                transition: 'all 0.3s'
              }}
            >
              📆 Daily
            </button>
          </div>
        </div>
      </div>

      {/* Schedule Display */}
      {viewMode === 'weekly' ? (
        // ========================================================================
        // WEEKLY VIEW
        // ========================================================================
        <div>
          {teacherData.data && teacherData.data.length > 0 ? (
            teacherData.data.map(daySchedule => {
              const isToday = daySchedule.day === today;
              
              return (
                <div key={daySchedule.day} style={{
                  backgroundColor: 'white',
                  padding: '25px',
                  borderRadius: '12px',
                  marginBottom: '20px',
                  boxShadow: isToday ? '0 6px 20px rgba(76,175,80,0.3)' : '0 2px 8px rgba(0,0,0,0.1)',
                  border: isToday ? '3px solid #4CAF50' : 'none',
                  position: 'relative'
                }}>
                  {/* Today Badge */}
                  {isToday && (
                    <div style={{
                      position: 'absolute',
                      top: '-12px',
                      right: '20px',
                      backgroundColor: '#4CAF50',
                      color: 'white',
                      padding: '6px 16px',
                      borderRadius: '20px',
                      fontSize: '13px',
                      fontWeight: '700',
                      boxShadow: '0 4px 12px rgba(76,175,80,0.4)'
                    }}>
                      TODAY
                    </div>
                  )}

                  {/* Day Header */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '20px',
                    paddingBottom: '15px',
                    borderBottom: '3px solid #E0E0E0'
                  }}>
                    <h2 style={{
                      margin: 0,
                      color: isToday ? '#4CAF50' : '#1976D2',
                      fontSize: '26px',
                      fontWeight: '700'
                    }}>
                      {daySchedule.day}
                    </h2>
                    <div style={{
                      backgroundColor: isToday ? '#E8F5E9' : '#E3F2FD',
                      color: isToday ? '#2E7D32' : '#1976D2',
                      padding: '8px 18px',
                      borderRadius: '20px',
                      fontSize: '15px',
                      fontWeight: '700'
                    }}>
                      {daySchedule.classes.length} {daySchedule.classes.length === 1 ? 'class' : 'classes'}
                    </div>
                  </div>

                  {/* Classes List */}
                  {daySchedule.classes.length === 0 ? (
                    <div style={{
                      textAlign: 'center',
                      color: '#BDBDBD',
                      padding: '40px 20px',
                      fontStyle: 'italic',
                      fontSize: '16px'
                    }}>
                      <div style={{ fontSize: '48px', marginBottom: '10px' }}>🔓</div>
                      No classes scheduled for this day
                    </div>
                  ) : (
                    daySchedule.classes.map((cls, idx) => {
                      const isCurrent = isToday && isCurrentClass(cls.startTime, cls.endTime);
                      const isPast = isToday && isPastClass(cls.endTime);
                      const sectionColors = getSectionColor(cls.section);
                      
                      return (
                        <div key={idx} style={{
                          padding: '18px',
                          marginBottom: idx < daySchedule.classes.length - 1 ? '12px' : 0,
                          border: isCurrent ? '3px solid #FFC107' : '2px solid #E0E0E0',
                          borderRadius: '10px',
                          backgroundColor: isCurrent ? '#FFF9C4' : isPast ? '#FAFAFA' : 'white',
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '15px',
                          alignItems: 'center',
                          transition: 'all 0.3s',
                          opacity: isPast ? 0.6 : 1,
                          position: 'relative'
                        }}
                        onMouseEnter={(e) => {
                          if (!isPast) {
                            e.currentTarget.style.transform = 'translateX(8px)';
                            e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.15)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.transform = 'translateX(0)';
                          e.currentTarget.style.boxShadow = 'none';
                        }}>
                          {/* Current Class Indicator */}
                          {isCurrent && (
                            <div style={{
                              position: 'absolute',
                              top: '-10px',
                              left: '15px',
                              backgroundColor: '#FFC107',
                              color: '#000',
                              padding: '4px 12px',
                              borderRadius: '12px',
                              fontSize: '11px',
                              fontWeight: '700'
                            }}>
                              🔴 ONGOING
                            </div>
                          )}

                          {/* Time */}
                          <div style={{
                            minWidth: '140px',
                            fontWeight: '700',
                            color: isCurrent ? '#F57C00' : '#1976D2',
                            fontSize: '17px'
                          }}>
                            <div>{formatTime(cls.startTime)}</div>
                            <div style={{ fontSize: '13px', color: '#999', fontWeight: '500' }}>
                              {formatTime(cls.endTime)}
                            </div>
                          </div>

                          {/* Course Info */}
                          <div style={{ flex: '1', minWidth: '250px' }}>
                            <div style={{
                              fontWeight: '700',
                              fontSize: '18px',
                              color: '#212529',
                              marginBottom: '8px'
                            }}>
                              {cls.courseName}
                            </div>
                            <div style={{
                              display: 'flex',
                              gap: '10px',
                              flexWrap: 'wrap',
                              alignItems: 'center'
                            }}>
                              <span style={{
                                backgroundColor: sectionColors.bg,
                                color: sectionColors.text,
                                padding: '4px 12px',
                                borderRadius: '6px',
                                fontSize: '13px',
                                fontWeight: '700'
                              }}>
                                Section {cls.section}
                              </span>
                              <span style={{
                                backgroundColor: '#F3E5F5',
                                color: '#7B1FA2',
                                padding: '4px 12px',
                                borderRadius: '6px',
                                fontSize: '13px',
                                fontWeight: '700'
                              }}>
                                Batch {cls.batch}
                              </span>
                              <span style={{
                                color: '#666',
                                fontSize: '14px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px'
                              }}>
                                <span>📍</span>
                                <span style={{ fontWeight: '500' }}>{cls.roomName}</span>
                              </span>
                            </div>
                          </div>

                          {/* Duration */}
                          <div style={{
                            minWidth: '70px',
                            textAlign: 'center',
                            backgroundColor: '#E8EAF6',
                            padding: '12px',
                            borderRadius: '8px'
                          }}>
                            <div style={{
                              fontSize: '24px',
                              fontWeight: '700',
                              color: '#3F51B5'
                            }}>
                              {cls.duration || 1}
                            </div>
                            <div style={{
                              fontSize: '12px',
                              color: '#666',
                              fontWeight: '600'
                            }}>
                              {cls.duration === 1 ? 'hour' : 'hours'}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              );
            })
          ) : (
            <div style={{
              backgroundColor: 'white',
              padding: '50px',
              borderRadius: '12px',
              textAlign: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              <div style={{ fontSize: '64px', marginBottom: '15px' }}>📅</div>
              <h3 style={{ color: '#666', marginBottom: '10px' }}>No Schedule Data</h3>
              <p style={{ color: '#999' }}>No classes found for this teacher</p>
            </div>
          )}
        </div>
      ) : (
        // ========================================================================
        // DAILY VIEW
        // ========================================================================
        <div style={{
          backgroundColor: 'white',
          padding: '30px',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{
            margin: '0 0 20px 0',
            fontSize: '28px',
            color: '#1976D2',
            fontWeight: '700'
          }}>
            📆 Today's Schedule - {today}
          </h2>

          {todaySchedule && todaySchedule.classes.length > 0 ? (
            <div>
              {/* Today's Classes */}
              {todaySchedule.classes.map((cls, idx) => {
                const isCurrent = isCurrentClass(cls.startTime, cls.endTime);
                const isPast = isPastClass(cls.endTime);
                const minutesUntil = getTimeUntilClass(cls.startTime);
                const isUpcoming = !isCurrent && !isPast && minutesUntil >= 0 && minutesUntil <= 60;

                return (
                  <div key={idx} style={{
                    padding: '20px',
                    marginBottom: '15px',
                    border: isCurrent ? '3px solid #FFC107' : '2px solid #E0E0E0',
                    borderRadius: '12px',
                    backgroundColor: isCurrent ? '#FFF9C4' : isPast ? '#FAFAFA' : isUpcoming ? '#E8F5E9' : 'white',
                    opacity: isPast ? 0.5 : 1,
                    position: 'relative'
                  }}>
                    {/* Status Badge */}
                    {isCurrent && (
                      <div style={{
                        position: 'absolute',
                        top: '-12px',
                        right: '20px',
                        backgroundColor: '#FFC107',
                        color: '#000',
                        padding: '6px 16px',
                        borderRadius: '20px',
                        fontSize: '13px',
                        fontWeight: '700',
                        boxShadow: '0 4px 12px rgba(255,193,7,0.4)',
                        animation: 'pulse 2s infinite'
                      }}>
                        🔴 ONGOING NOW
                      </div>
                    )}

                    {isUpcoming && (
                      <div style={{
                        position: 'absolute',
                        top: '-12px',
                        right: '20px',
                        backgroundColor: '#4CAF50',
                        color: 'white',
                        padding: '6px 16px',
                        borderRadius: '20px',
                        fontSize: '13px',
                        fontWeight: '700'
                      }}>
                        ⏰ IN {minutesUntil} MIN
                      </div>
                    )}

                    {isPast && (
                      <div style={{
                        position: 'absolute',
                        top: '-12px',
                        right: '20px',
                        backgroundColor: '#9E9E9E',
                        color: 'white',
                        padding: '6px 16px',
                        borderRadius: '20px',
                        fontSize: '13px',
                        fontWeight: '700'
                      }}>
                        ✓ COMPLETED
                      </div>
                    )}

                    <div style={{
                      display: 'flex',
                      gap: '20px',
                      flexWrap: 'wrap',
                      alignItems: 'center'
                    }}>
                      <div style={{
                        minWidth: '150px',
                        fontSize: '20px',
                        fontWeight: '700',
                        color: isCurrent ? '#F57C00' : '#1976D2'
                      }}>
                        {formatTimeRange(cls.startTime, cls.endTime)}
                      </div>
                      <div style={{ flex: '1', minWidth: '250px' }}>
                        <div style={{
                          fontSize: '20px',
                          fontWeight: '700',
                          color: '#212529',
                          marginBottom: '10px'
                        }}>
                          {cls.courseName}
                        </div>
                        <div style={{
                          display: 'flex',
                          gap: '10px',
                          flexWrap: 'wrap',
                          fontSize: '14px'
                        }}>
                          <span style={{
                            backgroundColor: getSectionColor(cls.section).bg,
                            color: getSectionColor(cls.section).text,
                            padding: '5px 12px',
                            borderRadius: '6px',
                            fontWeight: '700'
                          }}>
                            Section {cls.section}
                          </span>
                          <span style={{
                            backgroundColor: '#F3E5F5',
                            color: '#7B1FA2',
                            padding: '5px 12px',
                            borderRadius: '6px',
                            fontWeight: '700'
                          }}>
                            {cls.batch}
                          </span>
                          <span style={{
                            color: '#666',
                            padding: '5px 12px',
                            fontWeight: '600'
                          }}>
                            📍 {cls.roomName}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              <style>{`
                @keyframes pulse {
                  0%, 100% { opacity: 1; }
                  50% { opacity: 0.7; }
                }
              `}</style>
            </div>
          ) : today === 'Sunday' ? (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              color: '#4CAF50'
            }}>
              <div style={{ fontSize: '80px', marginBottom: '20px' }}>🎉</div>
              <h3 style={{ fontSize: '24px', marginBottom: '10px' }}>It's Sunday!</h3>
              <p style={{ fontSize: '16px' }}>Enjoy your day off! No classes scheduled.</p>
            </div>
          ) : (
            <div style={{
              textAlign: 'center',
              padding: '60px 20px',
              color: '#999'
            }}>
              <div style={{ fontSize: '80px', marginBottom: '20px' }}>🔓</div>
              <h3 style={{ fontSize: '24px', marginBottom: '10px' }}>Free Day!</h3>
              <p style={{ fontSize: '16px' }}>No classes scheduled for today.</p>
            </div>
          )}
        </div>
      )}

      {/* Footer Info */}
      <div style={{
        marginTop: '30px',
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

export default TeacherTimetable;
