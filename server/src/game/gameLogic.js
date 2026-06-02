const logger = require('../utils/logger');

/**
 * Calculates score for a player's answer.
 * @param {number} timeLimit - Time limit in seconds for the question.
 * @param {number} timeTaken - Time taken in seconds to answer.
 * @param {boolean} isCorrect - Whether the answer is correct.
 * @returns {number} The calculated score.
 */
function calculateScore(timeLimit, timeTaken, isCorrect) {
  if (!isCorrect) return 0;

  const score = Math.round(1000 * (1 - timeTaken / timeLimit));
  return Math.max(score, 100); // Minimum 100 for a correct answer
}

/**
 * Gets the question payload to send to clients (without correctAnswer).
 * @param {object} room - The room object.
 * @returns {object} The question payload.
 */
function getQuestionPayload(room) {
  const question = room.questions[room.currentQuestionIndex];
  if (!question) return null;

  return {
    questionIndex: room.currentQuestionIndex,
    question: question.question,
    options: question.options,
    timeLimit: question.timeLimit,
    totalQuestions: room.questions.length,
    startTime: room.questionStartTime,
  };
}

/**
 * Gets the scoreboard sorted by score descending.
 * @param {object} room - The room object.
 * @returns {Array<{ id: string, name: string, score: number }>}
 */
function getScoreboard(room) {
  return Array.from(room.players.values())
    .map(({ id, name, score }) => ({ id, name, score }))
    .sort((a, b) => b.score - a.score);
}

/**
 * Resolves the current question: calculates scores for all players and updates room state.
 * @param {object} room - The room object.
 * @returns {{ correctAnswer: string, playerResults: Array, scoreboard: Array }}
 */
function resolveQuestion(room) {
  const currentQuestion = room.questions[room.currentQuestionIndex];
  const correctAnswer = currentQuestion.correctAnswer.toUpperCase();
  const timeLimit = currentQuestion.timeLimit;
  const questionStartTime = room.questionStartTime;

  // Determine the correct option's index and text for client-side matching
  const correctIndex = correctAnswer.charCodeAt(0) - 65; // A=0, B=1, C=2, D=3
  const correctOptionText = currentQuestion.options[correctIndex] || '';

  const playerResults = [];

  for (const [playerId, player] of room.players) {
    const answerRecord = room.currentAnswers.get(playerId);

    let answer = null;
    let isCorrect = false;
    let pointsEarned = 0;

    if (answerRecord) {
      answer = answerRecord.answer;

      // The client sends option TEXT (e.g. "New Delhi"), so convert to letter
      const answerIdx = currentQuestion.options.indexOf(answer);
      const answerLetter = answerIdx >= 0
        ? String.fromCharCode(65 + answerIdx)
        : answer.toUpperCase();

      isCorrect = answerLetter === correctAnswer;

      // Calculate time taken in seconds
      const timeTaken = Math.min(
        (answerRecord.timestamp - questionStartTime) / 1000,
        timeLimit
      );

      pointsEarned = calculateScore(timeLimit, timeTaken, isCorrect);
    }

    // Update player score in the room
    player.score += pointsEarned;

    playerResults.push({
      playerId,
      name: player.name,
      answer,
      isCorrect,
      pointsEarned,
    });
  }

  const scoreboard = getScoreboard(room);

  return {
    correctAnswer,
    correctIndex,
    correctOptionText,
    playerResults,
    scoreboard,
  };
}

/**
 * Starts an auto-advance timer for the current question.
 * When it fires, if the question hasn't been resolved yet, calls onResolve.
 * @param {object} room - The room object.
 * @param {object} io - Socket.IO server instance.
 * @param {string} roomCode - The room code.
 * @param {Function} onResolve - Callback to invoke when the timer fires.
 */
function startAutoAdvanceTimer(room, io, roomCode, onResolve) {
  const currentQuestion = room.questions[room.currentQuestionIndex];
  if (!currentQuestion) return;

  const delay = currentQuestion.timeLimit * 1000 + 1000; // timeLimit + 1 second buffer

  room.autoAdvanceTimer = setTimeout(() => {
    logger.info(`Auto-advance timer fired for room ${roomCode}, question ${room.currentQuestionIndex}`);
    onResolve();
  }, delay);
}

/**
 * Clears the auto-advance timer if set.
 * @param {object} room - The room object.
 */
function clearAutoAdvanceTimer(room) {
  if (room.autoAdvanceTimer) {
    clearTimeout(room.autoAdvanceTimer);
    room.autoAdvanceTimer = null;
  }
}

module.exports = {
  calculateScore,
  getQuestionPayload,
  getScoreboard,
  resolveQuestion,
  startAutoAdvanceTimer,
  clearAutoAdvanceTimer,
};
