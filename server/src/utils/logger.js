/**
 * Logger utility with timestamped, level-prefixed log output.
 */

function formatMessage(level, msg) {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] [${level}] ${msg}`;
}

function info(msg) {
  console.log(formatMessage('INFO', msg));
}

function warn(msg) {
  console.warn(formatMessage('WARN', msg));
}

function error(msg) {
  console.error(formatMessage('ERROR', msg));
}

function ws(msg) {
  console.log(formatMessage('WS', msg));
}

module.exports = { info, warn, error, ws };
