/**
 * PDF Parser utility for QuizDuel.
 *
 * Extracts quiz questions from raw PDF text in common Q&A formats.
 * Supports numbered questions with lettered options (A–D) and various
 * correct-answer indicators (Answer:/Correct:/Ans: lines, or * / ✓ marks).
 */

const { PDFParse } = require('pdf-parse');
const logger = require('./logger');

/* ------------------------------------------------------------------ */
/*  Regex helpers                                                      */
/* ------------------------------------------------------------------ */

/** Matches a question number prefix, e.g. "1." or "12)" */
const QUESTION_NUM_RE = /^\d+[.)]\s*/;

/** Matches an option line, e.g. "A) …", "b. …", "C: …" */
const OPTION_RE = /^([A-Da-d])[).:\s]\s*(.*)/;

/** Matches a correct-answer indicator line */
const ANSWER_LINE_RE = /^(?:correct\s+answer|answer|correct|ans)\s*[:]\s*([A-Da-d])/i;

/** Markers placed after option text to flag the correct answer */
const CORRECT_MARKER_RE = /[*✓]\s*$/;

/* ------------------------------------------------------------------ */
/*  parseQuestionsFromText                                             */
/* ------------------------------------------------------------------ */

/**
 * Parses raw text (typically extracted from a PDF) into an array of
 * quiz question objects.
 *
 * @param {string} text - The raw text to parse.
 * @returns {Array<{question: string, options: string[], correctAnswer: string, timeLimit: number}>}
 */
function parseQuestionsFromText(text) {
  if (!text || typeof text !== 'string') {
    return [];
  }

  const lines = text.split(/\r?\n/);
  const questions = [];

  /** Working state for the question currently being assembled. */
  let current = null;

  /**
   * Flush the current question into the results array when it is complete.
   */
  function flush() {
    if (!current) return;

    // Must have exactly 4 options; skip otherwise
    if (current.options.length < 4) {
      logger.warn(
        `Skipping question "${current.question.substring(0, 40)}…" — only ${current.options.length} option(s)`
      );
      current = null;
      return;
    }

    // Take the first 4 options if more were somehow collected
    const options = current.options.slice(0, 4);

    // Default correct answer to the first option letter when unset
    const correctAnswer = current.correctAnswer || 'A';

    questions.push({
      question: current.question,
      options,
      correctAnswer: correctAnswer.toUpperCase(),
      timeLimit: 20,
    });

    current = null;
  }

  for (const rawLine of lines) {
    const line = rawLine.trim();

    // Skip blank lines
    if (line === '') continue;

    // --- Check for an answer-indicator line (Answer: A, Correct: B, …) ---
    const answerMatch = line.match(ANSWER_LINE_RE);
    if (answerMatch) {
      if (current) {
        current.correctAnswer = answerMatch[1].toUpperCase();
      }
      continue;
    }

    // --- Check for an option line (A/B/C/D) ---
    const optionMatch = line.match(OPTION_RE);
    if (optionMatch && current) {
      const letter = optionMatch[1].toUpperCase();
      let optionText = optionMatch[2].trim();

      // Detect inline correct-answer marker (* or ✓)
      if (CORRECT_MARKER_RE.test(optionText)) {
        current.correctAnswer = letter;
        optionText = optionText.replace(CORRECT_MARKER_RE, '').trim();
      }

      current.options.push(optionText);
      continue;
    }

    // --- Otherwise treat as a new question line ---
    // Flush previous question first
    flush();

    // Strip leading question number (e.g. "1. " or "2) ")
    const questionText = line.replace(QUESTION_NUM_RE, '').trim();
    if (questionText.length === 0) continue;

    current = {
      question: questionText,
      options: [],
      correctAnswer: null,
    };
  }

  // Flush the last question in progress
  flush();

  return questions;
}

/* ------------------------------------------------------------------ */
/*  extractQuestionsFromPdf                                            */
/* ------------------------------------------------------------------ */

/**
 * Extracts quiz questions from a PDF file buffer.
 *
 * @param {Buffer} buffer - The PDF file contents.
 * @returns {Promise<Array<{question: string, options: string[], correctAnswer: string, timeLimit: number}>>}
 * @throws {Error} If the PDF cannot be read or no questions are found.
 */
async function extractQuestionsFromPdf(buffer) {
  if (!buffer || !Buffer.isBuffer(buffer)) {
    throw new Error('Invalid PDF buffer: expected a non-empty Buffer');
  }

  let textResult;
  try {
    const parser = new PDFParse({ data: new Uint8Array(buffer) });
    textResult = await parser.getText();
  } catch (err) {
    throw new Error(`Failed to parse PDF file: ${err.message}`);
  }

  const text = textResult.text;
  if (!text || text.trim().length === 0) {
    throw new Error('PDF file contains no extractable text');
  }

  const questions = parseQuestionsFromText(text);

  if (questions.length === 0) {
    throw new Error(
      'Could not parse any valid questions from the PDF. ' +
        'Ensure the PDF follows a supported format (numbered questions with A/B/C/D options).'
    );
  }

  logger.info(`Extracted ${questions.length} question(s) from PDF (${textResult.total} page(s))`);
  return questions;
}

module.exports = { parseQuestionsFromText, extractQuestionsFromPdf };
