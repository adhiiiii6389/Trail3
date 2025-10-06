import React, { useState, useEffect } from 'react';
import { getStudentTimetable } from '../../apiService';

/**
 * StudentTimetable Component
 * Displays a comprehensive weekly timetable grid for students
 * Features: Period details, color coding, today indicator, breaks, responsive design
 */
const StudentTimetable = () => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  const [timetableData, setTimetableData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [semester, setSemester] = useState(5);
  const [section, setSection] = useState('A');
  const [batch, setBatch] = useState('A1');
  const [currentTime, setCurrentTime] = useState(new Date());

  // ============================================================================
  // CONFIGURATION DATA
  // ============================================================================
  
  // Time slots with breaks
  const timeSlots = [
    { start: '08:30', end: '09:30', period: 1, isBreak: false },
    { start: '09:30', end: '10:30', period: 2, isBreak: false },
    { start: '10:30', end: '10:45', period: null, isBreak: true, label: 'SHORT BREAK' },
    { start: '10:45', end: '11:45', period: 3, isBreak: false },
    { start: '11:45', end: '12:45', period: 4, isBreak: false },
    { start: '12:45', end: '13:30', period: null, isBreak: true, label: 'LUNCH BREAK' },
    { start: '13:30', end: '14:30', period: 5, isBreak: false },
    { start: '14:30', end: '15:30', period: 6, isBreak: false },
    { start: '15:30', end: '16:30', period: 7, isBreak: false },
  ];

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // ============================================================================
  // HELPER FUNCTIONS
  // ============================================================================

  /**
   * Get the current day name
   * @returns {string} Day name (Monday-Sunday)
   */
  const getCurrentDay = () => {
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return dayNames[new Date().getDay()];
  };

  /**
   * Get current time slot if within school hours
   * @returns {object|null} Current time slot or null
   */
  const getCurrentTimeSlot = () => {
    const now = currentTime;
    const currentTimeString = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    return timeSlots.find(slot => {
      if (slot.isBreak) return false;
      return currentTimeString >= slot.start && currentTimeString < slot.end;
    });
  };

  /**
   * Check if a time slot is currently ongoing
   * @param {object} timeSlot - Time slot to check
   * @returns {boolean} True if ongoing
   */
  const isCurrentTimeSlot = (timeSlot) => {
    const current = getCurrentTimeSlot();
    return current && current.start === timeSlot.start && current.end === timeSlot.end;
  };

  /**
   * Get background color based on course type
   * @param {string} courseType - Type of course (Theory/Lab/Activity)
   * @returns {string} Hex color code
   */
  const getCourseTypeColor = (courseType) => {
    const colors = {
      'Theory': '#E3F2FD',
      'Lab': '#E8F5E9',
      'Activity': '#FFF3E0',
      'Free': '#F5F5F5'
    };
    return colors[courseType] || colors.Free;
  };

  /**
   * Get border color for course type
   * @param {string} courseType - Type of course
   * @returns {string} Hex color code
   */
  const getCourseTypeBorderColor = (courseType) => {
    const colors = {
      'Theory': '#2196F3',
      'Lab': '#4CAF50',
      'Activity': '#FF9800',
      'Free': '#E0E0E0'
    };
    return colors[courseType] || colors.Free;
  };

  /**
   * Format time from 24h to 12h format
   * @param {string} time - Time in HH:MM format
   * @returns {string} Formatted time (e.g., "8:30 AM")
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
   * Find period data for specific day and time slot
   * @param {string} dayName - Name of the day
   * @param {object} timeSlot - Time slot object
   * @returns {object|null} Period data or null
   */
  const findPeriod = (dayName, timeSlot) => {
    const dayData = timetableData.find(d => d.day === dayName);
    if (!dayData || !dayData.periods) return null;
    
    return dayData.periods.find(p => p.startTime === timeSlot.start);
  };

  /**
   * Get emoji icon for course type
   * @param {string} courseType - Type of course
   * @returns {string} Emoji icon
   */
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

  // Fetch on mount and when selections change
  useEffect(() => {
    /**
     * Fetch timetable data from API
     */
    const fetchTimetable = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const response = await getStudentTimetable(semester, section, batch);
        
        if (response && response.data) {
          setTimetableData(response.data);
        } else {
          setTimetableData([]);
        }
      } catch (err) {
        console.error('Error fetching timetable:', err);
        setError(err.message || 'Failed to load timetable. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchTimetable();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [semester, section, batch]);

  // Update current time every minute for time slot highlighting
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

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
          Error Loading Timetable
        </h2>
        <p style={{
          color: '#D32F2F',
          marginBottom: '25px',
          fontSize: '16px',
          lineHeight: '1.6'
        }}>
          {error}
        </p>
        <div style={{ display: 'flex', gap: '15px', justifyContent: 'center' }}>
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
          <button 
            onClick={() => {
              setSemester(5);
              setSection('A');
              setBatch('A1');
            }}
            style={{
              padding: '12px 24px',
              backgroundColor: '#757575',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '16px',
              fontWeight: '500',
              cursor: 'pointer',
              transition: 'background-color 0.3s'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#616161'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#757575'}
          >
            ↺ Reset Filters
          </button>
        </div>
      </div>
    );
  }

  // ============================================================================
  // RENDER: EMPTY STATE
  // ============================================================================
  if (!timetableData || timetableData.length === 0) {
    return (
      <div style={{
        maxWidth: '700px',
        margin: '50px auto',
        padding: '50px 40px',
        backgroundColor: 'white',
        borderRadius: '12px',
        textAlign: 'center',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <div style={{ fontSize: '80px', marginBottom: '20px' }}>📅</div>
        <h2 style={{
          color: '#424242',
          marginBottom: '15px',
          fontSize: '26px'
        }}>
          No Timetable Found
        </h2>
        <p style={{
          color: '#757575',
          marginBottom: '10px',
          fontSize: '16px',
          lineHeight: '1.6'
        }}>
          No timetable data is available for:
        </p>
        <p style={{
          color: '#1976D2',
          fontWeight: 'bold',
          fontSize: '18px',
          marginBottom: '25px'
        }}>
          Semester {semester} - Section {section} - Batch {batch}
        </p>
        <p style={{
          color: '#757575',
          fontSize: '15px',
          marginBottom: '30px'
        }}>
          Please try selecting a different semester, section, or batch combination.
        </p>
        <button 
          onClick={() => {
            setSemester(5);
            setSection('A');
            setBatch('A1');
          }}
          style={{
            padding: '12px 28px',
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
          Reset to Default
        </button>
      </div>
    );
  }

  // ============================================================================
  // RENDER: MAIN COMPONENT
  // ============================================================================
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
              📚 Student Timetable
            </h1>
            <p style={{
              margin: 0,
              fontSize: '16px',
              color: '#1976D2',
              fontWeight: '600'
            }}>
              Semester {semester} • Section {section} • Batch {batch}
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
                e.target.style.boxShadow = '0 4px 8px rgba(25,118,210,0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#1976D2';
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 2px 4px rgba(25,118,210,0.3)';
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
                e.target.style.boxShadow = '0 4px 8px rgba(76,175,80,0.4)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#4CAF50';
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 2px 4px rgba(76,175,80,0.3)';
              }}
            >
              <span>🖨️</span>
              <span>Print</span>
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
          {/* Semester Dropdown */}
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
              value={semester} 
              onChange={(e) => setSemester(Number(e.target.value))}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '6px',
                border: '2px solid #E0E0E0',
                fontSize: '15px',
                backgroundColor: 'white',
                cursor: 'pointer',
                transition: 'border-color 0.3s',
                fontWeight: '500'
              }}
              onFocus={(e) => e.target.style.borderColor = '#1976D2'}
              onBlur={(e) => e.target.style.borderColor = '#E0E0E0'}
            >
              {[1,2,3,4,5,6,7,8].map(sem => (
                <option key={sem} value={sem}>Semester {sem}</option>
              ))}
            </select>
          </div>

          {/* Section Dropdown */}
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
              value={section} 
              onChange={(e) => setSection(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '6px',
                border: '2px solid #E0E0E0',
                fontSize: '15px',
                backgroundColor: 'white',
                cursor: 'pointer',
                transition: 'border-color 0.3s',
                fontWeight: '500'
              }}
              onFocus={(e) => e.target.style.borderColor = '#1976D2'}
              onBlur={(e) => e.target.style.borderColor = '#E0E0E0'}
            >
              {['A', 'B', 'C'].map(sec => (
                <option key={sec} value={sec}>Section {sec}</option>
              ))}
            </select>
          </div>

          {/* Batch Dropdown */}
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
              value={batch} 
              onChange={(e) => setBatch(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '6px',
                border: '2px solid #E0E0E0',
                fontSize: '15px',
                backgroundColor: 'white',
                cursor: 'pointer',
                transition: 'border-color 0.3s',
                fontWeight: '500'
              }}
              onFocus={(e) => e.target.style.borderColor = '#1976D2'}
              onBlur={(e) => e.target.style.borderColor = '#E0E0E0'}
            >
              {['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3'].map(b => (
                <option key={b} value={b}>Batch {b}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Current Status Banner */}
        {today !== 'Sunday' && days.includes(today) && (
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

      {/* Timetable Grid */}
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
              {days.map((day, index) => {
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
                    position: 'relative',
                    borderTopRightRadius: index === days.length - 1 ? '8px' : '0'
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
            {timeSlots.map((timeSlot, rowIndex) => {
              const isCurrent = isCurrentTimeSlot(timeSlot);

              // Render Break Row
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
                      color: '#F57C00',
                      borderRight: '1px solid #FFE082'
                    }}>
                      <span style={{ fontSize: '18px', marginRight: '8px' }}>☕</span>
                      {timeSlot.label}
                    </td>
                  </tr>
                );
              }

              // Render Regular Period Row
              return (
                <tr key={rowIndex} style={{
                  backgroundColor: isCurrent ? '#FFF3E0' : 'transparent'
                }}>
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
                  {days.map((day) => {
                    const period = findPeriod(day, timeSlot);
                    const isToday = day === today;
                    const todayBorder = isToday ? '3px solid #1976D2' : '1px solid #E0E0E0';

                    // Free Period Cell
                    if (!period) {
                      return (
                        <td key={day} style={{
                          padding: '16px 12px',
                          textAlign: 'center',
                          backgroundColor: '#FAFAFA',
                          color: '#BDBDBD',
                          fontSize: '14px',
                          fontStyle: 'italic',
                          borderLeft: todayBorder,
                          borderRight: isToday ? todayBorder : '1px solid #E0E0E0',
                          borderBottom: '1px solid #E0E0E0',
                          transition: 'all 0.3s'
                        }}>
                          Free Period
                        </td>
                      );
                    }

                    // Period Cell with Data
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
                        {/* Course Type Icon */}
                        <div style={{
                          position: 'absolute',
                          top: '8px',
                          right: '8px',
                          fontSize: '16px'
                        }}>
                          {getCourseIcon(period.courseType)}
                        </div>

                        {/* Course Name */}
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

                        {/* Teacher Name */}
                        <div style={{
                          fontSize: '13px',
                          color: '#555',
                          marginBottom: '4px',
                          fontWeight: '500'
                        }}>
                          👤 {period.teacherName}
                        </div>

                        {/* Room Name */}
                        <div style={{
                          fontSize: '12px',
                          color: '#777',
                          fontStyle: 'italic',
                          marginBottom: '6px'
                        }}>
                          📍 {period.roomName}
                        </div>

                        {/* Batch Badge (if not All) */}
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

      {/* Legend */}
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

      {/* Footer Info */}
      <div style={{
        marginTop: '20px',
        textAlign: 'center',
        color: '#757575',
        fontSize: '14px'
      }}>
        <p style={{ margin: 0 }}>
          📌 Tip: Click on any period cell for more details (future feature)
        </p>
        <p style={{ margin: '8px 0 0 0' }}>
          Last updated: {new Date().toLocaleString()}
        </p>
      </div>
    </div>
  );
};

export default StudentTimetable;
