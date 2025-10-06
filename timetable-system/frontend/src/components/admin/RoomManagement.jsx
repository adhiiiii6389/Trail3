// ============================================================================
// ROOM MANAGEMENT COMPONENT - Complete CRUD Operations
// ============================================================================

import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function RoomManagement() {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [editId, setEditId] = useState(null);
  const [showRoomId, setShowRoomId] = useState(''); // Display only in edit mode
  
  const [formData, setFormData] = useState({
    roomCode: '',               // Optional - auto-generated if empty
    roomName: '',
    roomType: 'Classroom',      // Default value
    building: '',
    floor: '',
    capacity: '',
    equipment: [],              // Multi-select array
    allowedCourseTypes: [],     // Multi-select array
    isAvailable: true
  });

  // Equipment options for selection
  const equipmentOptions = [
    "Projector",
    "AC",
    "Whiteboard",
    "Smart Board",
    "Computers",
    "Server",
    "Sound System"
  ];

  // Course type options
  const courseTypeOptions = ["Theory", "Lab", "Activity"];

  // ============================================================================
  // DATA FETCHING
  // ============================================================================
  
  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/rooms');
      setRooms(response.data.data || []);
      setLoading(false);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to fetch rooms');
      setLoading(false);
    }
  };

  // ============================================================================
  // FORM HANDLING
  // ============================================================================
  
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Handle checkbox for isAvailable
    if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
      return;
    }
    
    // Validate capacity range
    if (name === 'capacity') {
      const numValue = Number(value);
      if (value !== '' && (numValue < 20 || numValue > 200)) {
        alert('Capacity must be between 20 and 200 students');
        return;
      }
    }
    
    // Validate floor range
    if (name === 'floor') {
      const numValue = Number(value);
      if (value !== '' && (numValue < 1 || numValue > 5)) {
        alert('Floor must be between 1 and 5');
        return;
      }
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: value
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
      const capacity = Number(formData.capacity);
      const floor = Number(formData.floor);
      
      if (capacity < 20 || capacity > 200) {
        alert('Capacity must be between 20 and 200 students');
        return;
      }
      
      if (floor < 1 || floor > 5) {
        alert('Floor must be between 1 and 5');
        return;
      }
      
      // Prepare data with proper type conversions
      const dataToSubmit = {
        ...formData,
        capacity: capacity,
        floor: floor
      };
      
      if (editMode) {
        // Update existing room
        await axios.put(`http://localhost:5000/api/rooms/${editId}`, dataToSubmit);
        alert('Room updated successfully');
      } else {
        // Create new room
        await axios.post('http://localhost:5000/api/rooms', dataToSubmit);
        alert('Room created successfully');
      }
      
      resetForm();
      fetchRooms();
    } catch (err) {
      alert(err.response?.data?.message || err.response?.data?.errors?.join(', ') || err.message || 'Operation failed');
    }
  };

  const handleEdit = (room) => {
    setFormData({
      roomCode: room.roomCode || '',
      roomName: room.roomName,
      roomType: room.roomType,
      building: room.building,
      floor: room.floor,
      capacity: room.capacity,
      equipment: room.equipment || [],
      allowedCourseTypes: room.allowedCourseTypes || [],
      isAvailable: room.isAvailable !== undefined ? room.isAvailable : true
    });
    setShowRoomId(room.roomId); // Display room ID (read-only)
    setEditMode(true);
    setEditId(room.roomId); // Use roomId as editId
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this room? This action cannot be undone.')) {
      try {
        await axios.delete(`http://localhost:5000/api/rooms/${id}`);
        alert('Room deleted successfully');
        fetchRooms();
      } catch (err) {
        alert(err.response?.data?.message || err.message || 'Failed to delete room');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      roomCode: '',
      roomName: '',
      roomType: 'Classroom',
      building: '',
      floor: '',
      capacity: '',
      equipment: [],
      allowedCourseTypes: [],
      isAvailable: true
    });
    setShowRoomId('');
    setEditMode(false);
    setEditId(null);
  };

  // ============================================================================
  // HELPER FUNCTIONS
  // ============================================================================
  
  const getFloorDisplay = (floorNumber) => {
    const floorNames = {
      1: '1st Floor',
      2: '2nd Floor',
      3: '3rd Floor',
      4: '4th Floor',
      5: '5th Floor'
    };
    return floorNames[floorNumber] || `${floorNumber}th Floor`;
  };

  const getRoomTypeBadgeClass = (roomType) => {
    const badgeClasses = {
      'Classroom': 'bg-blue-100 text-blue-800',
      'Lab': 'bg-purple-100 text-purple-800',
      'Auditorium': 'bg-yellow-100 text-yellow-800',
      'Activity': 'bg-green-100 text-green-800'
    };
    return badgeClasses[roomType] || 'bg-gray-100 text-gray-800';
  };

  // ============================================================================
  // RENDER - LOADING STATE
  // ============================================================================
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-xl font-semibold text-gray-700">Loading rooms...</div>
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
            onClick={fetchRooms}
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
      <h2 className="text-3xl font-bold mb-6 text-gray-800">Room Management</h2>

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-6">
        <h3 className="text-xl font-semibold mb-4 text-gray-700">
          {editMode ? 'Edit Room' : 'Add New Room'}
        </h3>
        
        <div className="grid grid-cols-3 gap-4">
          {/* Room ID - Only show in edit mode */}
          {editMode && (
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="roomId">
                Room ID (Firestore Document ID)
              </label>
              <input
                type="text"
                id="roomId"
                value={showRoomId}
                readOnly
                disabled
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 bg-gray-100 cursor-not-allowed"
              />
            </div>
          )}

          {/* Room Code */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="roomCode">
              Room Code (Optional - Auto-generated)
            </label>
            <input
              type="text"
              id="roomCode"
              name="roomCode"
              value={formData.roomCode}
              onChange={handleInputChange}
              placeholder="ROOM-207 or LAB-301"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
            <p className="text-xs text-gray-500 mt-1">Leave empty for auto-generation</p>
          </div>

          {/* Room Name */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="roomName">
              Room Name *
            </label>
            <input
              type="text"
              id="roomName"
              name="roomName"
              value={formData.roomName}
              onChange={handleInputChange}
              placeholder="Classroom 207"
              required
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>

          {/* Room Type */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="roomType">
              Room Type *
            </label>
            <select
              id="roomType"
              name="roomType"
              value={formData.roomType}
              onChange={handleInputChange}
              required
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            >
              <option value="Classroom">Classroom</option>
              <option value="Lab">Lab</option>
              <option value="Auditorium">Auditorium</option>
              <option value="Activity">Activity Room</option>
            </select>
          </div>

          {/* Building */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="building">
              Building *
            </label>
            <input
              type="text"
              id="building"
              name="building"
              value={formData.building}
              onChange={handleInputChange}
              placeholder="Main Building"
              required
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>

          {/* Floor */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="floor">
              Floor *
            </label>
            <input
              type="number"
              id="floor"
              name="floor"
              value={formData.floor}
              onChange={handleInputChange}
              min="1"
              max="5"
              required
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
            <p className="text-xs text-gray-500 mt-1">Ground = 1, First Floor = 2, etc.</p>
          </div>

          {/* Capacity */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="capacity">
              Capacity (Students) *
            </label>
            <input
              type="number"
              id="capacity"
              name="capacity"
              value={formData.capacity}
              onChange={handleInputChange}
              min="20"
              max="200"
              placeholder="70"
              required
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
            <p className="text-xs text-gray-500 mt-1">Range: 20-200 students</p>
          </div>

          {/* Equipment */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="equipment">
              Equipment (Ctrl+Click for multiple)
            </label>
            <select
              id="equipment"
              name="equipment"
              multiple
              value={formData.equipment}
              onChange={(e) => handleMultiSelectChange('equipment', e)}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline h-24"
            >
              {equipmentOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              {formData.equipment.length} selected
            </p>
          </div>

          {/* Allowed Course Types */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="allowedCourseTypes">
              Allowed Course Types (Ctrl+Click for multiple)
            </label>
            <select
              id="allowedCourseTypes"
              name="allowedCourseTypes"
              multiple
              value={formData.allowedCourseTypes}
              onChange={(e) => handleMultiSelectChange('allowedCourseTypes', e)}
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline h-20"
            >
              {courseTypeOptions.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              Classrooms: Theory+Activity, Labs: Lab only
            </p>
          </div>

          {/* Is Available */}
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">
              Availability
            </label>
            <div className="flex items-center mt-2">
              <input
                type="checkbox"
                id="isAvailable"
                name="isAvailable"
                checked={formData.isAvailable}
                onChange={handleInputChange}
                className="mr-2 w-4 h-4"
              />
              <label htmlFor="isAvailable" className="text-gray-700 text-sm">
                Room is Available
              </label>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Uncheck if room is under maintenance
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
              {editMode ? 'Update Room' : 'Add Room'}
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
          All Rooms ({rooms.length})
        </h3>
        
        <table className="min-w-full">
          <thead className="bg-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Room Code
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Room Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Building
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Floor
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Capacity
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Equipment
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Allowed Types
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {rooms.length === 0 ? (
              <tr>
                <td colSpan="10" className="px-6 py-4 text-center text-gray-500">
                  No rooms found. Add your first room using the form above.
                </td>
              </tr>
            ) : (
              rooms.map((room) => (
                <tr key={room.roomId} className="border-b hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-blue-600">
                    {room.roomCode}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {room.roomName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getRoomTypeBadgeClass(room.roomType)}`}>
                      {room.roomType}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {room.building}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {getFloorDisplay(room.floor)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {room.capacity} seats
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span 
                      className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded bg-gray-100 text-gray-800 cursor-help"
                      title={room.equipment && room.equipment.length > 0 ? room.equipment.join(', ') : 'No equipment'}
                    >
                      {room.equipment ? room.equipment.length : 0} items
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="flex flex-wrap gap-1">
                      {room.allowedCourseTypes && room.allowedCourseTypes.length > 0 ? (
                        room.allowedCourseTypes.map((type) => (
                          <span 
                            key={type}
                            className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded bg-indigo-100 text-indigo-800"
                          >
                            {type}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-400 text-xs">None</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                    {room.isAvailable ? (
                      <span className="text-green-600 font-bold text-lg" title="Available">✓</span>
                    ) : (
                      <span className="text-red-600 font-bold text-lg" title="Unavailable">✗</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={() => handleEdit(room)}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded mr-2 text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(room.roomId)}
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
