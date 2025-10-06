// ============================================================================
// IMPORTS AND DEPENDENCIES
// ============================================================================

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

// Import routes
const timetableRoutes = require('./routes/timetable.routes');
const coursesRoutes = require('./routes/courses.routes');
const teacherRoutes = require('./routes/teachers.routes');
const roomsRoutes = require('./routes/rooms.routes');
const studentsRoutes = require('./routes/students.routes');


// ============================================================================
// APP INITIALIZATION
// ============================================================================

const app = express();
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// ============================================================================
// MIDDLEWARE CONFIGURATION
// ============================================================================

/**
 * CORS Configuration
 * Allows frontend (React app) to communicate with backend
 * Supports both port 3000 and 3001 for flexibility
 */
const corsOptions = {
  origin: ['http://localhost:3000', 'http://localhost:3001','http://localhost:3002'], // React app URLs
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: false, // Set to false to avoid preflight issues
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));

/**
 * Body Parser Middleware
 * Parses incoming JSON and URL-encoded request bodies
 */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/**
 * Custom Request Logger Middleware
 * Logs all incoming requests with timestamp
 */
app.use((req, res, next) => {
  const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  next();
});

// ============================================================================
// API ROUTES
// ============================================================================

/**
 * @route   GET /
 * @desc    Root endpoint - API information
 * @access  Public
 */
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Timetable Management System API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      timetable: '/api/timetable',
      courses: '/api/courses',
      teachers: '/api/teachers',
      rooms: '/api/rooms',
      students: '/api/students',
      docs: 'https://github.com/adhiiiii6389/Trail3'
    }
  });
});

/**
 * @route   GET /api/health
 * @desc    Health check endpoint - verifies server is running
 * @access  Public
 */
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: NODE_ENV
  });
});

/**
 * Timetable API Routes
 * All routes starting with /api/timetable
 */
app.use('/api/timetable', timetableRoutes);

/**
 * Courses API Routes
 * All routes starting with /api/courses
 */
app.use('/api/courses', coursesRoutes);

/**
 * Teachers API Routes
 * All routes starting with /api/teachers
 */
app.use('/api/teachers', teacherRoutes);

/**
 * Rooms API Routes
 * All routes starting with /api/rooms
 */
app.use('/api/rooms', roomsRoutes);

/**
 * Students API Routes
 * All routes starting with /api/students
 */
app.use('/api/students', studentsRoutes);
// ============================================================================
// ERROR HANDLING MIDDLEWARE
// ============================================================================

/**
 * 404 Handler - Catches undefined routes
 * Must be placed after all valid routes
 */
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    requestedUrl: req.originalUrl,
    message: 'The endpoint you are trying to access does not exist',
    availableEndpoints: {
      root: '/',
      health: '/api/health',
      timetable: '/api/timetable/*',
      courses: '/api/courses/*',
      teachers: '/api/teachers/*',
      rooms: '/api/rooms/*',
      students: '/api/students/*'
    }
  });
});

/**
 * Global Error Handler
 * Catches all unhandled errors in the application
 * Must be the last middleware
 */
app.use((err, req, res, next) => {
  // Log error details to console
  console.error('❌ Error occurred:');
  console.error('Message:', err.message);
  console.error('Stack:', err.stack);
  
  // Determine status code
  const statusCode = err.statusCode || 500;
  
  // Build error response
  const errorResponse = {
    success: false,
    error: 'Internal server error',
    timestamp: new Date().toISOString()
  };
  
  // Add detailed error info in development mode only
  if (NODE_ENV === 'development') {
    errorResponse.message = err.message;
    errorResponse.stack = err.stack;
    errorResponse.details = err.details || null;
  }
  
  res.status(statusCode).json(errorResponse);
});

// ============================================================================
// SERVER STARTUP
// ============================================================================

let server;

/**
 * Start the Express server
 */
const startServer = async () => {
  try {
    server = app.listen(PORT, () => {
      console.log('\n' + '='.repeat(60));
      console.log('🚀 Server running on http://localhost:' + PORT);
      console.log('📊 API endpoints available at http://localhost:' + PORT + '/api');
      console.log('🏥 Health check: http://localhost:' + PORT + '/api/health');
      console.log('🌍 Environment: ' + NODE_ENV);
      console.log('='.repeat(60) + '\n');
    });
    
    // Handle server errors
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use. Please use a different port.`);
      } else {
        console.error('❌ Server error:', error.message);
      }
      process.exit(1);
    });
    
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// ============================================================================
// GRACEFUL SHUTDOWN
// ============================================================================

/**
 * Graceful shutdown handler
 * Properly closes server and database connections
 */
const gracefulShutdown = (signal) => {
  console.log(`\n🛑 ${signal} received. Starting graceful shutdown...`);
  
  if (server) {
    server.close(() => {
      console.log('✅ Server closed successfully');
      console.log('👋 Process terminated gracefully');
      process.exit(0);
    });
    
    // Force shutdown after 10 seconds if graceful shutdown fails
    setTimeout(() => {
      console.error('⚠️  Forced shutdown after timeout');
      process.exit(1);
    }, 10000);
  } else {
    process.exit(0);
  }
};

// Handle different termination signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error.message);
  console.error(error.stack);
  gracefulShutdown('uncaughtException');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise);
  console.error('Reason:', reason);
  gracefulShutdown('unhandledRejection');
});

// ============================================================================
// START THE SERVER
// ============================================================================

startServer();

// ============================================================================
// EXPORT APP (for testing purposes)
// ============================================================================

module.exports = app;
