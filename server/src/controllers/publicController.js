const profileService = require('../services/profileService')
const playlistService = require('../services/playlistService')

class PublicController {
  async getPublicProfile(req, res, next) {
    try {
      const profile = await profileService.getPublicProfile(req.params.username, req.user?.id || null)
      return res.status(200).json({ success: true, data: profile })
    } catch (error) {
      next(error)
    }
  }

  async getSharedPlaylist(req, res, next) {
    try {
      const playlist = await playlistService.getSharedPlaylist(req.params.shareSlug, req.user?.id || null)
      return res.status(200).json({ success: true, data: playlist })
    } catch (error) {
      next(error)
    }
  }
}

module.exports = new PublicController()
