import axios from 'axios'

// Prefer VITE_API_URL from environment. If not provided, default to your backend host.
// Your backend base URL: http://192.168.1.9:3000/api
const BASE_URL = import.meta.env.VITE_API_URL || 'http://192.168.1.9:3000/api'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const AUTH_TOKEN_KEY = 'lyrically_auth_token'

export const setStoredToken = (token) => {
  if (token) {
    localStorage.setItem(AUTH_TOKEN_KEY, token)
  } else {
    localStorage.removeItem(AUTH_TOKEN_KEY)
  }
}

export const getStoredToken = () => localStorage.getItem(AUTH_TOKEN_KEY)

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    const token = getStoredToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    if (import.meta.env.DEV) {
      console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`, config.params || '')
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (import.meta.env.DEV) {
      console.error('[API Error]', error.response?.data || error.message)
    }
    if (error.response?.status === 401) {
      setStoredToken(null)
    }

    const message =
      error.response?.data?.error?.message ||
      error.message ||
      'An unexpected error occurred'
    return Promise.reject(new Error(message))
  }
)

/**
 * Get all songs with optional pagination and filters
 * @param {Object} params - Query parameters
 * @param {string} [params.search] - Search query
 * @param {number} [params.limit=20] - Number of results per page
 * @param {number} [params.offset=0] - Pagination offset
 * @returns {Promise<{songs: Array, pagination: Object}>}
 */
export const getSongs = async (params = {}) => {
  const response = await api.get('/songs', { params })
  return response.data.data
}

export const getSongFilters = async (params = {}) => {
  const response = await api.get('/songs/filters', { params })
  return response.data.data
}

export const getNewsFeed = async () => {
  const response = await api.get('/songs/feed')
  return response.data.data
}

/**
 * Get a single song with its lyrics and artist info
 * @param {number|string} id - Song ID
 * @returns {Promise<Object>} Song detail with artist and lyrics
 */
export const getSongById = async (id) => {
  const response = await api.get(`/songs/${id}`)
  return response.data.data
}

export const createSong = async (payload) => {
  const response = await api.post('/songs', payload)
  return response.data.data
}

export const updateSong = async (id, payload) => {
  const response = await api.put(`/songs/${id}`, payload)
  return response.data.data
}

export const deleteSong = async (id) => {
  const response = await api.delete(`/songs/${id}`)
  return response.data
}

export const getArtists = async () => {
  const response = await api.get('/artists')
  return response.data.data
}

/**
 * Search songs by title or artist name
 * @param {string} query - Search string
 * @returns {Promise<{songs: Array}>}
 */
export const searchSongs = async (query) => {
  const response = await api.get('/songs/search', { params: { q: query } })
  return response.data.data
}

/**
 * Get artist detail with songs
 * @param {number|string} id - Artist ID
 * @returns {Promise<Object>} Artist detail
 */
export const getArtistById = async (id) => {
  const response = await api.get(`/artists/${id}`)
  return response.data.data
}

/**
 * Get featured songs and artists
 * @returns {Promise<{songs: Array, artists: Array}>}
 */
export const getFeatured = async () => {
  const response = await api.get('/songs/featured')
  return response.data.data
}

/**
 * Get top charts songs sorted by views
 * @param {number} [limit=10] - Number of items
 * @returns {Promise<{songs: Array}>}
 */
export const getCharts = async (limit = 10) => {
  const response = await api.get('/songs/charts', { params: { limit } })
  return response.data.data
}

export const registerUser = async (payload) => {
  const response = await api.post('/auth/register', payload)
  return response.data.data
}

export const loginUser = async (payload) => {
  const response = await api.post('/auth/login', payload)
  return response.data.data
}

export const getCurrentUser = async () => {
  const response = await api.get('/auth/me')
  return response.data.data
}

export const getAccount = async () => {
  const response = await api.get('/account')
  return response.data.data
}

export const getBookmarkStatus = async (songId) => {
  const response = await api.get(`/account/bookmarks/${songId}`)
  return response.data.data
}

export const toggleBookmark = async (songId) => {
  const response = await api.post(`/account/bookmarks/${songId}`)
  return response.data.data
}

export const removeBookmark = async (songId) => {
  const response = await api.delete(`/account/bookmarks/${songId}`)
  return response.data.data
}

export const getPlaylists = async () => {
  const response = await api.get('/account/playlists')
  return response.data.data
}

export const createPlaylist = async (payload) => {
  const response = await api.post('/account/playlists', payload)
  return response.data.data
}

export const getPlaylist = async (playlistId) => {
  const response = await api.get(`/account/playlists/${playlistId}`)
  return response.data.data
}

export const deletePlaylist = async (playlistId) => {
  const response = await api.delete(`/account/playlists/${playlistId}`)
  return response.data.data
}

export const addSongToPlaylist = async (playlistId, songId) => {
  const response = await api.post(`/account/playlists/${playlistId}/songs/${songId}`)
  return response.data.data
}

export const removeSongFromPlaylist = async (playlistId, songId) => {
  const response = await api.delete(`/account/playlists/${playlistId}/songs/${songId}`)
  return response.data.data
}

export const reorderPlaylist = async (playlistId, songIds) => {
  const response = await api.patch(`/account/playlists/${playlistId}/order`, { song_ids: songIds })
  return response.data.data
}

export const updatePlaylistVisibility = async (playlistId, isPublic) => {
  const response = await api.patch(`/account/playlists/${playlistId}/visibility`, { is_public: isPublic })
  return response.data.data
}

export const sharePlaylistWithUsers = async (playlistId, userIds) => {
  const response = await api.post(`/account/playlists/${playlistId}/shares`, { user_ids: userIds })
  return response.data.data
}

export const getRecentlyViewed = async () => {
  const response = await api.get('/account/recently-viewed')
  return response.data.data
}

export const recordRecentlyViewed = async (songId) => {
  const response = await api.post('/account/recently-viewed', { song_id: songId })
  return response.data.data
}

export const clearRecentlyViewed = async () => {
  const response = await api.delete('/account/recently-viewed')
  return response.data.data
}

export const getSearchHistory = async () => {
  const response = await api.get('/account/search-history')
  return response.data.data
}

export const recordSearchHistory = async (query) => {
  const response = await api.post('/account/search-history', { query })
  return response.data.data
}

export const clearSearchHistory = async () => {
  const response = await api.delete('/account/search-history')
  return response.data.data
}

export const clearSearchHistoryItem = async (historyId) => {
  const response = await api.delete(`/account/search-history/${historyId}`)
  return response.data.data
}

export const getFollowingArtists = async () => {
  const response = await api.get('/account/artists/following')
  return response.data.data
}

export const followArtist = async (artistId) => {
  const response = await api.post(`/account/artists/${artistId}/follow`)
  return response.data.data
}

export const unfollowArtist = async (artistId) => {
  const response = await api.delete(`/account/artists/${artistId}/follow`)
  return response.data.data
}

export const getNotifications = async () => {
  const response = await api.get('/account/notifications')
  return response.data.data
}

export const markNotificationRead = async (notificationId) => {
  const response = await api.post(`/account/notifications/${notificationId}/read`)
  return response.data.data
}

export const getProfile = async () => {
  const response = await api.get('/account/profile')
  return response.data.data
}

export const updateProfile = async (payload) => {
  const response = await api.put('/account/profile', payload)
  return response.data.data
}

export const getPublicProfile = async (username) => {
  const response = await api.get(`/profiles/${username}`)
  return response.data.data
}

export const getSharedPlaylist = async (shareSlug) => {
  const response = await api.get(`/shared-playlists/${shareSlug}`)
  return response.data.data
}

export default api

/**
 * Build a full URL for images served from the backend `/uploads` folder.
 * If `path` is already an absolute URL, return it unchanged.
 * Otherwise prefix with the server origin (BASE_URL without the `/api` suffix).
 * Usage: const src = buildUploadUrl(song.thumbnail_url)
 */
export const buildUploadUrl = (path) => {
  if (!path) return null
  const isAbsolute = /^(https?:)?\/\//i.test(path)
  if (isAbsolute) return path

  // Derive origin from BASE_URL by removing trailing /api
  const origin = BASE_URL.replace(/\/api\/?$/i, '')
  // Remove leading slash from path to avoid double slashes
  const cleaned = path.replace(/^\/+/, '')
  // If the value already contains the uploads prefix, just join with origin
  if (cleaned.toLowerCase().startsWith('uploads/')) {
    return `${origin.replace(/\/$/, '')}/${cleaned}`
  }
  return `${origin.replace(/\/$/, '')}/uploads/${cleaned}`
}
