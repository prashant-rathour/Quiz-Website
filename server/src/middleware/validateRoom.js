const roomManager = require('../game/roomManager');

/**
 * Express middleware that validates a room exists by roomCode param.
 * Attaches the room object to req.room if found.
 */
function validateRoom(req, res, next) {
  const { roomCode } = req.params;

  if (!roomCode) {
    return res.status(400).json({ error: 'Room code is required' });
  }

  const room = roomManager.getRoom(roomCode);

  if (!room) {
    return res.status(404).json({ error: 'Room not found' });
  }

  req.room = room;
  next();
}

module.exports = validateRoom;
