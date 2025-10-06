const express = require('express');
const router = express.Router();
const { db } = require('../config/firebase.config');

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
        startTime: entry.startTime,
        endTime: entry.endTime,
        courseName: entry.courseName,
        courseType: entry.courseType,
        section: entry.section,
        batch: entry.batch || 'All',
        roomName: entry.roomName,
        semester: entry.semester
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
        startTime: entry.startTime,
        endTime: entry.endTime,
        courseName: entry.courseName,
        courseType: entry.courseType,
        section: entry.section,
        batch: entry.batch || 'All',
        teacherName: entry.teacherName || 'Not Assigned',
        semester: entry.semester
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
 * @route   GET /api/timetable/room/:roomId
 * @desc    Get room occupancy schedule
 * @access  Public (will add authentication later)
 * @params  roomId (ROOM-001, ROOM-002, etc.)
 */
router.get('/room/:roomId', async (req, res) => {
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
    const snapshot = await db.collection('timetable')
      .where('roomId', '==', roomId.toUpperCase())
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
      roomId: roomId.toUpperCase(),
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
