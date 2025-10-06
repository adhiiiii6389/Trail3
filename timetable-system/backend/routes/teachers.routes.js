// ============================================================================
// TEACHERS ROUTES - CRUD Operations
// ============================================================================
// Express router for managing teachers in Firestore
// Collection: teachers (lowercase)
// ============================================================================

const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');

// Get Firestore instance
const db = admin.firestore();
const TEACHERS_COLLECTION = 'teachers'; // lowercase collection name to match existing data

// ============================================================================
// VALIDATION HELPER
// ============================================================================

/**
 * Validates teacher data for create/update operations
 * @param {Object} data - Teacher data to validate
 * @param {boolean} isUpdate - Whether this is an update operation (makes fields optional)
 * @returns {Object} { valid: boolean, errors: array }
 */
const validateTeacherData = (data, isUpdate = false) => {
  const errors = [];
  
  // Faculty code regex pattern (e.g., FAC001)
  const facultyCodeRegex = /^FAC\d{3}$/;
  
  // Required fields for creation
  if (!isUpdate) {
    if (!data.teacherName || typeof data.teacherName !== 'string' || data.teacherName.trim() === '') {
      errors.push('teacherName is required and must be a non-empty string');
    }
    
    if (!data.department || typeof data.department !== 'string' || data.department.trim() === '') {
      errors.push('department is required and must be a non-empty string');
    }
    
    if (!data.specialization || typeof data.specialization !== 'string' || data.specialization.trim() === '') {
      errors.push('specialization is required and must be a non-empty string');
    }
    
    if (!data.qualification || typeof data.qualification !== 'string' || data.qualification.trim() === '') {
      errors.push('qualification is required and must be a non-empty string');
    }
    
    if (!data.facultyCode || typeof data.facultyCode !== 'string' || data.facultyCode.trim() === '') {
      errors.push('facultyCode is required and must be a non-empty string');
    } else if (!facultyCodeRegex.test(data.facultyCode)) {
      errors.push('facultyCode must be in format FAC### (e.g., FAC001)');
    }
    
    if (data.maxWeeklyHours === undefined || typeof data.maxWeeklyHours !== 'number' || data.maxWeeklyHours < 10 || data.maxWeeklyHours > 30) {
      errors.push('maxWeeklyHours is required and must be a number between 10 and 30');
    }
  }
  
  // Validate fields if provided (for both create and update)
  if (data.teacherName !== undefined && (typeof data.teacherName !== 'string' || data.teacherName.trim() === '')) {
    errors.push('teacherName must be a non-empty string');
  }
  
  if (data.department !== undefined && (typeof data.department !== 'string' || data.department.trim() === '')) {
    errors.push('department must be a non-empty string');
  }
  
  if (data.specialization !== undefined && (typeof data.specialization !== 'string' || data.specialization.trim() === '')) {
    errors.push('specialization must be a non-empty string');
  }
  
  if (data.qualification !== undefined && (typeof data.qualification !== 'string' || data.qualification.trim() === '')) {
    errors.push('qualification must be a non-empty string');
  }
  
  if (data.facultyCode !== undefined) {
    if (typeof data.facultyCode !== 'string' || data.facultyCode.trim() === '') {
      errors.push('facultyCode must be a non-empty string');
    } else if (!facultyCodeRegex.test(data.facultyCode)) {
      errors.push('facultyCode must be in format FAC### (e.g., FAC001)');
    }
  }
  
  if (data.maxWeeklyHours !== undefined && (typeof data.maxWeeklyHours !== 'number' || data.maxWeeklyHours < 10 || data.maxWeeklyHours > 30)) {
    errors.push('maxWeeklyHours must be a number between 10 and 30');
  }
  
  if (data.assignedCourses !== undefined && !Array.isArray(data.assignedCourses)) {
    errors.push('assignedCourses must be an array');
  }
  
  if (data.preferredTimeSlots !== undefined && !Array.isArray(data.preferredTimeSlots)) {
    errors.push('preferredTimeSlots must be an array');
  }
  
  if (data.unavailableSlots !== undefined && !Array.isArray(data.unavailableSlots)) {
    errors.push('unavailableSlots must be an array');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
};

// ============================================================================
// GET /api/teachers - Fetch all teachers
// ============================================================================

router.get('/', async (req, res) => {
  try {
    console.log('👨‍🏫 Fetching all teachers...');
    
    const teachersSnapshot = await db.collection(TEACHERS_COLLECTION).get();
    
    if (teachersSnapshot.empty) {
      console.log('⚠️ No teachers found in collection');
      return res.status(200).json({
        success: true,
        message: 'No teachers found',
        data: [],
        count: 0
      });
    }
    
    const teachers = [];
    teachersSnapshot.forEach(doc => {
      teachers.push({
        id: doc.id,
        teacherId: doc.id, // Use document ID as teacherId
        ...doc.data()
      });
    });
    
    // Sort by facultyCode
    teachers.sort((a, b) => a.facultyCode?.localeCompare(b.facultyCode) || 0);
    
    console.log(`✅ Successfully fetched ${teachers.length} teachers`);
    
    return res.status(200).json({
      success: true,
      message: `Found ${teachers.length} teachers`,
      data: teachers,
      count: teachers.length
    });
    
  } catch (error) {
    console.error('❌ Error fetching teachers:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch teachers',
      error: error.message
    });
  }
});

// ============================================================================
// GET /api/teachers/:id - Fetch single teacher by ID
// ============================================================================

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`👨‍🏫 Fetching teacher with ID: ${id}`);
    
    const teacherDoc = await db.collection(TEACHERS_COLLECTION).doc(id).get();
    
    if (!teacherDoc.exists) {
      console.log(`⚠️ Teacher not found with ID: ${id}`);
      return res.status(404).json({
        success: false,
        message: `Teacher not found with ID: ${id}`
      });
    }
    
    const teacher = {
      id: teacherDoc.id,
      teacherId: teacherDoc.id, // Use document ID as teacherId
      ...teacherDoc.data()
    };
    
    console.log(`✅ Successfully fetched teacher: ${teacher.teacherName || 'Unknown'}`);
    
    return res.status(200).json({
      success: true,
      message: 'Teacher found',
      data: teacher
    });
    
  } catch (error) {
    console.error('❌ Error fetching teacher:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch teacher',
      error: error.message
    });
  }
});

// ============================================================================
// POST /api/teachers - Create new teacher
// ============================================================================

router.post('/', async (req, res) => {
  try {
    console.log('👨‍🏫 Creating new teacher...');
    console.log('Request body:', req.body);
    
    // Validate request data
    const validation = validateTeacherData(req.body, false);
    if (!validation.valid) {
      console.log('⚠️ Validation failed:', validation.errors);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }
    
    // Check if facultyCode already exists
    const existingTeacher = await db.collection(TEACHERS_COLLECTION)
      .where('facultyCode', '==', req.body.facultyCode.toUpperCase())
      .get();
    
    if (!existingTeacher.empty) {
      console.log(`⚠️ Faculty code already exists: ${req.body.facultyCode}`);
      return res.status(400).json({
        success: false,
        message: `Teacher with faculty code ${req.body.facultyCode} already exists`
      });
    }
    
    // Prepare teacher data
    const teacherData = {
      teacherName: req.body.teacherName.trim(),
      department: req.body.department.trim(),
      specialization: req.body.specialization.trim(),
      qualification: req.body.qualification.trim(),
      facultyCode: req.body.facultyCode.toUpperCase(),
      assignedCourses: req.body.assignedCourses || [],
      maxWeeklyHours: parseFloat(req.body.maxWeeklyHours) || 20,
      preferredTimeSlots: req.body.preferredTimeSlots || [],
      unavailableSlots: req.body.unavailableSlots || [],
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    
    // Add teacher to Firestore
    const docRef = await db.collection(TEACHERS_COLLECTION).add(teacherData);
    
    console.log(`✅ Teacher created successfully with ID: ${docRef.id}`);
    
    return res.status(201).json({
      success: true,
      message: 'Teacher created successfully',
      data: {
        id: docRef.id,
        teacherId: docRef.id, // Document ID is teacherId
        ...teacherData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('❌ Error creating teacher:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create teacher',
      error: error.message
    });
  }
});

// ============================================================================
// PUT /api/teachers/:id - Update existing teacher
// ============================================================================

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`👨‍🏫 Updating teacher with ID: ${id}`);
    console.log('Request body:', req.body);
    
    // Check if teacher exists
    const teacherDoc = await db.collection(TEACHERS_COLLECTION).doc(id).get();
    
    if (!teacherDoc.exists) {
      console.log(`⚠️ Teacher not found with ID: ${id}`);
      return res.status(404).json({
        success: false,
        message: `Teacher not found with ID: ${id}`
      });
    }
    
    // Validate request data (update mode)
    const validation = validateTeacherData(req.body, true);
    if (!validation.valid) {
      console.log('⚠️ Validation failed:', validation.errors);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }
    
    // If facultyCode is being updated, check for uniqueness
    if (req.body.facultyCode && req.body.facultyCode.toUpperCase() !== teacherDoc.data().facultyCode) {
      const existingTeacher = await db.collection(TEACHERS_COLLECTION)
        .where('facultyCode', '==', req.body.facultyCode.toUpperCase())
        .get();
      
      if (!existingTeacher.empty) {
        console.log(`⚠️ Faculty code already exists: ${req.body.facultyCode}`);
        return res.status(400).json({
          success: false,
          message: `Teacher with faculty code ${req.body.facultyCode} already exists`
        });
      }
    }
    
    // Prepare update data (only include provided fields, exclude teacherId)
    const updateData = {
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    
    if (req.body.teacherName !== undefined) {
      updateData.teacherName = req.body.teacherName.trim();
    }
    
    if (req.body.department !== undefined) {
      updateData.department = req.body.department.trim();
    }
    
    if (req.body.specialization !== undefined) {
      updateData.specialization = req.body.specialization.trim();
    }
    
    if (req.body.qualification !== undefined) {
      updateData.qualification = req.body.qualification.trim();
    }
    
    if (req.body.facultyCode !== undefined) {
      updateData.facultyCode = req.body.facultyCode.toUpperCase();
    }
    
    if (req.body.assignedCourses !== undefined) {
      updateData.assignedCourses = req.body.assignedCourses;
    }
    
    if (req.body.maxWeeklyHours !== undefined) {
      updateData.maxWeeklyHours = parseFloat(req.body.maxWeeklyHours);
    }
    
    if (req.body.preferredTimeSlots !== undefined) {
      updateData.preferredTimeSlots = req.body.preferredTimeSlots;
    }
    
    if (req.body.unavailableSlots !== undefined) {
      updateData.unavailableSlots = req.body.unavailableSlots;
    }
    
    // Update teacher in Firestore
    await db.collection(TEACHERS_COLLECTION).doc(id).update(updateData);
    
    // Fetch updated document
    const updatedDoc = await db.collection(TEACHERS_COLLECTION).doc(id).get();
    const updatedTeacher = {
      id: updatedDoc.id,
      teacherId: updatedDoc.id, // Document ID is teacherId
      ...updatedDoc.data()
    };
    
    console.log(`✅ Teacher updated successfully: ${updatedTeacher.teacherName || 'Unknown'}`);
    
    return res.status(200).json({
      success: true,
      message: 'Teacher updated successfully',
      data: updatedTeacher
    });
    
  } catch (error) {
    console.error('❌ Error updating teacher:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update teacher',
      error: error.message
    });
  }
});

// ============================================================================
// DELETE /api/teachers/:id - Delete teacher by ID
// ============================================================================

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`👨‍🏫 Deleting teacher with ID: ${id}`);
    
    // Check if teacher exists
    const teacherDoc = await db.collection(TEACHERS_COLLECTION).doc(id).get();
    
    if (!teacherDoc.exists) {
      console.log(`⚠️ Teacher not found with ID: ${id}`);
      return res.status(404).json({
        success: false,
        message: `Teacher not found with ID: ${id}`
      });
    }
    
    const teacherData = teacherDoc.data();
    
    // Delete teacher from Firestore
    await db.collection(TEACHERS_COLLECTION).doc(id).delete();
    
    console.log(`✅ Teacher deleted successfully: ${teacherData.teacherName || 'Unknown'} (${teacherData.facultyCode || 'No Code'})`);
    
    return res.status(200).json({
      success: true,
      message: 'Teacher deleted successfully',
      data: {
        id,
        teacherId: id,
        teacherName: teacherData.teacherName,
        facultyCode: teacherData.facultyCode
      }
    });
    
  } catch (error) {
    console.error('❌ Error deleting teacher:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete teacher',
      error: error.message
    });
  }
});

// ============================================================================
// EXPORT ROUTER
// ============================================================================

module.exports = router;
