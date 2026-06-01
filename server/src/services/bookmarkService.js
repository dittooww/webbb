const { Bookmark, Song, Artist, Album } = require('../models')

const songInclude = [
  {
    model: Song,
    as: 'song',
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
  },
]

const shapeBookmark = (bookmark) => {
  const plain = bookmark.get({ plain: true })
  if (plain.song) {
    plain.song.artist_name = plain.song.artist?.name || ''
  }
  return plain
}

const listForUser = async (userId) => {
  const rows = await Bookmark.findAll({
    where: { user_id: userId },
    include: songInclude,
    order: [['created_at', 'DESC']],
  })

  return rows.map(shapeBookmark)
}

const isBookmarked = async (userId, songId) => {
  const bookmark = await Bookmark.findOne({ where: { user_id: userId, song_id: songId } })
  return !!bookmark
}

const toggle = async (userId, songId) => {
  const song = await Song.findByPk(songId)
  if (!song) {
    const error = new Error('Song not found')
    error.status = 404
    error.code = 'SONG_NOT_FOUND'
    throw error
  }

  const existing = await Bookmark.findOne({ where: { user_id: userId, song_id: songId } })
  if (existing) {
    await existing.destroy()
    return { bookmarked: false, bookmark: null }
  }

  const bookmark = await Bookmark.create({ user_id: userId, song_id: songId })
  return { bookmarked: true, bookmark: shapeBookmark(await Bookmark.findByPk(bookmark.id, { include: songInclude })) }
}

const remove = async (userId, songId) => {
  const deleted = await Bookmark.destroy({ where: { user_id: userId, song_id: songId } })
  return deleted > 0
}

module.exports = {
  listForUser,
  isBookmarked,
  toggle,
  remove,
}
