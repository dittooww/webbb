const playlistService = require('../services/playlistService')

const parsePlaylistId = (value) => {
  const playlistId = parseInt(value, 10)
  return Number.isNaN(playlistId) || playlistId <= 0 ? null : playlistId
}

const parseSongId = (value) => {
  const songId = parseInt(value, 10)
  return Number.isNaN(songId) || songId <= 0 ? null : songId
}

class PlaylistController {
  async listPlaylists(req, res, next) {
    try {
      const playlists = await playlistService.listForUser(req.user.id)
      return res.status(200).json({ success: true, data: playlists })
    } catch (error) {
      next(error)
    }
  }

  async createPlaylist(req, res, next) {
    try {
      const playlist = await playlistService.create({
        userId: req.user.id,
        name: req.body.name,
        description: req.body.description,
      })
      return res.status(201).json({ success: true, data: playlist })
    } catch (error) {
      next(error)
    }
  }

  async getPlaylist(req, res, next) {
    try {
      const playlistId = parsePlaylistId(req.params.playlistId)
      if (!playlistId) {
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid playlist ID format.', code: 'INVALID_PARAMS' },
        })
      }

      const playlist = await playlistService.getForUser(req.user.id, playlistId)
      return res.status(200).json({ success: true, data: playlist })
    } catch (error) {
      next(error)
    }
  }

  async addSongToPlaylist(req, res, next) {
    try {
      const playlistId = parsePlaylistId(req.params.playlistId)
      const songId = parseSongId(req.params.songId)

      if (!playlistId || !songId) {
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid playlist or song ID format.', code: 'INVALID_PARAMS' },
        })
      }

      const result = await playlistService.addSong(req.user.id, playlistId, songId)
      return res.status(201).json({ success: true, data: result })
    } catch (error) {
      next(error)
    }
  }

  async removeSongFromPlaylist(req, res, next) {
    try {
      const playlistId = parsePlaylistId(req.params.playlistId)
      const songId = parseSongId(req.params.songId)

      if (!playlistId || !songId) {
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid playlist or song ID format.', code: 'INVALID_PARAMS' },
        })
      }

      const removed = await playlistService.removeSong(req.user.id, playlistId, songId)
      return res.status(200).json({ success: true, data: { removed } })
    } catch (error) {
      next(error)
    }
  }

  async reorderPlaylist(req, res, next) {
    try {
      const playlistId = parsePlaylistId(req.params.playlistId)
      if (!playlistId) {
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid playlist ID format.', code: 'INVALID_PARAMS' },
        })
      }

      const reordered = await playlistService.reorderSongs(req.user.id, playlistId, req.body.song_ids)
      return res.status(200).json({ success: true, data: { reordered } })
    } catch (error) {
      next(error)
    }
  }

  async deletePlaylist(req, res, next) {
    try {
      const playlistId = parsePlaylistId(req.params.playlistId)
      if (!playlistId) {
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid playlist ID format.', code: 'INVALID_PARAMS' },
        })
      }

      const deleted = await playlistService.deletePlaylist(req.user.id, playlistId)
      return res.status(200).json({ success: true, data: { deleted } })
    } catch (error) {
      next(error)
    }
  }

  async togglePlaylistVisibility(req, res, next) {
    try {
      const playlistId = parsePlaylistId(req.params.playlistId)
      if (!playlistId) {
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid playlist ID format.', code: 'INVALID_PARAMS' },
        })
      }

      const playlist = await playlistService.updateVisibility(req.user.id, playlistId, req.body.is_public)
      return res.status(200).json({ success: true, data: playlist })
    } catch (error) {
      next(error)
    }
  }

  async sharePlaylistWithUsers(req, res, next) {
    try {
      const playlistId = parsePlaylistId(req.params.playlistId)
      if (!playlistId) {
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid playlist ID format.', code: 'INVALID_PARAMS' },
        })
      }

      const share = await playlistService.shareWithUsers(req.user.id, playlistId, req.body.user_ids)
      return res.status(200).json({ success: true, data: share })
    } catch (error) {
      next(error)
    }
  }
}

module.exports = new PlaylistController()
