/**
 * API Service Test File
 * Quick tests to verify all API functions work correctly
 * 
 * HOW TO RUN:
 * 1. Make sure backend server is running (node server.js in backend folder)
 * 2. Open browser console
 * 3. Copy and paste test functions from this file
 * 4. Call the test functions
 */

import {
  getStudentTimetable,
  getTeacherTimetable,
  getSectionTimetable,
  getDayTimetable,
  getRoomSchedule,
  getTimetableStats,
  checkAPIHealth
} from './apiService';

// ============================================================================
// TEST FUNCTIONS
// ============================================================================

/**
 * Test 1: Check if backend is running
 */
export const testBackendHealth = async () => {
  console.log('🧪 Testing Backend Health...');
  try {
    const data = await checkAPIHealth();
    console.log('✅ SUCCESS:', data.message);
    console.log('   Uptime:', data.uptime, 'seconds');
    console.log('   Environment:', data.environment);
    return data;
  } catch (error) {
    console.error('❌ FAILED:', error.message);
    throw error;
  }
};

/**
 * Test 2: Fetch student timetable
 */
export const testStudentTimetable = async () => {
  console.log('🧪 Testing Student Timetable...');
  try {
    const data = await getStudentTimetable(5, 'A', 'A1');
    console.log('✅ SUCCESS: Found', data.count, 'periods');
    console.log('   Semester:', data.semester);
    console.log('   Section:', data.section);
    console.log('   Batch:', data.batch);
    console.log('   Days:', data.data.map(d => d.day).join(', '));
    return data;
  } catch (error) {
    console.error('❌ FAILED:', error.message);
    throw error;
  }
};

/**
 * Test 3: Fetch teacher timetable
 * Note: This might fail if teacher ID doesn't exist
 */
export const testTeacherTimetable = async (teacherId = 'TEACH-005') => {
  console.log('🧪 Testing Teacher Timetable for', teacherId, '...');
  try {
    const data = await getTeacherTimetable(teacherId);
    console.log('✅ SUCCESS: Found schedule for', data.teacherName);
    console.log('   Total Classes:', data.totalClasses);
    console.log('   Total Hours/Week:', data.totalHoursPerWeek);
    return data;
  } catch (error) {
    console.error('❌ FAILED:', error.message);
    console.log('💡 TIP: Try a different teacher ID or check backend data');
    throw error;
  }
};

/**
 * Test 4: Fetch section timetable
 */
export const testSectionTimetable = async () => {
  console.log('🧪 Testing Section Timetable...');
  try {
    const data = await getSectionTimetable(5, 'A');
    console.log('✅ SUCCESS: Found', data.count, 'entries');
    console.log('   Semester:', data.semester);
    console.log('   Section:', data.section);
    console.log('   Batches:', data.batches.join(', '));
    return data;
  } catch (error) {
    console.error('❌ FAILED:', error.message);
    throw error;
  }
};

/**
 * Test 5: Fetch day timetable
 */
export const testDayTimetable = async (day = 'Monday') => {
  console.log('🧪 Testing Day Timetable for', day, '...');
  try {
    const data = await getDayTimetable(5, 'A', day);
    console.log('✅ SUCCESS: Found', data.count, 'classes');
    console.log('   Day:', data.day);
    console.log('   Date:', data.date);
    return data;
  } catch (error) {
    console.error('❌ FAILED:', error.message);
    throw error;
  }
};

/**
 * Test 6: Fetch room schedule
 */
export const testRoomSchedule = async (roomId = 'ROOM-001') => {
  console.log('🧪 Testing Room Schedule for', roomId, '...');
  try {
    const data = await getRoomSchedule(roomId);
    console.log('✅ SUCCESS: Found schedule for', data.roomName);
    console.log('   Total Bookings:', data.totalBookings);
    console.log('   Hours/Week:', data.hoursPerWeek);
    console.log('   Utilization:', data.utilizationPercentage + '%');
    return data;
  } catch (error) {
    console.error('❌ FAILED:', error.message);
    throw error;
  }
};

/**
 * Test 7: Fetch timetable statistics
 */
export const testTimetableStats = async () => {
  console.log('🧪 Testing Timetable Statistics...');
  try {
    const data = await getTimetableStats();
    console.log('✅ SUCCESS: Statistics retrieved');
    console.log('   Total Entries:', data.statistics.totalEntries);
    console.log('   Published:', data.statistics.publishedEntries);
    console.log('   Sections:', data.statistics.sectionsConfigured.join(', '));
    console.log('   Teachers:', data.statistics.teachersAssigned);
    console.log('   Rooms:', data.statistics.roomsUsed);
    return data;
  } catch (error) {
    console.error('❌ FAILED:', error.message);
    throw error;
  }
};

/**
 * Run all tests sequentially
 */
export const runAllTests = async () => {
  console.log('🚀 Running All API Tests...\n');
  
  const results = {
    passed: 0,
    failed: 0,
    tests: []
  };

  // Test 1: Backend Health
  try {
    await testBackendHealth();
    results.passed++;
    results.tests.push({ name: 'Backend Health', status: 'PASSED' });
  } catch (error) {
    results.failed++;
    results.tests.push({ name: 'Backend Health', status: 'FAILED' });
  }

  console.log('');

  // Test 2: Student Timetable
  try {
    await testStudentTimetable();
    results.passed++;
    results.tests.push({ name: 'Student Timetable', status: 'PASSED' });
  } catch (error) {
    results.failed++;
    results.tests.push({ name: 'Student Timetable', status: 'FAILED' });
  }

  console.log('');

  // Test 3: Section Timetable
  try {
    await testSectionTimetable();
    results.passed++;
    results.tests.push({ name: 'Section Timetable', status: 'PASSED' });
  } catch (error) {
    results.failed++;
    results.tests.push({ name: 'Section Timetable', status: 'FAILED' });
  }

  console.log('');

  // Test 4: Day Timetable
  try {
    await testDayTimetable('Monday');
    results.passed++;
    results.tests.push({ name: 'Day Timetable', status: 'PASSED' });
  } catch (error) {
    results.failed++;
    results.tests.push({ name: 'Day Timetable', status: 'FAILED' });
  }

  console.log('');

  // Test 5: Room Schedule
  try {
    await testRoomSchedule('ROOM-001');
    results.passed++;
    results.tests.push({ name: 'Room Schedule', status: 'PASSED' });
  } catch (error) {
    results.failed++;
    results.tests.push({ name: 'Room Schedule', status: 'FAILED' });
  }

  console.log('');

  // Test 6: Timetable Stats
  try {
    await testTimetableStats();
    results.passed++;
    results.tests.push({ name: 'Timetable Stats', status: 'PASSED' });
  } catch (error) {
    results.failed++;
    results.tests.push({ name: 'Timetable Stats', status: 'FAILED' });
  }

  console.log('');

  // Test 7: Teacher Timetable (might fail if no teachers)
  try {
    await testTeacherTimetable('TEACH-005');
    results.passed++;
    results.tests.push({ name: 'Teacher Timetable', status: 'PASSED' });
  } catch (error) {
    results.failed++;
    results.tests.push({ name: 'Teacher Timetable', status: 'FAILED (expected if no teachers)' });
  }

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(50));
  console.log('Total Tests:', results.passed + results.failed);
  console.log('✅ Passed:', results.passed);
  console.log('❌ Failed:', results.failed);
  console.log('');
  console.log('Test Results:');
  results.tests.forEach((test, index) => {
    const icon = test.status.includes('PASSED') ? '✅' : '❌';
    console.log(`  ${index + 1}. ${icon} ${test.name}: ${test.status}`);
  });
  console.log('='.repeat(50));

  return results;
};

// ============================================================================
// DEFAULT EXPORT
// ============================================================================

const apiTests = {
  testBackendHealth,
  testStudentTimetable,
  testTeacherTimetable,
  testSectionTimetable,
  testDayTimetable,
  testRoomSchedule,
  testTimetableStats,
  runAllTests
};

export default apiTests;
