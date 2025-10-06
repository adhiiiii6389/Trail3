/**
 * ============================================================================
 * FIRESTORE DATA POPULATION SCRIPT
 * Timetable Management System - Complete Database Population from CSV
 * ============================================================================
 * 
 * This script populates all 9 Firestore collections with data from CSV files:
 * 1. users (admin, teachers, students)
 * 2. teachers (extended teacher info)
 * 3. students (sample students for each section/batch)
 * 4. courses (extracted from CSV)
 * 5. rooms (extracted from CSV locations)
 * 6. timetable (main data from CSV with periodNumber calculation)
 * 7. constraints (predefined timetable generation rules)
 * 8. audit_logs (track population as admin action)
 * 9. notifications (notify users of new timetable)
 * 
 * Run with: npm run populate:data
 * 
 * Author: Timetable System Team
 * Date: October 6, 2025
 * Version: 1.0.0
 * ============================================================================
 */

const { db, admin, getTimestamp, FieldValue } = require('../config/firebase.config');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

// ============================================================================
// HELPER FUNCTIONS - PERIOD NUMBER CALCULATION
// ============================================================================

/**
 * Calculate period number from day and start time
 * 
 * CRITICAL: Uses ACTUAL time slots from timetable:
 * - Period 1: 08:30-09:30
 * - Period 2: 09:30-10:30
 * - SHORT BREAK: 10:30-10:45 (NO CLASSES)
 * - Period 3: 10:45-11:45
 * - Period 4: 11:45-12:45
 * - LUNCH BREAK: 12:45-13:30 (NO CLASSES)
 * - Period 5: 13:30-14:30
 * - Period 6: 14:30-15:30
 * - Period 7: 15:30-16:30
 * 
 * Formula: periodNumber = (dayIndex * 7) + periodOfDay
 * 
 * @param {string} day - Day of the week (Monday-Saturday)
 * @param {string} startTime - Start time in HH:MM format
 * @returns {number|null} Period number (1-42) or null if invalid
 */
function calculatePeriodNumber(day, startTime) {
    const dayMap = {
        'Monday': 0,
        'Tuesday': 1,
        'Wednesday': 2,
        'Thursday': 3,
        'Friday': 4,
        'Saturday': 5
    };
    
    // ACTUAL time slots from the timetable
    const timeMap = {
        '08:30': 1,  // Period 1
        '09:30': 2,  // Period 2
        '10:45': 3,  // Period 3 (after 15-min break)
        '11:45': 4,  // Period 4
        '13:30': 5,  // Period 5 (after lunch)
        '14:30': 6,  // Period 6
        '15:30': 7   // Period 7
    };
    
    const dayIndex = dayMap[day];
    const periodOfDay = timeMap[startTime];
    
    if (dayIndex === undefined || periodOfDay === undefined) {
        console.warn(`⚠️  Invalid day/time: ${day} ${startTime}`);
        return null;
    }
    
    return (dayIndex * 7) + periodOfDay;
}

/**
 * Calculate duration in minutes between two times
 * @param {string} startTime - Start time in HH:MM format
 * @param {string} endTime - End time in HH:MM format
 * @returns {number} Duration in minutes
 */
function calculateDurationMinutes(startTime, endTime) {
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);
    
    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    
    return endMinutes - startMinutes;
}

/**
 * Validate period number is within valid range
 * @param {number} periodNumber - Period number to validate
 * @returns {boolean} True if valid
 */
function validatePeriodNumber(periodNumber) {
    return typeof periodNumber === 'number' &&
           Number.isInteger(periodNumber) &&
           periodNumber >= 1 &&
           periodNumber <= 42;
}

// ============================================================================
// CSV READING FUNCTIONS
// ============================================================================

/**
 * Read CSV file and return parsed data
 * The CSV file contains two sections:
 * - Lines 1-75: Pivot table format (we skip this)
 * - Lines 76-231: Normalized format with proper headers (we read this)
 * 
 * @param {string} filePath - Path to CSV file
 * @returns {Promise<Array>} Array of CSV rows
 */
function readCSV(filePath) {
    return new Promise((resolve, reject) => {
        const results = [];
        const fullPath = path.resolve(filePath);
        
        if (!fs.existsSync(fullPath)) {
            reject(new Error(`CSV file not found: ${fullPath}`));
            return;
        }
        
        // Read entire file and split by lines
        const fileContent = fs.readFileSync(fullPath, 'utf-8');
        const lines = fileContent.split('\n');
        
        // Find the line with "Semester,Section,Day" header (normalized data starts here)
        let normalizedStartIndex = -1;
        for (let i = 0; i < lines.length; i++) {
            if (lines[i].startsWith('Semester,Section,Day')) {
                normalizedStartIndex = i;
                break;
            }
        }
        
        if (normalizedStartIndex === -1) {
            reject(new Error('Could not find normalized data section in CSV (expected header: Semester,Section,Day)'));
            return;
        }
        
        console.log(`   📍 Found normalized data at line ${normalizedStartIndex + 1}`);
        
        // Join lines from normalized section onwards
        const normalizedContent = lines.slice(normalizedStartIndex).join('\n');
        
        // Parse normalized section with csv-parser
        const { Readable } = require('stream');
        const readable = Readable.from([normalizedContent]);
        
        readable
            .pipe(csv())
            .on('data', (data) => {
                // Only include rows with actual timetable data
                if (data.Semester && data.Semester.trim() !== '' && 
                    data.Section && data.Section.trim() !== '' && 
                    data.Day && data.Day.trim() !== '') {
                    results.push(data);
                }
            })
            .on('end', () => {
                console.log(`   📊 Parsed ${results.length} normalized rows`);
                resolve(results);
            })
            .on('error', (error) => reject(error));
    });
}

// ============================================================================
// DATA EXTRACTION FUNCTIONS
// ============================================================================

/**
 * Extract unique teachers from CSV data
 * @param {Array} csvData - Parsed CSV data
 * @returns {Array} Array of teacher objects
 */
function extractTeachersFromCSV(csvData) {
    const teacherMap = new Map();
    let facultyCodeCounter = 1;
    
    csvData.forEach(row => {
        const facultyName = row.FacultyName;
        
        // Skip NA entries and empty names
        if (!facultyName || facultyName === 'NA' || facultyName.trim() === '') {
            return;
        }
        
        if (!teacherMap.has(facultyName)) {
            // Generate email from name
            const email = facultyName
                .toLowerCase()
                .replace(/[^a-z0-9\s]/g, '')
                .replace(/\s+/g, '.')
                .substring(0, 30) + '@timetable-system.com';
            
            // Find all courses this teacher teaches
            const assignedCourses = [...new Set(
                csvData
                    .filter(r => r.FacultyName === facultyName && r.CourseCode && r.CourseCode !== 'NA')
                    .map(r => r.CourseCode)
            )];
            
            teacherMap.set(facultyName, {
                facultyCode: `FAC${String(facultyCodeCounter++).padStart(3, '0')}`,
                displayName: facultyName,
                email: email,
                department: 'Computer Science',
                qualification: 'M.Tech/Ph.D.',
                specialization: 'Computer Science and Engineering',
                assignedCourses: assignedCourses,
                maxWeeklyHours: 20,
                preferredTimeSlots: [],
                unavailableSlots: []
            });
        }
    });
    
    return Array.from(teacherMap.values());
}

/**
 * Extract unique courses from CSV data + add missing courses
 * @param {Array} csvData - Parsed CSV data
 * @returns {Array} Array of course objects
 */
function extractCoursesFromCSV(csvData) {
    const courseMap = new Map();
    
    // Extract courses from CSV
    csvData.forEach(row => {
        const courseCode = row.CourseCode;
        const courseName = row.CourseName;
        const classType = row.ClassType;
        
        // Skip NA entries
        if (!courseCode || courseCode === 'NA' || !courseName) {
            return;
        }
        
        // Create unique key for Theory vs Lab versions of same code
        // e.g., "23CSI502" (Theory) vs "23CSI502 Lab" (Lab)
        const key = courseName.includes('Lab') ? `${courseCode}_Lab` : courseCode;
        
        if (!courseMap.has(key)) {
            // Determine course type
            let courseType = 'Theory';
            let requiredRoomType = 'Classroom';
            let isElective = false;
            let electiveGroup = null;
            let actualCourseCode = courseCode;
            
            if (classType === 'Lab' || courseName.includes('Lab')) {
                courseType = 'Lab';
                requiredRoomType = 'Lab';
            } else if (classType === 'Activity') {
                courseType = 'Activity';
                requiredRoomType = 'Any';
            } else if (courseName.includes('DVT') || courseName.includes('React')) {
                isElective = true;
                electiveGroup = '5-elective-tech';
            }
            
            // Count hours per week (count occurrences in CSV)
            const occurrences = csvData.filter(r => 
                r.CourseCode === courseCode && r.CourseName === courseName
            ).length;
            const hoursPerWeek = Math.min(occurrences, 20); // Cap at reasonable value
            
            // Determine credits based on course type
            let credits = 3;
            if (courseType === 'Lab') credits = 2;
            else if (courseType === 'Activity') credits = 0;
            
            // Get semester from first occurrence
            const semester = parseInt(csvData.find(r => r.CourseCode === courseCode)?.Semester) || 5;
            
            courseMap.set(key, {
                courseCode: actualCourseCode,
                courseName: courseName,
                courseType: courseType,
                semester: semester,
                credits: credits,
                hoursPerWeek: hoursPerWeek,
                requiredRoomType: requiredRoomType,
                isElective: isElective,
                electiveGroup: electiveGroup,
                assignedTeachers: [],
                syllabusUrl: null,
                isActive: true
            });
        }
    });
    
    // Add missing mandatory courses (PE, Yoga, NSS, IKS)
    const mandatoryCourses = [
        {
            courseCode: 'HRD001',
            courseName: 'HRD',
            courseType: 'Activity',
            semester: 5,
            credits: 0,
            hoursPerWeek: 2,
            requiredRoomType: 'Classroom',
            isElective: false,
            electiveGroup: null,
            assignedTeachers: [],
            syllabusUrl: null,
            isActive: true
        },
        {
            courseCode: 'PBL001',
            courseName: 'PBL/ABL',
            courseType: 'Activity',
            semester: 5,
            credits: 1,
            hoursPerWeek: 6,
            requiredRoomType: 'Any',
            isElective: false,
            electiveGroup: null,
            assignedTeachers: [],
            syllabusUrl: null,
            isActive: true
        },
        {
            courseCode: 'LIB001',
            courseName: 'Library',
            courseType: 'Activity',
            semester: 5,
            credits: 0,
            hoursPerWeek: 1,
            requiredRoomType: 'Library',
            isElective: false,
            electiveGroup: null,
            assignedTeachers: [],
            syllabusUrl: null,
            isActive: true
        },
        {
            courseCode: 'SPT001',
            courseName: 'Sports/Cultural/Technical Activities',
            courseType: 'Activity',
            semester: 5,
            credits: 0,
            hoursPerWeek: 3,
            requiredRoomType: 'Any',
            isElective: false,
            electiveGroup: null,
            assignedTeachers: [],
            syllabusUrl: null,
            isActive: true
        },
        {
            courseCode: '23PASN01',
            courseName: 'Physical Education (PE)',
            courseType: 'Activity',
            semester: 5,
            credits: 0,
            hoursPerWeek: 1,
            requiredRoomType: 'Ground',
            isElective: false,
            electiveGroup: null,
            assignedTeachers: [],
            syllabusUrl: null,
            isActive: true
        },
        {
            courseCode: '23YOGN02',
            courseName: 'Yoga',
            courseType: 'Activity',
            semester: 5,
            credits: 0,
            hoursPerWeek: 1,
            requiredRoomType: 'Any',
            isElective: false,
            electiveGroup: null,
            assignedTeachers: [],
            syllabusUrl: null,
            isActive: true
        },
        {
            courseCode: '23NSSN03',
            courseName: 'NSS (National Service Scheme)',
            courseType: 'Activity',
            semester: 5,
            credits: 0,
            hoursPerWeek: 1,
            requiredRoomType: 'Any',
            isElective: false,
            electiveGroup: null,
            assignedTeachers: [],
            syllabusUrl: null,
            isActive: true
        },
        {
            courseCode: '23IKSN05',
            courseName: 'Indian Knowledge Systems (IKS)',
            courseType: 'Activity',
            semester: 5,
            credits: 0,
            hoursPerWeek: 1,
            requiredRoomType: 'Classroom',
            isElective: false,
            electiveGroup: null,
            assignedTeachers: [],
            syllabusUrl: null,
            isActive: true
        }
    ];
    
    // Add mandatory courses if not already in map
    mandatoryCourses.forEach(course => {
        if (!courseMap.has(course.courseCode)) {
            courseMap.set(course.courseCode, course);
        }
    });
    
    return Array.from(courseMap.values());
}

/**
 * Extract unique rooms from CSV data with normalization
 * @param {Array} csvData - Parsed CSV data
 * @returns {Array} Array of room objects
 */
function extractRoomsFromCSV(csvData) {
    const roomMap = new Map();
    let roomCodeCounter = 1;
    
    // Normalization function to handle inconsistent naming
    const normalizeRoomName = (location) => {
        // Fix capitalization: "ford" → "Ford"
        location = location.replace(/Bellmen ford/g, 'Bellmen Ford');
        
        // Normalize numbering: "Lab - 2" → "Lab - 02", "Lab - 3" → "Lab - 03"
        location = location.replace(/Lab - (\d)$/g, (match, num) => {
            return num.length === 1 ? `Lab - 0${num}` : match;
        });
        
        // Handle special case: "Alan Turing Lab - 1 & 3" → "Alan Turing Lab - 01"
        location = location.replace(/Lab - 1 & 3/g, 'Lab - 01');
        
        return location;
    };
    
    csvData.forEach(row => {
        let location = row.Location;
        
        // Skip NA entries and empty locations
        if (!location || location === 'NA' || location.trim() === '') {
            return;
        }
        
        // Normalize the room name
        location = normalizeRoomName(location);
        
        if (!roomMap.has(location)) {
            // Determine room type
            let roomType = 'Classroom';
            let capacity = 70;
            let equipment = ['Projector', 'Whiteboard'];
            let allowedCourseTypes = ['Theory', 'Elective'];
            
            if (location.toLowerCase().includes('lab')) {
                roomType = 'Lab';
                capacity = 30;
                equipment = ['Computers', 'Projector', 'Whiteboard', 'AC'];
                allowedCourseTypes = ['Lab'];
            } else if (location.toLowerCase().includes('classroom')) {
                roomType = 'Classroom';
                capacity = 70;
                equipment = ['Projector', 'Whiteboard', 'AC', 'Smart Board'];
                allowedCourseTypes = ['Theory', 'Elective'];
            } else {
                roomType = 'Activity';
                capacity = 100;
                equipment = ['Projector'];
                allowedCourseTypes = ['Activity', 'Theory', 'Lab'];
            }
            
            // Generate room code
            const roomCode = `ROOM-${String(roomCodeCounter++).padStart(3, '0')}`;
            
            // Extract building and floor info
            let building = 'Main Block';
            let floor = 2;
            
            if (location.includes('207')) {
                floor = 2;
            } else if (location.includes('301') || location.includes('302')) {
                floor = 3;
            } else if (location.match(/Lab.*0[1-3]/)) {
                // Labs numbered 01-03 are on ground floor
                floor = 0;
            } else if (location.match(/Lab.*[1-3]$/)) {
                // Labs numbered 1-3 are on first floor
                floor = 1;
            }
            
            roomMap.set(location, {
                roomCode: roomCode,
                roomName: location,
                roomType: roomType,
                building: building,
                floor: floor,
                capacity: capacity,
                equipment: equipment,
                allowedCourseTypes: allowedCourseTypes,
                isAvailable: true
            });
        }
    });
    
    return Array.from(roomMap.values());
}

/**
 * Generate sample students for each section and batch
 * @param {Array<string>} sections - Array of section names
 * @param {number} batchesPerSection - Number of batches per section
 * @param {number} semester - Semester number
 * @returns {Array} Array of student objects
 */
function generateStudents(sections, batchesPerSection, semester = 5) {
    const students = [];
    const academicYear = '2024-2025';
    
    sections.forEach(section => {
        for (let batchNum = 1; batchNum <= batchesPerSection; batchNum++) {
            const batch = `${section}${batchNum}`;
            
            // Generate 25 students per batch
            for (let studentNum = 1; studentNum <= 25; studentNum++) {
                const rollNumber = `${semester}${section}${String(batchNum).padStart(2, '0')}${String(studentNum).padStart(2, '0')}`;
                const email = `${rollNumber.toLowerCase()}@student.timetable-system.com`;
                
                students.push({
                    rollNumber: rollNumber,
                    email: email,
                    displayName: `Student ${rollNumber}`,
                    semester: semester,
                    section: section,
                    batch: batch,
                    academicYear: academicYear,
                    enrolledCourses: []
                });
            }
        }
    });
    
    return students;
}

/**
 * Create predefined constraints for timetable generation
 * @returns {Array} Array of constraint objects
 */
function createConstraints() {
    const constraints = [];
    
    // HARD CONSTRAINTS
    constraints.push({
        constraintType: 'Hard',
        category: 'Teacher',
        name: 'No teacher double-booking',
        description: 'A teacher cannot be assigned to two classes at the same time (same periodNumber)',
        priority: 10,
        isActive: true,
        parameters: { checkField: 'teacherId' }
    });
    
    constraints.push({
        constraintType: 'Hard',
        category: 'Room',
        name: 'No room double-booking',
        description: 'A room cannot host two classes at the same time (same periodNumber)',
        priority: 10,
        isActive: true,
        parameters: { checkField: 'roomId' }
    });
    
    constraints.push({
        constraintType: 'Hard',
        category: 'Student',
        name: 'No student section/batch double-booking',
        description: 'A student section or batch cannot have two classes at the same time (same periodNumber)',
        priority: 10,
        isActive: true,
        parameters: { checkFields: ['semester', 'section', 'batch'] }
    });
    
    constraints.push({
        constraintType: 'Hard',
        category: 'Room',
        name: 'Lab courses in lab rooms only',
        description: 'Lab courses must be scheduled in rooms with roomType="Lab"',
        priority: 9,
        isActive: true,
        parameters: { courseType: 'Lab', requiredRoomType: 'Lab' }
    });
    
    constraints.push({
        constraintType: 'Hard',
        category: 'Room',
        name: 'Theory courses in classrooms',
        description: 'Theory courses should be scheduled in rooms with roomType="Classroom"',
        priority: 8,
        isActive: true,
        parameters: { courseType: 'Theory', requiredRoomType: 'Classroom' }
    });
    
    constraints.push({
        constraintType: 'Hard',
        category: 'Time',
        name: 'No classes during short break',
        description: 'No classes between 10:30-10:45 (short break between periods 2 and 3)',
        priority: 10,
        isActive: true,
        parameters: { breakStart: '10:30', breakEnd: '10:45' }
    });
    
    constraints.push({
        constraintType: 'Hard',
        category: 'Time',
        name: 'No classes during lunch break',
        description: 'No classes between 12:45-13:30 (lunch break between periods 4 and 5)',
        priority: 10,
        isActive: true,
        parameters: { breakStart: '12:45', breakEnd: '13:30' }
    });
    
    constraints.push({
        constraintType: 'Hard',
        category: 'Student',
        name: 'Electives at same time for all sections',
        description: 'Elective courses must be scheduled at the same time slot (day + periodNumber) for all sections',
        priority: 9,
        isActive: true,
        parameters: { courseType: 'Elective' }
    });
    
    constraints.push({
        constraintType: 'Hard',
        category: 'Student',
        name: 'Different batches can have simultaneous labs',
        description: 'Within a section, different batches CAN have labs at the same time if they are different courses with different teachers and rooms',
        priority: 8,
        isActive: true,
        parameters: { allowSimultaneous: true, requireDifferent: ['courseId', 'teacherId', 'roomId'] }
    });
    
    constraints.push({
        constraintType: 'Hard',
        category: 'Time',
        name: 'Lab sessions are 2 consecutive hours',
        description: 'Lab classes typically span 2 consecutive periods (120 minutes)',
        priority: 9,
        isActive: true,
        parameters: { courseType: 'Lab', durationMinutes: 120 }
    });
    
    constraints.push({
        constraintType: 'Hard',
        category: 'Time',
        name: 'HRD activity timings by section',
        description: 'HRD activities have specific timing allocations per section: A-Mon 08:30-10:30, B-Mon 10:45-12:45, C-Tue 13:30-15:30',
        priority: 10,
        isActive: true,
        parameters: {
            courseName: 'HRD',
            timings: {
                'A': { day: 'Monday', periods: [1, 2] },
                'B': { day: 'Monday', periods: [3, 4] },
                'C': { day: 'Tuesday', periods: [5, 6] }
            }
        }
    });
    
    constraints.push({
        constraintType: 'Hard',
        category: 'Time',
        name: 'Saturday PBL/ABL all-day',
        description: 'Saturday PBL/ABL activities occupy entire day (periods 36-42)',
        priority: 10,
        isActive: true,
        parameters: { courseName: 'PBL/ABL', day: 'Saturday', periods: [36, 37, 38, 39, 40, 41, 42] }
    });
    
    constraints.push({
        constraintType: 'Hard',
        category: 'Time',
        name: 'Wednesday afternoon activities',
        description: 'Sports/Cultural/Technical activities on Wednesday 13:30-16:30 (periods 5-7) for all sections',
        priority: 10,
        isActive: true,
        parameters: { day: 'Wednesday', periods: [19, 20, 21], activityType: 'Sports/Cultural' }
    });
    
    constraints.push({
        constraintType: 'Hard',
        category: 'Course',
        name: 'Weekly hour requirements',
        description: 'Each course must meet its weekly hour requirements (hoursPerWeek field)',
        priority: 9,
        isActive: true,
        parameters: { checkField: 'hoursPerWeek' }
    });
    
    // SOFT CONSTRAINTS
    constraints.push({
        constraintType: 'Soft',
        category: 'Teacher',
        name: 'Minimize teacher idle time',
        description: 'Teachers should have consecutive teaching periods with minimal gaps',
        priority: 7,
        isActive: true,
        parameters: { preferConsecutive: true, maxGap: 1 }
    });
    
    constraints.push({
        constraintType: 'Soft',
        category: 'Student',
        name: 'Spread classes evenly across week',
        description: 'Classes should be distributed evenly across the week (avoid clustering on specific days)',
        priority: 6,
        isActive: true,
        parameters: { balanceByDay: true }
    });
    
    constraints.push({
        constraintType: 'Soft',
        category: 'Student',
        name: 'Limit consecutive theory classes',
        description: 'Students should not have more than 3 consecutive theory classes',
        priority: 7,
        isActive: true,
        parameters: { maxConsecutive: 3, courseType: 'Theory' }
    });
    
    constraints.push({
        constraintType: 'Soft',
        category: 'Time',
        name: 'Labs preferably in morning or afternoon blocks',
        description: 'Lab sessions should be scheduled in morning (periods 1-4) or afternoon (periods 5-7) blocks',
        priority: 6,
        isActive: true,
        parameters: { courseType: 'Lab', preferredPeriods: [1, 2, 3, 4, 5, 6, 7] }
    });
    
    constraints.push({
        constraintType: 'Soft',
        category: 'Course',
        name: 'Same course not on consecutive days',
        description: 'Same course should not be scheduled on consecutive days (better retention)',
        priority: 5,
        isActive: true,
        parameters: { minDayGap: 1 }
    });
    
    constraints.push({
        constraintType: 'Soft',
        category: 'Course',
        name: 'Theory before labs for same course',
        description: 'Theory classes should be scheduled before lab sessions for the same course (learning sequence)',
        priority: 6,
        isActive: true,
        parameters: { theoryFirst: true }
    });
    
    constraints.push({
        constraintType: 'Soft',
        category: 'Room',
        name: 'Minimize room changes for same section',
        description: 'A section should have minimal room changes within the same day',
        priority: 5,
        isActive: true,
        parameters: { minimizeChanges: true, scope: 'day' }
    });
    
    constraints.push({
        constraintType: 'Soft',
        category: 'Time',
        name: 'Balance load across days',
        description: 'Avoid heavy Monday and light Friday schedules; distribute load evenly',
        priority: 6,
        isActive: true,
        parameters: { targetPeriodsPerDay: 6, variance: 1 }
    });
    
    constraints.push({
        constraintType: 'Soft',
        category: 'Time',
        name: 'Library periods at end of day',
        description: 'Library periods should be scheduled in the last period (period 7)',
        priority: 7,
        isActive: true,
        parameters: { courseName: 'Library', preferredPeriod: 7 }
    });
    
    constraints.push({
        constraintType: 'Soft',
        category: 'Teacher',
        name: 'Popular teachers distributed across days',
        description: 'Teachers with high teaching load should be distributed across different days',
        priority: 5,
        isActive: true,
        parameters: { maxPeriodsPerDay: 4 }
    });
    
    return constraints;
}

// ============================================================================
// DATABASE POPULATION FUNCTIONS
// ============================================================================

/**
 * Populate users collection
 * @param {FirebaseFirestore.Firestore} db - Firestore instance
 * @param {Array} teachers - Array of teacher objects
 * @param {Array} students - Array of student objects
 * @returns {Promise<Object>} Mapping of email to userId
 */
async function populateUsers(db, teachers, students) {
    const userIdMap = {};
    let batch = db.batch();
    let batchCount = 0;
    let totalCount = 0;
    
    // Create admin user
    const adminRef = db.collection('users').doc();
    const adminData = {
        userId: adminRef.id,
        email: 'admin@timetable-system.com',
        role: 'admin',
        displayName: 'System Administrator',
        phone: '+91-9876543210',
        isActive: true,
        createdAt: getTimestamp(),
        updatedAt: getTimestamp(),
        lastLogin: null
    };
    batch.set(adminRef, adminData);
    userIdMap[adminData.email] = adminRef.id;
    batchCount++;
    totalCount++;
    
    // Create teacher users
    for (const teacher of teachers) {
        if (batchCount >= 500) {
            await batch.commit();
            batch = db.batch();
            batchCount = 0;
        }
        
        const userRef = db.collection('users').doc();
        const userData = {
            userId: userRef.id,
            email: teacher.email,
            role: 'teacher',
            displayName: teacher.displayName,
            phone: null,
            isActive: true,
            createdAt: getTimestamp(),
            updatedAt: getTimestamp(),
            lastLogin: null
        };
        batch.set(userRef, userData);
        userIdMap[teacher.email] = userRef.id;
        batchCount++;
        totalCount++;
    }
    
    // Create student users
    for (const student of students) {
        if (batchCount >= 500) {
            await batch.commit();
            batch = db.batch();
            batchCount = 0;
        }
        
        const userRef = db.collection('users').doc();
        const userData = {
            userId: userRef.id,
            email: student.email,
            role: 'student',
            displayName: student.displayName,
            phone: null,
            isActive: true,
            createdAt: getTimestamp(),
            updatedAt: getTimestamp(),
            lastLogin: null
        };
        batch.set(userRef, userData);
        userIdMap[student.email] = userRef.id;
        batchCount++;
        totalCount++;
    }
    
    // Commit final batch
    if (batchCount > 0) {
        await batch.commit();
    }
    
    return userIdMap;
}

/**
 * Populate teachers collection
 * @param {FirebaseFirestore.Firestore} db - Firestore instance
 * @param {Array} teachers - Array of teacher objects
 * @param {Object} userIdMap - Mapping of email to userId
 * @returns {Promise<Object>} Mapping of teacher name to teacherId
 */
async function populateTeachers(db, teachers, userIdMap) {
    const teacherIdMap = {};
    let batch = db.batch();
    let batchCount = 0;
    
    for (const teacher of teachers) {
        if (batchCount >= 500) {
            await batch.commit();
            batch = db.batch();
            batchCount = 0;
        }
        
        const teacherId = userIdMap[teacher.email];
        const teacherRef = db.collection('teachers').doc(teacherId);
        
        const teacherData = {
            teacherId: teacherId,
            facultyCode: teacher.facultyCode,
            department: teacher.department,
            qualification: teacher.qualification,
            specialization: teacher.specialization,
            assignedCourses: teacher.assignedCourses,
            maxWeeklyHours: teacher.maxWeeklyHours,
            preferredTimeSlots: teacher.preferredTimeSlots,
            unavailableSlots: teacher.unavailableSlots
        };
        
        batch.set(teacherRef, teacherData);
        teacherIdMap[teacher.displayName] = teacherId;
        batchCount++;
    }
    
    // Commit final batch
    if (batchCount > 0) {
        await batch.commit();
    }
    
    return teacherIdMap;
}

/**
 * Populate students collection
 * @param {FirebaseFirestore.Firestore} db - Firestore instance
 * @param {Array} students - Array of student objects
 * @param {Object} userIdMap - Mapping of email to userId
 * @returns {Promise<Object>} Mapping of rollNumber to studentId
 */
async function populateStudents(db, students, userIdMap) {
    const studentIdMap = {};
    let batch = db.batch();
    let batchCount = 0;
    
    for (const student of students) {
        if (batchCount >= 500) {
            await batch.commit();
            batch = db.batch();
            batchCount = 0;
        }
        
        const studentId = userIdMap[student.email];
        const studentRef = db.collection('students').doc(studentId);
        
        const studentData = {
            studentId: studentId,
            rollNumber: student.rollNumber,
            semester: student.semester,
            section: student.section,
            batch: student.batch,
            academicYear: student.academicYear,
            enrolledCourses: student.enrolledCourses
        };
        
        batch.set(studentRef, studentData);
        studentIdMap[student.rollNumber] = studentId;
        batchCount++;
    }
    
    // Commit final batch
    if (batchCount > 0) {
        await batch.commit();
    }
    
    return studentIdMap;
}

/**
 * Populate courses collection
 * @param {FirebaseFirestore.Firestore} db - Firestore instance
 * @param {Array} courses - Array of course objects
 * @returns {Promise<Object>} Mapping of courseCode to courseId
 */
async function populateCourses(db, courses) {
    const courseIdMap = {};
    let batch = db.batch();
    let batchCount = 0;
    
    for (const course of courses) {
        if (batchCount >= 500) {
            await batch.commit();
            batch = db.batch();
            batchCount = 0;
        }
        
        const courseRef = db.collection('courses').doc();
        const courseData = {
            courseId: courseRef.id,
            ...course
        };
        
        batch.set(courseRef, courseData);
        courseIdMap[course.courseCode] = courseRef.id;
        batchCount++;
    }
    
    // Commit final batch
    if (batchCount > 0) {
        await batch.commit();
    }
    
    return courseIdMap;
}

/**
 * Populate rooms collection
 * @param {FirebaseFirestore.Firestore} db - Firestore instance
 * @param {Array} rooms - Array of room objects
 * @returns {Promise<Object>} Mapping of roomName to roomId
 */
async function populateRooms(db, rooms) {
    const roomIdMap = {};
    let batch = db.batch();
    let batchCount = 0;
    
    for (const room of rooms) {
        if (batchCount >= 500) {
            await batch.commit();
            batch = db.batch();
            batchCount = 0;
        }
        
        const roomRef = db.collection('rooms').doc();
        const roomData = {
            roomId: roomRef.id,
            ...room
        };
        
        batch.set(roomRef, roomData);
        roomIdMap[room.roomName] = roomRef.id;
        batchCount++;
    }
    
    // Commit final batch
    if (batchCount > 0) {
        await batch.commit();
    }
    
    return roomIdMap;
}

/**
 * Populate timetable collection
 * @param {FirebaseFirestore.Firestore} db - Firestore instance
 * @param {Array} csvData - Parsed CSV data
 * @param {Object} courseIdMap - Mapping of courseCode to courseId
 * @param {Object} teacherIdMap - Mapping of teacher name to teacherId
 * @param {Object} roomIdMap - Mapping of room name to roomId
 * @param {string} adminUserId - Admin user ID for audit fields
 * @returns {Promise<number>} Count of entries created
 */
async function populateTimetable(db, csvData, courseIdMap, teacherIdMap, roomIdMap, adminUserId) {
    let batch = db.batch();
    let batchCount = 0;
    let totalCount = 0;
    let skippedCount = 0;
    let errorCount = 0;
    
    // Normalization function (must match extractRoomsFromCSV)
    const normalizeRoomName = (location) => {
        if (!location) return location;
        location = location.replace(/Bellmen ford/g, 'Bellmen Ford');
        location = location.replace(/Lab - (\d)$/g, (match, num) => {
            return num.length === 1 ? `Lab - 0${num}` : match;
        });
        // Handle special case: "Alan Turing Lab - 1 & 3" → "Alan Turing Lab - 01"
        location = location.replace(/Lab - 1 & 3/g, 'Lab - 01');
        return location;
    };
    
    // Create courseId map for activities (HRD, PBL/ABL, Library, Sports)
    const activityCourseMap = {
        'HRD': 'HRD001',
        'PBL/ABL': 'PBL001',
        'Library': 'LIB001',
        'Sports/Cultural/Technical Activities': 'SPT001'
    };
    
    for (let i = 0; i < csvData.length; i++) {
        const row = csvData[i];
        
        try {
            // Calculate period number
            const periodNumber = calculatePeriodNumber(row.Day, row.StartTime);
            
            if (periodNumber === null) {
                console.warn(`⚠️  Skipping row ${i + 1}: Invalid day/time - ${row.Day} ${row.StartTime}`);
                skippedCount++;
                continue;
            }
            
            // Calculate duration
            const durationMinutes = calculateDurationMinutes(row.StartTime, row.EndTime);
            
            // Handle batch field
            let batch_value = null;
            if (row.Batch && row.Batch !== 'All') {
                batch_value = row.Batch;
            }
            
            // Get course ID - handle both regular courses and activities
            let courseId = null;
            let courseName = row.CourseName || 'N/A';
            if (row.CourseCode && row.CourseCode !== 'NA') {
                // Check if it's a lab course
                const isLab = row.CourseName.includes('Lab');
                const mapKey = isLab ? `${row.CourseCode}_Lab` : row.CourseCode;
                
                courseId = courseIdMap[mapKey] || courseIdMap[row.CourseCode];
                if (!courseId) {
                    console.warn(`⚠️  Course not found: ${row.CourseCode} (${row.CourseName}) - row ${i + 1}`);
                }
            } else if (row.CourseName && row.CourseName !== 'NA') {
                // It's an activity - map to activity course
                const activityCode = activityCourseMap[row.CourseName];
                if (activityCode) {
                    courseId = courseIdMap[activityCode];
                }
            }
            
            // Get teacher ID
            let teacherId = null;
            let teacherName = 'N/A';
            if (row.FacultyName && row.FacultyName !== 'NA') {
                teacherId = teacherIdMap[row.FacultyName];
                teacherName = row.FacultyName;
                if (!teacherId) {
                    console.warn(`⚠️  Teacher not found: ${row.FacultyName} (row ${i + 1})`);
                }
            }
            
            // Get room ID - normalize name first
            let roomId = null;
            let roomName = row.Location || 'N/A';
            let roomType = 'Classroom';
            if (row.Location && row.Location !== 'NA') {
                const normalizedLocation = normalizeRoomName(row.Location);
                roomId = roomIdMap[normalizedLocation];
                roomName = normalizedLocation;
                
                if (!roomId) {
                    console.warn(`⚠️  Room not found: "${row.Location}" (normalized: "${normalizedLocation}") - row ${i + 1}`);
                }
                
                // Determine room type from location
                if (normalizedLocation.toLowerCase().includes('lab')) {
                    roomType = 'Lab';
                } else if (normalizedLocation.toLowerCase().includes('classroom')) {
                    roomType = 'Classroom';
                } else {
                    roomType = 'Activity';
                }
            }
            
            // Create timetable entry
            if (batchCount >= 500) {
                await batch.commit();
                batch = db.batch();
                batchCount = 0;
            }
            
            const timetableRef = db.collection('timetable').doc();
            const timetableData = {
                timetableId: timetableRef.id,
                semester: parseInt(row.Semester),
                section: row.Section,
                batch: batch_value,
                day: row.Day,
                periodNumber: periodNumber,
                startTime: row.StartTime,
                endTime: row.EndTime,
                durationMinutes: durationMinutes,
                courseId: courseId,
                courseName: courseName,
                courseType: row.ClassType || 'Theory',
                teacherId: teacherId,
                teacherName: teacherName,
                roomId: roomId,
                roomName: roomName,
                roomType: roomType,
                status: 'Published',
                academicYear: '2024-2025',
                generatedBy: adminUserId,
                generatedAt: getTimestamp(),
                lastModifiedBy: adminUserId,
                lastModifiedAt: getTimestamp()
            };
            
            batch.set(timetableRef, timetableData);
            batchCount++;
            totalCount++;
            
            // Log progress every 50 entries
            if (totalCount % 50 === 0) {
                console.log(`   📊 Processed ${totalCount}/${csvData.length} entries...`);
            }
            
        } catch (error) {
            console.error(`❌ Error processing row ${i + 1}:`, error.message);
            errorCount++;
        }
    }
    
    // Commit final batch
    if (batchCount > 0) {
        await batch.commit();
    }
    
    console.log(`\n   📈 Timetable Population Summary:`);
    console.log(`      ✅ Successfully created: ${totalCount}`);
    console.log(`      ⚠️  Skipped (invalid data): ${skippedCount}`);
    console.log(`      ❌ Errors: ${errorCount}`);
    
    return totalCount;
}

/**
 * Populate constraints collection
 * @param {FirebaseFirestore.Firestore} db - Firestore instance
 * @param {Array} constraints - Array of constraint objects
 * @returns {Promise<number>} Count of constraints created
 */
async function populateConstraints(db, constraints) {
    let batch = db.batch();
    let batchCount = 0;
    
    for (const constraint of constraints) {
        if (batchCount >= 500) {
            await batch.commit();
            batch = db.batch();
            batchCount = 0;
        }
        
        const constraintRef = db.collection('constraints').doc();
        const constraintData = {
            constraintId: constraintRef.id,
            ...constraint
        };
        
        batch.set(constraintRef, constraintData);
        batchCount++;
    }
    
    // Commit final batch
    if (batchCount > 0) {
        await batch.commit();
    }
    
    return constraints.length;
}

/**
 * Create audit log entry for database population
 * @param {FirebaseFirestore.Firestore} db - Firestore instance
 * @param {string} adminUserId - Admin user ID
 * @param {Object} stats - Population statistics
 */
async function createAuditLog(db, adminUserId, stats) {
    const logRef = db.collection('audit_logs').doc();
    const logData = {
        logId: logRef.id,
        action: 'Generate',
        entityType: 'Database',
        entityId: 'initial-population',
        performedBy: adminUserId,
        performedAt: getTimestamp(),
        changes: {
            operation: 'Initial database population from CSV',
            statistics: stats
        },
        ipAddress: 'localhost'
    };
    
    await logRef.set(logData);
}

// ============================================================================
// MAIN EXECUTION FUNCTION
// ============================================================================

async function main() {
    console.log('\n' + '='.repeat(80));
    console.log('🚀 FIRESTORE DATABASE POPULATION');
    console.log('   Timetable Management System - Initial Data Load');
    console.log('='.repeat(80) + '\n');
    
    try {
        // Step 1: Read CSV
        console.log('📖 Step 1: Reading CSV file...');
        const csvFilePath = 'data/timetable-raw.csv';
        const csvData = await readCSV(csvFilePath);
        console.log(`✅ Successfully read ${csvData.length} timetable entries\n`);
        
        // Step 2: Extract entities
        console.log('🔍 Step 2: Extracting entities from CSV...');
        const teachers = extractTeachersFromCSV(csvData);
        const courses = extractCoursesFromCSV(csvData);
        const rooms = extractRoomsFromCSV(csvData);
        const students = generateStudents(['A', 'B', 'C'], 3, 5);
        const constraints = createConstraints();
        
        console.log(`✅ Extracted:`);
        console.log(`   - ${teachers.length} teachers`);
        console.log(`   - ${courses.length} courses`);
        console.log(`   - ${rooms.length} rooms`);
        console.log(`   - ${students.length} students`);
        console.log(`   - ${constraints.length} constraints\n`);
        
        // Step 3: Display sample period calculation
        console.log('🔢 Step 3: Verifying period number calculation...');
        const sampleEntries = [
            { day: 'Monday', time: '08:30', expected: 1 },
            { day: 'Monday', time: '09:30', expected: 2 },
            { day: 'Monday', time: '10:45', expected: 3 },
            { day: 'Wednesday', time: '09:30', expected: 16 },
            { day: 'Saturday', time: '08:30', expected: 36 }
        ];
        
        console.log('   Sample calculations:');
        sampleEntries.forEach(sample => {
            const result = calculatePeriodNumber(sample.day, sample.time);
            const status = result === sample.expected ? '✅' : '❌';
            console.log(`   ${status} ${sample.day} ${sample.time} → Period ${result} (expected: ${sample.expected})`);
        });
        console.log();
        
        // Step 4: Populate database
        console.log('💾 Step 4: Populating Firestore collections...\n');
        
        console.log('1️⃣  Creating users (admin + teachers + students)...');
        const userIdMap = await populateUsers(db, teachers, students);
        const adminUserId = userIdMap['admin@timetable-system.com'];
        console.log(`✅ Created ${Object.keys(userIdMap).length} users\n`);
        
        console.log('2️⃣  Creating teachers...');
        const teacherIdMap = await populateTeachers(db, teachers, userIdMap);
        console.log(`✅ Created ${Object.keys(teacherIdMap).length} teachers\n`);
        
        console.log('3️⃣  Creating students...');
        const studentIdMap = await populateStudents(db, students, userIdMap);
        console.log(`✅ Created ${Object.keys(studentIdMap).length} students\n`);
        
        console.log('4️⃣  Creating courses...');
        const courseIdMap = await populateCourses(db, courses);
        console.log(`✅ Created ${Object.keys(courseIdMap).length} courses\n`);
        
        console.log('5️⃣  Creating rooms...');
        const roomIdMap = await populateRooms(db, rooms);
        console.log(`✅ Created ${Object.keys(roomIdMap).length} rooms\n`);
        
        console.log('6️⃣  Creating timetable entries...');
        const entryCount = await populateTimetable(db, csvData, courseIdMap, teacherIdMap, roomIdMap, adminUserId);
        console.log(`✅ Created ${entryCount} timetable entries\n`);
        
        console.log('7️⃣  Creating constraints...');
        const constraintCount = await populateConstraints(db, constraints);
        console.log(`✅ Created ${constraintCount} constraints\n`);
        
        // Step 5: Create audit log
        console.log('8️⃣  Creating audit log...');
        const stats = {
            users: Object.keys(userIdMap).length,
            teachers: Object.keys(teacherIdMap).length,
            students: Object.keys(studentIdMap).length,
            courses: Object.keys(courseIdMap).length,
            rooms: Object.keys(roomIdMap).length,
            timetableEntries: entryCount,
            constraints: constraintCount
        };
        await createAuditLog(db, adminUserId, stats);
        console.log(`✅ Created audit log entry\n`);
        
        // Step 6: Summary
        console.log('='.repeat(80));
        console.log('🎉 DATABASE POPULATION COMPLETE!');
        console.log('='.repeat(80));
        console.log('\n📊 Final Summary:');
        console.log(`   👥 Users: ${stats.users} (1 admin, ${teachers.length} teachers, ${students.length} students)`);
        console.log(`   👨‍🏫 Teachers: ${stats.teachers}`);
        console.log(`   👨‍🎓 Students: ${stats.students}`);
        console.log(`   📚 Courses: ${stats.courses}`);
        console.log(`   🏫 Rooms: ${stats.rooms}`);
        console.log(`   📅 Timetable Entries: ${stats.timetableEntries}`);
        console.log(`   ⚖️  Constraints: ${stats.constraints}`);
        console.log('\n✅ You can now view the data in Firebase Console:');
        console.log('   🔗 https://console.firebase.google.com/project/timgen3-363a9/firestore\n');
        
        console.log('📝 Next Steps:');
        console.log('   1. Verify data in Firebase Console');
        console.log('   2. Create required Firestore indexes');
        console.log('   3. Set up security rules');
        console.log('   4. Test timetable queries');
        console.log('\n');
        
        process.exit(0);
        
    } catch (error) {
        console.error('\n' + '='.repeat(80));
        console.error('❌ ERROR DURING DATABASE POPULATION');
        console.error('='.repeat(80));
        console.error(`\n${error.message}`);
        console.error('\nStack trace:');
        console.error(error.stack);
        console.error('\n');
        process.exit(1);
    }
}

// ============================================================================
// EXPORTS (for use in other scripts)
// ============================================================================

module.exports = {
    // Helper functions
    calculatePeriodNumber,
    calculateDurationMinutes,
    validatePeriodNumber,
    
    // Data extraction functions
    extractTeachersFromCSV,
    extractCoursesFromCSV,
    extractRoomsFromCSV,
    generateStudents,
    createConstraints,
    
    // Population functions
    populateUsers,
    populateTeachers,
    populateStudents,
    populateCourses,
    populateRooms,
    populateTimetable,
    populateConstraints,
    
    // Utility
    readCSV
};

// Run main function if executed directly
if (require.main === module) {
    main();
}
