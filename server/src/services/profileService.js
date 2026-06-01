const { User, Bookmark, Playlist, ArtistFollow } = require('../models')

const AVATAR_MAX_BYTES = 5 * 1024 * 1024

const escapeHtml = (input) => String(input || '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#039;')

const detectMimeType = (buffer) => {
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'image/jpeg'
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png'
  if (buffer.subarray(0, 6).equals(Buffer.from([0x47, 0x49, 0x46, 0x38, 0x39, 0x61])) || buffer.subarray(0, 6).equals(Buffer.from([0x47, 0x49, 0x46, 0x38, 0x37, 0x61]))) return 'image/gif'
  if (buffer.subarray(0, 4).equals(Buffer.from([0x52, 0x49, 0x46, 0x46])) && buffer.subarray(8, 12).equals(Buffer.from([0x57, 0x45, 0x42, 0x50]))) return 'image/webp'
  return null
}

class ProfileService {
  async getProfile(userId) {
    const user = await User.findByPk(userId)
    if (!user) {
      const err = new Error('User not found')
      err.status = 404
      err.code = 'USER_NOT_FOUND'
      throw err
    }

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      bio: user.bio || null,
      avatar_data: user.avatar_data || null,
      avatar_mime: user.avatar_mime || null,
      is_public_profile: !!user.is_public_profile,
    }
  }

  async updateProfile(userId, payload) {
    const user = await User.findByPk(userId)
    if (!user) {
      const err = new Error('User not found')
      err.status = 404
      err.code = 'USER_NOT_FOUND'
      throw err
    }

    const updates = {}
    if (typeof payload.bio !== 'undefined') {
      const bio = String(payload.bio || '').trim()
      if (bio.length > 300) {
        const err = new Error('Bio must be at most 300 characters')
        err.status = 400
        err.code = 'VALIDATION_ERROR'
        throw err
      }
      updates.bio = bio ? escapeHtml(bio) : null
    }

    if (typeof payload.is_public_profile !== 'undefined') {
      updates.is_public_profile = !!payload.is_public_profile
    }

    if (typeof payload.avatar_data !== 'undefined' && payload.avatar_data) {
      const base64Data = String(payload.avatar_data).replace(/^data:image\/[^;]+;base64,/, '')
      const decoded = Buffer.from(base64Data, 'base64')
      if (decoded.length > AVATAR_MAX_BYTES) {
        const err = new Error('Avatar file exceeds 5 MB limit')
        err.status = 400
        err.code = 'VALIDATION_ERROR'
        throw err
      }

      const mimeType = detectMimeType(decoded)
      if (!mimeType) {
        const err = new Error('Avatar file must be a valid JPEG, PNG, GIF, or WebP image')
        err.status = 400
        err.code = 'VALIDATION_ERROR'
        throw err
      }

      updates.avatar_data = base64Data
      updates.avatar_mime = mimeType
    }

    await user.update(updates)
    return this.getProfile(userId)
  }

  async getPublicProfile(username, viewerUserId = null) {
    const user = await User.findOne({ where: { username } })
    if (!user) {
      const err = new Error('Profile not found')
      err.status = 404
      err.code = 'PROFILE_NOT_FOUND'
      throw err
    }

    if (!user.is_public_profile && Number(viewerUserId) !== Number(user.id)) {
      const err = new Error('Profile not found')
      err.status = 404
      err.code = 'PROFILE_NOT_FOUND'
      throw err
    }

    const [bookmarks, playlists, followedArtists] = await Promise.all([
      Bookmark.count({ where: { user_id: user.id } }),
      Playlist.findAll({
        where: { user_id: user.id, is_public: true },
        include: [
          {
            model: require('../models').PlaylistSong,
            as: 'playlist_songs',
            required: false,
          },
        ],
      }),
      ArtistFollow.count({ where: { user_id: user.id } }),
    ])

    const publicPlaylists = playlists.map((playlist) => {
      const plain = playlist.get({ plain: true })
      plain.song_count = Array.isArray(plain.playlist_songs) ? plain.playlist_songs.length : 0
      delete plain.playlist_songs
      return plain
    })

    return {
      id: user.id,
      username: user.username,
      bio: user.bio || null,
      avatar_data: user.avatar_data || null,
      avatar_mime: user.avatar_mime || null,
      total_bookmarks: bookmarks,
      total_playlists: publicPlaylists.length,
      total_followed_artists: followedArtists,
      playlists: publicPlaylists,
    }
  }
}

module.exports = new ProfileService()
