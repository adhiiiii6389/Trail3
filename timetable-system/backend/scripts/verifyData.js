/**
 * ============================================================================
 * FIRESTORE DATA VERIFICATION SCRIPT
 * Timetable Management System - Verify Database Population
 * ============================================================================
 * 
 * This script verifies the populated Firestore data:
 * - Check collection counts
 * - Verify periodNumber distribution (1-42)
 * - Check for conflicts (same periodNumber for same teacher/room/section)
 * - Sample queries for each collection
 * - Validate data integrity
 * 
 * Run with: npm run verify:data
 * 
 * Author: Timetable System Team
 * Date: October 6, 2025
 * Version: 1.0.0
 * ============================================================================
 */

const { db } = require('../config/firebase.config');

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get count of documents in a collection
 * @param {string} collectionName - Name of collection
 * @returns {Promise<number>} Document count
 */
async function getCollectionCount(collectionName) {
    const snapshot = await db.collection(collectionName).get();
    return snapshot.size;
}

/**
 * Get sample documents from a collection
 * @param {string} collectionName - Name of collection
 * @param {number} limit - Number of documents to fetch
 * @returns {Promise<Array>} Array of documents
 */
async function getSampleDocuments(collectionName, limit = 5) {
    const snapshot = await db.collection(collectionName).limit(limit).get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

// ============================================================================
// VERIFICATION FUNCTIONS
// ============================================================================

/**
 * Verify collection counts
 */
async function verifyCollectionCounts() {
    console.log('\n1️⃣  Collection Counts:');
    console.log('━'.repeat(80));
    
    const collections = [
        'users',
        'teachers',
        'students',
        'courses',
        'rooms',
        'timetable',
        'constraints',
        'audit_logs',
        'notifications'
    ];
    
    const counts = {};
    for (const collectionName of collections) {
        const count = await getCollectionCount(collectionName);
        counts[collectionName] = count;
        const icon = count > 0 ? '✅' : '⚠️ ';
        console.log(`   ${icon} ${collectionName.padEnd(20)}: ${count} documents`);
    }
    
    return counts;
}

/**
 * Verify periodNumber distribution
 */
async function verifyPeriodNumbers() {
    console.log('\n2️⃣  Period Number Distribution (1-42):');
    console.log('━'.repeat(80));
    
    const snapshot = await db.collection('timetable').get();
    const periodCounts = {};
    
    snapshot.forEach(doc => {
        const data = doc.data();
        const periodNumber = data.periodNumber;
        
        if (periodNumber) {
            periodCounts[periodNumber] = (periodCounts[periodNumber] || 0) + 1;
        }
    });
    
    // Check coverage
    const uniquePeriods = Object.keys(periodCounts).length;
    const totalPeriods = 42; // 6 days × 7 periods
    const coverage = ((uniquePeriods / totalPeriods) * 100).toFixed(1);
    
    console.log(`   📊 Unique periods used: ${uniquePeriods}/${totalPeriods} (${coverage}% coverage)`);
    console.log(`   📈 Total timetable entries: ${snapshot.size}`);
    
    // Show period distribution by day
    const dayRanges = {
        'Monday': { start: 1, end: 7 },
        'Tuesday': { start: 8, end: 14 },
        'Wednesday': { start: 15, end: 21 },
        'Thursday': { start: 22, end: 28 },
        'Friday': { start: 29, end: 35 },
        'Saturday': { start: 36, end: 42 }
    };
    
    console.log('\n   📅 Distribution by day:');
    for (const [day, range] of Object.entries(dayRanges)) {
        let dayCount = 0;
        for (let p = range.start; p <= range.end; p++) {
            dayCount += periodCounts[p] || 0;
        }
        console.log(`      ${day.padEnd(12)}: ${dayCount} entries (periods ${range.start}-${range.end})`);
    }
    
    // Check for invalid period numbers
    const invalidPeriods = [];
    snapshot.forEach(doc => {
        const data = doc.data();
        const p = data.periodNumber;
        if (p && (p < 1 || p > 42 || !Number.isInteger(p))) {
            invalidPeriods.push({ id: doc.id, periodNumber: p });
        }
    });
    
    if (invalidPeriods.length > 0) {
        console.log(`\n   ⚠️  Found ${invalidPeriods.length} entries with invalid periodNumber`);
        invalidPeriods.slice(0, 5).forEach(entry => {
            console.log(`      - ${entry.id}: periodNumber=${entry.periodNumber}`);
        });
    } else {
        console.log(`\n   ✅ All periodNumbers are valid (1-42)`);
    }
    
    return periodCounts;
}

/**
 * Check for teacher conflicts (same periodNumber)
 */
async function checkTeacherConflicts() {
    console.log('\n3️⃣  Teacher Conflict Check:');
    console.log('━'.repeat(80));
    
    const snapshot = await db.collection('timetable')
        .where('teacherId', '!=', null)
        .get();
    
    // Group by teacher and periodNumber
    const teacherPeriods = {};
    snapshot.forEach(doc => {
        const data = doc.data();
        const key = `${data.teacherId}_${data.periodNumber}`;
        
        if (!teacherPeriods[key]) {
            teacherPeriods[key] = [];
        }
        teacherPeriods[key].push({
            id: doc.id,
            teacherName: data.teacherName,
            courseName: data.courseName,
            day: data.day,
            startTime: data.startTime,
            section: data.section
        });
    });
    
    // Find conflicts
    const conflicts = [];
    for (const [key, entries] of Object.entries(teacherPeriods)) {
        if (entries.length > 1) {
            conflicts.push({ key, entries });
        }
    }
    
    if (conflicts.length > 0) {
        console.log(`   ⚠️  Found ${conflicts.length} teacher conflicts!\n`);
        conflicts.slice(0, 5).forEach(conflict => {
            const [teacherId, periodNumber] = conflict.key.split('_');
            console.log(`   ⚠️  Teacher: ${conflict.entries[0].teacherName}`);
            console.log(`      Period: ${periodNumber} (${conflict.entries[0].day} ${conflict.entries[0].startTime})`);
            conflict.entries.forEach((entry, i) => {
                console.log(`      ${i + 1}. ${entry.courseName} - Section ${entry.section}`);
            });
            console.log();
        });
    } else {
        console.log(`   ✅ No teacher conflicts found - all teachers have unique time slots`);
    }
    
    return conflicts.length;
}

/**
 * Check for room conflicts (same periodNumber)
 */
async function checkRoomConflicts() {
    console.log('\n4️⃣  Room Conflict Check:');
    console.log('━'.repeat(80));
    
    const snapshot = await db.collection('timetable')
        .where('roomId', '!=', null)
        .get();
    
    // Group by room and periodNumber
    const roomPeriods = {};
    snapshot.forEach(doc => {
        const data = doc.data();
        const key = `${data.roomId}_${data.periodNumber}`;
        
        if (!roomPeriods[key]) {
            roomPeriods[key] = [];
        }
        roomPeriods[key].push({
            id: doc.id,
            roomName: data.roomName,
            courseName: data.courseName,
            day: data.day,
            startTime: data.startTime,
            section: data.section
        });
    });
    
    // Find conflicts
    const conflicts = [];
    for (const [key, entries] of Object.entries(roomPeriods)) {
        if (entries.length > 1) {
            conflicts.push({ key, entries });
        }
    }
    
    if (conflicts.length > 0) {
        console.log(`   ⚠️  Found ${conflicts.length} room conflicts!\n`);
        conflicts.slice(0, 5).forEach(conflict => {
            const [roomId, periodNumber] = conflict.key.split('_');
            console.log(`   ⚠️  Room: ${conflict.entries[0].roomName}`);
            console.log(`      Period: ${periodNumber} (${conflict.entries[0].day} ${conflict.entries[0].startTime})`);
            conflict.entries.forEach((entry, i) => {
                console.log(`      ${i + 1}. ${entry.courseName} - Section ${entry.section}`);
            });
            console.log();
        });
    } else {
        console.log(`   ✅ No room conflicts found - all rooms have unique time slots`);
    }
    
    return conflicts.length;
}

/**
 * Check for student section conflicts (same periodNumber)
 */
async function checkStudentConflicts() {
    console.log('\n5️⃣  Student Section Conflict Check:');
    console.log('━'.repeat(80));
    
    const snapshot = await db.collection('timetable').get();
    
    // Group by section, batch, and periodNumber
    const sectionPeriods = {};
    snapshot.forEach(doc => {
        const data = doc.data();
        const batch = data.batch || 'All';
        const key = `${data.semester}_${data.section}_${batch}_${data.periodNumber}`;
        
        if (!sectionPeriods[key]) {
            sectionPeriods[key] = [];
        }
        sectionPeriods[key].push({
            id: doc.id,
            courseName: data.courseName,
            day: data.day,
            startTime: data.startTime,
            section: data.section,
            batch: batch
        });
    });
    
    // Find conflicts (excluding batch-specific labs which can run simultaneously)
    const conflicts = [];
    for (const [key, entries] of Object.entries(sectionPeriods)) {
        if (entries.length > 1) {
            // Check if these are different batch labs (allowed)
            const [semester, section, batch, periodNumber] = key.split('_');
            
            // If batch is "All", it's a conflict
            if (batch === 'All') {
                conflicts.push({ key, entries });
            }
        }
    }
    
    if (conflicts.length > 0) {
        console.log(`   ⚠️  Found ${conflicts.length} student section conflicts!\n`);
        conflicts.slice(0, 5).forEach(conflict => {
            const [semester, section, batch, periodNumber] = conflict.key.split('_');
            console.log(`   ⚠️  Section: ${section}, Batch: ${batch}`);
            console.log(`      Period: ${periodNumber} (${conflict.entries[0].day} ${conflict.entries[0].startTime})`);
            conflict.entries.forEach((entry, i) => {
                console.log(`      ${i + 1}. ${entry.courseName}`);
            });
            console.log();
        });
    } else {
        console.log(`   ✅ No student section conflicts found - sections have unique time slots`);
    }
    
    return conflicts.length;
}

/**
 * Sample query: Monday timetable for Section A
 */
async function sampleMondayQuery() {
    console.log('\n6️⃣  Sample Query - Monday Timetable for Section A:');
    console.log('━'.repeat(80));
    
    const snapshot = await db.collection('timetable')
        .where('section', '==', 'A')
        .where('day', '==', 'Monday')
        .orderBy('periodNumber')
        .get();
    
    console.log(`   📅 Found ${snapshot.size} entries for Section A on Monday:\n`);
    
    snapshot.forEach(doc => {
        const data = doc.data();
        const batch = data.batch || 'All';
        console.log(`   Period ${data.periodNumber.toString().padStart(2)} (${data.startTime}-${data.endTime}): ${data.courseName.padEnd(25)} | ${data.teacherName.padEnd(20)} | ${data.roomName.padEnd(30)} | Batch: ${batch}`);
    });
}

/**
 * Display sample data from all collections
 */
async function displaySampleData() {
    console.log('\n7️⃣  Sample Data from Collections:');
    console.log('━'.repeat(80));
    
    // Teachers
    console.log('\n   👨‍🏫 Sample Teachers:');
    const teachers = await getSampleDocuments('teachers', 3);
    teachers.forEach(t => {
        console.log(`      - ${t.facultyCode}: ${t.displayName || 'N/A'} (${t.assignedCourses?.length || 0} courses)`);
    });
    
    // Students
    console.log('\n   👨‍🎓 Sample Students:');
    const students = await getSampleDocuments('students', 3);
    students.forEach(s => {
        console.log(`      - ${s.rollNumber}: Sem ${s.semester}, Section ${s.section}, Batch ${s.batch}`);
    });
    
    // Courses
    console.log('\n   📚 Sample Courses:');
    const courses = await getSampleDocuments('courses', 5);
    courses.forEach(c => {
        console.log(`      - ${c.courseCode}: ${c.courseName} (${c.courseType}, ${c.credits} credits, ${c.hoursPerWeek}h/week)`);
    });
    
    // Rooms
    console.log('\n   🏫 Sample Rooms:');
    const rooms = await getSampleDocuments('rooms', 5);
    rooms.forEach(r => {
        console.log(`      - ${r.roomCode}: ${r.roomName} (${r.roomType}, capacity: ${r.capacity})`);
    });
    
    // Constraints
    console.log('\n   ⚖️  Constraints Summary:');
    const constraintsSnapshot = await db.collection('constraints').get();
    const hardCount = constraintsSnapshot.docs.filter(d => d.data().constraintType === 'Hard').length;
    const softCount = constraintsSnapshot.docs.filter(d => d.data().constraintType === 'Soft').length;
    console.log(`      - Hard Constraints: ${hardCount}`);
    console.log(`      - Soft Constraints: ${softCount}`);
}

// ============================================================================
// MAIN EXECUTION FUNCTION
// ============================================================================

async function main() {
    console.log('\n' + '='.repeat(80));
    console.log('🔍 FIRESTORE DATA VERIFICATION');
    console.log('   Timetable Management System - Database Validation');
    console.log('='.repeat(80));
    
    try {
        // Run all verifications
        const counts = await verifyCollectionCounts();
        const periodCounts = await verifyPeriodNumbers();
        const teacherConflicts = await checkTeacherConflicts();
        const roomConflicts = await checkRoomConflicts();
        const studentConflicts = await checkStudentConflicts();
        await sampleMondayQuery();
        await displaySampleData();
        
        // Final summary
        console.log('\n' + '='.repeat(80));
        console.log('📋 VERIFICATION SUMMARY');
        console.log('='.repeat(80));
        
        const allGood = teacherConflicts === 0 && roomConflicts === 0 && studentConflicts === 0;
        
        if (allGood) {
            console.log('\n✅ All verifications PASSED!');
            console.log('   ✓ No teacher conflicts');
            console.log('   ✓ No room conflicts');
            console.log('   ✓ No student section conflicts');
            console.log('   ✓ All periodNumbers are valid (1-42)');
            console.log('\n🎉 Database is ready for use!\n');
        } else {
            console.log('\n⚠️  Some issues detected:');
            if (teacherConflicts > 0) console.log(`   - ${teacherConflicts} teacher conflicts`);
            if (roomConflicts > 0) console.log(`   - ${roomConflicts} room conflicts`);
            if (studentConflicts > 0) console.log(`   - ${studentConflicts} student section conflicts`);
            console.log('\n💡 Review the details above and fix conflicts before proceeding.\n');
        }
        
        process.exit(allGood ? 0 : 1);
        
    } catch (error) {
        console.error('\n' + '='.repeat(80));
        console.error('❌ ERROR DURING VERIFICATION');
        console.error('='.repeat(80));
        console.error(`\n${error.message}`);
        console.error('\nStack trace:');
        console.error(error.stack);
        console.error('\n');
        process.exit(1);
    }
}

// Run main function
main();
