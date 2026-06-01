/**
 * Format duration in seconds to mm:ss string
 * @param {number} seconds
 * @returns {string}
 */
export function formatDuration(seconds) {
  if (!seconds) return ''
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

/**
 * Get initials from a name string (for avatar fallback)
 * @param {string} name
 * @returns {string}
 */
export function getInitials(name = '') {
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')
}

/**
 * Truncate text to a given length
 * @param {string} text
 * @param {number} maxLength
 * @returns {string}
 */
export function truncate(text = '', maxLength = 50) {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trimEnd() + '…'
}

/**
 * Validate search query
 * @param {string} query
 * @returns {{ valid: boolean, message?: string }}
 */
export function validateSearchQuery(query) {
  if (!query || query.trim().length === 0) {
    return { valid: false, message: 'Please enter a search term' }
  }
  if (query.trim().length > 100) {
    return { valid: false, message: 'Search query is too long (max 100 characters)' }
  }
  return { valid: true }
}

/**
 * Generate a color from a string (for thumbnails)
 * @param {string} str
 * @returns {string} hex color
 */
export function stringToColor(str = '') {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  const hue = Math.abs(hash) % 360
  return `hsl(${hue}, 60%, 35%)`
}
