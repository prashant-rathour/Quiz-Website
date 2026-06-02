const roomManager = require('../game/roomManager');
const gameLogic = require('../game/gameLogic');
const logger = require('../utils/logger');

const RESULTS_DISPLAY_MS = 5000; // Show scoreboard for 5 seconds between questions

/* ────────────────────────────────────────────────────────────────
   Helpers — centralised question flow so every path uses the same
   emit → resolve → wait → advance cycle.
   ──────────────────────────────────────────────────────────────── */

/**
 * Emit the current question to the room and start the auto-resolve timer.
 */
function emitQuestion(io, room, roomCode) {
  room.questionStartTime = Date.now();
  const questionPayload = gameLogic.getQuestionPayload(room);
  io.to(roomCode).emit('game:question', questionPayload);

  // Auto-resolve when the time limit expires (+ 1 s buffer for network)
  gameLogic.startAutoAdvanceTimer(room, io, roomCode, () => {
    handleQuestionEnd(io, room, roomCode);
  });

  logger.ws(`Question ${room.currentQuestionIndex} emitted in room ${roomCode}`);
}

/**
 * Called when a question should be resolved — either the timer fired
 * or every player has answered.  Shows results for RESULTS_DISPLAY_MS
 * then auto-advances to the next question (or ends the game).
 */
function handleQuestionEnd(io, room, roomCode) {
  // Guard: prevent double-resolution per question (use index, not boolean)
  if (room._resolvingQuestionIndex === room.currentQuestionIndex) return;
  room._resolvingQuestionIndex = room.currentQuestionIndex;

  gameLogic.clearAutoAdvanceTimer(room);

  const result = gameLogic.resolveQuestion(room);
  io.to(roomCode).emit('game:question_result', {
    ...result,
    nextQuestionIn: RESULTS_DISPLAY_MS,
  });

  logger.ws(`Question ${room.currentQuestionIndex} resolved in room ${roomCode}`);

  // Auto-advance after the results display period
  room.resultsTimer = setTimeout(() => {
    room.resultsTimer = null;

    const { hasMore } = roomManager.advanceQuestion(roomCode);

    if (hasMore) {
      emitQuestion(io, room, roomCode);
    } else {
      room.status = 'ended';
      const leaderboard = gameLogic.getScoreboard(room);
      io.to(roomCode).emit('game:ended', { leaderboard });
      logger.ws(`Game ended in room ${roomCode}`);
    }
  }, RESULTS_DISPLAY_MS);
}

/* ────────────────────────────────────────────────────────────────
   Main handler
   ──────────────────────────────────────────────────────────────── */

/**
 * Sets up WebSocket event listeners for a connected socket.
 * @param {object} io - The Socket.IO server instance.
 * @param {object} socket - The connected socket.
 */
function wsHandler(io, socket) {
  logger.ws(`Socket connected: ${socket.id}`);

  // ─── room:join ──────────────────────────────────────────────
  socket.on('room:join', ({ roomCode, playerName }) => {
    try {
      if (!roomCode || !playerName) {
        return socket.emit('error', { message: 'Room code and player name are required' });
      }

      const room = roomManager.getRoom(roomCode);
      if (!room) {
        return socket.emit('error', { message: 'Room not found' });
      }

      if (room.status !== 'waiting') {
        return socket.emit('error', { message: 'Game has already started or ended' });
      }

      roomManager.addPlayer(roomCode, socket.id, playerName);
      socket.join(roomCode);

      const players = roomManager.getPlayersArray(roomCode);

      // Emit to the joining player
      socket.emit('room:joined', {
        playerId: socket.id,
        players,
        roomCode,
      });

      // Broadcast to others in the room
      socket.to(roomCode).emit('room:player_joined', { players });

      logger.ws(`Player "${playerName}" joined room ${roomCode}`);
    } catch (err) {
      logger.error(`Error in room:join: ${err.message}`);
      socket.emit('error', { message: 'Failed to join room' });
    }
  });

  // ─── room:host_join ───────────────────────────────────────────
  socket.on('room:host_join', ({ roomCode }) => {
    try {
      if (!roomCode) {
        return socket.emit('error', { message: 'Room code is required' });
      }

      const room = roomManager.getRoom(roomCode);
      if (!room) {
        return socket.emit('error', { message: 'Room not found' });
      }

      // Update hostId to the actual socket.id
      room.hostId = socket.id;
      socket.join(roomCode);

      const players = roomManager.getPlayersArray(roomCode);
      socket.emit('room:host_joined', { roomCode, players });

      logger.ws(`Host claimed room ${roomCode} (socket: ${socket.id})`);
    } catch (err) {
      logger.error(`Error in room:host_join: ${err.message}`);
      socket.emit('error', { message: 'Failed to join as host' });
    }
  });

  // ─── game:start ─────────────────────────────────────────────
  socket.on('game:start', ({ roomCode }) => {
    try {
      if (!roomCode) {
        return socket.emit('error', { message: 'Room code is required' });
      }

      const room = roomManager.getRoom(roomCode);
      if (!room) {
        return socket.emit('error', { message: 'Room not found' });
      }

      if (socket.id !== room.hostId) {
        return socket.emit('error', { message: 'Only the host can start the game' });
      }

      if (room.players.size < 2) {
        return socket.emit('error', { message: 'At least 2 players are required to start' });
      }

      if (room.questions.length === 0) {
        return socket.emit('error', { message: 'No questions have been set for this room' });
      }

      roomManager.startGame(roomCode);
      io.to(roomCode).emit('game:started');

      // Emit the first question (timer + auto-advance are set inside)
      emitQuestion(io, room, roomCode);

      logger.ws(`Game started in room ${roomCode}`);
    } catch (err) {
      logger.error(`Error in game:start: ${err.message}`);
      socket.emit('error', { message: 'Failed to start game' });
    }
  });

  // ─── game:answer ────────────────────────────────────────────
  socket.on('game:answer', ({ roomCode, answer }) => {
    try {
      if (!roomCode) {
        return socket.emit('error', { message: 'Room code is required' });
      }

      const room = roomManager.getRoom(roomCode);
      if (!room) {
        return socket.emit('error', { message: 'Room not found' });
      }

      if (room.status !== 'active') {
        return socket.emit('error', { message: 'Game is not active' });
      }

      if (!room.players.has(socket.id)) {
        return socket.emit('error', { message: 'You are not a player in this room' });
      }

      const { alreadyAnswered, allAnswered } = roomManager.recordAnswer(
        roomCode,
        socket.id,
        answer
      );

      if (alreadyAnswered) {
        return socket.emit('error', { message: 'You have already answered this question' });
      }

      // Acknowledge the answer to the player
      socket.emit('game:answer_ack', { accepted: true });

      // Broadcast live answer count to the room (Kahoot-style)
      io.to(roomCode).emit('game:answer_count', {
        answered: room.currentAnswers.size,
        total: room.players.size,
      });

      logger.ws(`Player ${socket.id} answered in room ${roomCode} (${room.currentAnswers.size}/${room.players.size})`);

      // If everyone has answered, resolve immediately (don't wait for timer)
      if (allAnswered) {
        handleQuestionEnd(io, room, roomCode);
      }
    } catch (err) {
      logger.error(`Error in game:answer: ${err.message}`);
      socket.emit('error', { message: 'Failed to submit answer' });
    }
  });

  // ─── disconnect ─────────────────────────────────────────────
  socket.on('disconnect', () => {
    try {
      const rooms = roomManager.getRoomsBySocketId(socket.id);

      for (const room of rooms) {
        const roomCode = room.roomCode;

        if (socket.id === room.hostId) {
          // Host disconnected — end game for everyone
          gameLogic.clearAutoAdvanceTimer(room);
          if (room.resultsTimer) {
            clearTimeout(room.resultsTimer);
            room.resultsTimer = null;
          }

          const leaderboard = gameLogic.getScoreboard(room);
          io.to(roomCode).emit('game:ended', {
            reason: 'host_disconnected',
            leaderboard,
          });

          roomManager.deleteRoom(roomCode);
          logger.ws(`Host disconnected, room ${roomCode} deleted`);
        } else {
          // Regular player disconnected
          roomManager.removePlayer(roomCode, socket.id);
          const players = roomManager.getPlayersArray(roomCode);
          socket.to(roomCode).emit('room:player_joined', { players });

          logger.ws(`Player ${socket.id} disconnected from room ${roomCode}`);
        }
      }

      logger.ws(`Socket disconnected: ${socket.id}`);
    } catch (err) {
      logger.error(`Error in disconnect handler: ${err.message}`);
    }
  });
}

module.exports = wsHandler;
