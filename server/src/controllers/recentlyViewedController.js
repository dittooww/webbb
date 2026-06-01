const recentlyViewedService = require('../services/recentlyViewedService')

const parseSongId = (value) => {
  const songId = parseInt(value, 10)
  return Number.isNaN(songId) || songId <= 0 ? null : songId
}

class RecentlyViewedController {
  async listHistory(req, res, next) {
    try {
      const history = await recentlyViewedService.listForViewer({
        userId: req.user ? req.user.id : null,
        guestKey: req.headers['x-guest-key'] || req.body?.guest_key || null,
      })

      return res.status(200).json({ success: true, data: history })
    } catch (error) {
      next(error)
    }
  }

  async recordView(req, res, next) {
    try {
      const songId = parseSongId(req.body.song_id || req.params.songId)
      if (!songId) {
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid song ID format.', code: 'INVALID_PARAMS' },
        })
      }

      const entry = await recentlyViewedService.recordView({
        userId: req.user ? req.user.id : null,
        guestKey: req.headers['x-guest-key'] || req.body?.guest_key || null,
        songId,
      })

      return res.status(201).json({ success: true, data: entry })
    } catch (error) {
      next(error)
    }
  }

  async clearHistory(req, res, next) {
    try {
      const cleared = await recentlyViewedService.clearHistory({
        userId: req.user ? req.user.id : null,
        guestKey: req.headers['x-guest-key'] || req.body?.guest_key || null,
      })

      return res.status(200).json({ success: true, data: { cleared } })
    } catch (error) {
      next(error)
    }
  }

  async mergeGuestHistory(req, res, next) {
    try {
      const merged = await recentlyViewedService.mergeGuestHistory({
        userId: req.user.id,
        guestKey: req.body.guest_key || req.headers['x-guest-key'],
      })

      return res.status(200).json({ success: true, data: merged })
    } catch (error) {
      next(error)
    }
  }
}

module.exports = new RecentlyViewedController()
