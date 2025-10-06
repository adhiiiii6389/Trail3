/**
 * ============================================================================
 * PERIOD NUMBER UTILITIES - TEST & DEMONSTRATION
 * ============================================================================
 * 
 * This script demonstrates and tests the period number calculation utilities.
 * Run with: node utils/testPeriodUtils.js
 */

const {
    calculatePeriodNumber,
    getPeriodDetails,
    getPeriodRangeForDay,
    validatePeriodNumber,
    getAllPeriodsForDay,
    arePeriodsOnSameDay,
    isPeriodInRange,
    getPeriodDescription,
    getAllPeriods,
    timeToPeriodNumber,
    getPeriodMapping,
    DAYS,
    PERIODS_PER_DAY,
    TOTAL_PERIODS
} = require('./periodUtils');

console.log('\n' + '='.repeat(80));
console.log('🔢 PERIOD NUMBER UTILITIES - TEST & DEMONSTRATION');
console.log('='.repeat(80));

// Test 1: Calculate Period Numbers
console.log('\n📊 Test 1: Calculate Period Numbers');
console.log('-'.repeat(80));

const testCases = [
    { day: 'Monday', period: 1, expected: 1 },
    { day: 'Monday', period: 7, expected: 7 },
    { day: 'Tuesday', period: 1, expected: 8 },
    { day: 'Wednesday', period: 2, expected: 16 },
    { day: 'Thursday', period: 1, expected: 22 },
    { day: 'Friday', period: 1, expected: 29 },
    { day: 'Saturday', period: 7, expected: 42 }
];

testCases.forEach(test => {
    const result = calculatePeriodNumber(test.day, test.period);
    const status = result === test.expected ? '✅' : '❌';
    console.log(`${status} ${test.day}, Period ${test.period} = ${result} (expected: ${test.expected})`);
});

// Test 2: Get Period Details (Reverse Operation)
console.log('\n📊 Test 2: Get Period Details (Reverse Calculation)');
console.log('-'.repeat(80));

const periodNumbers = [1, 7, 8, 16, 22, 29, 42];

periodNumbers.forEach(periodNum => {
    const details = getPeriodDetails(periodNum);
    console.log(`Period ${periodNum}: ${details.day}, Period ${details.periodOfDay}`);
});

// Test 3: Get Period Ranges for Each Day
console.log('\n📊 Test 3: Period Ranges for Each Day');
console.log('-'.repeat(80));

DAYS.forEach(day => {
    const range = getPeriodRangeForDay(day);
    console.log(`${day}: Periods ${range.start}-${range.end} (${range.count} periods)`);
});

// Test 4: Validate Period Numbers
console.log('\n📊 Test 4: Validate Period Numbers');
console.log('-'.repeat(80));

const validationTests = [
    { value: 1, expected: true },
    { value: 42, expected: true },
    { value: 0, expected: false },
    { value: 43, expected: false },
    { value: -1, expected: false },
    { value: 'invalid', expected: false },
    { value: 21.5, expected: false }
];

validationTests.forEach(test => {
    const result = validatePeriodNumber(test.value);
    const status = result === test.expected ? '✅' : '❌';
    console.log(`${status} validatePeriodNumber(${test.value}) = ${result} (expected: ${test.expected})`);
});

// Test 5: Get All Periods for a Day
console.log('\n📊 Test 5: All Periods for Wednesday');
console.log('-'.repeat(80));

const wednesdayPeriods = getAllPeriodsForDay('Wednesday');
console.log(`Wednesday periods: [${wednesdayPeriods.join(', ')}]`);

// Test 6: Check if Periods are on Same Day
console.log('\n📊 Test 6: Check if Periods are on Same Day');
console.log('-'.repeat(80));

const sameDayTests = [
    { p1: 1, p2: 5, expected: true, desc: 'Both on Monday' },
    { p1: 7, p2: 8, expected: false, desc: 'Monday and Tuesday' },
    { p1: 15, p2: 21, expected: true, desc: 'Both on Wednesday' }
];

sameDayTests.forEach(test => {
    const result = arePeriodsOnSameDay(test.p1, test.p2);
    const status = result === test.expected ? '✅' : '❌';
    console.log(`${status} Periods ${test.p1} & ${test.p2}: ${result} (${test.desc})`);
});

// Test 7: Check if Period is in Range
console.log('\n📊 Test 7: Check if Period is in Range');
console.log('-'.repeat(80));

const rangeTests = [
    { period: 5, start: 1, end: 7, expected: true },
    { period: 10, start: 1, end: 7, expected: false },
    { period: 20, start: 15, end: 21, expected: true }
];

rangeTests.forEach(test => {
    const result = isPeriodInRange(test.period, test.start, test.end);
    const status = result === test.expected ? '✅' : '❌';
    console.log(`${status} Period ${test.period} in range [${test.start}-${test.end}]: ${result}`);
});

// Test 8: Get Period Descriptions
console.log('\n📊 Test 8: Period Descriptions');
console.log('-'.repeat(80));

const descriptionTests = [1, 16, 29, 42];

descriptionTests.forEach(periodNum => {
    const desc = getPeriodDescription(periodNum);
    console.log(`Period ${periodNum}: ${desc}`);
});

// Test 9: Time to Period Number Conversion
console.log('\n📊 Test 9: Time to Period Number Conversion');
console.log('-'.repeat(80));

const timeTests = [
    { day: 'Monday', time: '08:30', expected: 1 },
    { day: 'Monday', time: '09:30', expected: 2 },
    { day: 'Wednesday', time: '08:30', expected: 15 },
    { day: 'Wednesday', time: '09:30', expected: 16 }
];

timeTests.forEach(test => {
    const result = timeToPeriodNumber(test.day, test.time);
    const status = result === test.expected ? '✅' : '❌';
    console.log(`${status} ${test.day} at ${test.time} = Period ${result} (expected: ${test.expected})`);
});

// Test 10: Complete Weekly Schedule
console.log('\n📊 Test 10: Complete Weekly Schedule (First 14 periods)');
console.log('-'.repeat(80));
console.log('Period | Day       | Period of Day | Description');
console.log('-'.repeat(80));

for (let i = 1; i <= 14; i++) {
    const details = getPeriodDetails(i);
    const desc = getPeriodDescription(i);
    console.log(`${i.toString().padStart(6)} | ${details.day.padEnd(9)} | ${details.periodOfDay.toString().padStart(13)} | ${desc}`);
}

// Test 11: Error Handling
console.log('\n📊 Test 11: Error Handling');
console.log('-'.repeat(80));

console.log('\nTesting invalid inputs:');

try {
    calculatePeriodNumber('InvalidDay', 1);
    console.log('❌ Should have thrown error for invalid day');
} catch (error) {
    console.log('✅ Correctly caught error for invalid day:', error.message);
}

try {
    calculatePeriodNumber('Monday', 8);
    console.log('❌ Should have thrown error for invalid period');
} catch (error) {
    console.log('✅ Correctly caught error for invalid period:', error.message);
}

try {
    getPeriodDetails(43);
    console.log('❌ Should have thrown error for period > 42');
} catch (error) {
    console.log('✅ Correctly caught error for period > 42:', error.message);
}

// Test 12: Period Mapping
console.log('\n📊 Test 12: Period Mapping Summary');
console.log('-'.repeat(80));

console.log(`\nTotal Days: ${DAYS.length}`);
console.log(`Periods per Day: ${PERIODS_PER_DAY}`);
console.log(`Total Periods per Week: ${TOTAL_PERIODS}`);
console.log(`\nDays: ${DAYS.join(', ')}`);

// Display period mapping for each day
console.log('\n📅 Weekly Period Distribution:');
DAYS.forEach(day => {
    const range = getPeriodRangeForDay(day);
    const bar = '█'.repeat(range.count);
    console.log(`${day.padEnd(10)}: ${bar} (${range.start}-${range.end})`);
});

// Test 13: Practical Use Case Examples
console.log('\n📊 Test 13: Practical Use Case Examples');
console.log('-'.repeat(80));

console.log('\n🎯 Example 1: Checking for consecutive periods');
const period1 = 15; // Wednesday, Period 1
const period2 = 16; // Wednesday, Period 2
const details1 = getPeriodDetails(period1);
const details2 = getPeriodDetails(period2);
console.log(`Period ${period1} (${details1.day}, P${details1.periodOfDay}) and Period ${period2} (${details2.day}, P${details2.periodOfDay})`);
console.log(`Are consecutive: ${period2 - period1 === 1 && arePeriodsOnSameDay(period1, period2)}`);

console.log('\n🎯 Example 2: Finding all Monday periods');
const mondayPeriods = getAllPeriodsForDay('Monday');
console.log(`All Monday periods: ${mondayPeriods.join(', ')}`);

console.log('\n🎯 Example 3: Conflict detection');
const teacherPeriod = 10; // Tuesday, Period 3
const newPeriod = 10; // Same period
console.log(`Teacher has class in Period ${teacherPeriod}`);
console.log(`Trying to schedule another class in Period ${newPeriod}`);
console.log(`Conflict detected: ${teacherPeriod === newPeriod ? 'YES ⚠️' : 'NO ✅'}`);

// Summary
console.log('\n' + '='.repeat(80));
console.log('✅ ALL TESTS COMPLETED');
console.log('='.repeat(80));
console.log('\n📝 Summary:');
console.log('   - Period numbers range from 1 to 42');
console.log('   - Each day has 7 periods');
console.log('   - Formula: periodNumber = (dayIndex × 7) + periodOfDay');
console.log('   - Useful for conflict detection and schedule generation');
console.log('\n');
