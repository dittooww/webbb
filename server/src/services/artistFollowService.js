const { Artist, ArtistFollow } = require('../models')

const MAX_FOLLOWS = 200

class ArtistFollowService {
  async listForUser(userId) {
    const follows = await ArtistFollow.findAll({
      where: { user_id: userId },
      include: [
        {
          model: Artist,
          as: 'artist',
          attributes: ['id', 'name', 'image_url', 'bio', 'country'],
        },
      ],
      order: [['createdAt', 'DESC']],
    })

    return follows.map((entry) => entry.get({ plain: true }))
  }

  async followArtist(userId, artistId) {
    const artist = await Artist.findByPk(artistId)
    if (!artist) {
      const err = new Error('Artist not found')
      err.status = 404
      err.code = 'ARTIST_NOT_FOUND'
      throw err
    }

    const currentCount = await ArtistFollow.count({ where: { user_id: userId } })
    if (currentCount >= MAX_FOLLOWS) {
      const err = new Error('Artist follow limit reached. You can follow up to 200 artists.')
      err.status = 400
      err.code = 'FOLLOW_LIMIT_REACHED'
      throw err
    }

    const [follow] = await ArtistFollow.findOrCreate({
      where: { user_id: userId, artist_id: artistId },
      defaults: { user_id: userId, artist_id: artistId },
    })

    return follow.get({ plain: true })
  }

  async unfollowArtist(userId, artistId) {
    const deleted = await ArtistFollow.destroy({ where: { user_id: userId, artist_id: artistId } })
    return deleted > 0
  }
}

module.exports = new ArtistFollowService()
