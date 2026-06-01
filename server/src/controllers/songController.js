const songService = require('../services/songService')

class SongController {
  /**
   * GET /api/songs
   * Get all songs with pagination
   */
  async getAllSongs(req, res, next) {
    try {
      let { limit = 20, offset = 0, artist_id, album, sort = 'newest', search } = req.query

      // Validate pagination parameters
      limit = parseInt(limit, 10)
      offset = parseInt(offset, 10)

      if (isNaN(limit) || limit <= 0) limit = 20
      if (isNaN(offset) || offset < 0) offset = 0

      // Limit max page size to protect database
      if (limit > 100) limit = 100

      const artistId = artist_id ? parseInt(artist_id, 10) : null
      if (artist_id && (isNaN(artistId) || artistId <= 0)) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Invalid artist filter.',
            code: 'INVALID_PARAMS',
          },
        })
      }

      const allowedSorts = ['newest', 'oldest', 'az', 'za', 'popular']
      if (!allowedSorts.includes(sort)) sort = 'newest'

      const { songs, total } = await songService.findAll({
        limit,
        offset,
        artistId,
        album: album?.trim() || null,
        sort,
        search: search?.trim() || null,
      })
      const hasMore = offset + songs.length < total

      return res.status(200).json({
        success: true,
        data: {
          songs,
          pagination: {
            total,
            limit,
            offset,
            hasMore,
          },
        },
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * GET /api/songs/:id
   * Get song detail with lyrics and artist info
   */
  async getSongById(req, res, next) {
    try {
      const { id } = req.params
      const songId = parseInt(id, 10)

      if (isNaN(songId) || songId <= 0) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Invalid song ID format. Must be a positive integer.',
            code: 'INVALID_PARAMS',
          },
        })
      }

      const song = await songService.findById(songId)

      if (!song) {
        return res.status(404).json({
          success: false,
          error: {
            message: 'Song not found',
            code: 'SONG_NOT_FOUND',
          },
        })
      }

      return res.status(200).json({
        success: true,
        data: song,
      })
    } catch (error) {
      next(error)
    }
  }

  async createSong(req, res, next) {
    try {
      const {
        title,
        artist_id,
        album,
        release_year,
        duration,
        thumbnail_url,
        is_featured,
        views,
        lyrics_text,
        lyrics_language,
      } = req.body

      const validationErrors = []
      if (!title || title.trim() === '') {
        validationErrors.push({ field: 'title', message: 'Title is required' })
      }
      if (!artist_id) {
        validationErrors.push({ field: 'artist_id', message: 'Artist is required' })
      }
      if (release_year != null && release_year !== '' && Number(release_year) < 1900) {
        validationErrors.push({ field: 'release_year', message: 'Year must be 1900 or later' })
      }
      const maxYear = new Date().getFullYear() + 1
      if (release_year != null && release_year !== '' && Number(release_year) > maxYear) {
        validationErrors.push({ field: 'release_year', message: 'Year cannot be more than 1 year in the future' })
      }
      if (duration != null && duration !== '' && Number(duration) < 1) {
        validationErrors.push({ field: 'duration', message: 'Duration must be at least 1 second' })
      }
      if (views != null && views !== '' && Number.isNaN(Number(views))) {
        validationErrors.push({ field: 'views', message: 'Views must be a number' })
      }

      if (validationErrors.length) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Validation failed',
            code: 'VALIDATION_ERROR',
            details: validationErrors,
          },
        })
      }

      const song = await songService.createSong({
        title: title.trim(),
        artist_id,
        album,
        release_year: release_year !== '' ? Number(release_year) : null,
        duration: duration !== '' ? Number(duration) : null,
        thumbnail_url,
        is_featured,
        views: views !== '' ? Number(views) : 0,
        lyrics_text,
        lyrics_language,
      })

      return res.status(201).json({
        success: true,
        data: song,
      })
    } catch (error) {
      if (error.code === 'ARTIST_NOT_FOUND') {
        return res.status(400).json({
          success: false,
          error: {
            message: error.message,
            code: 'ARTIST_NOT_FOUND',
          },
        })
      }
      next(error)
    }
  }

  async updateSong(req, res, next) {
    try {
      const { id } = req.params
      const songId = parseInt(id, 10)

      if (isNaN(songId) || songId <= 0) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Invalid song ID format. Must be a positive integer.',
            code: 'INVALID_PARAMS',
          },
        })
      }

      const {
        title,
        artist_id,
        album,
        release_year,
        duration,
        thumbnail_url,
        is_featured,
        views,
        lyrics_text,
        lyrics_language,
      } = req.body

      const validationErrors = []
      if (!title || title.trim() === '') {
        validationErrors.push({ field: 'title', message: 'Title is required' })
      }
      if (!artist_id) {
        validationErrors.push({ field: 'artist_id', message: 'Artist is required' })
      }
      if (release_year != null && release_year !== '' && Number(release_year) < 1900) {
        validationErrors.push({ field: 'release_year', message: 'Year must be 1900 or later' })
      }
      const maxYear = new Date().getFullYear() + 1
      if (release_year != null && release_year !== '' && Number(release_year) > maxYear) {
        validationErrors.push({ field: 'release_year', message: 'Year cannot be more than 1 year in the future' })
      }
      if (duration != null && duration !== '' && Number(duration) < 1) {
        validationErrors.push({ field: 'duration', message: 'Duration must be at least 1 second' })
      }
      if (views != null && views !== '' && Number.isNaN(Number(views))) {
        validationErrors.push({ field: 'views', message: 'Views must be a number' })
      }

      if (validationErrors.length) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Validation failed',
            code: 'VALIDATION_ERROR',
            details: validationErrors,
          },
        })
      }

      const updatedSong = await songService.updateSong(songId, {
        title: title.trim(),
        artist_id,
        album,
        release_year: release_year !== '' ? Number(release_year) : null,
        duration: duration !== '' ? Number(duration) : null,
        thumbnail_url,
        is_featured,
        views: views !== '' ? Number(views) : 0,
        lyrics_text,
        lyrics_language,
      })

      if (!updatedSong) {
        return res.status(404).json({
          success: false,
          error: {
            message: 'Song not found',
            code: 'SONG_NOT_FOUND',
          },
        })
      }

      return res.status(200).json({
        success: true,
        data: updatedSong,
      })
    } catch (error) {
      if (error.code === 'ARTIST_NOT_FOUND') {
        return res.status(400).json({
          success: false,
          error: {
            message: error.message,
            code: 'ARTIST_NOT_FOUND',
          },
        })
      }
      next(error)
    }
  }

  async deleteSong(req, res, next) {
    try {
      const { id } = req.params
      const songId = parseInt(id, 10)

      if (isNaN(songId) || songId <= 0) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Invalid song ID format. Must be a positive integer.',
            code: 'INVALID_PARAMS',
          },
        })
      }

      const deleted = await songService.deleteSong(songId)
      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: {
            message: 'Song not found',
            code: 'SONG_NOT_FOUND',
          },
        })
      }

      return res.status(200).json({
        success: true,
        data: {
          message: 'Song deleted successfully',
        },
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * GET /api/songs/search
   * Search songs by title or artist
   */
  async searchSongs(req, res, next) {
    try {
      const { q } = req.query

      if (!q || q.trim() === '') {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Search query parameter "q" is required.',
            code: 'INVALID_PARAMS',
          },
        })
      }

      const songs = await songService.search(q)

      return res.status(200).json({
        success: true,
        data: {
          songs,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async getFilterOptions(req, res, next) {
    try {
      const artistId = req.query.artist_id ? parseInt(req.query.artist_id, 10) : null
      if (req.query.artist_id && (isNaN(artistId) || artistId <= 0)) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Invalid artist filter.',
            code: 'INVALID_PARAMS',
          },
        })
      }

      const data = await songService.findFilterOptions({ artistId })
      return res.status(200).json({
        success: true,
        data,
      })
    } catch (error) {
      next(error)
    }
  }

  async getNewsFeed(req, res, next) {
    try {
      const data = await songService.findNewsFeed()
      return res.status(200).json({
        success: true,
        data,
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * GET /api/songs/featured
   * Get featured songs and artists
   */
  async getFeatured(req, res, next) {
    try {
      const data = await songService.findFeatured()
      return res.status(200).json({
        success: true,
        data,
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * GET /api/songs/charts
   * Get top songs ordered by views
   */
  async getCharts(req, res, next) {
    try {
      let { limit = 10 } = req.query
      limit = parseInt(limit, 10)
      if (isNaN(limit) || limit <= 0) limit = 10
      if (limit > 50) limit = 50

      const songs = await songService.findCharts({ limit })
      return res.status(200).json({
        success: true,
        data: {
          songs,
        },
      })
    } catch (error) {
      next(error)
    }
  }
}

module.exports = new SongController()
