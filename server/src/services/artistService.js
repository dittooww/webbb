const { Artist, Song } = require('../models')

class ArtistService {
  /**
   * Find all artists ordered alphabetically
   * @returns {Promise<Array>} List of artists
   */
  async findAll() {
    const artists = await Artist.findAll({
      order: [['name', 'ASC']],
    })
    return artists.map((artist) => artist.get({ plain: true }))
  }

  /**
   * Find artist by ID with their associated songs
   * @param {number|string} id - Artist ID
   * @returns {Promise<Object|null>} Artist detail with songs
   */
  async findById(id) {
    const artist = await Artist.findByPk(id, {
      include: [
        {
          model: Song,
          as: 'songs',
          attributes: ['id', 'title', 'album', 'release_year', 'duration', 'thumbnail_url'],
        },
      ],
    })

    if (!artist) return null

    const plain = artist.get({ plain: true })
    
    if (plain.songs && Array.isArray(plain.songs)) {
      plain.songs = plain.songs.map((song) => {
        song.artist_name = plain.name
        return song
      })
    }

    return plain
  }
}

module.exports = new ArtistService()
