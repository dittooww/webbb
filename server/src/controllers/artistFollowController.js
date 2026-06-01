const artistFollowService = require('../services/artistFollowService')

const parseArtistId = (value) => {
  const artistId = parseInt(value, 10)
  return Number.isNaN(artistId) || artistId <= 0 ? null : artistId
}

class ArtistFollowController {
  async listFollowing(req, res, next) {
    try {
      const following = await artistFollowService.listForUser(req.user.id)
      return res.status(200).json({ success: true, data: following })
    } catch (error) {
      next(error)
    }
  }

  async followArtist(req, res, next) {
    try {
      const artistId = parseArtistId(req.params.artistId)

      if (!artistId) {
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid artist ID format.', code: 'INVALID_PARAMS' },
        })
      }

      const follow = await artistFollowService.followArtist(req.user.id, artistId)
      return res.status(201).json({ success: true, data: follow })
    } catch (error) {
      next(error)
    }
  }

  async unfollowArtist(req, res, next) {
    try {
      const artistId = parseArtistId(req.params.artistId)

      if (!artistId) {
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid artist ID format.', code: 'INVALID_PARAMS' },
        })
      }

      const removed = await artistFollowService.unfollowArtist(req.user.id, artistId)
      return res.status(200).json({ success: true, data: { removed } })
    } catch (error) {
      next(error)
    }
  }
}

module.exports = new ArtistFollowController()
