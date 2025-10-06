// ============================================================================
// ROOMS ROUTES - CRUD Operations
// ============================================================================
// Express router for managing rooms in Firestore
// Collection: rooms (lowercase)
// ============================================================================

const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');

// Get Firestore instance
const db = admin.firestore();
const ROOMS_COLLECTION = 'rooms'; // lowercase collection name

// Valid room types
const VALID_ROOM_TYPES = ['Classroom', 'Lab', 'Auditorium', 'Activity'];

// ============================================================================
// VALIDATION HELPER
// ============================================================================

/**
 * Validates room data for create/update operations
 * @param {Object} data - Room data to validate
 * @param {boolean} isUpdate - Whether this is an update operation (makes fields optional)
 * @returns {Object} { valid: boolean, errors: array }
 */
const validateRoomData = (data, isUpdate = false) => {
  const errors = [];
  
  // Required fields for creation
  if (!isUpdate) {
    if (!data.roomCode || typeof data.roomCode !== 'string' || data.roomCode.trim() === '') {
      errors.push('roomCode is required and must be a non-empty string');
    }
    
    if (!data.roomName || typeof data.roomName !== 'string' || data.roomName.trim() === '') {
      errors.push('roomName is required and must be a non-empty string');
    }
    
    if (!data.roomType || typeof data.roomType !== 'string' || data.roomType.trim() === '') {
      errors.push('roomType is required and must be a non-empty string');
    } else if (!VALID_ROOM_TYPES.includes(data.roomType)) {
      errors.push(`roomType must be one of: ${VALID_ROOM_TYPES.join(', ')}`);
    }
    
    if (!data.building || typeof data.building !== 'string' || data.building.trim() === '') {
      errors.push('building is required and must be a non-empty string');
    }
    
    if (data.floor === undefined || typeof data.floor !== 'number') {
      errors.push('floor is required and must be a number');
    }
    
    if (data.capacity === undefined || typeof data.capacity !== 'number' || data.capacity < 20 || data.capacity > 200) {
      errors.push('capacity is required and must be a number between 20 and 200');
    }
  }
  
  // Validate fields if provided (for both create and update)
  if (data.roomCode !== undefined && (typeof data.roomCode !== 'string' || data.roomCode.trim() === '')) {
    errors.push('roomCode must be a non-empty string');
  }
  
  if (data.roomName !== undefined && (typeof data.roomName !== 'string' || data.roomName.trim() === '')) {
    errors.push('roomName must be a non-empty string');
  }
  
  if (data.roomType !== undefined) {
    if (typeof data.roomType !== 'string' || data.roomType.trim() === '') {
      errors.push('roomType must be a non-empty string');
    } else if (!VALID_ROOM_TYPES.includes(data.roomType)) {
      errors.push(`roomType must be one of: ${VALID_ROOM_TYPES.join(', ')}`);
    }
  }
  
  if (data.building !== undefined && (typeof data.building !== 'string' || data.building.trim() === '')) {
    errors.push('building must be a non-empty string');
  }
  
  if (data.floor !== undefined && typeof data.floor !== 'number') {
    errors.push('floor must be a number');
  }
  
  if (data.capacity !== undefined && (typeof data.capacity !== 'number' || data.capacity < 20 || data.capacity > 200)) {
    errors.push('capacity must be a number between 20 and 200');
  }
  
  if (data.equipment !== undefined && !Array.isArray(data.equipment)) {
    errors.push('equipment must be an array');
  }
  
  if (data.allowedCourseTypes !== undefined && !Array.isArray(data.allowedCourseTypes)) {
    errors.push('allowedCourseTypes must be an array');
  }
  
  if (data.isAvailable !== undefined && typeof data.isAvailable !== 'boolean') {
    errors.push('isAvailable must be a boolean');
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
};

// ============================================================================
// GET /api/rooms - Fetch all rooms
// ============================================================================

router.get('/', async (req, res) => {
  try {
    console.log('🏢 Fetching all rooms...');
    
    const roomsSnapshot = await db.collection(ROOMS_COLLECTION).get();
    
    if (roomsSnapshot.empty) {
      console.log('⚠️ No rooms found in collection');
      return res.status(200).json({
        success: true,
        message: 'No rooms found',
        data: [],
        count: 0
      });
    }
    
    const rooms = [];
    roomsSnapshot.forEach(doc => {
      rooms.push({
        id: doc.id,
        roomId: doc.id, // Use document ID as roomId
        ...doc.data()
      });
    });
    
    // Sort by roomCode
    rooms.sort((a, b) => a.roomCode?.localeCompare(b.roomCode) || 0);
    
    console.log(`✅ Successfully fetched ${rooms.length} rooms`);
    
    return res.status(200).json({
      success: true,
      message: `Found ${rooms.length} rooms`,
      data: rooms,
      count: rooms.length
    });
    
  } catch (error) {
    console.error('❌ Error fetching rooms:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch rooms',
      error: error.message
    });
  }
});

// ============================================================================
// GET /api/rooms/:id - Fetch single room by ID
// ============================================================================

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`🏢 Fetching room with ID: ${id}`);
    
    const roomDoc = await db.collection(ROOMS_COLLECTION).doc(id).get();
    
    if (!roomDoc.exists) {
      console.log(`⚠️ Room not found with ID: ${id}`);
      return res.status(404).json({
        success: false,
        message: `Room not found with ID: ${id}`
      });
    }
    
    const room = {
      id: roomDoc.id,
      roomId: roomDoc.id, // Use document ID as roomId
      ...roomDoc.data()
    };
    
    console.log(`✅ Successfully fetched room: ${room.roomName || 'Unknown'}`);
    
    return res.status(200).json({
      success: true,
      message: 'Room found',
      data: room
    });
    
  } catch (error) {
    console.error('❌ Error fetching room:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch room',
      error: error.message
    });
  }
});

// ============================================================================
// POST /api/rooms - Create new room
// ============================================================================

router.post('/', async (req, res) => {
  try {
    console.log('🏢 Creating new room...');
    console.log('Request body:', req.body);
    
    // Validate request data
    const validation = validateRoomData(req.body, false);
    if (!validation.valid) {
      console.log('⚠️ Validation failed:', validation.errors);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }
    
    // Check if roomCode already exists
    const existingRoom = await db.collection(ROOMS_COLLECTION)
      .where('roomCode', '==', req.body.roomCode.toUpperCase())
      .get();
    
    if (!existingRoom.empty) {
      console.log(`⚠️ Room code already exists: ${req.body.roomCode}`);
      return res.status(400).json({
        success: false,
        message: `Room with code ${req.body.roomCode} already exists`
      });
    }
    
    // Prepare room data
    const roomData = {
      roomCode: req.body.roomCode.toUpperCase(),
      roomName: req.body.roomName.trim(),
      roomType: req.body.roomType,
      building: req.body.building.trim(),
      floor: parseInt(req.body.floor),
      capacity: parseInt(req.body.capacity),
      equipment: req.body.equipment || [],
      allowedCourseTypes: req.body.allowedCourseTypes || [],
      isAvailable: req.body.isAvailable !== undefined ? req.body.isAvailable : true,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    
    // Add room to Firestore
    const docRef = await db.collection(ROOMS_COLLECTION).add(roomData);
    
    console.log(`✅ Room created successfully with ID: ${docRef.id}`);
    
    return res.status(201).json({
      success: true,
      message: 'Room created successfully',
      data: {
        id: docRef.id,
        roomId: docRef.id, // Document ID is roomId
        ...roomData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('❌ Error creating room:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create room',
      error: error.message
    });
  }
});

// ============================================================================
// PUT /api/rooms/:id - Update existing room
// ============================================================================

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`🏢 Updating room with ID: ${id}`);
    console.log('Request body:', req.body);
    
    // Check if room exists
    const roomDoc = await db.collection(ROOMS_COLLECTION).doc(id).get();
    
    if (!roomDoc.exists) {
      console.log(`⚠️ Room not found with ID: ${id}`);
      return res.status(404).json({
        success: false,
        message: `Room not found with ID: ${id}`
      });
    }
    
    // Validate request data (update mode)
    const validation = validateRoomData(req.body, true);
    if (!validation.valid) {
      console.log('⚠️ Validation failed:', validation.errors);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.errors
      });
    }
    
    // If roomCode is being updated, check for uniqueness
    if (req.body.roomCode && req.body.roomCode.toUpperCase() !== roomDoc.data().roomCode) {
      const existingRoom = await db.collection(ROOMS_COLLECTION)
        .where('roomCode', '==', req.body.roomCode.toUpperCase())
        .get();
      
      if (!existingRoom.empty) {
        console.log(`⚠️ Room code already exists: ${req.body.roomCode}`);
        return res.status(400).json({
          success: false,
          message: `Room with code ${req.body.roomCode} already exists`
        });
      }
    }
    
    // Prepare update data (only include provided fields, exclude roomId)
    const updateData = {
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    
    if (req.body.roomCode !== undefined) {
      updateData.roomCode = req.body.roomCode.toUpperCase();
    }
    
    if (req.body.roomName !== undefined) {
      updateData.roomName = req.body.roomName.trim();
    }
    
    if (req.body.roomType !== undefined) {
      updateData.roomType = req.body.roomType;
    }
    
    if (req.body.building !== undefined) {
      updateData.building = req.body.building.trim();
    }
    
    if (req.body.floor !== undefined) {
      updateData.floor = parseInt(req.body.floor);
    }
    
    if (req.body.capacity !== undefined) {
      updateData.capacity = parseInt(req.body.capacity);
    }
    
    if (req.body.equipment !== undefined) {
      updateData.equipment = req.body.equipment;
    }
    
    if (req.body.allowedCourseTypes !== undefined) {
      updateData.allowedCourseTypes = req.body.allowedCourseTypes;
    }
    
    if (req.body.isAvailable !== undefined) {
      updateData.isAvailable = req.body.isAvailable;
    }
    
    // Update room in Firestore
    await db.collection(ROOMS_COLLECTION).doc(id).update(updateData);
    
    // Fetch updated document
    const updatedDoc = await db.collection(ROOMS_COLLECTION).doc(id).get();
    const updatedRoom = {
      id: updatedDoc.id,
      roomId: updatedDoc.id, // Document ID is roomId
      ...updatedDoc.data()
    };
    
    console.log(`✅ Room updated successfully: ${updatedRoom.roomName || 'Unknown'}`);
    
    return res.status(200).json({
      success: true,
      message: 'Room updated successfully',
      data: updatedRoom
    });
    
  } catch (error) {
    console.error('❌ Error updating room:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update room',
      error: error.message
    });
  }
});

// ============================================================================
// DELETE /api/rooms/:id - Delete room by ID
// ============================================================================

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`🏢 Deleting room with ID: ${id}`);
    
    // Check if room exists
    const roomDoc = await db.collection(ROOMS_COLLECTION).doc(id).get();
    
    if (!roomDoc.exists) {
      console.log(`⚠️ Room not found with ID: ${id}`);
      return res.status(404).json({
        success: false,
        message: `Room not found with ID: ${id}`
      });
    }
    
    const roomData = roomDoc.data();
    
    // Delete room from Firestore
    await db.collection(ROOMS_COLLECTION).doc(id).delete();
    
    console.log(`✅ Room deleted successfully: ${roomData.roomName || 'Unknown'} (${roomData.roomCode || 'No Code'})`);
    
    return res.status(200).json({
      success: true,
      message: 'Room deleted successfully',
      data: {
        id,
        roomId: id,
        roomName: roomData.roomName,
        roomCode: roomData.roomCode
      }
    });
    
  } catch (error) {
    console.error('❌ Error deleting room:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete room',
      error: error.message
    });
  }
});

// ============================================================================
// EXPORT ROUTER
// ============================================================================

module.exports = router;
