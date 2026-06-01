const artistService = require('../services/artistService')

class ArtistController {
  /**
   * GET /api/artists
   * Get all artists ordered alphabetically
   */
  async getAllArtists(req, res, next) {
    try {
      const artists = await artistService.findAll()
      return res.status(200).json({
        success: true,
        data: artists,
      })
    } catch (error) {
      next(error)
    }
  }

  /**
   * GET /api/artists/:id
   * Get artist detail with their songs
   */
  async getArtistById(req, res, next) {
    try {
      const { id } = req.params
      const artistId = parseInt(id, 10)

      if (isNaN(artistId) || artistId <= 0) {
        return res.status(400).json({
          success: false,
          error: {
            message: 'Invalid artist ID format. Must be a positive integer.',
            code: 'INVALID_PARAMS',
          },
        })
      }

      const artist = await artistService.findById(artistId)

      if (!artist) {
        return res.status(404).json({
          success: false,
          error: {
            message: 'Artist not found',
            code: 'ARTIST_NOT_FOUND',
          },
        })
      }

      return res.status(200).json({
        success: true,
        data: artist,
      })
    } catch (error) {
      next(error)
    }
  }
}

module.exports = new ArtistController()
