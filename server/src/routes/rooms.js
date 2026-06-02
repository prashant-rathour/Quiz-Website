const express = require('express');
const { v4: uuidv4 } = require('uuid');
const multer = require('multer');
const roomManager = require('../game/roomManager');
const validateRoom = require('../middleware/validateRoom');
const { extractQuestionsFromPdf } = require('../utils/pdfParser');
const logger = require('../utils/logger');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

const router = express.Router();

/**
 * POST /api/rooms
 * Creates a new room. Accepts optional hostId in body, generates one if not provided.
 * Returns { roomCode }
 */
router.post('/', (req, res) => {
  try {
    const hostId = req.body.hostId || uuidv4();
    const roomCode = roomManager.createRoom(hostId);

    logger.info(`Room created via API: ${roomCode} (host: ${hostId})`);
    res.status(201).json({ roomCode });
  } catch (err) {
    logger.error(`Error creating room: ${err.message}`);
    res.status(500).json({ error: 'Failed to create room' });
  }
});

/**
 * GET /api/rooms/:roomCode
 * Returns room info if it exists.
 */
router.get('/:roomCode', validateRoom, (req, res) => {
  const room = req.room;

  res.json({
    exists: true,
    status: room.status,
    playerCount: room.players.size,
  });
});

/**
 * POST /api/rooms/:roomCode/questions
 * Sets questions for a room. Validates the questions array.
 */
router.post('/:roomCode/questions', validateRoom, (req, res) => {
  try {
    const { questions } = req.body;

    // Validate questions is a non-empty array
    if (!Array.isArray(questions) || questions.length < 1) {
      return res.status(400).json({ error: 'Questions must be a non-empty array' });
    }

    // Validate each question
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];

      if (!q.question || typeof q.question !== 'string') {
        return res.status(400).json({
          error: `Question at index ${i} must have a "question" string`,
        });
      }

      if (!Array.isArray(q.options) || q.options.length !== 4) {
        return res.status(400).json({
          error: `Question at index ${i} must have an "options" array with exactly 4 items`,
        });
      }

      if (!q.correctAnswer || typeof q.correctAnswer !== 'string') {
        return res.status(400).json({
          error: `Question at index ${i} must have a "correctAnswer" string`,
        });
      }

      if (typeof q.timeLimit !== 'number' || q.timeLimit <= 0) {
        return res.status(400).json({
          error: `Question at index ${i} must have a positive numeric "timeLimit"`,
        });
      }
    }

    const roomCode = req.params.roomCode;
    roomManager.setQuestions(roomCode, questions);

    logger.info(`Questions set for room ${roomCode}: ${questions.length} questions`);
    res.json({ success: true, count: questions.length });
  } catch (err) {
    logger.error(`Error setting questions: ${err.message}`);
    res.status(500).json({ error: 'Failed to set questions' });
  }
});

/**
 * POST /api/rooms/:roomCode/upload-pdf
 * Accepts a PDF file upload, extracts quiz questions, and sets them on the room.
 */
router.post('/:roomCode/upload-pdf', validateRoom, upload.single('pdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded. Please attach a PDF file.' });
    }

    if (req.file.mimetype !== 'application/pdf') {
      return res.status(400).json({ error: 'Invalid file type. Only PDF files are accepted.' });
    }

    const questions = await extractQuestionsFromPdf(req.file.buffer);

    if (!questions || questions.length === 0) {
      return res.status(400).json({
        error: 'No valid questions could be parsed from the uploaded PDF. '
          + 'Ensure the PDF contains numbered questions with A/B/C/D options.',
      });
    }

    const roomCode = req.params.roomCode;
    roomManager.setQuestions(roomCode, questions);

    logger.info(`PDF uploaded for room ${roomCode}: ${questions.length} question(s) parsed`);
    res.json({ success: true, count: questions.length, questions });
  } catch (err) {
    logger.error(`Error processing PDF upload: ${err.message}`);
    res.status(500).json({ error: err.message || 'Failed to process PDF upload' });
  }
});

module.exports = router;
