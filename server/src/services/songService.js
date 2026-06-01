const { Song, Artist, Lyrics, Album } = require('../models')
const { Op } = require('sequelize')
const sequelize = require('../config/database')
const notificationService = require('./notificationService')

class SongService {
  /**
   * Find all songs with pagination and artist details
   * @param {Object} options - Query options
   * @param {number} options.limit - Pagination limit
   * @param {number} options.offset - Pagination offset
   * @returns {Promise<{songs: Array, total: number}>}
   */
  async findAll({ limit = 20, offset = 0, artistId, album, sort = 'newest', search } = {}) {
    const where = {}
    const include = [
      {
        model: Artist,
        as: 'artist',
        attributes: ['id', 'name'],
      },
      {
        model: Album,
        as: 'album_info',
        attributes: ['id', 'name', 'artwork_url', 'release_year', 'spotify_album_id'],
      },
    ]

    if (artistId) {
      where.artist_id = artistId
    }

    if (album) {
      where.album = album
    }

    if (search && search.trim() !== '') {
      const trimmedSearch = search.trim()
      where[Op.or] = [
        { title: { [Op.like]: `%${trimmedSearch}%` } },
        { '$artist.name$': { [Op.like]: `%${trimmedSearch}%` } },
      ]
      include[0].required = true
    }

    const orderMap = {
      newest: [['release_year', 'DESC'], ['id', 'DESC']],
      oldest: [['release_year', 'ASC'], ['id', 'ASC']],
      'az': [['title', 'ASC']],
      'za': [['title', 'DESC']],
      popular: [['views', 'DESC'], ['id', 'ASC']],
    }

    const { rows, count } = await Song.findAndCountAll({
      limit: parseInt(limit, 10),
      offset: parseInt(offset, 10),
      where,
      include,
      distinct: true,
      order: orderMap[sort] || orderMap.newest,
    })

    const songs = rows.map((song) => {
      const plain = song.get({ plain: true })
      plain.artist_name = plain.artist?.name || ''
      return plain
    })

    return { songs, total: count }
  }

  async findFilterOptions({ artistId } = {}) {
    const artistRows = await Artist.findAll({
      include: [
        {
          model: Song,
          as: 'songs',
          attributes: [],
          required: true,
        },
      ],
      attributes: [
        'id',
        'name',
        [sequelize.fn('COUNT', sequelize.col('songs.id')), 'song_count'],
      ],
      group: ['Artist.id', 'Artist.name'],
      order: [['name', 'ASC']],
    })

    const albumWhere = {
      album: {
        [Op.ne]: null,
      },
    }
    if (artistId) albumWhere.artist_id = artistId

    const albumRows = await Song.findAll({
      where: albumWhere,
      attributes: [
        'album',
        'artist_id',
        [sequelize.fn('COUNT', sequelize.col('Song.id')), 'song_count'],
      ],
      include: [
        {
          model: Artist,
          as: 'artist',
          attributes: ['name'],
        },
      ],
      group: ['Song.album', 'Song.artist_id', 'artist.id', 'artist.name'],
      order: [['album', 'ASC']],
    })

    return {
      artists: artistRows.map((artist) => artist.get({ plain: true })),
      albums: albumRows
        .map((row) => row.get({ plain: true }))
        .filter((row) => row.album && row.album.trim() !== ''),
    }
  }

  async findNewsFeed() {
    const recentSongs = await Song.findAll({
      limit: 6,
      include: [
        {
          model: Artist,
          as: 'artist',
          attributes: ['id', 'name', 'image_url'],
        },
        {
          model: Album,
          as: 'album_info',
          attributes: ['id', 'name', 'artwork_url', 'release_year'],
        },
      ],
      order: [['release_year', 'DESC'], ['id', 'DESC']],
    })

    const featured = await this.findFeatured()

    const recentAlbums = recentSongs
      .map((song) => song.get({ plain: true }))
      .filter((song) => song.album)
      .reduce((albums, song) => {
        if (!albums.some((album) => album.album === song.album && album.artist_id === song.artist_id)) {
          albums.push({
            id: `${song.artist_id}-${song.album}`,
            song_id: song.id,
            album: song.album,
            artist_id: song.artist_id,
            artist_name: song.artist?.name || '',
            release_year: song.release_year,
            artwork_url: song.album_artwork_url || song.album_info?.artwork_url || song.thumbnail_url,
          })
        }
        return albums
      }, [])
      .slice(0, 4)

    const news = recentSongs.map((song) => {
      const plain = song.get({ plain: true })
      return {
        id: `song-${plain.id}`,
        song_id: plain.id,
        title: `${plain.artist?.name || 'An artist'} released ${plain.title}`,
        summary: `${plain.album || 'Single'} ${plain.release_year ? `(${plain.release_year})` : ''}`.trim(),
        image_url: plain.thumbnail_url || plain.artist?.image_url,
      }
    })

    return {
      news,
      recentAlbums,
      recentSongs: recentSongs.map((song) => {
        const plain = song.get({ plain: true })
        plain.artist_name = plain.artist?.name || ''
        return plain
      }),
      featured,
    }
  }

  async createSong(payload) {
    const {
      title,
      artist_id,
      album,
      album_id,
      album_artwork_url,
      spotify_track_id,
      genius_song_id,
      release_year,
      duration,
      thumbnail_url,
      is_featured = false,
      views = 0,
      lyrics_text,
      lyrics_language = 'en',
    } = payload

    // Determine artist: accept either `artist_id` or `artist_name` (find-or-create)
    let artist = null
    if (artist_id != null) {
      const parsedId = parseInt(artist_id, 10)
      if (isNaN(parsedId) || parsedId <= 0) {
        const err = new Error('Artist not found')
        err.status = 400
        err.code = 'ARTIST_NOT_FOUND'
        throw err
      }
      artist = await Artist.findByPk(parsedId)
      if (!artist) {
        const err = new Error('Artist not found')
        err.status = 400
        err.code = 'ARTIST_NOT_FOUND'
        throw err
      }
    }

    const transaction = await sequelize.transaction()
    try {
      // If no artist resolved yet, use artist_name to find-or-create within transaction
      if (!artist) {
        if (!artist_name || !artist_name.trim()) {
          const err = new Error('Artist not found')
          err.status = 400
          err.code = 'ARTIST_NOT_FOUND'
          throw err
        }
        const nameTrim = artist_name.trim()
        // case-insensitive search
        artist = await Artist.findOne({
          where: sequelize.where(sequelize.fn('lower', sequelize.col('name')), nameTrim.toLowerCase()),
          transaction,
        })
        if (!artist) {
          artist = await Artist.create({ name: nameTrim }, { transaction })
        }
      }

      const song = await Song.create(
        {
          title,
          artist_id: artist.id,
          album,
          album_id: album_id || null,
          album_artwork_url,
          spotify_track_id,
          genius_song_id,
          release_year,
          duration,
          thumbnail_url,
          is_featured: !!is_featured,
          views: Number(views) || 0,
        },
        { transaction }
      )

      if (lyrics_text && lyrics_text.trim() !== '') {
        await Lyrics.create(
          {
            song_id: song.id,
            lyrics_text: lyrics_text.trim(),
            language: lyrics_language || 'en',
          },
          { transaction }
        )
      }

      await transaction.commit()
      await notificationService.createForArtistFollowers({
        artistId: artist.id,
        songId: song.id,
        message: `${artist.name} released a new song: ${song.title}`,
      })
      return this.findById(song.id)
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }

  async updateSong(id, payload) {
    const songId = parseInt(id, 10)
    if (isNaN(songId) || songId <= 0) return null

    const transaction = await sequelize.transaction()
    try {
      const song = await Song.findByPk(songId, { transaction })
      if (!song) {
        await transaction.rollback()
        return null
      }

      // Support updating artist by `artist_id` or `artist_name`
      if (payload.artist_id != null) {
        const newArtistId = parseInt(payload.artist_id, 10)
        if (isNaN(newArtistId) || newArtistId <= 0) {
          const err = new Error('Artist not found')
          err.status = 400
          err.code = 'ARTIST_NOT_FOUND'
          throw err
        }

        const artist = await Artist.findByPk(newArtistId)
        if (!artist) {
          const err = new Error('Artist not found')
          err.status = 400
          err.code = 'ARTIST_NOT_FOUND'
          throw err
        }
      } else if (payload.artist_name != null && payload.artist_name.trim() !== '') {
        const nameTrim = payload.artist_name.trim()
        let artist = await Artist.findOne({ where: sequelize.where(sequelize.fn('lower', sequelize.col('name')), nameTrim.toLowerCase()), transaction })
        if (!artist) {
          artist = await Artist.create({ name: nameTrim }, { transaction })
        }
        payload.artist_id = artist.id
      }

      await song.update(
        {
          title: payload.title,
          artist_id: payload.artist_id,
          album: payload.album,
          album_id: payload.album_id || null,
          album_artwork_url: payload.album_artwork_url,
          spotify_track_id: payload.spotify_track_id,
          genius_song_id: payload.genius_song_id,
          release_year: payload.release_year,
          duration: payload.duration,
          thumbnail_url: payload.thumbnail_url,
          is_featured: payload.is_featured,
          views: payload.views,
        },
        { transaction }
      )

      if (payload.lyrics_text !== undefined) {
        const lyricsText = payload.lyrics_text?.trim()
        const language = payload.lyrics_language || 'en'

        const [lyrics] = await Lyrics.findOrCreate({
          where: { song_id: song.id },
          defaults: {
            lyrics_text: lyricsText || '',
            language,
          },
          transaction,
        })

        if (lyricsText) {
          await lyrics.update({ lyrics_text: lyricsText, language }, { transaction })
        }
      }

      await transaction.commit()
      return this.findById(song.id)
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }

  async deleteSong(id) {
    const song = await Song.findByPk(id)
    if (!song) return false
    await song.destroy()
    return true
  }

  /**
   * Find song by ID with complete artist and lyrics details
   * @param {number|string} id - Song ID
   * @returns {Promise<Object|null>} Song detail
   */
  async findById(id) {
    const song = await Song.findByPk(id, {
      include: [
        {
          model: Artist,
          as: 'artist',
          attributes: ['id', 'name', 'bio', 'country', 'image_url'],
        },
        {
          model: Album,
          as: 'album_info',
          attributes: ['id', 'name', 'artwork_url', 'release_year', 'spotify_album_id'],
        },
        {
          model: Lyrics,
          as: 'lyrics',
          attributes: ['id', 'lyrics_text', 'language'],
        },
      ],
    })

    if (!song) return null

    const plain = song.get({ plain: true })
    plain.artist_name = plain.artist?.name || ''
    return plain
  }

  /**
   * Search songs by title or artist name
   * @param {string} query - Search string
   * @returns {Promise<Array>} List of songs matching query
   */
  async search(query) {
    if (!query || query.trim() === '') {
      return []
    }

    const trimmedQuery = query.trim()
    const rows = await Song.findAll({
      include: [
        {
          model: Artist,
          as: 'artist',
          attributes: ['name'],
          required: true,
        },
        {
          model: Album,
          as: 'album_info',
          attributes: ['id', 'name', 'artwork_url'],
        },
      ],
      where: {
        [Op.or]: [
          { title: { [Op.like]: `%${trimmedQuery}%` } },
          { '$artist.name$': { [Op.like]: `%${trimmedQuery}%` } },
        ],
      },
      limit: 50, // cap search results to 50 for performance
    })

    return rows.map((song) => {
      const plain = song.get({ plain: true })
      plain.artist_name = plain.artist?.name || ''
      return plain
    })
  }

  /**
   * Find featured songs and artists
   * @returns {Promise<{songs: Array, artists: Array}>}
   */
  async findFeatured() {
    const songRows = await Song.findAll({
      where: { is_featured: true },
      limit: 10,
      include: [
        {
          model: Artist,
          as: 'artist',
          attributes: ['name'],
        },
        {
          model: Album,
          as: 'album_info',
          attributes: ['id', 'name', 'artwork_url'],
        },
      ],
      order: [['id', 'ASC']],
    })

    const artistRows = await Artist.findAll({
      where: { is_featured: true },
      limit: 10,
      order: [['id', 'ASC']],
    })

    const songs = songRows.map((song) => {
      const plain = song.get({ plain: true })
      plain.artist_name = plain.artist?.name || ''
      return plain
    })

    return { songs, artists: artistRows.map(a => a.get({ plain: true })) }
  }

  /**
   * Find top songs ordered by views descending
   * @param {Object} options - Query options
   * @param {number} [options.limit=10] - Number of items to retrieve
   * @returns {Promise<Array>} List of top songs
   */
  async findCharts({ limit = 10 } = {}) {
    const rows = await Song.findAll({
      limit: parseInt(limit, 10) || 10,
      include: [
        {
          model: Artist,
          as: 'artist',
          attributes: ['name'],
        },
        {
          model: Album,
          as: 'album_info',
          attributes: ['id', 'name', 'artwork_url'],
        },
      ],
      order: [['views', 'DESC']],
    })

    return rows.map((song) => {
      const plain = song.get({ plain: true })
      plain.artist_name = plain.artist?.name || ''
      return plain
    })
  }
}

module.exports = new SongService()
