# Courses API Documentation

## Overview
RESTful API for managing courses in the Timetable Management System.

**Collection:** `COURSES` (uppercase - matches Stage 2 Firestore setup)  
**Base URL:** `http://localhost:5000/api/courses`

---

## API Endpoints

### 1. Get All Courses
**GET** `/api/courses`

Fetches all courses from the Firestore COURSES collection.

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Found 5 courses",
  "data": [
    {
      "id": "abc123",
      "courseName": "Computer Networks",
      "courseCode": "23CST501",
      "courseType": "Theory",
      "department": "Computer Science",
      "semester": 5,
      "credits": 4,
      "weeklyHours": 4,
      "isElective": false,
      "createdAt": "2025-01-15T10:30:00Z",
      "updatedAt": "2025-01-15T10:30:00Z"
    },
    // ... more courses
  ],
  "count": 5
}
```

**Empty Response (200 OK):**
```json
{
  "success": true,
  "message": "No courses found",
  "data": [],
  "count": 0
}
```

**Error Response (500):**
```json
{
  "success": false,
  "message": "Failed to fetch courses",
  "error": "Error message here"
}
```

---

### 2. Get Single Course
**GET** `/api/courses/:id`

Fetches a single course by its Firestore document ID.

**URL Parameters:**
- `id` (string, required) - Firestore document ID

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Course found",
  "data": {
    "id": "abc123",
    "courseName": "Computer Networks",
    "courseCode": "23CST501",
    "courseType": "Theory",
    "department": "Computer Science",
    "semester": 5,
    "credits": 4,
    "weeklyHours": 4,
    "isElective": false,
    "createdAt": "2025-01-15T10:30:00Z",
    "updatedAt": "2025-01-15T10:30:00Z"
  }
}
```

**Not Found (404):**
```json
{
  "success": false,
  "message": "Course not found with ID: xyz789"
}
```

**Error Response (500):**
```json
{
  "success": false,
  "message": "Failed to fetch course",
  "error": "Error message here"
}
```

---

### 3. Create New Course
**POST** `/api/courses`

Creates a new course in the Firestore COURSES collection.

**Request Body:**
```json
{
  "courseName": "Computer Networks",
  "courseCode": "23CST501",
  "courseType": "Theory",
  "department": "Computer Science",
  "semester": 5,
  "credits": 4,
  "weeklyHours": 4,
  "isElective": false
}
```

**Field Specifications:**

| Field | Type | Required | Validation | Example |
|-------|------|----------|------------|---------|
| `courseName` | string | ✅ Yes | Non-empty string | "Computer Networks" |
| `courseCode` | string | ✅ Yes | Non-empty, unique, uppercase | "23CST501" |
| `courseType` | string | ✅ Yes | One of: "Theory", "Lab", "Activity" | "Theory" |
| `department` | string | ✅ Yes | Non-empty string | "Computer Science" |
| `semester` | number | ✅ Yes | Integer between 1-8 | 5 |
| `credits` | number | ✅ Yes | Positive number | 4 |
| `weeklyHours` | number | ✅ Yes | Positive number | 4 |
| `isElective` | boolean | ❌ No | Boolean, default: false | false |

**Success Response (201 Created):**
```json
{
  "success": true,
  "message": "Course created successfully",
  "data": {
    "id": "abc123",
    "courseName": "Computer Networks",
    "courseCode": "23CST501",
    "courseType": "Theory",
    "department": "Computer Science",
    "semester": 5,
    "credits": 4,
    "weeklyHours": 4,
    "isElective": false,
    "createdAt": "2025-01-15T10:30:00Z",
    "updatedAt": "2025-01-15T10:30:00Z"
  }
}
```

**Validation Error (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "courseName is required and must be a non-empty string",
    "semester must be a number between 1 and 8"
  ]
}
```

**Duplicate Course Code (400):**
```json
{
  "success": false,
  "message": "Course with code 23CST501 already exists"
}
```

**Error Response (500):**
```json
{
  "success": false,
  "message": "Failed to create course",
  "error": "Error message here"
}
```

---

### 4. Update Course
**PUT** `/api/courses/:id`

Updates an existing course. Only provided fields will be updated.

**URL Parameters:**
- `id` (string, required) - Firestore document ID

**Request Body (all fields optional):**
```json
{
  "courseName": "Advanced Computer Networks",
  "courseCode": "23CST501A",
  "courseType": "Lab",
  "department": "Computer Science and Engineering",
  "semester": 6,
  "credits": 3,
  "weeklyHours": 3,
  "isElective": true
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Course updated successfully",
  "data": {
    "id": "abc123",
    "courseName": "Advanced Computer Networks",
    "courseCode": "23CST501A",
    "courseType": "Lab",
    "department": "Computer Science and Engineering",
    "semester": 6,
    "credits": 3,
    "weeklyHours": 3,
    "isElective": true,
    "createdAt": "2025-01-15T10:30:00Z",
    "updatedAt": "2025-01-15T14:20:00Z"
  }
}
```

**Not Found (404):**
```json
{
  "success": false,
  "message": "Course not found with ID: xyz789"
}
```

**Validation Error (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "semester must be a number between 1 and 8"
  ]
}
```

**Duplicate Course Code (400):**
```json
{
  "success": false,
  "message": "Course with code 23CST501A already exists"
}
```

**Error Response (500):**
```json
{
  "success": false,
  "message": "Failed to update course",
  "error": "Error message here"
}
```

---

### 5. Delete Course
**DELETE** `/api/courses/:id`

Deletes a course from the Firestore COURSES collection.

**URL Parameters:**
- `id` (string, required) - Firestore document ID

**Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Course deleted successfully",
  "data": {
    "id": "abc123",
    "courseName": "Computer Networks",
    "courseCode": "23CST501"
  }
}
```

**Not Found (404):**
```json
{
  "success": false,
  "message": "Course not found with ID: xyz789"
}
```

**Error Response (500):**
```json
{
  "success": false,
  "message": "Failed to delete course",
  "error": "Error message here"
}
```

---

## Status Codes

| Code | Description |
|------|-------------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Validation failed or duplicate data |
| 404 | Not Found - Resource doesn't exist |
| 500 | Internal Server Error - Server error occurred |

---

## Course Types

Valid values for `courseType` field:

| Type | Description | Example |
|------|-------------|---------|
| `Theory` | Lecture-based courses | Computer Networks, Data Structures |
| `Lab` | Practical/hands-on courses | Network Lab, Programming Lab |
| `Activity` | Extracurricular activities | Sports, Cultural Activities |

---

## Examples Using cURL

### Get All Courses
```bash
curl http://localhost:5000/api/courses
```

### Get Single Course
```bash
curl http://localhost:5000/api/courses/abc123
```

### Create Course
```bash
curl -X POST http://localhost:5000/api/courses \
  -H "Content-Type: application/json" \
  -d '{
    "courseName": "Computer Networks",
    "courseCode": "23CST501",
    "courseType": "Theory",
    "department": "Computer Science",
    "semester": 5,
    "credits": 4,
    "weeklyHours": 4,
    "isElective": false
  }'
```

### Update Course
```bash
curl -X PUT http://localhost:5000/api/courses/abc123 \
  -H "Content-Type: application/json" \
  -d '{
    "courseName": "Advanced Computer Networks",
    "credits": 3
  }'
```

### Delete Course
```bash
curl -X DELETE http://localhost:5000/api/courses/abc123
```

---

## Examples Using JavaScript (Axios)

### Get All Courses
```javascript
const axios = require('axios');

axios.get('http://localhost:5000/api/courses')
  .then(response => {
    console.log('Courses:', response.data.data);
  })
  .catch(error => {
    console.error('Error:', error.response.data);
  });
```

### Create Course
```javascript
const newCourse = {
  courseName: "Computer Networks",
  courseCode: "23CST501",
  courseType: "Theory",
  department: "Computer Science",
  semester: 5,
  credits: 4,
  weeklyHours: 4,
  isElective: false
};

axios.post('http://localhost:5000/api/courses', newCourse)
  .then(response => {
    console.log('Created:', response.data.data);
  })
  .catch(error => {
    console.error('Error:', error.response.data);
  });
```

### Update Course
```javascript
const updates = {
  courseName: "Advanced Computer Networks",
  credits: 3
};

axios.put('http://localhost:5000/api/courses/abc123', updates)
  .then(response => {
    console.log('Updated:', response.data.data);
  })
  .catch(error => {
    console.error('Error:', error.response.data);
  });
```

### Delete Course
```javascript
axios.delete('http://localhost:5000/api/courses/abc123')
  .then(response => {
    console.log('Deleted:', response.data.message);
  })
  .catch(error => {
    console.error('Error:', error.response.data);
  });
```

---

## Frontend Integration (React)

### Example Service File

```javascript
// src/services/courseService.js
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/courses';

export const courseService = {
  // Get all courses
  getAllCourses: async () => {
    const response = await axios.get(API_URL);
    return response.data;
  },

  // Get single course
  getCourseById: async (id) => {
    const response = await axios.get(`${API_URL}/${id}`);
    return response.data;
  },

  // Create course
  createCourse: async (courseData) => {
    const response = await axios.post(API_URL, courseData);
    return response.data;
  },

  // Update course
  updateCourse: async (id, updates) => {
    const response = await axios.put(`${API_URL}/${id}`, updates);
    return response.data;
  },

  // Delete course
  deleteCourse: async (id) => {
    const response = await axios.delete(`${API_URL}/${id}`);
    return response.data;
  }
};
```

### Usage in React Component

```javascript
import React, { useState, useEffect } from 'react';
import { courseService } from '../services/courseService';

function CourseManagement() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const result = await courseService.getAllCourses();
      setCourses(result.data);
    } catch (error) {
      console.error('Failed to load courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCourse = async (courseData) => {
    try {
      await courseService.createCourse(courseData);
      loadCourses(); // Reload list
      alert('Course created successfully!');
    } catch (error) {
      alert('Failed to create course: ' + error.message);
    }
  };

  const handleDeleteCourse = async (id) => {
    if (window.confirm('Are you sure?')) {
      try {
        await courseService.deleteCourse(id);
        loadCourses(); // Reload list
        alert('Course deleted successfully!');
      } catch (error) {
        alert('Failed to delete course: ' + error.message);
      }
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h2>Course Management</h2>
      {/* Your UI components here */}
    </div>
  );
}

export default CourseManagement;
```

---

## Validation Rules Summary

### Required Fields (POST only)
- ✅ courseName
- ✅ courseCode
- ✅ courseType
- ✅ department
- ✅ semester
- ✅ credits
- ✅ weeklyHours

### Optional Fields
- ❌ isElective (default: false)

### Unique Constraints
- `courseCode` must be unique across all courses

### Data Types
- Strings: `courseName`, `courseCode`, `courseType`, `department`
- Numbers: `semester` (1-8), `credits` (>0), `weeklyHours` (>0)
- Boolean: `isElective`

### Auto-generated Fields
- `id` - Firestore document ID
- `createdAt` - Server timestamp on creation
- `updatedAt` - Server timestamp on every update

---

## Error Handling

All routes include comprehensive try-catch error handling:

1. **Validation Errors (400):** Clear error messages for each invalid field
2. **Not Found Errors (404):** When resource doesn't exist
3. **Duplicate Errors (400):** When courseCode already exists
4. **Server Errors (500):** Unexpected errors with error message

---

## Testing Checklist

- [ ] GET all courses returns empty array when no data
- [ ] GET all courses returns all courses when data exists
- [ ] GET single course returns 404 for invalid ID
- [ ] POST creates course with valid data
- [ ] POST returns validation errors for invalid data
- [ ] POST prevents duplicate courseCode
- [ ] PUT updates only provided fields
- [ ] PUT returns 404 for invalid ID
- [ ] PUT prevents duplicate courseCode
- [ ] DELETE removes course successfully
- [ ] DELETE returns 404 for invalid ID
- [ ] All routes handle server errors gracefully

---

## Notes

1. **Collection Name:** Must be `COURSES` (uppercase) to match Stage 2 Firestore setup
2. **Course Code:** Automatically converted to uppercase
3. **Timestamps:** Auto-generated using Firestore server timestamps
4. **Sorting:** GET all courses returns results sorted by courseCode
5. **CORS:** Configured to allow requests from React frontend (ports 3000, 3001, 3002)

---

**Last Updated:** 2025-10-06  
**Version:** 1.0.0
