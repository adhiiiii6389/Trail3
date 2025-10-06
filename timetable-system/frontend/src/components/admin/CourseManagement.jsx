// ============================================================================
// COURSE MANAGEMENT COMPONENT - Complete CRUD Operations
// ============================================================================

import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function CourseManagement() {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  
  const [formData, setFormData] = useState({
    courseName: '',
    courseCode: '',
    courseType: 'Theory',
    department: '',
    semester: '',
    credits: '',
    weeklyHours: '',
    isElective: false
  });

  // ============================================================================
  // DATA FETCHING
  // ============================================================================
  
  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/courses');
      setCourses(response.data.data || []);
      setLoading(false);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch courses');
      setLoading(false);
    }
  };

  // ============================================================================
  // FORM HANDLING
  // ============================================================================
  
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Convert number fields to proper numeric values
    let finalValue = value;
    if (type === 'checkbox') {
      finalValue = checked;
    } else if (name === 'semester' || name === 'credits' || name === 'weeklyHours') {
      // Convert to number, but keep as string in state for input display
      finalValue = value;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: finalValue
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Prepare data with proper number conversions
      const dataToSubmit = {
        ...formData,
        semester: Number(formData.semester),
        credits: Number(formData.credits),
        weeklyHours: Number(formData.weeklyHours)
      };
      
      if (editMode) {
        // Update existing course
        await axios.put(`http://localhost:5000/api/courses/${editId}`, dataToSubmit);
        alert('Course updated successfully');
      } else {
        // Create new course
        await axios.post('http://localhost:5000/api/courses', dataToSubmit);
        alert('Course created successfully');
      }
      
      resetForm();
      fetchCourses();
    } catch (err) {
      alert(err.response?.data?.message || err.response?.data?.errors?.join(', ') || err.message || 'Operation failed');
    }
  };

  const handleEdit = (course) => {
    setFormData({
      courseName: course.courseName,
      courseCode: course.courseCode,
      courseType: course.courseType,
      department: course.department,
      semester: course.semester,
      credits: course.credits,
      weeklyHours: course.weeklyHours,
      isElective: course.isElective
    });
    setEditMode(true);
    setEditId(course.id);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      try {
        await axios.delete(`http://localhost:5000/api/courses/${id}`);
        alert('Course deleted successfully');
        fetchCourses();
      } catch (err) {
        alert(err.response?.data?.message || err.message || 'Failed to delete course');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      courseName: '',
      courseCode: '',
      courseType: 'Theory',
      department: '',
      semester: '',
      credits: '',
      weeklyHours: '',
      isElective: false
    });
    setEditMode(false);
    setEditId(null);
  };

  // ============================================================================
  // RENDER - LOADING STATE
  // ============================================================================
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-xl font-semibold text-gray-700">Loading courses...</div>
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
            onClick={fetchCourses}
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
      <h2 className="text-3xl font-bold mb-6 text-gray-800">Course Management</h2>

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-6">
        <h3 className="text-xl font-semibold mb-4 text-gray-700">
          {editMode ? 'Edit Course' : 'Add New Course'}
        </h3>
        
        <div className="grid grid-cols-3 gap-4">
          {/* Course Name */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="courseName">
              Course Name *
            </label>
            <input
              type="text"
              id="courseName"
              name="courseName"
              value={formData.courseName}
              onChange={handleInputChange}
              placeholder="Computer Networks"
              required
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>

          {/* Course Code */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="courseCode">
              Course Code *
            </label>
            <input
              type="text"
              id="courseCode"
              name="courseCode"
              value={formData.courseCode}
              onChange={handleInputChange}
              placeholder="23CST501"
              required
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>

          {/* Course Type */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="courseType">
              Course Type *
            </label>
            <select
              id="courseType"
              name="courseType"
              value={formData.courseType}
              onChange={handleInputChange}
              required
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            >
              <option value="Theory">Theory</option>
              <option value="Lab">Lab</option>
              <option value="Activity">Activity</option>
            </select>
          </div>

          {/* Department */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="department">
              Department *
            </label>
            <input
              type="text"
              id="department"
              name="department"
              value={formData.department}
              onChange={handleInputChange}
              placeholder="Computer Science"
              required
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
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
              required
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>

          {/* Credits */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="credits">
              Credits *
            </label>
            <input
              type="number"
              id="credits"
              name="credits"
              value={formData.credits}
              onChange={handleInputChange}
              min="1"
              max="6"
              required
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>

          {/* Weekly Hours */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="weeklyHours">
              Weekly Hours *
            </label>
            <input
              type="number"
              id="weeklyHours"
              name="weeklyHours"
              value={formData.weeklyHours}
              onChange={handleInputChange}
              min="1"
              max="10"
              required
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>

          {/* Is Elective */}
          <div className="mb-4 flex items-center">
            <input
              type="checkbox"
              id="isElective"
              name="isElective"
              checked={formData.isElective}
              onChange={handleInputChange}
              className="mr-2 leading-tight"
            />
            <label className="text-gray-700 text-sm font-bold" htmlFor="isElective">
              Is Elective
            </label>
          </div>
        </div>

        {/* Form Buttons */}
        <div className="flex items-center justify-between mt-6">
          <div>
            <button
              type="submit"
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            >
              {editMode ? 'Update Course' : 'Add Course'}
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
          All Courses ({courses.length})
        </h3>
        
        <table className="min-w-full">
          <thead className="bg-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Course Code
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Course Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Department
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Sem
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Credits
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Hours
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Elective
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {courses.length === 0 ? (
              <tr>
                <td colSpan="9" className="px-6 py-4 text-center text-gray-500">
                  No courses found. Add your first course using the form above.
                </td>
              </tr>
            ) : (
              courses.map((course) => (
                <tr key={course.id} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {course.courseCode}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {course.courseName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      course.courseType === 'Lab' 
                        ? 'bg-purple-100 text-purple-800' 
                        : course.courseType === 'Activity'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {course.courseType}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {course.department}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-center">
                    {course.semester}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-center">
                    {course.credits}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 text-center">
                    {course.weeklyHours}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                    {course.isElective ? (
                      <span className="text-green-600 font-medium">✓ Yes</span>
                    ) : (
                      <span className="text-gray-400">No</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={() => handleEdit(course)}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded mr-2 text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(course.id)}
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
