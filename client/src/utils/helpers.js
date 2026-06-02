/**
 * Format a numeric score with comma separators.
 * @param {number} score
 * @returns {string}
 */
export function formatScore(score) {
  if (score == null) return '0'
  return Number(score).toLocaleString('en-US')
}

/**
 * Convert a 0-based option index to a letter label.
 * 0 → 'A', 1 → 'B', 2 → 'C', 3 → 'D'
 * @param {number} index
 * @returns {string}
 */
export function getOptionLabel(index) {
  return String.fromCharCode(65 + index)
}

/**
 * Return the ordinal string for a number.
 * 1 → '1st', 2 → '2nd', 3 → '3rd', 11 → '11th', etc.
 * @param {number} n
 * @returns {string}
 */
export function getOrdinal(n) {
  const suffixes = ['th', 'st', 'nd', 'rd']
  const mod100 = n % 100
  const suffix = suffixes[(mod100 - 20) % 10] || suffixes[mod100] || suffixes[0]
  return `${n}${suffix}`
}

/**
 * Calculate the remaining-time percentage for the timer bar.
 * @param {number} remaining – seconds remaining
 * @param {number} total – total seconds
 * @returns {number} 0-100
 */
export function getTimerPercent(remaining, total) {
  if (!total || total <= 0) return 0
  return Math.max(0, Math.min(100, (remaining / total) * 100))
}
