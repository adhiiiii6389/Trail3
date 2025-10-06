/**
 * API Service for Timetable Management System
 * Centralized service for making HTTP requests to the backend API
 * 
 * @module apiService
 * @requires axios
 */

import axios from 'axios';

// ============================================================================
// AXIOS INSTANCE CONFIGURATION
// ============================================================================

/**
 * Create axios instance with default configuration
 * Base URL points to the backend API server
 */
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 10000, // 10 seconds
  headers: {
    'Content-Type': 'application/json'
  }
  // Note: withCredentials removed to prevent CORS issues
});

// ============================================================================
// API SERVICE FUNCTIONS
// ============================================================================

/**
 * Get student timetable for specific semester, section, and batch
 * 
 * @param {number} semester - Semester number (1-8)
 * @param {string} section - Section letter (A, B, C)
 * @param {string} batch - Batch identifier (A1, A2, A3, etc.)
 * @returns {Promise<Object>} Timetable data object with:
 *   - success: boolean
 *   - semester: number
 *   - section: string
 *   - batch: string
 *   - count: number
 *   - data: Array<{ day: string, periods: Array }>
 * @throws {Error} If request fails or data not found
 * 
 * @example
 * const timetable = await getStudentTimetable(5, 'A', 'A1');
 * console.log(timetable.data); // Array of days with periods
 */
export const getStudentTimetable = async (semester, section, batch) => {
  try {
    const response = await api.get(`/timetable/student/${semester}/${section}/${batch}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching student timetable:', error);
    
    // Handle different error scenarios
    if (error.response) {
      // Server responded with error status (4xx, 5xx)
      const errorMessage = error.response.data?.error || 'Failed to fetch student timetable';
      throw new Error(errorMessage);
    } else if (error.request) {
      // Request made but no response received
      throw new Error('Unable to connect to server. Please check your internet connection.');
    } else {
      // Something else went wrong in setting up the request
      throw new Error('An unexpected error occurred. Please try again.');
    }
  }
};

/**
 * Get teacher timetable/schedule for a specific teacher
 * 
 * @param {string} teacherId - Teacher's unique identifier (database ID)
 * @returns {Promise<Object>} Teacher schedule data object with:
 *   - success: boolean
 *   - teacherId: string
 *   - teacherName: string
 *   - totalClasses: number
 *   - totalHoursPerWeek: number
 *   - data: Array<{ day: string, classes: Array }>
 * @throws {Error} If request fails or teacher not found
 * 
 * @example
 * const schedule = await getTeacherTimetable('RUHynhzswqNWLDsthPs7');
 * console.log(schedule.totalHoursPerWeek); // e.g., 11
 */
export const getTeacherTimetable = async (teacherId) => {
  try {
    const response = await api.get(`/timetable/teacher/${teacherId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching teacher timetable:', error);
    
    if (error.response) {
      // Handle specific error cases
      if (error.response.status === 404) {
        throw new Error('Teacher not found or has no assigned classes.');
      }
      const errorMessage = error.response.data?.error || 'Failed to fetch teacher schedule';
      throw new Error(errorMessage);
    } else if (error.request) {
      throw new Error('Unable to connect to server. Please check your internet connection.');
    } else {
      throw new Error('An unexpected error occurred. Please try again.');
    }
  }
};

/**
 * Get list of all teachers who have assigned classes
 * 
 * @returns {Promise<Object>} Teachers list data object with:
 *   - success: boolean
 *   - count: number
 *   - teachers: Array<{ id: string, name: string }>
 * @throws {Error} If request fails
 * 
 * @example
 * const teachersList = await getTeachersList();
 * console.log(teachersList.teachers); // Array of teacher objects
 */
export const getTeachersList = async () => {
  try {
    const response = await api.get('/timetable/teachers/list');
    return response.data;
  } catch (error) {
    console.error('Error fetching teachers list:', error);
    
    if (error.response) {
      const errorMessage = error.response.data?.error || 'Failed to fetch teachers list';
      throw new Error(errorMessage);
    } else if (error.request) {
      throw new Error('Unable to connect to server. Please check your internet connection.');
    } else {
      throw new Error('An unexpected error occurred. Please try again.');
    }
  }
};

/**
 * Get complete section timetable (admin view) showing all batches
 * 
 * @param {number} semester - Semester number (1-8)
 * @param {string} section - Section letter (A, B, C)
 * @returns {Promise<Object>} Section timetable data object with:
 *   - success: boolean
 *   - semester: number
 *   - section: string
 *   - batches: Array<string>
 *   - count: number
 *   - data: Array<{ day: string, schedule: Array }>
 * @throws {Error} If request fails or section not found
 * 
 * @example
 * const sectionData = await getSectionTimetable(5, 'A');
 * console.log(sectionData.batches); // ['All', 'A1', 'A2', 'A3']
 */
export const getSectionTimetable = async (semester, section) => {
  try {
    const response = await api.get(`/timetable/section/${semester}/${section}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching section timetable:', error);
    
    if (error.response) {
      if (error.response.status === 404) {
        throw new Error('Section not found. Please verify semester and section.');
      }
      const errorMessage = error.response.data?.error || 'Failed to fetch section timetable';
      throw new Error(errorMessage);
    } else if (error.request) {
      throw new Error('Unable to connect to server. Please check your internet connection.');
    } else {
      throw new Error('An unexpected error occurred. Please try again.');
    }
  }
};

/**
 * Get timetable for a specific day
 * 
 * @param {number} semester - Semester number (1-8)
 * @param {string} section - Section letter (A, B, C)
 * @param {string} day - Day of the week (Monday, Tuesday, Wednesday, Thursday, Friday, Saturday)
 * @returns {Promise<Object>} Daily timetable data object with:
 *   - success: boolean
 *   - semester: number
 *   - section: string
 *   - day: string
 *   - date: string (ISO date format)
 *   - count: number
 *   - data: Array<{ startTime, endTime, courseName, etc. }>
 * @throws {Error} If request fails or no classes scheduled
 * 
 * @example
 * const daySchedule = await getDayTimetable(5, 'A', 'Monday');
 * console.log(daySchedule.data); // Array of periods for Monday
 */
export const getDayTimetable = async (semester, section, day) => {
  try {
    const response = await api.get(`/timetable/day/${semester}/${section}/${day}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching day timetable:', error);
    
    if (error.response) {
      if (error.response.status === 404) {
        throw new Error(`No classes scheduled for ${day}. This might be a holiday.`);
      }
      const errorMessage = error.response.data?.error || 'Failed to fetch day timetable';
      throw new Error(errorMessage);
    } else if (error.request) {
      throw new Error('Unable to connect to server. Please check your internet connection.');
    } else {
      throw new Error('An unexpected error occurred. Please try again.');
    }
  }
};

/**
 * Get room occupancy schedule for the week
 * 
 * @param {string} roomId - Room's unique identifier (e.g., 'ROOM-001')
 * @returns {Promise<Object>} Room schedule data object with:
 *   - success: boolean
 *   - roomId: string
 *   - roomName: string
 *   - totalBookings: number
 *   - hoursPerWeek: number
 *   - utilizationPercentage: number
 *   - data: Array<{ day: string, occupancy: Array }>
 * @throws {Error} If request fails or room not found
 * 
 * @example
 * const roomData = await getRoomSchedule('ROOM-001');
 * console.log(roomData.utilizationPercentage); // e.g., 43
 */
export const getRoomSchedule = async (roomId) => {
  try {
    const response = await api.get(`/timetable/room/${roomId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching room schedule:', error);
    
    if (error.response) {
      if (error.response.status === 404) {
        throw new Error('Room not found or has no bookings.');
      }
      const errorMessage = error.response.data?.error || 'Failed to fetch room schedule';
      throw new Error(errorMessage);
    } else if (error.request) {
      throw new Error('Unable to connect to server. Please check your internet connection.');
    } else {
      throw new Error('An unexpected error occurred. Please try again.');
    }
  }
};

/**
 * Get timetable system statistics (admin dashboard)
 * 
 * @returns {Promise<Object>} Statistics data object with:
 *   - success: boolean
 *   - statistics: {
 *       totalEntries: number,
 *       publishedEntries: number,
 *       draftEntries: number,
 *       archivedEntries: number,
 *       sectionsConfigured: Array<string>,
 *       semestersConfigured: Array<number>,
 *       teachersAssigned: number,
 *       roomsUsed: number,
 *       coursesOffered: number
 *     }
 * @throws {Error} If request fails or server error
 * 
 * @example
 * const stats = await getTimetableStats();
 * console.log(stats.statistics.totalEntries); // e.g., 155
 */
export const getTimetableStats = async () => {
  try {
    const response = await api.get('/timetable/all');
    return response.data;
  } catch (error) {
    console.error('Error fetching timetable statistics:', error);
    
    if (error.response) {
      if (error.response.status === 500) {
        throw new Error('Server error occurred. Please try again later.');
      }
      const errorMessage = error.response.data?.error || 'Failed to fetch statistics';
      throw new Error(errorMessage);
    } else if (error.request) {
      throw new Error('Unable to connect to server. Please check your internet connection.');
    } else {
      throw new Error('An unexpected error occurred. Please try again.');
    }
  }
};

// ============================================================================
// ADDITIONAL UTILITY FUNCTIONS
// ============================================================================

/**
 * Check backend API health status
 * 
 * @returns {Promise<Object>} Health check response with:
 *   - success: boolean
 *   - message: string
 *   - timestamp: string
 *   - uptime: number
 *   - environment: string
 * @throws {Error} If server is not responding
 * 
 * @example
 * const health = await checkAPIHealth();
 * console.log(health.message); // "Server is running"
 */
export const checkAPIHealth = async () => {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    console.error('Error checking API health:', error);
    throw new Error('Backend server is not responding. Please check if the server is running on port 5000.');
  }
};

/**
 * Get axios instance for custom requests
 * Use this if you need to make custom API calls not covered by the above functions
 * 
 * @returns {AxiosInstance} Configured axios instance
 * 
 * @example
 * const customAPI = getAxiosInstance();
 * const response = await customAPI.get('/custom-endpoint');
 */
export const getAxiosInstance = () => api;

// ============================================================================
// DEFAULT EXPORT
// ============================================================================

const apiService = {
  getStudentTimetable,
  getTeacherTimetable,
  getTeachersList,
  getSectionTimetable,
  getDayTimetable,
  getRoomSchedule,
  getTimetableStats,
  checkAPIHealth,
  getAxiosInstance
};

export default apiService;
