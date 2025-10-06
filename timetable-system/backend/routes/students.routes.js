// ============================================================================
// STUDENTS ROUTES - CRUD Operations
// ============================================================================
// Express router for managing students in Firestore
// Collection: STUDENTS (UPPERCASE)
// ============================================================================

const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');

// Get Firestore instance
const db = admin.firestore();
const STUDENTS_COLLECTION = 'students'; // UPPERCASE collection name

// Valid sections and batches
const VALID_SECTIONS = ['A', 'B', 'C'];
const VALID_BATCHES = ['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3'];

// ============================================================================
// VALIDATION HELPER
// ============================================================================

/**
 * Validates student data for create/update operations
 * @param {Object} data - Student data to validate
 * @param {boolean} isUpdate - Whether this is an update operation (makes fields optional)
 * @returns {Object} { valid: boolean, errors: array }
 */
const validateStudentData = (data, isUpdate = false) => {
  const errors = [];
  
  // Roll number format validation (e.g., 5A01, 5B12, 5C23)
  const rollNumberRegex = /^[1-8][A-C]\d{2}$/;
  
  // Academic year format validation (e.g., 2024-2025)
  const academicYearRegex = /^\d{4}-\d{4}$/;
  
  // Required fields for creation
  if (!isUpdate) {
    // rollNumber is optional - auto-generated if not provided
    if (data.rollNumber && (typeof data.rollNumber !== 'string' || !rollNumberRegex.test(data.rollNumber))) {
      errors.push('rollNumber must be in format: [1-8][A-C][00-99] (e.g., 5A01, 5B12)');
    }
    
    if (data.semester === undefined || typeof data.semester !== 'number' || data.semester < 1 || data.semester > 8) {
      errors.push('semester is required and must be a number between 1 and 8');
    }
    
    if (!data.section || typeof data.section !== 'string' || !VALID_SECTIONS.includes(data.section)) {
      errors.push(`section is required and must be one of: ${VALID_SECTIONS.join(', ')}`);
    }
    
    if (!data.batch || typeof data.batch !== 'string' || !VALID_BATCHES.includes(data.batch)) {
      errors.push(`batch is required and must be one of: ${VALID_BATCHES.join(', ')}`);
    }
    
    // Validate batch matches section
    if (data.section && data.batch) {
      const batchSection = data.batch.charAt(0);
      if (batchSection !== data.section) {
        errors.push(`batch ${data.batch} does not match section ${data.section}. Section ${data.section} can only have batches ${data.section}1, ${data.section}2, ${data.section}3`);
      }
    }
    
    if (!data.academicYear || typeof data.academicYear !== 'string' || !academicYearRegex.test(data.academicYear)) {
      errors.push('academicYear is required and must be in format YYYY-YYYY (e.g., 2024-2025)');
    }
  }
  
  // Validate fields if provided (for both create and update)
  if (data.rollNumber !== undefined && (typeof data.rollNumber !== 'string' || !rollNumberRegex.test(data.rollNumber))) {
    errors.push('rollNumber must be in format: [1-8][A-C][00-99] (e.g., 5A01, 5B12)');
  }
  
  if (data.semester !== undefined && (typeof data.semester !== 'number' || data.semester < 1 || data.semester > 8)) {
    errors.push('semester must be a number between 1 and 8');
  }
  
  if (data.section !== undefined && (typeof data.section !== 'string' || !VALID_SECTIONS.includes(data.section))) {
    errors.push(`section must be one of: ${VALID_SECTIONS.join(', ')}`);
  }
  
  if (data.batch !== undefined && (typeof data.batch !== 'string' || !VALID_BATCHES.includes(data.batch))) {
    errors.push(`batch must be one of: ${VALID_BATCHES.join(', ')}`);
  }
  
  // Validate batch matches section (for update)
  if (data.section !== undefined && data.batch !== undefined) {
    const batchSection = data.batch.charAt(0);
    if (batchSection !== data.section) {
      errors.push(`batch ${data.batch} does not match section ${data.section}. Section ${data.section} can only have batches ${data.section}1, ${data.section}2, ${data.section}3`);
    }
  }
  
  if (data.academicYear !== undefined && (typeof data.academicYear !== 'string' || !academicYearRegex.test(data.academicYear))) {
    errors.push('academicYear must be in format YYYY-YYYY (e.g., 2024-2025)');
  }
  
  if (data.enrolledCourses !== undefined && !Array.isArray(data.enrolledCourses)) {
    errors.push('enrolledCourses must be an array');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * Auto-generate roll number based on semester, section, and existing count
 * @param {number} semester - Semester number (1-8)
 * @param {string} section - Section letter (A, B, C)
 * @returns {Promise<string>} Generated roll number (e.g., 5A01, 5B12)
 */
const generateRollNumber = async (semester, section) => {
  try {
    // Get all students in the same semester and section
    const studentsSnapshot = await db.collection(STUDENTS_COLLECTION)
      .where('semester', '==', semester)
      .where('section', '==', section)
      .get();
    
    // Count existing students + 1
    const count = studentsSnapshot.size + 1;
    
    // Format: semester + section + padded count (e.g., 5A01, 5B12)
    const paddedCount = count.toString().padStart(2, '0');
    const rollNumber = `${semester}${section}${paddedCount}`;
    
    return rollNumber;
  } catch (error) {
    console.error('Error generating roll number:', error);
    throw error;
  }
};

// ============================================================================
// GET /api/students - Fetch all students
// ============================================================================

router.get('/', async (req, res) => {
  try {
    console.log('👨‍🎓 Fetching all students...');
    
    const studentsSnapshot = await db.collection(STUDENTS_COLLECTION).get();
    
    if (studentsSnapshot.empty) {
      console.log('⚠️ No students found in collection');
      return res.status(200).json({
        success: true,
        message: 'No students found',
        data: [],
        count: 0
      });
    }
    
    const students = [];
    studentsSnapshot.forEach(doc => {
      students.push({
        id: doc.id,
        studentId: doc.id, // Use document ID as studentId
        ...doc.data()
      });
    });
    
    // Sort by rollNumber
    students.sort((a, b) => a.rollNumber?.localeCompare(b.rollNumber) || 0);
    
    console.log(`✅ Successfully fetched ${students.length} students`);
    
    return res.status(200).json({
      success: true,
      message: `Found ${students.length} students`,
      data: students,
      count: students.length
    });
    
  } catch (error) {
    console.error('❌ Error fetching students:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch students',
      error: error.message
    });
  }
});

// ============================================================================
// GET /api/students/:id - Fetch single student by ID
// ============================================================================

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`👨‍🎓 Fetching student with ID: ${id}`);
    
    const studentDoc = await db.collection(STUDENTS_COLLECTION).doc(id).get();
    
    if (!studentDoc.exists) {
      console.log(`⚠️ Student not found with ID: ${id}`);
      return res.status(404).json({
        success: false,
        message: `Student not found with ID: ${id}`
      });
    }
    
    const student = {
      id: studentDoc.id,
      studentId: studentDoc.id, // Use document ID as studentId
      ...studentDoc.data()
    };
    
    console.log(`✅ Successfully fetched student: ${student.rollNumber || 'Unknown'}`);
    
    return res.status(200).json({
      success: true,
      message: 'Student found',
      data: student
    });
    
  } catch (error) {
    console.error('❌ Error fetching student:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch student',
      error: error.message
    });
  }
});

// ============================================================================
// POST /api/students - Create new student
// ============================================================================

router.post('/', async (req, res) => {
  try {
    console.log('👨‍🎓 Creating new student...');
    console.log('Request body:', req.body);
    
    // Validate request data
    const validation = validateStudentData(req.body, false);
    if (!validation.valid) {
      console.log('⚠️ Validation failed:', validation.errors);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }
    
    // Generate roll number if not provided
    let rollNumber = req.body.rollNumber;
    if (!rollNumber) {
      rollNumber = await generateRollNumber(req.body.semester, req.body.section);
      console.log(`🔢 Auto-generated roll number: ${rollNumber}`);
    }
    
    // Check if rollNumber already exists
    const existingStudent = await db.collection(STUDENTS_COLLECTION)
      .where('rollNumber', '==', rollNumber)
      .get();
    
    if (!existingStudent.empty) {
      console.log(`⚠️ Roll number already exists: ${rollNumber}`);
      return res.status(400).json({
        success: false,
        message: `Student with roll number ${rollNumber} already exists`
      });
    }
    
    // Prepare student data
    const studentData = {
      rollNumber: rollNumber,
      semester: parseInt(req.body.semester),
      section: req.body.section.toUpperCase(),
      batch: req.body.batch.toUpperCase(),
      academicYear: req.body.academicYear,
      enrolledCourses: req.body.enrolledCourses || [],
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    
    // Add student to Firestore
    const docRef = await db.collection(STUDENTS_COLLECTION).add(studentData);
    
    console.log(`✅ Student created successfully with ID: ${docRef.id}`);
    
    return res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data: {
        id: docRef.id,
        studentId: docRef.id, // Document ID is studentId
        ...studentData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('❌ Error creating student:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create student',
      error: error.message
    });
  }
});

// ============================================================================
// PUT /api/students/:id - Update existing student
// ============================================================================

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`👨‍🎓 Updating student with ID: ${id}`);
    console.log('Request body:', req.body);
    
    // Check if student exists
    const studentDoc = await db.collection(STUDENTS_COLLECTION).doc(id).get();
    
    if (!studentDoc.exists) {
      console.log(`⚠️ Student not found with ID: ${id}`);
      return res.status(404).json({
        success: false,
        message: `Student not found with ID: ${id}`
      });
    }
    
    // Validate request data (update mode)
    const validation = validateStudentData(req.body, true);
    if (!validation.valid) {
      console.log('⚠️ Validation failed:', validation.errors);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }
    
    // If rollNumber is being updated, check for uniqueness
    if (req.body.rollNumber && req.body.rollNumber !== studentDoc.data().rollNumber) {
      const existingStudent = await db.collection(STUDENTS_COLLECTION)
        .where('rollNumber', '==', req.body.rollNumber)
        .get();
      
      if (!existingStudent.empty) {
        console.log(`⚠️ Roll number already exists: ${req.body.rollNumber}`);
        return res.status(400).json({
          success: false,
          message: `Student with roll number ${req.body.rollNumber} already exists`
        });
      }
    }
    
    // Prepare update data (only include provided fields, exclude studentId)
    const updateData = {
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    
    if (req.body.rollNumber !== undefined) {
      updateData.rollNumber = req.body.rollNumber;
    }
    
    if (req.body.semester !== undefined) {
      updateData.semester = parseInt(req.body.semester);
    }
    
    if (req.body.section !== undefined) {
      updateData.section = req.body.section.toUpperCase();
    }
    
    if (req.body.batch !== undefined) {
      updateData.batch = req.body.batch.toUpperCase();
    }
    
    if (req.body.academicYear !== undefined) {
      updateData.academicYear = req.body.academicYear;
    }
    
    if (req.body.enrolledCourses !== undefined) {
      updateData.enrolledCourses = req.body.enrolledCourses;
    }
    
    // Update student in Firestore
    await db.collection(STUDENTS_COLLECTION).doc(id).update(updateData);
    
    // Fetch updated document
    const updatedDoc = await db.collection(STUDENTS_COLLECTION).doc(id).get();
    const updatedStudent = {
      id: updatedDoc.id,
      studentId: updatedDoc.id, // Document ID is studentId
      ...updatedDoc.data()
    };
    
    console.log(`✅ Student updated successfully: ${updatedStudent.rollNumber || 'Unknown'}`);
    
    return res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: updatedStudent
    });
    
  } catch (error) {
    console.error('❌ Error updating student:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update student',
      error: error.message
    });
  }
});

// ============================================================================
// DELETE /api/students/:id - Delete student by ID
// ============================================================================

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`👨‍🎓 Deleting student with ID: ${id}`);
    
    // Check if student exists
    const studentDoc = await db.collection(STUDENTS_COLLECTION).doc(id).get();
    
    if (!studentDoc.exists) {
      console.log(`⚠️ Student not found with ID: ${id}`);
      return res.status(404).json({
        success: false,
        message: `Student not found with ID: ${id}`
      });
    }
    
    const studentData = studentDoc.data();
    
    // Delete student from Firestore
    await db.collection(STUDENTS_COLLECTION).doc(id).delete();
    
    console.log(`✅ Student deleted successfully: ${studentData.rollNumber || 'Unknown'}`);
    
    return res.status(200).json({
      success: true,
      message: 'Student deleted successfully',
      data: {
        id,
        studentId: id,
        rollNumber: studentData.rollNumber,
        section: studentData.section,
        semester: studentData.semester
      }
    });
    
  } catch (error) {
    console.error('❌ Error deleting student:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete student',
      error: error.message
    });
  }
});

// ============================================================================
// EXPORT ROUTER
// ============================================================================

module.exports = router;
