// ============================================================================
// COURSES ROUTES - CRUD Operations
// ============================================================================
// Express router for managing courses in Firestore
// Collection: COURSES (uppercase - matches Stage 2 setup)
// ============================================================================

const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');

// Get Firestore instance
const db = admin.firestore();
const COURSES_COLLECTION = 'courses'; // lowercase collection name

// ============================================================================
// VALIDATION HELPER
// ============================================================================

/**
 * Validates course data for create/update operations
 * @param {Object} data - Course data to validate
 * @param {boolean} isUpdate - Whether this is an update operation (makes fields optional)
 * @returns {Object} { valid: boolean, errors: array }
 */
const validateCourseData = (data, isUpdate = false) => {
  const errors = [];
  
  // Required fields for creation
  if (!isUpdate) {
    if (!data.courseName || typeof data.courseName !== 'string' || data.courseName.trim() === '') {
      errors.push('courseName is required and must be a non-empty string');
    }
    
    if (!data.courseCode || typeof data.courseCode !== 'string' || data.courseCode.trim() === '') {
      errors.push('courseCode is required and must be a non-empty string');
    }
    
    if (!data.courseType || !['Theory', 'Lab', 'Activity'].includes(data.courseType)) {
      errors.push('courseType is required and must be one of: Theory, Lab, Activity');
    }
    
    if (!data.department || typeof data.department !== 'string' || data.department.trim() === '') {
      errors.push('department is required and must be a non-empty string');
    }
    
    if (!data.semester || typeof data.semester !== 'number' || data.semester < 1 || data.semester > 8) {
      errors.push('semester is required and must be a number between 1 and 8');
    }
    
    if (!data.credits || typeof data.credits !== 'number' || data.credits <= 0) {
      errors.push('credits is required and must be a positive number');
    }
    
    if (!data.weeklyHours || typeof data.weeklyHours !== 'number' || data.weeklyHours <= 0) {
      errors.push('weeklyHours is required and must be a positive number');
    }
  }
  
  // Validate fields if provided (for both create and update)
  if (data.courseName !== undefined && (typeof data.courseName !== 'string' || data.courseName.trim() === '')) {
    errors.push('courseName must be a non-empty string');
  }
  
  if (data.courseCode !== undefined && (typeof data.courseCode !== 'string' || data.courseCode.trim() === '')) {
    errors.push('courseCode must be a non-empty string');
  }
  
  if (data.courseType !== undefined && !['Theory', 'Lab', 'Activity'].includes(data.courseType)) {
    errors.push('courseType must be one of: Theory, Lab, Activity');
  }
  
  if (data.department !== undefined && (typeof data.department !== 'string' || data.department.trim() === '')) {
    errors.push('department must be a non-empty string');
  }
  
  if (data.semester !== undefined && (typeof data.semester !== 'number' || data.semester < 1 || data.semester > 8)) {
    errors.push('semester must be a number between 1 and 8');
  }
  
  if (data.credits !== undefined && (typeof data.credits !== 'number' || data.credits <= 0)) {
    errors.push('credits must be a positive number');
  }
  
  if (data.weeklyHours !== undefined && (typeof data.weeklyHours !== 'number' || data.weeklyHours <= 0)) {
    errors.push('weeklyHours must be a positive number');
  }
  
  if (data.isElective !== undefined && typeof data.isElective !== 'boolean') {
    errors.push('isElective must be a boolean');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
};

// ============================================================================
// GET /api/courses - Fetch all courses
// ============================================================================

router.get('/', async (req, res) => {
  try {
    console.log('📚 Fetching all courses...');
    
    const coursesSnapshot = await db.collection(COURSES_COLLECTION).get();
    
    if (coursesSnapshot.empty) {
      console.log('⚠️ No courses found in collection');
      return res.status(200).json({
        success: true,
        message: 'No courses found',
        data: [],
        count: 0
      });
    }
    
    const courses = [];
    coursesSnapshot.forEach(doc => {
      courses.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    // Sort by courseCode
    courses.sort((a, b) => a.courseCode.localeCompare(b.courseCode));
    
    console.log(`✅ Successfully fetched ${courses.length} courses`);
    
    return res.status(200).json({
      success: true,
      message: `Found ${courses.length} courses`,
      data: courses,
      count: courses.length
    });
    
  } catch (error) {
    console.error('❌ Error fetching courses:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch courses',
      error: error.message
    });
  }
});

// ============================================================================
// GET /api/courses/:id - Fetch single course by ID
// ============================================================================

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`📚 Fetching course with ID: ${id}`);
    
    const courseDoc = await db.collection(COURSES_COLLECTION).doc(id).get();
    
    if (!courseDoc.exists) {
      console.log(`⚠️ Course not found with ID: ${id}`);
      return res.status(404).json({
        success: false,
        message: `Course not found with ID: ${id}`
      });
    }
    
    const course = {
      id: courseDoc.id,
      ...courseDoc.data()
    };
    
    console.log(`✅ Successfully fetched course: ${course.courseName}`);
    
    return res.status(200).json({
      success: true,
      message: 'Course found',
      data: course
    });
    
  } catch (error) {
    console.error('❌ Error fetching course:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch course',
      error: error.message
    });
  }
});

// ============================================================================
// POST /api/courses - Create new course
// ============================================================================

router.post('/', async (req, res) => {
  try {
    console.log('📚 Creating new course...');
    console.log('Request body:', req.body);
    
    // Validate request data
    const validation = validateCourseData(req.body, false);
    if (!validation.valid) {
      console.log('⚠️ Validation failed:', validation.errors);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }
    
    // Check if courseCode already exists
    const existingCourse = await db.collection(COURSES_COLLECTION)
      .where('courseCode', '==', req.body.courseCode)
      .get();
    
    if (!existingCourse.empty) {
      console.log(`⚠️ Course code already exists: ${req.body.courseCode}`);
      return res.status(400).json({
        success: false,
        message: `Course with code ${req.body.courseCode} already exists`
      });
    }
    
    // Prepare course data
    const courseData = {
      courseName: req.body.courseName.trim(),
      courseCode: req.body.courseCode.trim().toUpperCase(),
      courseType: req.body.courseType,
      department: req.body.department.trim(),
      semester: parseInt(req.body.semester),
      credits: parseFloat(req.body.credits),
      weeklyHours: parseFloat(req.body.weeklyHours),
      isElective: req.body.isElective || false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    
    // Add course to Firestore
    const docRef = await db.collection(COURSES_COLLECTION).add(courseData);
    
    console.log(`✅ Course created successfully with ID: ${docRef.id}`);
    
    return res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: {
        id: docRef.id,
        ...courseData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('❌ Error creating course:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create course',
      error: error.message
    });
  }
});

// ============================================================================
// PUT /api/courses/:id - Update existing course
// ============================================================================

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`📚 Updating course with ID: ${id}`);
    console.log('Request body:', req.body);
    
    // Check if course exists
    const courseDoc = await db.collection(COURSES_COLLECTION).doc(id).get();
    
    if (!courseDoc.exists) {
      console.log(`⚠️ Course not found with ID: ${id}`);
      return res.status(404).json({
        success: false,
        message: `Course not found with ID: ${id}`
      });
    }
    
    // Validate request data (update mode)
    const validation = validateCourseData(req.body, true);
    if (!validation.valid) {
      console.log('⚠️ Validation failed:', validation.errors);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }
    
    // If courseCode is being updated, check for uniqueness
    if (req.body.courseCode && req.body.courseCode !== courseDoc.data().courseCode) {
      const existingCourse = await db.collection(COURSES_COLLECTION)
        .where('courseCode', '==', req.body.courseCode)
        .get();
      
      if (!existingCourse.empty) {
        console.log(`⚠️ Course code already exists: ${req.body.courseCode}`);
        return res.status(400).json({
          success: false,
          message: `Course with code ${req.body.courseCode} already exists`
        });
      }
    }
    
    // Prepare update data (only include provided fields)
    const updateData = {
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    
    if (req.body.courseName !== undefined) {
      updateData.courseName = req.body.courseName.trim();
    }
    
    if (req.body.courseCode !== undefined) {
      updateData.courseCode = req.body.courseCode.trim().toUpperCase();
    }
    
    if (req.body.courseType !== undefined) {
      updateData.courseType = req.body.courseType;
    }
    
    if (req.body.department !== undefined) {
      updateData.department = req.body.department.trim();
    }
    
    if (req.body.semester !== undefined) {
      updateData.semester = parseInt(req.body.semester);
    }
    
    if (req.body.credits !== undefined) {
      updateData.credits = parseFloat(req.body.credits);
    }
    
    if (req.body.weeklyHours !== undefined) {
      updateData.weeklyHours = parseFloat(req.body.weeklyHours);
    }
    
    if (req.body.isElective !== undefined) {
      updateData.isElective = req.body.isElective;
    }
    
    // Update course in Firestore
    await db.collection(COURSES_COLLECTION).doc(id).update(updateData);
    
    // Fetch updated document
    const updatedDoc = await db.collection(COURSES_COLLECTION).doc(id).get();
    const updatedCourse = {
      id: updatedDoc.id,
      ...updatedDoc.data()
    };
    
    console.log(`✅ Course updated successfully: ${updatedCourse.courseName}`);
    
    return res.status(200).json({
      success: true,
      message: 'Course updated successfully',
      data: updatedCourse
    });
    
  } catch (error) {
    console.error('❌ Error updating course:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update course',
      error: error.message
    });
  }
});

// ============================================================================
// DELETE /api/courses/:id - Delete course by ID
// ============================================================================

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`📚 Deleting course with ID: ${id}`);
    
    // Check if course exists
    const courseDoc = await db.collection(COURSES_COLLECTION).doc(id).get();
    
    if (!courseDoc.exists) {
      console.log(`⚠️ Course not found with ID: ${id}`);
      return res.status(404).json({
        success: false,
        message: `Course not found with ID: ${id}`
      });
    }
    
    const courseData = courseDoc.data();
    
    // Delete course from Firestore
    await db.collection(COURSES_COLLECTION).doc(id).delete();
    
    console.log(`✅ Course deleted successfully: ${courseData.courseName} (${courseData.courseCode})`);
    
    return res.status(200).json({
      success: true,
      message: 'Course deleted successfully',
      data: {
        id,
        courseName: courseData.courseName,
        courseCode: courseData.courseCode
      }
    });
    
  } catch (error) {
    console.error('❌ Error deleting course:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete course',
      error: error.message
    });
  }
});

// ============================================================================
// EXPORT ROUTER
// ============================================================================

module.exports = router;
