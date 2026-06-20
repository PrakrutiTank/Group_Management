import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import connectDB from './config/db.js';

// Route imports
import authRoutes from './routes/auth.js';
import groupRoutes from './routes/groups.js';
import fileRoutes from './routes/files.js';
import contactRoutes from './routes/contacts.js';
import taskRoutes from './routes/tasks.js';
import chatRoutes from './routes/chat.js';

// Model imports (needed for socket events)
import Message from './models/Message.js';

// Configure dotenv
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const server = http.createServer(app);

// Configure CORS
app.use(cors({
  origin: '*', // Allow all origins for dev simplicity
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// REST API Routes
app.use('/api/auth', authRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/groups/:groupId/files', fileRoutes);
app.use('/api/groups/:groupId/contacts', contactRoutes);
app.use('/api/groups/:groupId/tasks', taskRoutes);
app.use('/api/groups/:groupId/messages', chatRoutes);

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
  });
});

// Setup Socket.io
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

io.on('connection', (socket) => {
  console.log(`Socket Connected: ${socket.id}`);

  // Join a group discussion room
  socket.on('join_group', (groupId) => {
    socket.join(groupId);
    console.log(`Socket ${socket.id} joined group room: ${groupId}`);
  });

  // Leave a group discussion room
  socket.on('leave_group', (groupId) => {
    socket.leave(groupId);
    console.log(`Socket ${socket.id} left group room: ${groupId}`);
  });

  // Handle message sending
  socket.on('send_message', async (data) => {
    try {
      const { groupId, senderId, content } = data;
      
      if (!groupId || !senderId || !content) {
        return;
      }

      // Save message to database
      const message = await Message.create({
        groupId,
        sender: senderId,
        content,
      });

      // Populate sender name and email before broadcasting
      const populatedMessage = await Message.findById(message._id).populate('sender', 'name email');

      // Broadcast to everyone in the room (including sender)
      io.to(groupId).emit('receive_message', populatedMessage);
    } catch (error) {
      console.error('Socket message save/broadcast error:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log(`Socket Disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
