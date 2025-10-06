# Courses API - Quick Test Guide

## Prerequisites
1. Backend server running on `http://localhost:5000`
2. Firebase Admin SDK initialized
3. Firestore COURSES collection exists (will be created automatically if not)

---

## Quick Tests (Using REST Client or Postman)

### 1. Health Check
```http
GET http://localhost:5000/api/health
```
Expected: `200 OK` with server status

---

### 2. Create Sample Courses

#### Course 1: Theory Course
```http
POST http://localhost:5000/api/courses
Content-Type: application/json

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
Expected: `201 Created` with course data and ID

#### Course 2: Lab Course
```http
POST http://localhost:5000/api/courses
Content-Type: application/json

{
  "courseName": "Computer Networks Lab",
  "courseCode": "23CSL501",
  "courseType": "Lab",
  "department": "Computer Science",
  "semester": 5,
  "credits": 2,
  "weeklyHours": 2,
  "isElective": false
}
```

#### Course 3: Elective Course
```http
POST http://localhost:5000/api/courses
Content-Type: application/json

{
  "courseName": "Machine Learning",
  "courseCode": "23CSE601",
  "courseType": "Theory",
  "department": "Computer Science",
  "semester": 6,
  "credits": 3,
  "weeklyHours": 3,
  "isElective": true
}
```

---

### 3. Get All Courses
```http
GET http://localhost:5000/api/courses
```
Expected: `200 OK` with array of all courses

---

### 4. Get Single Course
Replace `{course_id}` with actual ID from create response:
```http
GET http://localhost:5000/api/courses/{course_id}
```
Expected: `200 OK` with single course data

---

### 5. Update Course
Replace `{course_id}` with actual ID:
```http
PUT http://localhost:5000/api/courses/{course_id}
Content-Type: application/json

{
  "courseName": "Advanced Computer Networks",
  "credits": 3
}
```
Expected: `200 OK` with updated course data

---

### 6. Delete Course
Replace `{course_id}` with actual ID:
```http
DELETE http://localhost:5000/api/courses/{course_id}
```
Expected: `200 OK` with deletion confirmation

---

## Test Validation Errors

### Missing Required Field
```http
POST http://localhost:5000/api/courses
Content-Type: application/json

{
  "courseName": "Test Course"
}
```
Expected: `400 Bad Request` with validation errors

---

### Invalid Course Type
```http
POST http://localhost:5000/api/courses
Content-Type: application/json

{
  "courseName": "Test Course",
  "courseCode": "TEST101",
  "courseType": "Invalid",
  "department": "Test",
  "semester": 1,
  "credits": 3,
  "weeklyHours": 3
}
```
Expected: `400 Bad Request` - courseType must be Theory/Lab/Activity

---

### Invalid Semester
```http
POST http://localhost:5000/api/courses
Content-Type: application/json

{
  "courseName": "Test Course",
  "courseCode": "TEST101",
  "courseType": "Theory",
  "department": "Test",
  "semester": 10,
  "credits": 3,
  "weeklyHours": 3
}
```
Expected: `400 Bad Request` - semester must be 1-8

---

### Duplicate Course Code
First, create a course, then try to create another with same code:
```http
POST http://localhost:5000/api/courses
Content-Type: application/json

{
  "courseName": "Another Course",
  "courseCode": "23CST501",
  "courseType": "Theory",
  "department": "Computer Science",
  "semester": 5,
  "credits": 4,
  "weeklyHours": 4
}
```
Expected: `400 Bad Request` - courseCode already exists

---

## Test Not Found Errors

### Get Non-existent Course
```http
GET http://localhost:5000/api/courses/invalid_id_123
```
Expected: `404 Not Found`

---

### Update Non-existent Course
```http
PUT http://localhost:5000/api/courses/invalid_id_123
Content-Type: application/json

{
  "courseName": "Test"
}
```
Expected: `404 Not Found`

---

### Delete Non-existent Course
```http
DELETE http://localhost:5000/api/courses/invalid_id_123
```
Expected: `404 Not Found`

---

## Browser Testing

### Simple GET Test
Open browser and navigate to:
```
http://localhost:5000/api/courses
```
You should see JSON response with all courses.

---

## Node.js Test Script

Save as `test-courses-api.js`:

```javascript
const axios = require('axios');

const API_URL = 'http://localhost:5000/api/courses';

async function runTests() {
  console.log('🧪 Starting Courses API Tests...\n');

  try {
    // Test 1: Create a course
    console.log('1️⃣ Testing: CREATE course');
    const createResponse = await axios.post(API_URL, {
      courseName: "Test Course",
      courseCode: "TEST101",
      courseType: "Theory",
      department: "Test Department",
      semester: 1,
      credits: 3,
      weeklyHours: 3,
      isElective: false
    });
    console.log('✅ Created:', createResponse.data.data);
    const courseId = createResponse.data.data.id;
    console.log('📝 Course ID:', courseId);
    console.log();

    // Test 2: Get all courses
    console.log('2️⃣ Testing: GET all courses');
    const getAllResponse = await axios.get(API_URL);
    console.log('✅ Found:', getAllResponse.data.count, 'courses');
    console.log();

    // Test 3: Get single course
    console.log('3️⃣ Testing: GET single course');
    const getOneResponse = await axios.get(`${API_URL}/${courseId}`);
    console.log('✅ Retrieved:', getOneResponse.data.data.courseName);
    console.log();

    // Test 4: Update course
    console.log('4️⃣ Testing: UPDATE course');
    const updateResponse = await axios.put(`${API_URL}/${courseId}`, {
      courseName: "Updated Test Course",
      credits: 4
    });
    console.log('✅ Updated:', updateResponse.data.data.courseName);
    console.log('   Credits:', updateResponse.data.data.credits);
    console.log();

    // Test 5: Delete course
    console.log('5️⃣ Testing: DELETE course');
    const deleteResponse = await axios.delete(`${API_URL}/${courseId}`);
    console.log('✅ Deleted:', deleteResponse.data.message);
    console.log();

    // Test 6: Verify deletion
    console.log('6️⃣ Testing: Verify deletion (should fail)');
    try {
      await axios.get(`${API_URL}/${courseId}`);
      console.log('❌ Course still exists!');
    } catch (error) {
      console.log('✅ Course not found (404) - as expected');
    }
    console.log();

    console.log('🎉 All tests passed!');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

runTests();
```

Run with:
```bash
node test-courses-api.js
```

---

## PowerShell Quick Tests

### Get All Courses
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/courses" -Method Get | ConvertTo-Json -Depth 10
```

### Create Course
```powershell
$body = @{
    courseName = "Test Course"
    courseCode = "TEST101"
    courseType = "Theory"
    department = "Test"
    semester = 1
    credits = 3
    weeklyHours = 3
    isElective = $false
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/courses" -Method Post -Body $body -ContentType "application/json" | ConvertTo-Json -Depth 10
```

### Get Single Course (replace ID)
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/courses/YOUR_COURSE_ID" -Method Get | ConvertTo-Json -Depth 10
```

### Update Course (replace ID)
```powershell
$body = @{
    courseName = "Updated Course"
    credits = 4
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/courses/YOUR_COURSE_ID" -Method Put -Body $body -ContentType "application/json" | ConvertTo-Json -Depth 10
```

### Delete Course (replace ID)
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/courses/YOUR_COURSE_ID" -Method Delete | ConvertTo-Json -Depth 10
```

---

## Expected Results Summary

| Test | Method | Expected Status | Expected Result |
|------|--------|----------------|-----------------|
| Create course | POST | 201 | Course created with ID |
| Get all courses | GET | 200 | Array of courses |
| Get single course | GET | 200 | Single course object |
| Update course | PUT | 200 | Updated course object |
| Delete course | DELETE | 200 | Deletion confirmation |
| Get non-existent | GET | 404 | Not found error |
| Invalid data | POST | 400 | Validation errors |
| Duplicate code | POST | 400 | Duplicate error |

---

## Troubleshooting

### Server Not Running
```
Error: connect ECONNREFUSED 127.0.0.1:5000
```
**Solution:** Start backend server with `node server.js`

### Firestore Not Initialized
```
Error: Firestore has not been initialized
```
**Solution:** Check Firebase Admin SDK configuration in backend

### CORS Error
```
Error: CORS policy blocked
```
**Solution:** Verify CORS settings in server.js include your frontend port

### Validation Errors
```
400 Bad Request: Validation failed
```
**Solution:** Check required fields and data types match specification

---

## Next Steps After Testing

1. ✅ Verify all CRUD operations work
2. ✅ Test validation rules
3. ✅ Test error handling
4. ✅ Check Firestore console to see created documents
5. ✅ Integrate with frontend CourseManagement component
6. ✅ Add authentication middleware (future)
7. ✅ Add pagination for large datasets (future)

---

**Happy Testing! 🚀**
