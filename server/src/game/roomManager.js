const generateCode = require('../utils/generateCode');
const logger = require('../utils/logger');

/** @type {Map<string, object>} In-memory room store */
const rooms = new Map();

/**
 * Creates a new room with the given host socket ID.
 * @param {string} hostId - The socket.id of the host.
 * @returns {string} The generated room code.
 */
function createRoom(hostId) {
  const roomCode = generateCode(getRoom);

  const room = {
    roomCode,
    hostId,
    status: 'waiting',
    players: new Map(),
    questions: [],
    currentQuestionIndex: 0,
    currentAnswers: new Map(),
    questionStartTime: null,
    autoAdvanceTimer: null,
  };

  rooms.set(roomCode, room);
  logger.info(`Room ${roomCode} created by host ${hostId}`);
  return roomCode;
}

/**
 * Gets a room by its code.
 * @param {string} roomCode
 * @returns {object|null}
 */
function getRoom(roomCode) {
  return rooms.get(roomCode) || null;
}

/**
 * Adds a player to a room.
 * @param {string} roomCode
 * @param {string} socketId
 * @param {string} playerName
 * @returns {object} The player object.
 */
function addPlayer(roomCode, socketId, playerName) {
  const room = getRoom(roomCode);
  if (!room) {
    throw new Error(`Room ${roomCode} not found`);
  }

  const player = {
    id: socketId,
    name: playerName,
    score: 0,
  };

  room.players.set(socketId, player);
  logger.info(`Player "${playerName}" (${socketId}) added to room ${roomCode}`);
  return player;
}

/**
 * Removes a player from a room.
 * @param {string} roomCode
 * @param {string} socketId
 */
function removePlayer(roomCode, socketId) {
  const room = getRoom(roomCode);
  if (!room) return;

  const player = room.players.get(socketId);
  room.players.delete(socketId);

  if (player) {
    logger.info(`Player "${player.name}" (${socketId}) removed from room ${roomCode}`);
  }
}

/**
 * Stores the questions array for a room.
 * @param {string} roomCode
 * @param {Array} questions
 */
function setQuestions(roomCode, questions) {
  const room = getRoom(roomCode);
  if (!room) {
    throw new Error(`Room ${roomCode} not found`);
  }

  room.questions = questions;
  logger.info(`Set ${questions.length} questions for room ${roomCode}`);
}

/**
 * Starts the game for a room.
 * @param {string} roomCode
 */
function startGame(roomCode) {
  const room = getRoom(roomCode);
  if (!room) {
    throw new Error(`Room ${roomCode} not found`);
  }

  room.status = 'active';
  room.currentQuestionIndex = 0;
  room.currentAnswers.clear();
  logger.info(`Game started in room ${roomCode}`);
}

/**
 * Records a player's answer for the current question.
 * @param {string} roomCode
 * @param {string} playerId
 * @param {string} answer
 * @returns {{ alreadyAnswered: boolean, allAnswered: boolean }}
 */
function recordAnswer(roomCode, playerId, answer) {
  const room = getRoom(roomCode);
  if (!room) {
    throw new Error(`Room ${roomCode} not found`);
  }

  if (room.currentAnswers.has(playerId)) {
    return { alreadyAnswered: true, allAnswered: false };
  }

  room.currentAnswers.set(playerId, {
    answer,
    timestamp: Date.now(),
  });

  const allAnswered = room.currentAnswers.size === room.players.size;
  return { alreadyAnswered: false, allAnswered };
}

/**
 * Advances to the next question.
 * @param {string} roomCode
 * @returns {{ hasMore: boolean }}
 */
function advanceQuestion(roomCode) {
  const room = getRoom(roomCode);
  if (!room) {
    throw new Error(`Room ${roomCode} not found`);
  }

  // Clear auto-advance timer
  if (room.autoAdvanceTimer) {
    clearTimeout(room.autoAdvanceTimer);
    room.autoAdvanceTimer = null;
  }

  room.currentQuestionIndex++;
  room.currentAnswers.clear();
  room.questionStartTime = null;

  const hasMore = room.currentQuestionIndex < room.questions.length;
  return { hasMore };
}

/**
 * Deletes a room from the store.
 * @param {string} roomCode
 */
function deleteRoom(roomCode) {
  const room = getRoom(roomCode);
  if (!room) return;

  if (room.autoAdvanceTimer) {
    clearTimeout(room.autoAdvanceTimer);
    room.autoAdvanceTimer = null;
  }

  if (room.resultsTimer) {
    clearTimeout(room.resultsTimer);
    room.resultsTimer = null;
  }

  rooms.delete(roomCode);
  logger.info(`Room ${roomCode} deleted`);
}

/**
 * Gets all players in a room as an array.
 * @param {string} roomCode
 * @returns {Array<{ id: string, name: string, score: number }>}
 */
function getPlayersArray(roomCode) {
  const room = getRoom(roomCode);
  if (!room) return [];

  return Array.from(room.players.values()).map(({ id, name, score }) => ({
    id,
    name,
    score,
  }));
}

/**
 * Finds all rooms where the given socketId is a host or a player.
 * @param {string} socketId
 * @returns {Array<object>} Array of room objects.
 */
function getRoomsBySocketId(socketId) {
  const result = [];

  for (const room of rooms.values()) {
    if (room.hostId === socketId || room.players.has(socketId)) {
      result.push(room);
    }
  }

  return result;
}

module.exports = {
  createRoom,
  getRoom,
  addPlayer,
  removePlayer,
  setQuestions,
  startGame,
  recordAnswer,
  advanceQuestion,
  deleteRoom,
  getPlayersArray,
  getRoomsBySocketId,
};
