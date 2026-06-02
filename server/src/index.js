require('dotenv').config();

const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const mongoose = require('mongoose');

const roomsRouter = require('./routes/rooms');
const wsHandler = require('./ws/wsHandler');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 3001;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/quizduel';

// ─── Express Setup ────────────────────────────────────────────
const app = express();

app.use(cors({ origin: CLIENT_URL }));
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Mount routes
app.use('/api/rooms', roomsRouter);

// ─── HTTP & Socket.IO Server ─────────────────────────────────
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: CLIENT_URL,
    methods: ['GET', 'POST'],
  },
});

// ─── WebSocket Connections ───────────────────────────────────
io.on('connection', (socket) => {
  wsHandler(io, socket);
});

// ─── Start Server & Connect DB ───────────────────────────────
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    logger.info('Connected to MongoDB successfully');
    server.listen(PORT, () => {
      logger.info(`Server started on port ${PORT}`);
      logger.info(`Accepting connections from ${CLIENT_URL}`);
    });
  })
  .catch((err) => {
    logger.error(`MongoDB connection error: ${err.message}`);
    process.exit(1);
  });
