const { publicUser } = require('../services/authService')
const bookmarkService = require('../services/bookmarkService')
const profileService = require('../services/profileService')

const parseSongId = (id) => {
  const songId = parseInt(id, 10)
  return Number.isNaN(songId) || songId <= 0 ? null : songId
}

class AccountController {
  async getAccount(req, res, next) {
    try {
      const bookmarks = await bookmarkService.listForUser(req.user.id)
      const profile = await profileService.getProfile(req.user.id)
      return res.status(200).json({
        success: true,
        data: {
          user: publicUser(req.user),
          profile,
          bookmarks,
        },
      })
    } catch (error) {
      next(error)
    }
  }

  async getProfile(req, res, next) {
    try {
      const profile = await profileService.getProfile(req.user.id)
      return res.status(200).json({
        success: true,
        data: profile,
      })
    } catch (error) {
      next(error)
    }
  }

  async updateProfile(req, res, next) {
    try {
      const profile = await profileService.updateProfile(req.user.id, req.body)
      return res.status(200).json({
        success: true,
        data: profile,
      })
    } catch (error) {
      next(error)
    }
  }

  async getBookmarkStatus(req, res, next) {
    try {
      const songId = parseSongId(req.params.songId)
      if (!songId) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Invalid song ID format. Must be a positive integer.',
            code: 'INVALID_PARAMS',
          },
        })
      }

      const bookmarked = await bookmarkService.isBookmarked(req.user.id, songId)
      return res.status(200).json({
        success: true,
        data: { bookmarked },
      })
    } catch (error) {
      next(error)
    }
  }

  async toggleBookmark(req, res, next) {
    try {
      const songId = parseSongId(req.params.songId)
      if (!songId) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Invalid song ID format. Must be a positive integer.',
            code: 'INVALID_PARAMS',
          },
        })
      }

      const data = await bookmarkService.toggle(req.user.id, songId)
      return res.status(200).json({
        success: true,
        data,
      })
    } catch (error) {
      next(error)
    }
  }

  async removeBookmark(req, res, next) {
    try {
      const songId = parseSongId(req.params.songId)
      if (!songId) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Invalid song ID format. Must be a positive integer.',
            code: 'INVALID_PARAMS',
          },
        })
      }

      const removed = await bookmarkService.remove(req.user.id, songId)
      return res.status(200).json({
        success: true,
        data: { removed },
      })
    } catch (error) {
      next(error)
    }
  }
}

module.exports = new AccountController()
