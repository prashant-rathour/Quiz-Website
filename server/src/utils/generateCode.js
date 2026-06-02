const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const CODE_LENGTH = 6;

/**
 * Generates a random 6-character uppercase alphanumeric room code.
 * Checks for collisions using the provided getRoom function.
 * @param {Function} getRoom - Function that takes a roomCode and returns a room or null.
 * @returns {string} A unique room code.
 */
function generateCode(getRoom) {
  let code;
  let attempts = 0;
  const maxAttempts = 100;

  do {
    code = '';
    for (let i = 0; i < CODE_LENGTH; i++) {
      code += CHARS.charAt(Math.floor(Math.random() * CHARS.length));
    }
    attempts++;
    if (attempts > maxAttempts) {
      throw new Error('Unable to generate a unique room code after maximum attempts');
    }
  } while (getRoom(code) !== null);

  return code;
}

module.exports = generateCode;
