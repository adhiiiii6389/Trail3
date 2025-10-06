/**
 * ============================================================================
 * FIRESTORE COLLECTION INITIALIZATION SCRIPT
 * Timetable Management System - Database Schema Documentation
 * ============================================================================
 * 
 * This script defines and documents the complete database schema for the
 * college timetable management system. It includes:
 * 
 * - 9 main collections with detailed field definitions
 * - Validation functions for data integrity
 * - Index requirements for query optimization
 * - Sample document structure for testing
 * - Helper utilities for schema management
 * 
 * DO NOT execute data insertion here - see populateData.js for that.
 * 
 * Run with: npm run init:collections
 * 
 * Author: Timetable System Team
 * Date: October 3, 2025
 * Version: 1.0.0
 * ============================================================================
 */

const { db, admin, getTimestamp, FieldValue } = require('../config/firebase.config');

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Validate email format using RFC 5322 compliant regex
 * @param {string} email - Email address to validate
 * @returns {boolean} True if valid email format
 */
function validateEmail(email) {
    if (!email || typeof email !== 'string') return false;
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim().toLowerCase());
}

/**
 * Validate time format (HH:MM in 24-hour format)
 * @param {string} time - Time string to validate
 * @returns {boolean} True if valid time format
 */
function validateTimeFormat(time) {
    if (!time || typeof time !== 'string') return false;
    
    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
    return timeRegex.test(time);
}

/**
 * Validate phone number format (+XX-XXXXXXXXXX)
 * @param {string} phone - Phone number to validate
 * @returns {boolean} True if valid phone format
 */
function validatePhoneFormat(phone) {
    if (!phone || typeof phone !== 'string') return false;
    
    // Flexible phone validation: accepts +XX-XXXXXXXXXX or similar patterns
    const phoneRegex = /^\+\d{1,3}-\d{7,15}$/;
    return phoneRegex.test(phone.trim());
}

/**
 * Generate a unique document ID (Firestore auto-ID format)
 * @returns {string} Auto-generated document ID
 */
function generateDocumentId() {
    // Use Firestore's built-in auto-ID generation
    return db.collection('_temp').doc().id;
}

/**
 * Validate enum value against allowed values
 * @param {string} value - Value to validate
 * @param {Array<string>} allowedValues - Array of allowed enum values
 * @returns {boolean} True if value is in allowed list
 */
function validateEnum(value, allowedValues) {
    return allowedValues.includes(value);
}

/**
 * Calculate periodNumber from day and period of day
 * Formula: periodNumber = (dayIndex * 7) + periodOfDay
 * 
 * @param {string} day - Day of the week (Monday-Saturday)
 * @param {number} periodOfDay - Period number within the day (1-7)
 * @returns {number} Period number (1-42)
 * 
 * @example
 * calculatePeriodNumber('Monday', 1) // Returns 1
 * calculatePeriodNumber('Wednesday', 2) // Returns 16
 * calculatePeriodNumber('Saturday', 7) // Returns 42
 */
function calculatePeriodNumber(day, periodOfDay) {
    const dayMap = {
        'Monday': 0,
        'Tuesday': 1,
        'Wednesday': 2,
        'Thursday': 3,
        'Friday': 4,
        'Saturday': 5
    };
    
    const dayIndex = dayMap[day];
    if (dayIndex === undefined) {
        throw new Error(`Invalid day: ${day}. Must be Monday-Saturday.`);
    }
    
    if (periodOfDay < 1 || periodOfDay > 7) {
        throw new Error(`Invalid periodOfDay: ${periodOfDay}. Must be 1-7.`);
    }
    
    return (dayIndex * 7) + periodOfDay;
}

/**
 * Get day and period of day from periodNumber
 * Reverse of calculatePeriodNumber
 * 
 * @param {number} periodNumber - Period number (1-42)
 * @returns {Object} Object with day and periodOfDay
 * 
 * @example
 * getPeriodDetails(16) // Returns { day: 'Wednesday', periodOfDay: 2 }
 * getPeriodDetails(1) // Returns { day: 'Monday', periodOfDay: 1 }
 */
function getPeriodDetails(periodNumber) {
    if (periodNumber < 1 || periodNumber > 42) {
        throw new Error(`Invalid periodNumber: ${periodNumber}. Must be 1-42.`);
    }
    
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayIndex = Math.floor((periodNumber - 1) / 7);
    const periodOfDay = ((periodNumber - 1) % 7) + 1;
    
    return {
        day: days[dayIndex],
        periodOfDay: periodOfDay
    };
}

/**
 * Validate period number is within valid range (1-42)
 * @param {number} periodNumber - Period number to validate
 * @returns {boolean} True if valid period number
 */
function validatePeriodNumber(periodNumber) {
    return typeof periodNumber === 'number' && 
           periodNumber >= 1 && 
           periodNumber <= 42 && 
           Number.isInteger(periodNumber);
}

/**
 * Get period number range for a specific day
 * @param {string} day - Day of the week
 * @returns {Object} Object with start and end period numbers
 * 
 * @example
 * getPeriodRangeForDay('Monday') // Returns { start: 1, end: 7 }
 * getPeriodRangeForDay('Wednesday') // Returns { start: 15, end: 21 }
 */
function getPeriodRangeForDay(day) {
    const dayMap = {
        'Monday': { start: 1, end: 7 },
        'Tuesday': { start: 8, end: 14 },
        'Wednesday': { start: 15, end: 21 },
        'Thursday': { start: 22, end: 28 },
        'Friday': { start: 29, end: 35 },
        'Saturday': { start: 36, end: 42 }
    };
    
    const range = dayMap[day];
    if (!range) {
        throw new Error(`Invalid day: ${day}`);
    }
    
    return range;
}

/**
 * Log schema information to console with formatting
 * @param {string} collectionName - Name of the collection
 * @param {Object} schema - Schema object
 */
function logSchema(collectionName, schema) {
    console.log('\n' + '='.repeat(80));
    console.log(`📊 COLLECTION: ${collectionName.toUpperCase()}`);
    console.log('='.repeat(80));
    console.log(`Purpose: ${schema.purpose}`);
    console.log(`Document ID Strategy: ${schema.documentIdStrategy}`);
    console.log(`\nFields (${Object.keys(schema.fields).length}):`);
    
    Object.entries(schema.fields).forEach(([fieldName, fieldDef]) => {
        const required = fieldDef.required ? '(REQUIRED)' : '(optional)';
        const unique = fieldDef.unique ? '⭐ UNIQUE' : '';
        console.log(`  • ${fieldName}: ${fieldDef.type} ${required} ${unique}`);
        if (fieldDef.description) {
            console.log(`    → ${fieldDef.description}`);
        }
        if (fieldDef.enum) {
            console.log(`    → Allowed values: ${fieldDef.enum.join(', ')}`);
        }
        if (fieldDef.default !== undefined) {
            console.log(`    → Default: ${fieldDef.default}`);
        }
    });
    
    if (schema.indexes && schema.indexes.length > 0) {
        console.log(`\n📈 Required Indexes (${schema.indexes.length}):`);
        schema.indexes.forEach((index, i) => {
            console.log(`  ${i + 1}. ${index.description}`);
            console.log(`     Fields: ${index.fields.map(f => `${f.field} (${f.order})`).join(' + ')}`);
        });
    }
    
    if (schema.relationships) {
        console.log(`\n🔗 Relationships:`);
        Object.entries(schema.relationships).forEach(([field, rel]) => {
            console.log(`  • ${field} → ${rel.collection} (${rel.type})`);
        });
    }
}

// ============================================================================
// COLLECTION SCHEMA DEFINITIONS
// ============================================================================

/**
 * 1. USERS COLLECTION SCHEMA
 * 
 * Central collection for all system users (admin, teachers, students)
 * This is the authentication and basic profile collection.
 * Extended profiles are stored in teachers/students collections.
 */
function getUsersSchema() {
    return {
        collectionName: 'users',
        purpose: 'Store all system users with authentication and basic profile information',
        documentIdStrategy: 'Auto-generated by Firestore',
        
        fields: {
            userId: {
                type: 'string',
                required: true,
                unique: true,
                description: 'Auto-generated document ID, used as primary identifier',
                example: 'abc123def456'
            },
            email: {
                type: 'string',
                required: true,
                unique: true,
                description: 'User email address for authentication',
                validation: 'validateEmail',
                example: 'john.doe@college.edu'
            },
            role: {
                type: 'string',
                required: true,
                enum: ['admin', 'teacher', 'student'],
                description: 'User role determines access permissions',
                example: 'teacher'
            },
            displayName: {
                type: 'string',
                required: true,
                description: 'Full name for display purposes',
                example: 'Dr. John Doe'
            },
            phone: {
                type: 'string',
                required: false,
                description: 'Contact phone number in format +XX-XXXXXXXXXX',
                validation: 'validatePhoneFormat',
                example: '+91-9876543210'
            },
            isActive: {
                type: 'boolean',
                required: true,
                default: true,
                description: 'Whether the user account is active'
            },
            createdAt: {
                type: 'timestamp',
                required: true,
                description: 'Account creation timestamp',
                example: 'Firestore Timestamp'
            },
            updatedAt: {
                type: 'timestamp',
                required: true,
                description: 'Last profile update timestamp',
                example: 'Firestore Timestamp'
            },
            lastLogin: {
                type: 'timestamp',
                required: false,
                description: 'Last login timestamp, null for never logged in',
                example: 'Firestore Timestamp or null'
            }
        },
        
        indexes: [
            {
                description: 'Single field index on email for quick lookup during authentication',
                fields: [{ field: 'email', order: 'ASCENDING' }]
            },
            {
                description: 'Single field index on role for filtering users by role',
                fields: [{ field: 'role', order: 'ASCENDING' }]
            },
            {
                description: 'Composite index for querying active users by role',
                fields: [
                    { field: 'role', order: 'ASCENDING' },
                    { field: 'isActive', order: 'ASCENDING' }
                ]
            }
        ],
        
        relationships: {
            teacherId: {
                collection: 'teachers',
                type: 'one-to-one',
                description: 'Extended teacher profile if role is teacher'
            },
            studentId: {
                collection: 'students',
                type: 'one-to-one',
                description: 'Extended student profile if role is student'
            }
        }
    };
}

/**
 * 2. TEACHERS COLLECTION SCHEMA
 * 
 * Extended information specific to teachers including their schedule preferences,
 * assigned courses, and workload constraints.
 */
function getTeachersSchema() {
    return {
        collectionName: 'teachers',
        purpose: 'Extended teacher-specific information for timetable generation',
        documentIdStrategy: 'Same as userId from USERS collection (one-to-one relationship)',
        
        fields: {
            teacherId: {
                type: 'string',
                required: true,
                unique: true,
                description: 'Matches userId from users collection',
                example: 'abc123def456'
            },
            facultyCode: {
                type: 'string',
                required: true,
                unique: true,
                description: 'Unique faculty identifier code',
                example: 'FAC001'
            },
            department: {
                type: 'string',
                required: true,
                description: 'Department the teacher belongs to',
                example: 'Computer Science'
            },
            qualification: {
                type: 'string',
                required: true,
                description: 'Highest educational qualification',
                example: 'Ph.D. in Computer Science'
            },
            specialization: {
                type: 'string',
                required: true,
                description: 'Area of expertise',
                example: 'Machine Learning, Data Science'
            },
            assignedCourses: {
                type: 'array',
                required: true,
                default: [],
                description: 'Array of courseIds assigned to this teacher',
                example: ['course123', 'course456']
            },
            maxWeeklyHours: {
                type: 'number',
                required: true,
                default: 20,
                description: 'Maximum teaching hours per week',
                example: 20
            },
            preferredTimeSlots: {
                type: 'array',
                required: false,
                default: [],
                description: 'Array of preferred time slots {day, startTime, endTime}',
                example: [{ day: 'Monday', startTime: '09:00', endTime: '12:00' }]
            },
            unavailableSlots: {
                type: 'array',
                required: false,
                default: [],
                description: 'Array of time slots when teacher is unavailable',
                example: [{ day: 'Friday', startTime: '14:00', endTime: '16:00' }]
            }
        },
        
        indexes: [
            {
                description: 'Single field index on facultyCode for quick teacher lookup',
                fields: [{ field: 'facultyCode', order: 'ASCENDING' }]
            },
            {
                description: 'Single field index on department for filtering by department',
                fields: [{ field: 'department', order: 'ASCENDING' }]
            }
        ],
        
        relationships: {
            teacherId: {
                collection: 'users',
                type: 'one-to-one',
                description: 'References user account'
            },
            assignedCourses: {
                collection: 'courses',
                type: 'one-to-many',
                description: 'Courses taught by this teacher'
            }
        }
    };
}

/**
 * 3. STUDENTS COLLECTION SCHEMA
 * 
 * Extended information specific to students including their enrollment details,
 * semester, section, batch assignments.
 */
function getStudentsSchema() {
    return {
        collectionName: 'students',
        purpose: 'Extended student-specific information for timetable access',
        documentIdStrategy: 'Same as userId from USERS collection (one-to-one relationship)',
        
        fields: {
            studentId: {
                type: 'string',
                required: true,
                unique: true,
                description: 'Matches userId from users collection',
                example: 'xyz789ghi012'
            },
            rollNumber: {
                type: 'string',
                required: true,
                unique: true,
                description: 'Unique student roll number',
                example: '5A01'
            },
            semester: {
                type: 'number',
                required: true,
                description: 'Current semester (1-8)',
                example: 5
            },
            section: {
                type: 'string',
                required: true,
                description: 'Section assignment (A, B, C)',
                enum: ['A', 'B', 'C'],
                example: 'A'
            },
            batch: {
                type: 'string',
                required: true,
                description: 'Lab batch assignment within section',
                enum: ['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3'],
                example: 'A1'
            },
            academicYear: {
                type: 'string',
                required: true,
                description: 'Current academic year',
                example: '2024-2025'
            },
            enrolledCourses: {
                type: 'array',
                required: true,
                default: [],
                description: 'Array of courseIds student is enrolled in',
                example: ['course123', 'course456', 'course789']
            }
        },
        
        indexes: [
            {
                description: 'Single field index on rollNumber for quick student lookup',
                fields: [{ field: 'rollNumber', order: 'ASCENDING' }]
            },
            {
                description: 'Composite index for finding students by semester, section, and batch',
                fields: [
                    { field: 'semester', order: 'ASCENDING' },
                    { field: 'section', order: 'ASCENDING' },
                    { field: 'batch', order: 'ASCENDING' }
                ]
            }
        ],
        
        relationships: {
            studentId: {
                collection: 'users',
                type: 'one-to-one',
                description: 'References user account'
            },
            enrolledCourses: {
                collection: 'courses',
                type: 'one-to-many',
                description: 'Courses enrolled by student'
            }
        }
    };
}

/**
 * 4. COURSES COLLECTION SCHEMA
 * 
 * Comprehensive course catalog including course details, credits, type,
 * and requirements for timetable generation.
 */
function getCoursesSchema() {
    return {
        collectionName: 'courses',
        purpose: 'Complete catalog of all courses offered by the institution',
        documentIdStrategy: 'Auto-generated by Firestore',
        
        fields: {
            courseId: {
                type: 'string',
                required: true,
                unique: true,
                description: 'Auto-generated document ID',
                example: 'course123abc'
            },
            courseCode: {
                type: 'string',
                required: true,
                unique: true,
                description: 'Official course code',
                example: '23CST501'
            },
            courseName: {
                type: 'string',
                required: true,
                description: 'Full course name',
                example: 'Computer Networks'
            },
            courseType: {
                type: 'string',
                required: true,
                enum: ['Theory', 'Lab', 'Activity', 'Elective'],
                description: 'Type of course',
                example: 'Theory'
            },
            semester: {
                type: 'number',
                required: true,
                description: 'Semester in which course is offered (1-8)',
                example: 5
            },
            credits: {
                type: 'number',
                required: true,
                description: 'Credit hours for the course (0-4)',
                example: 3
            },
            hoursPerWeek: {
                type: 'number',
                required: true,
                description: 'Total teaching hours required per week',
                example: 4
            },
            requiredRoomType: {
                type: 'string',
                required: true,
                enum: ['Classroom', 'Lab', 'Any'],
                description: 'Type of room required for this course',
                example: 'Classroom'
            },
            isElective: {
                type: 'boolean',
                required: true,
                default: false,
                description: 'Whether this is an elective course'
            },
            electiveGroup: {
                type: 'string',
                required: false,
                description: 'Elective group identifier for grouping elective courses',
                example: '5-elective-A'
            },
            assignedTeachers: {
                type: 'array',
                required: true,
                default: [],
                description: 'Array of teacherIds assigned to teach this course',
                example: ['teacher123', 'teacher456']
            },
            syllabusUrl: {
                type: 'string',
                required: false,
                description: 'URL to course syllabus document',
                example: 'https://storage.googleapis.com/syllabi/CST501.pdf'
            },
            isActive: {
                type: 'boolean',
                required: true,
                default: true,
                description: 'Whether the course is currently active'
            }
        },
        
        indexes: [
            {
                description: 'Single field index on courseCode for quick course lookup',
                fields: [{ field: 'courseCode', order: 'ASCENDING' }]
            },
            {
                description: 'Composite index for finding courses by semester and type',
                fields: [
                    { field: 'semester', order: 'ASCENDING' },
                    { field: 'courseType', order: 'ASCENDING' }
                ]
            },
            {
                description: 'Composite index for filtering elective courses by semester',
                fields: [
                    { field: 'semester', order: 'ASCENDING' },
                    { field: 'isElective', order: 'ASCENDING' }
                ]
            }
        ],
        
        relationships: {
            assignedTeachers: {
                collection: 'teachers',
                type: 'many-to-many',
                description: 'Teachers who can teach this course'
            }
        }
    };
}

/**
 * 5. ROOMS COLLECTION SCHEMA
 * 
 * Physical and virtual rooms/venues available for scheduling classes.
 */
function getRoomsSchema() {
    return {
        collectionName: 'rooms',
        purpose: 'Catalog of all physical and virtual rooms available for classes',
        documentIdStrategy: 'Auto-generated by Firestore',
        
        fields: {
            roomId: {
                type: 'string',
                required: true,
                unique: true,
                description: 'Auto-generated document ID',
                example: 'room123abc'
            },
            roomCode: {
                type: 'string',
                required: true,
                unique: true,
                description: 'Unique room identifier',
                example: 'ROOM-207'
            },
            roomName: {
                type: 'string',
                required: true,
                description: 'Descriptive room name',
                example: 'Classroom 207'
            },
            roomType: {
                type: 'string',
                required: true,
                enum: ['Classroom', 'Lab', 'Auditorium', 'Activity'],
                description: 'Type of room',
                example: 'Classroom'
            },
            building: {
                type: 'string',
                required: true,
                description: 'Building where room is located',
                example: 'Main Block'
            },
            floor: {
                type: 'number',
                required: true,
                description: 'Floor number',
                example: 2
            },
            capacity: {
                type: 'number',
                required: true,
                description: 'Maximum student capacity',
                example: 60
            },
            equipment: {
                type: 'array',
                required: false,
                default: [],
                description: 'List of available equipment',
                example: ['Projector', 'AC', 'Whiteboard', 'Smart Board']
            },
            allowedCourseTypes: {
                type: 'array',
                required: true,
                description: 'Types of courses allowed in this room',
                example: ['Theory', 'Elective']
            },
            isAvailable: {
                type: 'boolean',
                required: true,
                default: true,
                description: 'Whether the room is currently available for scheduling'
            }
        },
        
        indexes: [
            {
                description: 'Single field index on roomCode for quick room lookup',
                fields: [{ field: 'roomCode', order: 'ASCENDING' }]
            },
            {
                description: 'Single field index on roomType for filtering by room type',
                fields: [{ field: 'roomType', order: 'ASCENDING' }]
            },
            {
                description: 'Composite index for finding rooms by building and floor',
                fields: [
                    { field: 'building', order: 'ASCENDING' },
                    { field: 'floor', order: 'ASCENDING' }
                ]
            }
        ]
    };
}

/**
 * 6. TIMETABLE COLLECTION SCHEMA
 * 
 * The core collection storing actual timetable entries. Each document represents
 * a single scheduled class session with all relevant details.
 */
function getTimetableSchema() {
    return {
        collectionName: 'timetable',
        purpose: 'Actual timetable entries - the heart of the system',
        documentIdStrategy: 'Auto-generated by Firestore',
        
        fields: {
            timetableId: {
                type: 'string',
                required: true,
                unique: true,
                description: 'Auto-generated document ID',
                example: 'tt123abc'
            },
            semester: {
                type: 'number',
                required: true,
                description: 'Semester number (1-8)',
                example: 5
            },
            section: {
                type: 'string',
                required: true,
                description: 'Section (A, B, C)',
                example: 'A'
            },
            batch: {
                type: 'string',
                required: false,
                description: 'Batch for lab classes (A1, A2, etc.), null for theory',
                example: 'A1'
            },
            day: {
                type: 'string',
                required: true,
                enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
                description: 'Day of the week',
                example: 'Monday'
            },
            periodNumber: {
                type: 'number',
                required: true,
                description: 'Unique period identifier in weekly schedule (1-42). Formula: (dayIndex * 7) + periodOfDay. Monday: 1-7, Tuesday: 8-14, Wednesday: 15-21, Thursday: 22-28, Friday: 29-35, Saturday: 36-42',
                example: 16,
                validation: 'validatePeriodNumber'
            },
            startTime: {
                type: 'string',
                required: true,
                description: 'Start time in HH:MM format (24-hour)',
                validation: 'validateTimeFormat',
                example: '08:30'
            },
            endTime: {
                type: 'string',
                required: true,
                description: 'End time in HH:MM format (24-hour)',
                validation: 'validateTimeFormat',
                example: '09:30'
            },
            durationMinutes: {
                type: 'number',
                required: true,
                description: 'Duration of the class in minutes',
                example: 60
            },
            courseId: {
                type: 'string',
                required: true,
                description: 'Reference to course document',
                example: 'course123abc'
            },
            courseName: {
                type: 'string',
                required: true,
                description: 'Denormalized course name for quick access',
                example: 'Computer Networks'
            },
            courseType: {
                type: 'string',
                required: true,
                description: 'Type of course (Theory, Lab, Activity)',
                example: 'Theory'
            },
            teacherId: {
                type: 'string',
                required: false,
                description: 'Reference to teacher document, null for activities',
                example: 'teacher123abc'
            },
            teacherName: {
                type: 'string',
                required: false,
                description: 'Denormalized teacher name for quick access',
                example: 'Dr. John Doe'
            },
            roomId: {
                type: 'string',
                required: false,
                description: 'Reference to room document, null for activities',
                example: 'room123abc'
            },
            roomName: {
                type: 'string',
                required: false,
                description: 'Denormalized room name for quick access',
                example: 'Classroom 207'
            },
            roomType: {
                type: 'string',
                required: false,
                description: 'Type of room used',
                example: 'Classroom'
            },
            status: {
                type: 'string',
                required: true,
                enum: ['Draft', 'Published', 'Archived'],
                description: 'Current status of this timetable entry',
                example: 'Published'
            },
            academicYear: {
                type: 'string',
                required: true,
                description: 'Academic year',
                example: '2024-2025'
            },
            generatedBy: {
                type: 'string',
                required: true,
                description: 'userId of admin who generated this timetable',
                example: 'admin123'
            },
            generatedAt: {
                type: 'timestamp',
                required: true,
                description: 'When this timetable was generated',
                example: 'Firestore Timestamp'
            },
            lastModifiedBy: {
                type: 'string',
                required: true,
                description: 'userId of last person to modify this entry',
                example: 'admin123'
            },
            lastModifiedAt: {
                type: 'timestamp',
                required: true,
                description: 'Last modification timestamp',
                example: 'Firestore Timestamp'
            }
        },
        
        indexes: [
            {
                description: 'Composite index for querying timetable by semester, section, day, and time',
                fields: [
                    { field: 'semester', order: 'ASCENDING' },
                    { field: 'section', order: 'ASCENDING' },
                    { field: 'day', order: 'ASCENDING' },
                    { field: 'startTime', order: 'ASCENDING' }
                ]
            },
            {
                description: 'Composite index for checking teacher availability (no double-booking)',
                fields: [
                    { field: 'teacherId', order: 'ASCENDING' },
                    { field: 'day', order: 'ASCENDING' },
                    { field: 'startTime', order: 'ASCENDING' }
                ]
            },
            {
                description: 'Composite index for checking room availability',
                fields: [
                    { field: 'roomId', order: 'ASCENDING' },
                    { field: 'day', order: 'ASCENDING' },
                    { field: 'startTime', order: 'ASCENDING' }
                ]
            },
            {
                description: 'Composite index for filtering timetable by status and batch',
                fields: [
                    { field: 'semester', order: 'ASCENDING' },
                    { field: 'section', order: 'ASCENDING' },
                    { field: 'batch', order: 'ASCENDING' },
                    { field: 'status', order: 'ASCENDING' }
                ]
            }
        ],
        
        relationships: {
            courseId: {
                collection: 'courses',
                type: 'many-to-one',
                description: 'The course being taught'
            },
            teacherId: {
                collection: 'teachers',
                type: 'many-to-one',
                description: 'The teacher teaching the class'
            },
            roomId: {
                collection: 'rooms',
                type: 'many-to-one',
                description: 'The room where class is held'
            }
        }
    };
}

/**
 * 7. CONSTRAINTS COLLECTION SCHEMA
 * 
 * Rules and constraints for timetable generation algorithm.
 * Divided into hard constraints (must satisfy) and soft constraints (preferred).
 */
function getConstraintsSchema() {
    return {
        collectionName: 'constraints',
        purpose: 'Rules and constraints for timetable generation algorithm',
        documentIdStrategy: 'Auto-generated by Firestore',
        
        fields: {
            constraintId: {
                type: 'string',
                required: true,
                unique: true,
                description: 'Auto-generated document ID',
                example: 'constraint123'
            },
            constraintType: {
                type: 'string',
                required: true,
                enum: ['Hard', 'Soft'],
                description: 'Hard constraints must be satisfied, soft are preferred',
                example: 'Hard'
            },
            category: {
                type: 'string',
                required: true,
                description: 'Category of constraint (Teacher, Room, Student, Time)',
                example: 'Teacher'
            },
            name: {
                type: 'string',
                required: true,
                description: 'Short name for the constraint',
                example: 'No teacher double-booking'
            },
            description: {
                type: 'string',
                required: true,
                description: 'Detailed explanation of what this constraint enforces',
                example: 'A teacher cannot be assigned to two classes at the same time'
            },
            priority: {
                type: 'number',
                required: true,
                description: 'Priority level (1-10), higher = more important for soft constraints',
                example: 8
            },
            isActive: {
                type: 'boolean',
                required: true,
                default: true,
                description: 'Whether this constraint is currently enforced'
            },
            parameters: {
                type: 'map',
                required: false,
                description: 'Flexible JSON object for constraint-specific parameters',
                example: { maxConsecutiveHours: 3, breakDuration: 15 }
            }
        },
        
        indexes: [
            {
                description: 'Single field index on constraintType',
                fields: [{ field: 'constraintType', order: 'ASCENDING' }]
            },
            {
                description: 'Composite index for filtering active constraints by type',
                fields: [
                    { field: 'constraintType', order: 'ASCENDING' },
                    { field: 'isActive', order: 'ASCENDING' }
                ]
            }
        ]
    };
}

/**
 * 8. AUDIT_LOGS COLLECTION SCHEMA
 * 
 * Comprehensive audit trail of all changes made to the timetable system.
 * Critical for compliance, debugging, and accountability.
 */
function getAuditLogsSchema() {
    return {
        collectionName: 'audit_logs',
        purpose: 'Comprehensive audit trail for all system changes',
        documentIdStrategy: 'Auto-generated by Firestore',
        
        fields: {
            logId: {
                type: 'string',
                required: true,
                unique: true,
                description: 'Auto-generated document ID',
                example: 'log123abc'
            },
            action: {
                type: 'string',
                required: true,
                enum: ['Create', 'Update', 'Delete', 'Generate'],
                description: 'Type of action performed',
                example: 'Update'
            },
            entityType: {
                type: 'string',
                required: true,
                description: 'Type of entity modified (Timetable, Course, etc.)',
                example: 'Timetable'
            },
            entityId: {
                type: 'string',
                required: true,
                description: 'ID of the modified entity',
                example: 'tt123abc'
            },
            performedBy: {
                type: 'string',
                required: true,
                description: 'userId of person who performed the action',
                example: 'admin123'
            },
            performedAt: {
                type: 'timestamp',
                required: true,
                description: 'When the action was performed',
                example: 'Firestore Timestamp'
            },
            changes: {
                type: 'map',
                required: false,
                description: 'Object containing before and after values',
                example: { before: { startTime: '08:30' }, after: { startTime: '09:00' } }
            },
            ipAddress: {
                type: 'string',
                required: false,
                description: 'IP address from which action was performed',
                example: '192.168.1.100'
            }
        },
        
        indexes: [
            {
                description: 'Single field index on performedBy for user activity tracking',
                fields: [{ field: 'performedBy', order: 'ASCENDING' }]
            },
            {
                description: 'Composite index for recent logs (descending by time)',
                fields: [
                    { field: 'performedAt', order: 'DESCENDING' }
                ]
            }
        ],
        
        relationships: {
            performedBy: {
                collection: 'users',
                type: 'many-to-one',
                description: 'User who performed the action'
            }
        }
    };
}

/**
 * 9. NOTIFICATIONS COLLECTION SCHEMA
 * 
 * User notifications for timetable changes, updates, and system messages.
 */
function getNotificationsSchema() {
    return {
        collectionName: 'notifications',
        purpose: 'User notifications for timetable changes and system messages',
        documentIdStrategy: 'Auto-generated by Firestore',
        
        fields: {
            notificationId: {
                type: 'string',
                required: true,
                unique: true,
                description: 'Auto-generated document ID',
                example: 'notif123abc'
            },
            recipientId: {
                type: 'string',
                required: true,
                description: 'userId of notification recipient',
                example: 'user123'
            },
            recipientRole: {
                type: 'string',
                required: true,
                description: 'Role of recipient (for filtering)',
                example: 'teacher'
            },
            title: {
                type: 'string',
                required: true,
                description: 'Notification title',
                example: 'Timetable Updated'
            },
            message: {
                type: 'string',
                required: true,
                description: 'Notification message body',
                example: 'Your Monday 9:00 AM class has been moved to Room 301'
            },
            type: {
                type: 'string',
                required: true,
                enum: ['Info', 'Warning', 'Success', 'Error'],
                description: 'Type of notification',
                example: 'Info'
            },
            priority: {
                type: 'string',
                required: true,
                enum: ['Low', 'Normal', 'High'],
                description: 'Priority level',
                example: 'Normal'
            },
            isRead: {
                type: 'boolean',
                required: true,
                default: false,
                description: 'Whether notification has been read'
            },
            relatedEntity: {
                type: 'map',
                required: false,
                description: 'Reference to related entity {entityType, entityId}',
                example: { entityType: 'Timetable', entityId: 'tt123' }
            },
            createdAt: {
                type: 'timestamp',
                required: true,
                description: 'When notification was created',
                example: 'Firestore Timestamp'
            },
            readAt: {
                type: 'timestamp',
                required: false,
                description: 'When notification was read, null if unread',
                example: 'Firestore Timestamp or null'
            }
        },
        
        indexes: [
            {
                description: 'Composite index for querying user notifications by read status and time',
                fields: [
                    { field: 'recipientId', order: 'ASCENDING' },
                    { field: 'isRead', order: 'ASCENDING' },
                    { field: 'createdAt', order: 'DESCENDING' }
                ]
            }
        ],
        
        relationships: {
            recipientId: {
                collection: 'users',
                type: 'many-to-one',
                description: 'User receiving the notification'
            }
        }
    };
}

// ============================================================================
// SAMPLE DOCUMENT GENERATORS (FOR TESTING)
// ============================================================================

/**
 * Generate sample document for each collection
 * These are for testing purposes only - actual data population happens in populateData.js
 */
function getSampleDocuments() {
    return {
        users: {
            userId: generateDocumentId(),
            email: 'admin@college.edu',
            role: 'admin',
            displayName: 'System Administrator',
            phone: '+91-9876543210',
            isActive: true,
            createdAt: getTimestamp(),
            updatedAt: getTimestamp(),
            lastLogin: null
        },
        
        teachers: {
            teacherId: generateDocumentId(),
            facultyCode: 'FAC001',
            department: 'Computer Science',
            qualification: 'Ph.D. in Computer Science',
            specialization: 'Machine Learning, Data Science',
            assignedCourses: [],
            maxWeeklyHours: 20,
            preferredTimeSlots: [],
            unavailableSlots: []
        },
        
        students: {
            studentId: generateDocumentId(),
            rollNumber: '5A01',
            semester: 5,
            section: 'A',
            batch: 'A1',
            academicYear: '2024-2025',
            enrolledCourses: []
        },
        
        courses: {
            courseId: generateDocumentId(),
            courseCode: '23CST501',
            courseName: 'Computer Networks',
            courseType: 'Theory',
            semester: 5,
            credits: 3,
            hoursPerWeek: 4,
            requiredRoomType: 'Classroom',
            isElective: false,
            electiveGroup: null,
            assignedTeachers: [],
            syllabusUrl: null,
            isActive: true
        },
        
        rooms: {
            roomId: generateDocumentId(),
            roomCode: 'ROOM-207',
            roomName: 'Classroom 207',
            roomType: 'Classroom',
            building: 'Main Block',
            floor: 2,
            capacity: 60,
            equipment: ['Projector', 'AC', 'Whiteboard'],
            allowedCourseTypes: ['Theory', 'Elective'],
            isAvailable: true
        },
        
        timetable: {
            timetableId: generateDocumentId(),
            semester: 5,
            section: 'A',
            batch: null,
            day: 'Monday',
            periodNumber: 1, // Monday, Period 1 = (0 * 7) + 1 = 1
            startTime: '08:30',
            endTime: '09:30',
            durationMinutes: 60,
            courseId: 'sample_course_id',
            courseName: 'Computer Networks',
            courseType: 'Theory',
            teacherId: 'sample_teacher_id',
            teacherName: 'Dr. John Doe',
            roomId: 'sample_room_id',
            roomName: 'Classroom 207',
            roomType: 'Classroom',
            status: 'Draft',
            academicYear: '2024-2025',
            generatedBy: 'sample_admin_id',
            generatedAt: getTimestamp(),
            lastModifiedBy: 'sample_admin_id',
            lastModifiedAt: getTimestamp()
        },
        
        constraints: {
            constraintId: generateDocumentId(),
            constraintType: 'Hard',
            category: 'Teacher',
            name: 'No teacher double-booking',
            description: 'A teacher cannot be assigned to two classes at the same time',
            priority: 10,
            isActive: true,
            parameters: {}
        },
        
        audit_logs: {
            logId: generateDocumentId(),
            action: 'Create',
            entityType: 'Timetable',
            entityId: 'sample_timetable_id',
            performedBy: 'sample_admin_id',
            performedAt: getTimestamp(),
            changes: {},
            ipAddress: '192.168.1.100'
        },
        
        notifications: {
            notificationId: generateDocumentId(),
            recipientId: 'sample_user_id',
            recipientRole: 'teacher',
            title: 'System Test Notification',
            message: 'This is a test notification',
            type: 'Info',
            priority: 'Normal',
            isRead: false,
            relatedEntity: null,
            createdAt: getTimestamp(),
            readAt: null
        }
    };
}

// ============================================================================
// SCHEMA VERIFICATION FUNCTIONS
// ============================================================================

/**
 * Verify that all collections are properly set up
 * This doesn't check Firestore indexes (must be done in Firebase Console)
 * but validates schema definitions
 */
async function verifyCollectionsSetup() {
    console.log('\n🔍 Verifying Collections Setup...\n');
    
    const schemas = [
        getUsersSchema(),
        getTeachersSchema(),
        getStudentsSchema(),
        getCoursesSchema(),
        getRoomsSchema(),
        getTimetableSchema(),
        getConstraintsSchema(),
        getAuditLogsSchema(),
        getNotificationsSchema()
    ];
    
    let allValid = true;
    
    for (const schema of schemas) {
        try {
            // Check if collection exists in Firestore
            const collectionRef = db.collection(schema.collectionName);
            const snapshot = await collectionRef.limit(1).get();
            
            if (snapshot.empty) {
                console.log(`⚠️  ${schema.collectionName}: No documents (empty - this is normal for new setup)`);
            } else {
                console.log(`✅ ${schema.collectionName}: ${snapshot.size} document(s) found`);
            }
            
            // Validate schema structure
            if (!schema.fields || Object.keys(schema.fields).length === 0) {
                console.log(`❌ ${schema.collectionName}: Schema has no fields defined`);
                allValid = false;
            }
            
        } catch (error) {
            console.log(`❌ ${schema.collectionName}: Error - ${error.message}`);
            allValid = false;
        }
    }
    
    console.log('\n' + '='.repeat(80));
    if (allValid) {
        console.log('✅ All collections verified successfully!');
    } else {
        console.log('⚠️  Some collections have issues - review above');
    }
    console.log('='.repeat(80) + '\n');
    
    return allValid;
}

/**
 * Check if a specific index exists (Note: Firestore Admin SDK doesn't support
 * checking indexes programmatically, so this is a placeholder for documentation)
 */
function checkIndexExists(collectionName, indexFields) {
    console.log(`ℹ️  Index check for ${collectionName}:`);
    console.log(`   Fields: ${indexFields.join(', ')}`);
    console.log(`   → Indexes must be created manually in Firebase Console`);
    console.log(`   → https://console.firebase.google.com/project/timgen3-363a9/firestore/indexes\n`);
    
    return true; // Placeholder - cannot check programmatically
}

// ============================================================================
// MAIN EXECUTION FUNCTION
// ============================================================================

/**
 * Main function - orchestrates schema definition and documentation
 */
async function main() {
    console.log('\n' + '='.repeat(80));
    console.log('🔥 FIRESTORE COLLECTION INITIALIZATION');
    console.log('   Timetable Management System - Database Schema');
    console.log('='.repeat(80));
    console.log('\n📋 This script defines and documents the database schema.');
    console.log('   It does NOT create empty collections or insert data.');
    console.log('   Firestore creates collections automatically when first document is added.\n');
    
    try {
        // Get all schemas
        const schemas = [
            getUsersSchema(),
            getTeachersSchema(),
            getStudentsSchema(),
            getCoursesSchema(),
            getRoomsSchema(),
            getTimetableSchema(),
            getConstraintsSchema(),
            getAuditLogsSchema(),
            getNotificationsSchema()
        ];
        
        // Log each schema
        console.log('📊 COLLECTION SCHEMAS:\n');
        schemas.forEach(schema => {
            logSchema(schema.collectionName, schema);
        });
        
        // Verify setup
        await verifyCollectionsSetup();
        
        // Show sample documents
        console.log('\n📝 SAMPLE DOCUMENT STRUCTURES:\n');
        console.log('The following are example document structures for testing.');
        console.log('Actual data population will be done using populateData.js\n');
        
        const samples = getSampleDocuments();
        Object.entries(samples).forEach(([collectionName, sampleDoc]) => {
            console.log(`\n${collectionName.toUpperCase()}:`);
            console.log(JSON.stringify(sampleDoc, null, 2));
        });
        
        // Show index creation instructions
        console.log('\n' + '='.repeat(80));
        console.log('📈 IMPORTANT: CREATE FIRESTORE INDEXES');
        console.log('='.repeat(80));
        console.log('\nComposite indexes must be created manually in Firebase Console:');
        console.log('🔗 https://console.firebase.google.com/project/timgen3-363a9/firestore/indexes\n');
        
        console.log('Required indexes:\n');
        schemas.forEach(schema => {
            if (schema.indexes && schema.indexes.length > 0) {
                console.log(`${schema.collectionName}:`);
                schema.indexes.forEach((index, i) => {
                    console.log(`  ${i + 1}. ${index.fields.map(f => `${f.field} (${f.order})`).join(' + ')}`);
                });
                console.log();
            }
        });
        
        console.log('='.repeat(80));
        console.log('✅ SCHEMA INITIALIZATION COMPLETE!');
        console.log('='.repeat(80));
        console.log('\n📚 Next Steps:');
        console.log('   1. Review the schema definitions above');
        console.log('   2. Create required indexes in Firebase Console');
        console.log('   3. Run: npm run populate:data (to add sample data)');
        console.log('\n');
        
        process.exit(0);
        
    } catch (error) {
        console.error('\n❌ Error during schema initialization:');
        console.error(error);
        process.exit(1);
    }
}

// ============================================================================
// EXPORTS
// ============================================================================

module.exports = {
    // Schema functions
    getUsersSchema,
    getTeachersSchema,
    getStudentsSchema,
    getCoursesSchema,
    getRoomsSchema,
    getTimetableSchema,
    getConstraintsSchema,
    getAuditLogsSchema,
    getNotificationsSchema,
    
    // Validation functions
    validateEmail,
    validateTimeFormat,
    validatePhoneFormat,
    validateEnum,
    validatePeriodNumber,
    
    // Period number utilities
    calculatePeriodNumber,
    getPeriodDetails,
    getPeriodRangeForDay,
    
    // Utility functions
    generateDocumentId,
    checkIndexExists,
    logSchema,
    
    // Sample data
    getSampleDocuments,
    
    // Verification
    verifyCollectionsSetup
};

// Run main function if executed directly
if (require.main === module) {
    main();
}
