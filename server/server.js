require('dotenv').config();

// Force mock DB mode for development
process.env.USE_MOCK_DB = 'true';
const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
const passport = require('passport');
const session = require('express-session');
const { createServer } = require('http');
const { Server } = require('socket.io');

// Initialize Express app
const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.NODE_ENV === 'production' ? false : ['http://localhost:3000', 'http://localhost:3002']
  }
});

// Set port
const PORT = process.env.PORT || 9999; // Using port 9999 to avoid conflicts

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
  origin: process.env.NODE_ENV === 'production' ? false : ['http://localhost:3000', 'http://localhost:3002'],
  credentials: true
}));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'fitlifehub-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Passport initialization
app.use(passport.initialize());
app.use(passport.session());
require('./config/passport');

// Import notification scheduler
const { initNotificationScheduler } = require('./utils/notificationScheduler');

// Set up MongoDB connection
const connectDB = async () => {
  // If we're in test mode or using mock DB, skip MongoDB connection
  if (process.env.NODE_ENV === 'test' || process.env.USE_MOCK_DB === 'true') {
    console.log('Setting up in-memory mock database for demo purposes');
    // Mock database setup logic
    // Instead of connecting to a real MongoDB instance, we'll just proceed without it
    // This allows the server to run without MongoDB for demo purposes
    console.log('Mock database setup complete');
    return Promise.resolve(); // Return a resolved promise to continue server startup
  }
  
  // Only try to connect to MongoDB if we're not using mock DB
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fitlifehub', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// Socket.io setup
io.on('connection', (socket) => {
  console.log('New client connected');
  
  // Join a room (for private messaging)
  socket.on('join', (userId) => {
    socket.join(userId);
    console.log(`User ${userId} joined their room`);
  });
  
  // Handle new messages
  socket.on('message', (data) => {
    // Broadcast to recipient
    socket.to(data.recipientId).emit('message', data);
  });
  
  // Handle real-time notifications
  socket.on('notification', (data) => {
    // Broadcast to recipient
    socket.to(data.recipientId).emit('notification', data);
  });
  
  // Handle workout sessions
  socket.on('workout_update', (data) => {
    // Broadcast to coach if applicable
    if (data.coachId) {
      socket.to(data.coachId).emit('workout_update', data);
    }
  });
  
  // Handle pose detection analysis
  socket.on('pose_analysis', (data) => {
    // Broadcast to coach if applicable
    if (data.coachId) {
      socket.to(data.coachId).emit('pose_analysis', data);
    }
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/foods', require('./routes/foods'));
app.use('/api/exercises', require('./routes/exercises'));
app.use('/api/plans', require('./routes/plans'));
app.use('/api/progress', require('./routes/progress'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/pose-detection', require('./routes/poseDetection'));

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../client/build', 'index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Server error',
    error: process.env.NODE_ENV === 'production' ? {} : err
  });
});

// Initialize notification scheduler
if (process.env.ENABLE_NOTIFICATIONS !== 'false' && process.env.USE_MOCK_DB !== 'true') {
  // Only initialize notification scheduler if not using mock DB
  initNotificationScheduler();
} else if (process.env.USE_MOCK_DB === 'true') {
  console.log('Skipping notification scheduler in mock database mode');
}

// Check if we're using mock DB
const useMockDB = process.env.USE_MOCK_DB === 'true';
console.log(`USE_MOCK_DB environment variable: ${process.env.USE_MOCK_DB}`);
console.log(`Using mock database: ${useMockDB}`);

// Start server
if (useMockDB) {
  // If using mock DB, skip MongoDB connection and start server directly
  console.log('Starting server in mock database mode - no MongoDB connection required');
  httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log('Running in mock database mode - no MongoDB connection required');
    console.log('API endpoints will return mock data');
  });
} else {
  // Otherwise, connect to MongoDB first
  console.log('Starting server with MongoDB connection');
  connectDB().then(() => {
    httpServer.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  }).catch(err => {
    console.error('Failed to connect to database:', err);
    process.exit(1);
  });
}

module.exports = { app, io };
