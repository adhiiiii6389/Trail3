/**
 * ============================================================================
 * PERIOD NUMBER UTILITIES
 * Timetable Management System - Period Calculation Helpers
 * ============================================================================
 * 
 * This module provides utilities for working with period numbers in the
 * timetable system. Period numbers provide a unique identifier for each
 * period slot in the weekly schedule.
 * 
 * Period Number System:
 * - Total periods per week: 42 (6 days × 7 periods)
 * - Monday: Periods 1-7
 * - Tuesday: Periods 8-14
 * - Wednesday: Periods 15-21
 * - Thursday: Periods 22-28
 * - Friday: Periods 29-35
 * - Saturday: Periods 36-42
 * 
 * Formula: periodNumber = (dayIndex × 7) + periodOfDay
 * 
 * Author: Timetable System Team
 * Date: October 6, 2025
 * Version: 1.0.0
 * ============================================================================
 */

// Day mapping constants
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const DAY_TO_INDEX = {
    'Monday': 0,
    'Tuesday': 1,
    'Wednesday': 2,
    'Thursday': 3,
    'Friday': 4,
    'Saturday': 5
};

const PERIODS_PER_DAY = 7;
const TOTAL_PERIODS = 42;

/**
 * Calculate periodNumber from day and period of day
 * 
 * @param {string} day - Day of the week (Monday-Saturday)
 * @param {number} periodOfDay - Period number within the day (1-7)
 * @returns {number} Period number (1-42)
 * @throws {Error} If day or periodOfDay is invalid
 * 
 * @example
 * calculatePeriodNumber('Monday', 1) // Returns 1
 * calculatePeriodNumber('Monday', 7) // Returns 7
 * calculatePeriodNumber('Tuesday', 1) // Returns 8
 * calculatePeriodNumber('Wednesday', 2) // Returns 16
 * calculatePeriodNumber('Saturday', 7) // Returns 42
 */
function calculatePeriodNumber(day, periodOfDay) {
    // Validate day
    const dayIndex = DAY_TO_INDEX[day];
    if (dayIndex === undefined) {
        throw new Error(
            `Invalid day: "${day}". Must be one of: ${DAYS.join(', ')}`
        );
    }
    
    // Validate periodOfDay
    if (!Number.isInteger(periodOfDay) || periodOfDay < 1 || periodOfDay > PERIODS_PER_DAY) {
        throw new Error(
            `Invalid periodOfDay: ${periodOfDay}. Must be an integer between 1 and ${PERIODS_PER_DAY}`
        );
    }
    
    return (dayIndex * PERIODS_PER_DAY) + periodOfDay;
}

/**
 * Get day and period of day from periodNumber
 * Reverse operation of calculatePeriodNumber
 * 
 * @param {number} periodNumber - Period number (1-42)
 * @returns {Object} Object with day (string) and periodOfDay (number)
 * @throws {Error} If periodNumber is invalid
 * 
 * @example
 * getPeriodDetails(1) // Returns { day: 'Monday', periodOfDay: 1 }
 * getPeriodDetails(16) // Returns { day: 'Wednesday', periodOfDay: 2 }
 * getPeriodDetails(42) // Returns { day: 'Saturday', periodOfDay: 7 }
 */
function getPeriodDetails(periodNumber) {
    // Validate periodNumber
    if (!Number.isInteger(periodNumber) || periodNumber < 1 || periodNumber > TOTAL_PERIODS) {
        throw new Error(
            `Invalid periodNumber: ${periodNumber}. Must be an integer between 1 and ${TOTAL_PERIODS}`
        );
    }
    
    // Calculate day index and period of day
    const dayIndex = Math.floor((periodNumber - 1) / PERIODS_PER_DAY);
    const periodOfDay = ((periodNumber - 1) % PERIODS_PER_DAY) + 1;
    
    return {
        day: DAYS[dayIndex],
        periodOfDay: periodOfDay,
        dayIndex: dayIndex
    };
}

/**
 * Get period number range for a specific day
 * 
 * @param {string} day - Day of the week
 * @returns {Object} Object with start and end period numbers (inclusive)
 * @throws {Error} If day is invalid
 * 
 * @example
 * getPeriodRangeForDay('Monday') // Returns { start: 1, end: 7, day: 'Monday', dayIndex: 0 }
 * getPeriodRangeForDay('Wednesday') // Returns { start: 15, end: 21, day: 'Wednesday', dayIndex: 2 }
 */
function getPeriodRangeForDay(day) {
    const dayIndex = DAY_TO_INDEX[day];
    if (dayIndex === undefined) {
        throw new Error(
            `Invalid day: "${day}". Must be one of: ${DAYS.join(', ')}`
        );
    }
    
    const start = (dayIndex * PERIODS_PER_DAY) + 1;
    const end = start + PERIODS_PER_DAY - 1;
    
    return {
        start,
        end,
        day,
        dayIndex,
        count: PERIODS_PER_DAY
    };
}

/**
 * Validate if a period number is valid
 * 
 * @param {number} periodNumber - Period number to validate
 * @returns {boolean} True if valid, false otherwise
 * 
 * @example
 * validatePeriodNumber(1) // Returns true
 * validatePeriodNumber(42) // Returns true
 * validatePeriodNumber(0) // Returns false
 * validatePeriodNumber(43) // Returns false
 */
function validatePeriodNumber(periodNumber) {
    return (
        typeof periodNumber === 'number' &&
        Number.isInteger(periodNumber) &&
        periodNumber >= 1 &&
        periodNumber <= TOTAL_PERIODS
    );
}

/**
 * Get all period numbers for a specific day
 * 
 * @param {string} day - Day of the week
 * @returns {Array<number>} Array of period numbers
 * @throws {Error} If day is invalid
 * 
 * @example
 * getAllPeriodsForDay('Monday') // Returns [1, 2, 3, 4, 5, 6, 7]
 * getAllPeriodsForDay('Wednesday') // Returns [15, 16, 17, 18, 19, 20, 21]
 */
function getAllPeriodsForDay(day) {
    const range = getPeriodRangeForDay(day);
    const periods = [];
    
    for (let i = range.start; i <= range.end; i++) {
        periods.push(i);
    }
    
    return periods;
}

/**
 * Check if two periods are on the same day
 * 
 * @param {number} periodNumber1 - First period number
 * @param {number} periodNumber2 - Second period number
 * @returns {boolean} True if both periods are on the same day
 * 
 * @example
 * arePeriodsOnSameDay(1, 5) // Returns true (both Monday)
 * arePeriodsOnSameDay(7, 8) // Returns false (Monday and Tuesday)
 */
function arePeriodsOnSameDay(periodNumber1, periodNumber2) {
    if (!validatePeriodNumber(periodNumber1) || !validatePeriodNumber(periodNumber2)) {
        return false;
    }
    
    const details1 = getPeriodDetails(periodNumber1);
    const details2 = getPeriodDetails(periodNumber2);
    
    return details1.day === details2.day;
}

/**
 * Check if a period is within a range (inclusive)
 * 
 * @param {number} periodNumber - Period number to check
 * @param {number} startPeriod - Start of range
 * @param {number} endPeriod - End of range
 * @returns {boolean} True if period is within range
 * 
 * @example
 * isPeriodInRange(5, 1, 7) // Returns true
 * isPeriodInRange(10, 1, 7) // Returns false
 */
function isPeriodInRange(periodNumber, startPeriod, endPeriod) {
    return (
        validatePeriodNumber(periodNumber) &&
        validatePeriodNumber(startPeriod) &&
        validatePeriodNumber(endPeriod) &&
        periodNumber >= startPeriod &&
        periodNumber <= endPeriod
    );
}

/**
 * Get a human-readable description of a period
 * 
 * @param {number} periodNumber - Period number (1-42)
 * @returns {string} Human-readable description
 * 
 * @example
 * getPeriodDescription(1) // Returns "Monday - Period 1"
 * getPeriodDescription(16) // Returns "Wednesday - Period 2"
 */
function getPeriodDescription(periodNumber) {
    if (!validatePeriodNumber(periodNumber)) {
        return 'Invalid Period';
    }
    
    const details = getPeriodDetails(periodNumber);
    return `${details.day} - Period ${details.periodOfDay}`;
}

/**
 * Get all periods for the entire week
 * 
 * @returns {Array<Object>} Array of objects with period details
 * 
 * @example
 * getAllPeriods()
 * // Returns:
 * // [
 * //   { periodNumber: 1, day: 'Monday', periodOfDay: 1 },
 * //   { periodNumber: 2, day: 'Monday', periodOfDay: 2 },
 * //   ...
 * //   { periodNumber: 42, day: 'Saturday', periodOfDay: 7 }
 * // ]
 */
function getAllPeriods() {
    const allPeriods = [];
    
    for (let i = 1; i <= TOTAL_PERIODS; i++) {
        const details = getPeriodDetails(i);
        allPeriods.push({
            periodNumber: i,
            day: details.day,
            periodOfDay: details.periodOfDay,
            description: getPeriodDescription(i)
        });
    }
    
    return allPeriods;
}

/**
 * Convert time string to period number (approximate)
 * This is a helper for mapping time slots to periods
 * 
 * @param {string} day - Day of the week
 * @param {string} time - Time in HH:MM format
 * @returns {number|null} Approximate period number or null if invalid
 * 
 * @example
 * // Assuming standard time slots:
 * // Period 1: 08:30-09:30, Period 2: 09:30-10:30, etc.
 * timeToPeriodNumber('Monday', '08:30') // Returns 1
 * timeToPeriodNumber('Monday', '09:30') // Returns 2
 */
function timeToPeriodNumber(day, time) {
    // Standard time slots (can be customized based on your schedule)
    const timeSlots = {
        '08:30': 1, '09:30': 2, '10:30': 3, '11:45': 4,
        '12:45': 5, '13:45': 6, '14:45': 7
    };
    
    const periodOfDay = timeSlots[time];
    if (!periodOfDay) {
        return null;
    }
    
    try {
        return calculatePeriodNumber(day, periodOfDay);
    } catch (error) {
        return null;
    }
}

/**
 * Get period mapping object for quick lookups
 * 
 * @returns {Object} Mapping of period numbers to details
 */
function getPeriodMapping() {
    const mapping = {};
    
    for (let i = 1; i <= TOTAL_PERIODS; i++) {
        const details = getPeriodDetails(i);
        mapping[i] = {
            day: details.day,
            periodOfDay: details.periodOfDay,
            description: getPeriodDescription(i)
        };
    }
    
    return mapping;
}

// ============================================================================
// EXPORTS
// ============================================================================

module.exports = {
    // Constants
    DAYS,
    DAY_TO_INDEX,
    PERIODS_PER_DAY,
    TOTAL_PERIODS,
    
    // Core functions
    calculatePeriodNumber,
    getPeriodDetails,
    getPeriodRangeForDay,
    validatePeriodNumber,
    
    // Utility functions
    getAllPeriodsForDay,
    arePeriodsOnSameDay,
    isPeriodInRange,
    getPeriodDescription,
    getAllPeriods,
    timeToPeriodNumber,
    getPeriodMapping
};
