// ============================================================================
// STUDENT MANAGEMENT COMPONENT - Complete CRUD Operations
// ============================================================================

import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function StudentManagement() {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [showStudentId, setShowStudentId] = useState(''); // Display only in edit mode
  const [coursesList, setCoursesList] = useState([]); // All available courses
  
  const [formData, setFormData] = useState({
    rollNumber: '',         // Optional - auto-generated if empty
    semester: '',
    section: 'A',           // Default value
    batch: 'A1',            // Default value (matches section)
    academicYear: '',
    enrolledCourses: []     // Multi-select array
  });

  // Section options
  const sectionOptions = ['A', 'B', 'C'];

  // Batch options (filtered by section)
  const batchOptions = {
    A: ['A1', 'A2', 'A3'],
    B: ['B1', 'B2', 'B3'],
    C: ['C1', 'C2', 'C3']
  };

  // ============================================================================
  // DATA FETCHING
  // ============================================================================
  
  useEffect(() => {
    fetchStudents();
    fetchCourses();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/students');
      setStudents(response.data.data || []);
      setLoading(false);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch students');
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/courses');
      setCoursesList(response.data.data || []);
    } catch (err) {
      console.error('Failed to fetch courses:', err);
    }
  };

  // ============================================================================
  // FORM HANDLING
  // ============================================================================
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Validate semester range
    if (name === 'semester') {
      const numValue = Number(value);
      if (value !== '' && (numValue < 1 || numValue > 8)) {
        alert('Semester must be between 1 and 8');
        return;
      }
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSectionChange = (sectionValue) => {
    // Auto-update batch to match section
    const defaultBatch = `${sectionValue}1`; // e.g., A1, B1, C1
    
    setFormData(prev => ({
      ...prev,
      section: sectionValue,
      batch: defaultBatch
    }));
  };

  const handleMultiSelectChange = (fieldName, e) => {
    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
    setFormData(prev => ({
      ...prev,
      [fieldName]: selectedOptions
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Validation
      const semester = Number(formData.semester);
      
      if (semester < 1 || semester > 8) {
        alert('Semester must be between 1 and 8');
        return;
      }
      
      // Validate batch matches section
      const batchSection = formData.batch.charAt(0);
      if (batchSection !== formData.section) {
        alert(`Batch ${formData.batch} does not match section ${formData.section}. Section ${formData.section} can only have batches ${formData.section}1, ${formData.section}2, ${formData.section}3`);
        return;
      }
      
      // Validate academic year format
      const academicYearRegex = /^\d{4}-\d{4}$/;
      if (!academicYearRegex.test(formData.academicYear)) {
        alert('Academic year must be in format YYYY-YYYY (e.g., 2024-2025)');
        return;
      }
      
      // Prepare data with proper type conversions
      const dataToSubmit = {
        ...formData,
        semester: semester
      };
      
      if (editMode) {
        // Update existing student
        await axios.put(`http://localhost:5000/api/students/${editId}`, dataToSubmit);
        alert('Student updated successfully');
      } else {
        // Create new student
        await axios.post('http://localhost:5000/api/students', dataToSubmit);
        alert('Student created successfully');
      }
      
      resetForm();
      fetchStudents();
    } catch (err) {
      alert(err.response?.data?.message || err.response?.data?.errors?.join(', ') || err.message || 'Operation failed');
    }
  };

  const handleEdit = (student) => {
    setFormData({
      rollNumber: student.rollNumber || '',
      semester: student.semester,
      section: student.section,
      batch: student.batch,
      academicYear: student.academicYear,
      enrolledCourses: student.enrolledCourses || []
    });
    setShowStudentId(student.studentId); // Display student ID (read-only)
    setEditMode(true);
    setEditId(student.studentId); // Use studentId as editId
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
      try {
        await axios.delete(`http://localhost:5000/api/students/${id}`);
        alert('Student deleted successfully');
        fetchStudents();
      } catch (err) {
        alert(err.response?.data?.message || err.message || 'Failed to delete student');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      rollNumber: '',
      semester: '',
      section: 'A',
      batch: 'A1',
      academicYear: '',
      enrolledCourses: []
    });
    setShowStudentId('');
    setEditMode(false);
    setEditId(null);
  };

  // ============================================================================
  // HELPER FUNCTIONS
  // ============================================================================
  
  const getSectionBadgeClass = (section) => {
    const badgeClasses = {
      'A': 'bg-blue-100 text-blue-800',
      'B': 'bg-green-100 text-green-800',
      'C': 'bg-purple-100 text-purple-800'
    };
    return badgeClasses[section] || 'bg-gray-100 text-gray-800';
  };

  const getBatchBadgeClass = (batch) => {
    const batchSection = batch?.charAt(0);
    const badgeClasses = {
      'A': 'bg-blue-50 text-blue-700',
      'B': 'bg-green-50 text-green-700',
      'C': 'bg-purple-50 text-purple-700'
    };
    return badgeClasses[batchSection] || 'bg-gray-50 text-gray-700';
  };

  // ============================================================================
  // RENDER - LOADING STATE
  // ============================================================================
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-xl font-semibold text-gray-700">Loading students...</div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // RENDER - ERROR STATE
  // ============================================================================
  
  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-xl font-semibold text-red-600">{error}</div>
          <button 
            onClick={fetchStudents}
            className="mt-4 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // ============================================================================
  // RENDER - MAIN UI
  // ============================================================================
  
  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Page Heading */}
      <h2 className="text-3xl font-bold mb-6 text-gray-800">Student Management</h2>

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-6">
        <h3 className="text-xl font-semibold mb-4 text-gray-700">
          {editMode ? 'Edit Student' : 'Add New Student'}
        </h3>
        
        <div className="grid grid-cols-3 gap-4">
          {/* Student ID - Only show in edit mode */}
          {editMode && (
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="studentId">
                Student ID (Firestore Document ID)
              </label>
              <input
                type="text"
                id="studentId"
                value={showStudentId}
                readOnly
                disabled
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 bg-gray-100 cursor-not-allowed"
              />
            </div>
          )}

          {/* Roll Number */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="rollNumber">
              Roll Number (Optional - Auto-generated)
            </label>
            <input
              type="text"
              id="rollNumber"
              name="rollNumber"
              value={formData.rollNumber}
              onChange={handleInputChange}
              placeholder="5A01, 5B12, 5C23"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
            <p className="text-xs text-gray-500 mt-1">Leave empty for auto-generation (semester + section + count)</p>
          </div>

          {/* Semester */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="semester">
              Semester *
            </label>
            <input
              type="number"
              id="semester"
              name="semester"
              value={formData.semester}
              onChange={handleInputChange}
              min="1"
              max="8"
              placeholder="5"
              required
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
            <p className="text-xs text-gray-500 mt-1">Range: 1-8</p>
          </div>

          {/* Section */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="section">
              Section *
            </label>
            <select
              id="section"
              name="section"
              value={formData.section}
              onChange={(e) => handleSectionChange(e.target.value)}
              required
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            >
              {sectionOptions.map((section) => (
                <option key={section} value={section}>
                  Section {section}
                </option>
              ))}
            </select>
          </div>

          {/* Batch */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="batch">
              Batch (Lab Group) *
            </label>
            <select
              id="batch"
              name="batch"
              value={formData.batch}
              onChange={handleInputChange}
              required
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            >
              {batchOptions[formData.section].map((batch) => (
                <option key={batch} value={batch}>
                  Batch {batch}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">Lab group assignment for this student</p>
          </div>

          {/* Academic Year */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="academicYear">
              Academic Year *
            </label>
            <input
              type="text"
              id="academicYear"
              name="academicYear"
              value={formData.academicYear}
              onChange={handleInputChange}
              placeholder="2024-2025"
              pattern="\d{4}-\d{4}"
              required
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
            <p className="text-xs text-gray-500 mt-1">Format: 2024-2025</p>
          </div>

          {/* Enrolled Courses */}
          <div className="mb-4 col-span-2">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="enrolledCourses">
              Enrolled Courses (Ctrl+Click for multiple)
            </label>
            <select
              id="enrolledCourses"
              name="enrolledCourses"
              multiple
              value={formData.enrolledCourses}
              onChange={(e) => handleMultiSelectChange('enrolledCourses', e)}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline h-32"
            >
              {coursesList.map((course) => (
                <option key={course.courseCode} value={course.courseCode}>
                  {course.courseCode} - {course.courseName}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              Select all courses this student is enrolled in ({formData.enrolledCourses.length} selected)
            </p>
          </div>
        </div>

        {/* Form Buttons */}
        <div className="flex items-center justify-between mt-6">
          <div>
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            >
              {editMode ? 'Update Student' : 'Add Student'}
            </button>
            
            {editMode && (
              <button
                type="button"
                onClick={resetForm}
                className="ml-2 bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Table Card */}
      <div className="bg-white shadow-md rounded overflow-x-auto">
        <h3 className="text-xl font-semibold p-6 pb-4 text-gray-700">
          All Students ({students.length})
        </h3>
        
        <table className="min-w-full">
          <thead className="bg-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Roll Number
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Semester
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Section
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Batch
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Academic Year
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Enrolled Courses
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {students.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-6 py-4 text-center text-gray-500">
                  No students found. Add your first student using the form above.
                </td>
              </tr>
            ) : (
              students.map((student) => (
                <tr key={student.studentId} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-blue-600">
                    {student.rollNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    Sem {student.semester}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getSectionBadgeClass(student.section)}`}>
                      Section {student.section}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded ${getBatchBadgeClass(student.batch)}`}>
                      {student.batch}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {student.academicYear}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span 
                      className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded bg-gray-100 text-gray-800 cursor-help"
                      title={student.enrolledCourses && student.enrolledCourses.length > 0 ? student.enrolledCourses.join(', ') : 'No courses enrolled'}
                    >
                      {student.enrolledCourses ? student.enrolledCourses.length : 0} courses
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={() => handleEdit(student)}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded mr-2 text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(student.studentId)}
                      className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
