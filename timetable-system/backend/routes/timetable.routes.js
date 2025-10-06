const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase.config');
const admin = require('firebase-admin');

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Groups timetable entries by day of the week
 * @param {Array} data - Array of timetable entries
 * @returns {Array} Array of objects with day and periods
 */
function groupByDay(data) {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  const grouped = days.map(day => {
    const dayPeriods = data
      .filter(entry => entry.day === day)
      .sort((a, b) => {
        // Sort by startTime, then by periodNumber
        const timeCompare = a.startTime.localeCompare(b.startTime);
        if (timeCompare !== 0) return timeCompare;
        return (a.periodNumber || 0) - (b.periodNumber || 0);
      })
      .map(entry => ({
        periodNumber: entry.periodNumber,
        startTime: entry.startTime,
        endTime: entry.endTime,
        courseName: entry.courseName,
        courseType: entry.courseType,
        teacherName: entry.teacherName || 'Not Assigned',
        roomName: entry.roomName,
        batch: entry.batch || 'All'
      }));
    
    return {
      day,
      periods: dayPeriods
    };
  });
  
  return grouped;
}

/**
 * Groups timetable entries by day for teacher view
 * @param {Array} data - Array of timetable entries
 * @returns {Array} Array of objects with day and classes
 */
function groupByDayForTeacher(data) {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  const grouped = days.map(day => {
    const dayClasses = data
      .filter(entry => entry.day === day)
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
      .map(entry => ({
        periodNumber: entry.periodNumber,
        startTime: entry.startTime,
        endTime: entry.endTime,
        courseName: entry.courseName,
        courseType: entry.courseType,
        section: entry.section,
        batch: entry.batch || 'All',
        roomName: entry.roomName,
        semester: entry.semester,
        teacherName: entry.teacherName || 'Not Assigned'
      }));
    
    return {
      day,
      classes: dayClasses
    };
  });
  
  return grouped;
}

/**
 * Groups timetable entries by day for section view (showing all batches)
 * @param {Array} data - Array of timetable entries
 * @returns {Array} Array of objects with day and schedule
 */
function groupByDayForSection(data) {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  const grouped = days.map(day => {
    const daySchedule = data
      .filter(entry => entry.day === day)
      .sort((a, b) => {
        // Sort by startTime first
        const timeCompare = a.startTime.localeCompare(b.startTime);
        if (timeCompare !== 0) return timeCompare;
        // Then by batch (All comes first, then A1, A2, A3)
        const batchA = a.batch || 'All';
        const batchB = b.batch || 'All';
        if (batchA === 'All') return -1;
        if (batchB === 'All') return 1;
        return batchA.localeCompare(batchB);
      })
      .map(entry => ({
        periodNumber: entry.periodNumber,
        startTime: entry.startTime,
        endTime: entry.endTime,
        courseName: entry.courseName,
        courseType: entry.courseType,
        batch: entry.batch || 'All',
        teacherName: entry.teacherName || 'Not Assigned',
        roomName: entry.roomName
      }));
    
    return {
      day,
      schedule: daySchedule
    };
  });
  
  return grouped;
}

/**
 * Groups room occupancy by day
 * @param {Array} data - Array of timetable entries
 * @returns {Array} Array of objects with day and occupancy
 */
function groupByDayForRoom(data) {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  const grouped = days.map(day => {
    const dayOccupancy = data
      .filter(entry => entry.day === day)
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
      .map(entry => ({
        periodNumber: entry.periodNumber,
        startTime: entry.startTime,
        endTime: entry.endTime,
        courseName: entry.courseName,
        courseType: entry.courseType,
        section: entry.section,
        batch: entry.batch || 'All',
        teacherName: entry.teacherName || 'Not Assigned',
        semester: entry.semester,
        roomName: entry.roomName
      }));
    
    return {
      day,
      occupancy: dayOccupancy
    };
  });
  
  return grouped;
}

/**
 * Calculates total hours per week from timetable entries
 * @param {Array} data - Array of timetable entries
 * @returns {number} Total hours per week
 */
function calculateTotalHours(data) {
  let totalMinutes = 0;
  
  data.forEach(entry => {
    const [startHour, startMin] = entry.startTime.split(':').map(Number);
    const [endHour, endMin] = entry.endTime.split(':').map(Number);
    
    const startTotalMin = startHour * 60 + startMin;
    const endTotalMin = endHour * 60 + endMin;
    
    totalMinutes += (endTotalMin - startTotalMin);
  });
  
  // Convert to hours and round to 1 decimal place
  return Math.round((totalMinutes / 60) * 10) / 10;
}

/**
 * Validates semester parameter
 * @param {string} semester - Semester value
 * @returns {boolean} True if valid
 */
function isValidSemester(semester) {
  const sem = parseInt(semester);
  return !isNaN(sem) && sem >= 1 && sem <= 8;
}

/**
 * Validates day parameter
 * @param {string} day - Day value
 * @returns {boolean} True if valid
 */
function isValidDay(day) {
  const validDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return validDays.includes(day);
}

/**
 * Calculate period number from day and period of day
 * @param {string} day - Day of week (Monday-Saturday)
 * @param {number} periodOfDay - Period number within day (1-7)
 * @returns {number} Period number (1-42)
 */
function calculatePeriodNumber(day, periodOfDay) {
  const dayIndexMap = {
    'Monday': 0, 'Tuesday': 1, 'Wednesday': 2,
    'Thursday': 3, 'Friday': 4, 'Saturday': 5
  };
  const dayIndex = dayIndexMap[day];
  if (dayIndex === undefined) {
    throw new Error(`Invalid day: ${day}`);
  }
  if (periodOfDay < 1 || periodOfDay > 7) {
    throw new Error(`Invalid periodOfDay: ${periodOfDay}. Must be 1-7.`);
  }
  return (dayIndex * 7) + periodOfDay;
}

/**
 * Calculate duration in minutes from start and end time
 * @param {string} startTime - Start time (HH:MM)
 * @param {string} endTime - End time (HH:MM)
 * @returns {number} Duration in minutes
 */
function calculateDuration(startTime, endTime) {
  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);
  
  const startTotalMin = startHour * 60 + startMin;
  const endTotalMin = endHour * 60 + endMin;
  
  return endTotalMin - startTotalMin;
}

/**
 * Fetch denormalized data from related collections
 * @param {string} courseId - Course ID
 * @param {string} teacherId - Teacher ID (optional)
 * @param {string} roomId - Room ID (optional)
 * @param {Object} db - Firestore database instance
 * @returns {Promise<Object>} Denormalized data
 */
async function fetchDenormalizedData(courseId, teacherId, roomId, db) {
  const data = { 
    courseName: '', 
    courseType: '', 
    teacherName: null, 
    roomName: null, 
    roomType: null 
  };
  
  // Fetch course (required)
  if (courseId) {
    const courseDoc = await db.collection('courses').doc(courseId).get();
    if (courseDoc.exists) {
      const course = courseDoc.data();
      data.courseName = course.courseName || course.courseCode;
      data.courseType = course.courseType;
    } else {
      throw new Error(`Course not found with ID: ${courseId}`);
    }
  }
  
  // Fetch teacher (optional)
  if (teacherId) {
    const teacherDoc = await db.collection('teachers').doc(teacherId).get();
    if (teacherDoc.exists) {
      data.teacherName = teacherDoc.data().teacherName;
    } else {
      throw new Error(`Teacher not found with ID: ${teacherId}`);
    }
  }
  
  // Fetch room (optional)
  if (roomId) {
    const roomDoc = await db.collection('rooms').doc(roomId).get();
    if (roomDoc.exists) {
      const room = roomDoc.data();
      data.roomName = room.roomName;
      data.roomType = room.roomType;
    } else {
      throw new Error(`Room not found with ID: ${roomId}`);
    }
  }
  
  return data;
}

/**
 * Check for scheduling conflicts
 * @param {Object} timetableData - Timetable data to check
 * @param {string} excludeId - Document ID to exclude (for updates)
 * @param {Object} db - Firestore database instance
 * @returns {Promise<Array>} Array of conflicts
 */
async function checkConflicts(timetableData, excludeId, db) {
  const conflicts = [];
  const { teacherId, roomId, semester, section, batch, day, startTime } = timetableData;
  
  // Teacher conflict check
  if (teacherId) {
    const teacherQuery = db.collection('timetable')
      .where('teacherId', '==', teacherId)
      .where('day', '==', day)
      .where('startTime', '==', startTime);
    
    const teacherSnapshot = await teacherQuery.get();
    teacherSnapshot.forEach(doc => {
      const data = doc.data();
      // Exclude archived and current document
      if (data.status !== 'Archived' && (!excludeId || doc.id !== excludeId)) {
        conflicts.push({
          type: 'teacher',
          message: `Teacher ${data.teacherName || teacherId} is already assigned at ${day} ${startTime}`,
          conflictingEntry: { id: doc.id, ...data }
        });
      }
    });
  }
  
  // Room conflict check
  if (roomId) {
    const roomQuery = db.collection('timetable')
      .where('roomId', '==', roomId)
      .where('day', '==', day)
      .where('startTime', '==', startTime);
    
    const roomSnapshot = await roomQuery.get();
    roomSnapshot.forEach(doc => {
      const data = doc.data();
      // Exclude archived and current document
      if (data.status !== 'Archived' && (!excludeId || doc.id !== excludeId)) {
        conflicts.push({
          type: 'room',
          message: `Room ${data.roomName || roomId} is already occupied at ${day} ${startTime}`,
          conflictingEntry: { id: doc.id, ...data }
        });
      }
    });
  }
  
  // Section-Batch conflict check
  const sectionQuery = db.collection('timetable')
    .where('semester', '==', parseInt(semester))
    .where('section', '==', section)
    .where('day', '==', day)
    .where('startTime', '==', startTime);
  
  const sectionSnapshot = await sectionQuery.get();
  sectionSnapshot.forEach(doc => {
    const data = doc.data();
    // Exclude archived and current document
    if (data.status !== 'Archived' && (!excludeId || doc.id !== excludeId)) {
      const existingBatch = data.batch;
      // Conflict if: batches match OR either is "All" OR either is null
      if (existingBatch === batch || 
          existingBatch === 'All' || 
          batch === 'All' || 
          existingBatch === null || 
          batch === null) {
        conflicts.push({
          type: 'section',
          message: `Section ${section} (Batch ${batch || 'All'}) already has class at ${day} ${startTime}`,
          conflictingEntry: { id: doc.id, ...data }
        });
      }
    }
  });
  
  return conflicts;
}

// ============================================================================
// API ROUTES
// ============================================================================

/**
 * @route   GET /api/timetable/student/:semester/:section/:batch
 * @desc    Get weekly timetable for a specific student
 * @access  Public (will add authentication later)
 * @params  semester (1-8), section (A/B/C), batch (A1/A2/A3)
 */
router.get('/student/:semester/:section/:batch', async (req, res) => {
  try {
    const { semester, section, batch } = req.params;
    
    // Validation
    if (!semester || !section || !batch) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters: semester, section, and batch are required'
      });
    }
    
    if (!isValidSemester(semester)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid semester. Must be between 1 and 8'
      });
    }
    
    console.log(`Fetching timetable for student: Semester ${semester}, Section ${section}, Batch ${batch}`);
    
    // Firestore query - get all entries for this semester and section
    const snapshot = await db.collection('timetable')
      .where('semester', '==', parseInt(semester))
      .where('section', '==', section.toUpperCase())
      .where('status', '==', 'Published')
      .get();
    
    // Filter data to include entries for this batch or theory classes (batch = null or "All")
    const timetableData = [];
    snapshot.forEach(doc => {
      const data = doc.data();
      // Include if batch matches or is null (theory) or "All"
      if (data.batch === batch.toUpperCase() || data.batch === null || data.batch === 'All') {
        timetableData.push(data);
      }
    });
    
    // Check if any data found
    if (timetableData.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No timetable found for the specified student',
        message: 'Please check if the semester, section, and batch are correct'
      });
    }
    
    // Group by day
    const groupedByDay = groupByDay(timetableData);
    
    console.log(`Found ${timetableData.length} timetable entries for student`);
    
    res.status(200).json({
      success: true,
      semester: parseInt(semester),
      section: section.toUpperCase(),
      batch: batch.toUpperCase(),
      count: timetableData.length,
      data: groupedByDay
    });
    
  } catch (error) {
    console.error('Error fetching student timetable:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch student timetable',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   GET /api/timetable/teacher/:teacherId
 * @desc    Get all classes assigned to a specific teacher
 * @access  Public (will add authentication later)
 * @params  teacherId (TEACH-001, TEACH-002, etc.)
 */
router.get('/teacher/:teacherId', async (req, res) => {
  try {
    const { teacherId } = req.params;
    
    // Validation
    if (!teacherId) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameter: teacherId'
      });
    }
    
    console.log(`Fetching timetable for teacher: ${teacherId}`);
    
    // Firestore query
    // Note: teacherId is stored as-is in database (not uppercase)
    const snapshot = await db.collection('timetable')
      .where('teacherId', '==', teacherId)
      .where('status', '==', 'Published')
      .get();
    
    // Process data
    const timetableData = [];
    let teacherName = null;
    
    snapshot.forEach(doc => {
      const data = doc.data();
      timetableData.push(data);
      // Capture teacher name from first entry
      if (!teacherName && data.teacherName) {
        teacherName = data.teacherName;
      }
    });
    
    // Check if any data found
    if (timetableData.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No timetable found for the specified teacher',
        message: 'Please check if the teacher ID is correct or if the teacher has any assigned classes'
      });
    }
    
    // Group by day
    const groupedByDay = groupByDayForTeacher(timetableData);
    
    // Calculate total hours
    const totalHours = calculateTotalHours(timetableData);
    
    console.log(`Found ${timetableData.length} classes for teacher ${teacherId}`);
    
    res.status(200).json({
      success: true,
      teacherId: teacherId,
      teacherName: teacherName || 'Unknown',
      totalClasses: timetableData.length,
      totalHoursPerWeek: totalHours,
      data: groupedByDay
    });
    
  } catch (error) {
    console.error('Error fetching teacher timetable:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch teacher timetable',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   GET /api/timetable/section/:semester/:section
 * @desc    Get full section timetable (admin view, shows all batches)
 * @access  Public (will add authentication later)
 * @params  semester (1-8), section (A/B/C)
 */
router.get('/section/:semester/:section', async (req, res) => {
  try {
    const { semester, section } = req.params;
    
    // Validation
    if (!semester || !section) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters: semester and section are required'
      });
    }
    
    if (!isValidSemester(semester)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid semester. Must be between 1 and 8'
      });
    }
    
    console.log(`Fetching section timetable: Semester ${semester}, Section ${section}`);
    
    // Firestore query
    const snapshot = await db.collection('timetable')
      .where('semester', '==', parseInt(semester))
      .where('section', '==', section.toUpperCase())
      .where('status', '==', 'Published')
      .get();
    
    // Process data
    const timetableData = [];
    const batchesSet = new Set();
    
    snapshot.forEach(doc => {
      const data = doc.data();
      timetableData.push(data);
      // Collect unique batches
      if (data.batch) {
        batchesSet.add(data.batch);
      }
    });
    
    // Check if any data found
    if (timetableData.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No timetable found for the specified section',
        message: 'Please check if the semester and section are correct'
      });
    }
    
    // Convert batches set to sorted array
    const batches = Array.from(batchesSet).sort();
    if (!batches.includes('All')) {
      batches.unshift('All'); // Add "All" to the beginning if not present
    }
    
    // Group by day
    const groupedByDay = groupByDayForSection(timetableData);
    
    console.log(`Found ${timetableData.length} entries for section ${section}`);
    
    res.status(200).json({
      success: true,
      semester: parseInt(semester),
      section: section.toUpperCase(),
      batches: batches,
      count: timetableData.length,
      data: groupedByDay
    });
    
  } catch (error) {
    console.error('Error fetching section timetable:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch section timetable',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   GET /api/timetable/day/:semester/:section/:day
 * @desc    Get timetable for specific day (useful for daily view)
 * @access  Public (will add authentication later)
 * @params  semester (1-8), section (A/B/C), day (Monday-Saturday)
 */
router.get('/day/:semester/:section/:day', async (req, res) => {
  try {
    const { semester, section, day } = req.params;
    
    // Validation
    if (!semester || !section || !day) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters: semester, section, and day are required'
      });
    }
    
    if (!isValidSemester(semester)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid semester. Must be between 1 and 8'
      });
    }
    
    // Capitalize first letter of day
    const dayCapitalized = day.charAt(0).toUpperCase() + day.slice(1).toLowerCase();
    
    if (!isValidDay(dayCapitalized)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid day. Must be one of: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday'
      });
    }
    
    console.log(`Fetching day timetable: Semester ${semester}, Section ${section}, Day ${dayCapitalized}`);
    
    // Firestore query
    const snapshot = await db.collection('timetable')
      .where('semester', '==', parseInt(semester))
      .where('section', '==', section.toUpperCase())
      .where('day', '==', dayCapitalized)
      .where('status', '==', 'Published')
      .get();
    
    // Process data
    const timetableData = [];
    
    snapshot.forEach(doc => {
      const data = doc.data();
      timetableData.push({
        startTime: data.startTime,
        endTime: data.endTime,
        courseName: data.courseName,
        courseType: data.courseType,
        batch: data.batch || 'All',
        teacherName: data.teacherName || 'Not Assigned',
        roomName: data.roomName,
        periodNumber: data.periodNumber
      });
    });
    
    // Sort by startTime and batch
    timetableData.sort((a, b) => {
      const timeCompare = a.startTime.localeCompare(b.startTime);
      if (timeCompare !== 0) return timeCompare;
      // Sort batch: "All" first, then A1, A2, A3
      if (a.batch === 'All') return -1;
      if (b.batch === 'All') return 1;
      return a.batch.localeCompare(b.batch);
    });
    
    // Check if any data found
    if (timetableData.length === 0) {
      return res.status(404).json({
        success: false,
        error: `No classes scheduled for ${dayCapitalized}`,
        message: 'This might be a holiday or no classes are scheduled for this day'
      });
    }
    
    // Calculate current date or next occurrence of this day
    const today = new Date();
    const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const targetDayIndex = daysOfWeek.indexOf(dayCapitalized);
    const todayIndex = today.getDay();
    
    let daysUntilTarget = targetDayIndex - todayIndex;
    if (daysUntilTarget < 0) {
      daysUntilTarget += 7; // Next week
    }
    
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + daysUntilTarget);
    
    console.log(`Found ${timetableData.length} entries for ${dayCapitalized}`);
    
    res.status(200).json({
      success: true,
      semester: parseInt(semester),
      section: section.toUpperCase(),
      day: dayCapitalized,
      date: targetDate.toISOString().split('T')[0], // YYYY-MM-DD format
      count: timetableData.length,
      data: timetableData
    });
    
  } catch (error) {
    console.error('Error fetching day timetable:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch day timetable',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   GET /api/timetable/rooms/:roomId
 * @desc    Get room occupancy schedule
 * @access  Public (will add authentication later)
 * @params  roomId (document ID from rooms collection)
 */
router.get('/rooms/:roomId', async (req, res) => {
  try {
    const { roomId } = req.params;
    
    // Validation
    if (!roomId) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameter: roomId'
      });
    }
    
    console.log(`Fetching room occupancy for: ${roomId}`);
    
    // Firestore query
    // Note: roomId is the document ID from the rooms collection
    const snapshot = await db.collection('timetable')
      .where('roomId', '==', roomId)
      .where('status', '==', 'Published')
      .get();
    
    // Process data
    const timetableData = [];
    let roomName = null;
    
    snapshot.forEach(doc => {
      const data = doc.data();
      timetableData.push(data);
      // Capture room name from first entry
      if (!roomName && data.roomName) {
        roomName = data.roomName;
      }
    });
    
    // Check if any data found
    if (timetableData.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No bookings found for the specified room',
        message: 'Please check if the room ID is correct or if the room has any scheduled classes'
      });
    }
    
    // Group by day
    const groupedByDay = groupByDayForRoom(timetableData);
    
    // Calculate utilization percentage (assuming 6 days * 7 hours = 42 hours max per week)
    const totalHours = calculateTotalHours(timetableData);
    const maxHoursPerWeek = 42; // 6 days * 7 hours
    const utilization = Math.round((totalHours / maxHoursPerWeek) * 100);
    
    console.log(`Found ${timetableData.length} bookings for room ${roomId}`);
    
    res.status(200).json({
      success: true,
      roomId: roomId,
      roomName: roomName || 'Unknown',
      totalBookings: timetableData.length,
      hoursPerWeek: totalHours,
      utilizationPercentage: utilization,
      data: groupedByDay
    });
    
  } catch (error) {
    console.error('Error fetching room occupancy:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch room occupancy',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   GET /api/timetable/teachers/list
 * @desc    Get list of all teachers who have assigned classes
 * @access  Public (will add authentication later)
 */
router.get('/teachers/list', async (req, res) => {
  try {
    console.log('Fetching list of all teachers...');
    
    // Get all published timetable entries
    // Note: We query only by status to avoid needing a compound index
    const snapshot = await db.collection('timetable')
      .where('status', '==', 'Published')
      .get();
    
    // Use Map to get unique teachers, filtering out null teacherIds in memory
    const teachersMap = new Map();
    
    snapshot.forEach(doc => {
      const data = doc.data();
      // Filter in memory: only include entries with valid teacherId and teacherName
      if (data.teacherId && data.teacherName && data.teacherName !== 'N/A') {
        if (!teachersMap.has(data.teacherId)) {
          teachersMap.set(data.teacherId, {
            id: data.teacherId,
            name: data.teacherName
          });
        }
      }
    });
    
    // Convert Map to Array and sort by name
    const teachers = Array.from(teachersMap.values())
      .sort((a, b) => a.name.localeCompare(b.name));
    
    console.log(`Found ${teachers.length} unique teachers with assigned classes`);
    
    res.status(200).json({
      success: true,
      count: teachers.length,
      teachers: teachers
    });
    
  } catch (error) {
    console.error('Error fetching teachers list:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch teachers list',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   GET /api/timetable/all
 * @desc    Get overview statistics (Admin only - will add auth later)
 * @access  Public (will add authentication later)
 */
router.get('/all', async (req, res) => {
  try {
    console.log('Fetching timetable statistics...');
    
    // Get all timetable entries
    const snapshot = await db.collection('timetable').get();
    
    // Initialize statistics
    const stats = {
      totalEntries: 0,
      publishedEntries: 0,
      draftEntries: 0,
      archivedEntries: 0,
      sectionsConfigured: new Set(),
      semestersConfigured: new Set(),
      teachersAssigned: new Set(),
      roomsUsed: new Set(),
      coursesOffered: new Set()
    };
    
    // Process data
    snapshot.forEach(doc => {
      const data = doc.data();
      stats.totalEntries++;
      
      // Count by status
      if (data.status === 'Published') {
        stats.publishedEntries++;
      } else if (data.status === 'Draft') {
        stats.draftEntries++;
      } else if (data.status === 'Archived') {
        stats.archivedEntries++;
      }
      
      // Collect unique values
      if (data.section) stats.sectionsConfigured.add(data.section);
      if (data.semester) stats.semestersConfigured.add(data.semester);
      if (data.teacherId) stats.teachersAssigned.add(data.teacherId);
      if (data.roomId) stats.roomsUsed.add(data.roomId);
      if (data.courseId) stats.coursesOffered.add(data.courseId);
    });
    
    // Convert sets to sorted arrays
    const statistics = {
      totalEntries: stats.totalEntries,
      publishedEntries: stats.publishedEntries,
      draftEntries: stats.draftEntries,
      archivedEntries: stats.archivedEntries,
      sectionsConfigured: Array.from(stats.sectionsConfigured).sort(),
      semestersConfigured: Array.from(stats.semestersConfigured).sort((a, b) => a - b),
      teachersAssigned: stats.teachersAssigned.size,
      roomsUsed: stats.roomsUsed.size,
      coursesOffered: stats.coursesOffered.size
    };
    
    console.log('Timetable statistics generated successfully');
    
    res.status(200).json({
      success: true,
      statistics
    });
    
  } catch (error) {
    console.error('Error fetching timetable statistics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch timetable statistics',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ============================================================================
// CREATE, UPDATE, DELETE ROUTES
// ============================================================================

/**
 * @route   POST /api/timetable
 * @desc    Create new timetable entry with conflict detection
 * @access  Public (will add authentication later)
 */
router.post('/', async (req, res) => {
  try {
    console.log('Creating new timetable entry...');
    console.log('Request body:', req.body);
    
    const {
      semester,
      section,
      batch,
      day,
      periodOfDay,
      startTime,
      endTime,
      courseId,
      teacherId,
      roomId,
      status,
      academicYear,
      generatedBy
    } = req.body;
    
    // Validation - Required fields
    if (!semester || !section || !day || !periodOfDay || !startTime || !endTime || !courseId || !academicYear || !generatedBy) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        details: 'semester, section, day, periodOfDay, startTime, endTime, courseId, academicYear, and generatedBy are required'
      });
    }
    
    // Validate semester
    if (!isValidSemester(semester)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid semester. Must be between 1 and 8'
      });
    }
    
    // Validate day
    if (!isValidDay(day)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid day. Must be one of: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday'
      });
    }
    
    // Validate periodOfDay
    if (periodOfDay < 1 || periodOfDay > 7) {
      return res.status(400).json({
        success: false,
        error: 'Invalid periodOfDay. Must be between 1 and 7'
      });
    }
    
    // Calculate period number
    let periodNumber;
    try {
      periodNumber = calculatePeriodNumber(day, periodOfDay);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }
    
    // Calculate duration
    const durationMinutes = calculateDuration(startTime, endTime);
    
    // Fetch denormalized data
    let denormalizedData;
    try {
      denormalizedData = await fetchDenormalizedData(courseId, teacherId, roomId, db);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }
    
    // Prepare timetable data for conflict check
    const timetableData = {
      semester: parseInt(semester),
      section: section.toUpperCase(),
      batch: batch ? batch.toUpperCase() : null,
      day,
      startTime,
      teacherId: teacherId || null,
      roomId: roomId || null
    };
    
    // Check for conflicts
    const conflicts = await checkConflicts(timetableData, null, db);
    
    if (conflicts.length > 0) {
      console.log('Conflicts detected:', conflicts);
      return res.status(409).json({
        success: false,
        error: 'Scheduling conflict detected',
        conflicts: conflicts
      });
    }
    
    // Prepare complete document
    const timetableEntry = {
      // Identifiers
      semester: parseInt(semester),
      section: section.toUpperCase(),
      batch: batch ? batch.toUpperCase() : null,
      
      // Timing
      day,
      periodNumber,
      startTime,
      endTime,
      durationMinutes,
      
      // Course
      courseId,
      courseName: denormalizedData.courseName,
      courseType: denormalizedData.courseType,
      
      // Teacher
      teacherId: teacherId || null,
      teacherName: denormalizedData.teacherName,
      
      // Room
      roomId: roomId || null,
      roomName: denormalizedData.roomName,
      roomType: denormalizedData.roomType,
      
      // Metadata
      status: status || 'Draft',
      academicYear,
      generatedBy,
      generatedAt: admin.firestore.FieldValue.serverTimestamp(),
      lastModifiedBy: generatedBy,
      lastModifiedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    
    // Create document in Firestore
    const docRef = await db.collection('timetable').add(timetableEntry);
    
    console.log(`✅ Timetable entry created successfully with ID: ${docRef.id}`);
    
    res.status(201).json({
      success: true,
      message: 'Timetable entry created successfully',
      id: docRef.id,
      data: {
        id: docRef.id,
        ...timetableEntry,
        generatedAt: new Date().toISOString(),
        lastModifiedAt: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Error creating timetable entry:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create timetable entry',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   PUT /api/timetable/:id
 * @desc    Update existing timetable entry with conflict detection
 * @access  Public (will add authentication later)
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`Updating timetable entry: ${id}`);
    console.log('Request body:', req.body);
    
    // Check if document exists
    const docRef = db.collection('timetable').doc(id);
    const doc = await docRef.get();
    
    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        error: 'Timetable entry not found'
      });
    }
    
    const existingData = doc.data();
    const {
      semester,
      section,
      batch,
      day,
      periodOfDay,
      startTime,
      endTime,
      courseId,
      teacherId,
      roomId,
      status,
      academicYear,
      lastModifiedBy
    } = req.body;
    
    // Prepare update object
    const updateData = {
      lastModifiedBy: lastModifiedBy || 'admin',
      lastModifiedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    
    // Track if timing changed (affects periodNumber and conflicts)
    let timingChanged = false;
    
    // Update fields if provided
    if (semester !== undefined) {
      if (!isValidSemester(semester)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid semester. Must be between 1 and 8'
        });
      }
      updateData.semester = parseInt(semester);
    }
    
    if (section !== undefined) {
      updateData.section = section.toUpperCase();
    }
    
    if (batch !== undefined) {
      updateData.batch = batch ? batch.toUpperCase() : null;
    }
    
    if (day !== undefined) {
      if (!isValidDay(day)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid day. Must be one of: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday'
        });
      }
      updateData.day = day;
      timingChanged = true;
    }
    
    if (periodOfDay !== undefined) {
      if (periodOfDay < 1 || periodOfDay > 7) {
        return res.status(400).json({
          success: false,
          error: 'Invalid periodOfDay. Must be between 1 and 7'
        });
      }
      timingChanged = true;
    }
    
    if (startTime !== undefined) {
      updateData.startTime = startTime;
      timingChanged = true;
    }
    
    if (endTime !== undefined) {
      updateData.endTime = endTime;
      timingChanged = true;
    }
    
    // Recalculate periodNumber if timing changed
    if (timingChanged) {
      const finalDay = updateData.day || existingData.day;
      let finalPeriodOfDay = periodOfDay;
      
      // If periodOfDay not provided, calculate from existing periodNumber
      if (finalPeriodOfDay === undefined) {
        const existingPeriodNumber = existingData.periodNumber;
        const dayIndexMap = {
          'Monday': 0, 'Tuesday': 1, 'Wednesday': 2,
          'Thursday': 3, 'Friday': 4, 'Saturday': 5
        };
        const dayIndex = dayIndexMap[finalDay];
        finalPeriodOfDay = existingPeriodNumber - (dayIndex * 7);
      }
      
      try {
        updateData.periodNumber = calculatePeriodNumber(finalDay, finalPeriodOfDay);
      } catch (error) {
        return res.status(400).json({
          success: false,
          error: error.message
        });
      }
    }
    
    // Recalculate duration if times changed
    if (updateData.startTime || updateData.endTime) {
      const finalStartTime = updateData.startTime || existingData.startTime;
      const finalEndTime = updateData.endTime || existingData.endTime;
      updateData.durationMinutes = calculateDuration(finalStartTime, finalEndTime);
    }
    
    // Fetch denormalized data if references changed
    if (courseId !== undefined || teacherId !== undefined || roomId !== undefined) {
      try {
        const denormalizedData = await fetchDenormalizedData(
          courseId || existingData.courseId,
          teacherId !== undefined ? teacherId : existingData.teacherId,
          roomId !== undefined ? roomId : existingData.roomId,
          db
        );
        
        if (courseId !== undefined) {
          updateData.courseId = courseId;
          updateData.courseName = denormalizedData.courseName;
          updateData.courseType = denormalizedData.courseType;
        }
        
        if (teacherId !== undefined) {
          updateData.teacherId = teacherId || null;
          updateData.teacherName = denormalizedData.teacherName;
        }
        
        if (roomId !== undefined) {
          updateData.roomId = roomId || null;
          updateData.roomName = denormalizedData.roomName;
          updateData.roomType = denormalizedData.roomType;
        }
      } catch (error) {
        return res.status(400).json({
          success: false,
          error: error.message
        });
      }
    }
    
    if (status !== undefined) {
      updateData.status = status;
    }
    
    if (academicYear !== undefined) {
      updateData.academicYear = academicYear;
    }
    
    // Check for conflicts if timing or assignments changed
    if (timingChanged || teacherId !== undefined || roomId !== undefined) {
      const conflictCheckData = {
        semester: updateData.semester || existingData.semester,
        section: updateData.section || existingData.section,
        batch: updateData.batch !== undefined ? updateData.batch : existingData.batch,
        day: updateData.day || existingData.day,
        startTime: updateData.startTime || existingData.startTime,
        teacherId: updateData.teacherId !== undefined ? updateData.teacherId : existingData.teacherId,
        roomId: updateData.roomId !== undefined ? updateData.roomId : existingData.roomId
      };
      
      const conflicts = await checkConflicts(conflictCheckData, id, db);
      
      if (conflicts.length > 0) {
        console.log('Conflicts detected:', conflicts);
        return res.status(409).json({
          success: false,
          error: 'Scheduling conflict detected',
          conflicts: conflicts
        });
      }
    }
    
    // Update document
    await docRef.update(updateData);
    
    // Fetch updated document
    const updatedDoc = await docRef.get();
    
    console.log(`✅ Timetable entry updated successfully: ${id}`);
    
    res.status(200).json({
      success: true,
      message: 'Timetable entry updated successfully',
      id: id,
      data: {
        id: id,
        ...updatedDoc.data()
      }
    });
    
  } catch (error) {
    console.error('Error updating timetable entry:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update timetable entry',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   DELETE /api/timetable/:id
 * @desc    Delete timetable entry (soft delete by default, hard delete with ?permanent=true)
 * @access  Public (will add authentication later)
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { permanent } = req.query;
    
    console.log(`Deleting timetable entry: ${id} (permanent: ${permanent === 'true'})`);
    
    // Check if document exists
    const docRef = db.collection('timetable').doc(id);
    const doc = await docRef.get();
    
    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        error: 'Timetable entry not found'
      });
    }
    
    const data = doc.data();
    
    if (permanent === 'true') {
      // Hard delete
      await docRef.delete();
      
      console.log(`✅ Timetable entry deleted permanently: ${id}`);
      
      res.status(200).json({
        success: true,
        message: 'Timetable entry deleted permanently',
        id: id,
        data: {
          courseName: data.courseName,
          section: data.section,
          day: data.day,
          startTime: data.startTime
        }
      });
    } else {
      // Soft delete - change status to Archived
      await docRef.update({
        status: 'Archived',
        lastModifiedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      console.log(`✅ Timetable entry archived: ${id}`);
      
      res.status(200).json({
        success: true,
        message: 'Timetable entry archived (soft deleted)',
        id: id,
        data: {
          courseName: data.courseName,
          section: data.section,
          day: data.day,
          startTime: data.startTime,
          status: 'Archived'
        }
      });
    }
    
  } catch (error) {
    console.error('Error deleting timetable entry:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete timetable entry',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   PATCH /api/timetable/:id/status
 * @desc    Change timetable entry status
 * @access  Public (will add authentication later)
 */
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, lastModifiedBy } = req.body;
    
    console.log(`Changing status for timetable entry: ${id} to ${status}`);
    
    // Validation
    if (!status) {
      return res.status(400).json({
        success: false,
        error: 'Missing required field: status'
      });
    }
    
    const validStatuses = ['Draft', 'Published', 'Archived'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status. Must be one of: Draft, Published, Archived'
      });
    }
    
    // Check if document exists
    const docRef = db.collection('timetable').doc(id);
    const doc = await docRef.get();
    
    if (!doc.exists) {
      return res.status(404).json({
        success: false,
        error: 'Timetable entry not found'
      });
    }
    
    const currentData = doc.data();
    const currentStatus = currentData.status;
    
    // Update status
    await docRef.update({
      status: status,
      lastModifiedBy: lastModifiedBy || 'admin',
      lastModifiedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    console.log(`✅ Status changed from ${currentStatus} to ${status} for entry ${id}`);
    
    res.status(200).json({
      success: true,
      message: `Status changed from ${currentStatus} to ${status}`,
      id: id,
      data: {
        previousStatus: currentStatus,
        newStatus: status,
        courseName: currentData.courseName,
        section: currentData.section,
        day: currentData.day,
        startTime: currentData.startTime
      }
    });
    
  } catch (error) {
    console.error('Error changing timetable entry status:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to change timetable entry status',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

/**
 * @route   GET /api/timetable/conflicts/check
 * @desc    Check for scheduling conflicts (preview before create/update)
 * @access  Public (will add authentication later)
 */
router.get('/conflicts/check', async (req, res) => {
  try {
    console.log('Checking for conflicts...');
    console.log('Query params:', req.query);
    
    const {
      teacherId,
      roomId,
      semester,
      section,
      batch,
      day,
      startTime,
      excludeId
    } = req.query;
    
    // Validation
    if (!semester || !section || !day || !startTime) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters: semester, section, day, and startTime are required'
      });
    }
    
    if (!isValidSemester(semester)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid semester. Must be between 1 and 8'
      });
    }
    
    if (!isValidDay(day)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid day. Must be one of: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday'
      });
    }
    
    // Prepare data for conflict check
    const conflictCheckData = {
      semester: parseInt(semester),
      section: section.toUpperCase(),
      batch: batch ? batch.toUpperCase() : null,
      day,
      startTime,
      teacherId: teacherId || null,
      roomId: roomId || null
    };
    
    // Check for conflicts
    const conflicts = await checkConflicts(conflictCheckData, excludeId, db);
    
    console.log(`Found ${conflicts.length} conflicts`);
    
    res.status(200).json({
      success: true,
      hasConflicts: conflicts.length > 0,
      conflictCount: conflicts.length,
      conflicts: conflicts,
      checkedFor: conflictCheckData
    });
    
  } catch (error) {
    console.error('Error checking conflicts:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check conflicts',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// ============================================================================
// HEALTH CHECK ROUTE
// ============================================================================

/**
 * @route   GET /api/timetable/health
 * @desc    Health check endpoint
 * @access  Public
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Timetable API is running',
    timestamp: new Date().toISOString()
  });
});

// ============================================================================
// EXPORT ROUTER
// ============================================================================

module.exports = router;
