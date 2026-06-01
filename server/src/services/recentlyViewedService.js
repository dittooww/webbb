const { Op } = require('sequelize')
const { RecentlyViewed, Song, Artist, Album } = require('../models')

const VIEW_LIMIT = 50
const VIEW_EXPIRY_DAYS = 30

const songInclude = [
  {
    model: Song,
    as: 'song',
    include: [
      {
        model: Artist,
        as: 'artist',
        attributes: ['id', 'name', 'image_url'],
      },
      {
        model: Album,
        as: 'album_info',
        attributes: ['id', 'name', 'artwork_url'],
      },
    ],
  },
]

const shape = (entry) => {
  const plain = entry.get({ plain: true })
  if (plain.song) {
    plain.song.artist_name = plain.song.artist?.name || ''
  }
  return plain
}

class RecentlyViewedService {
  async pruneHistory(whereClause) {
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - VIEW_EXPIRY_DAYS)

    await RecentlyViewed.destroy({ where: { ...whereClause, viewed_at: { [Op.lt]: cutoff } } })

    const entries = await RecentlyViewed.findAll({
      where: whereClause,
      order: [['viewed_at', 'ASC']],
    })

    if (entries.length > VIEW_LIMIT) {
      const toRemove = entries.slice(0, entries.length - VIEW_LIMIT)
      await RecentlyViewed.destroy({ where: { id: toRemove.map((entry) => entry.id) } })
    }
  }

  async listForViewer({ userId = null, guestKey = null }) {
    const whereClause = userId ? { user_id: userId } : { guest_key: guestKey }
    await this.pruneHistory(whereClause)

    const entries = await RecentlyViewed.findAll({
      where: whereClause,
      include: songInclude,
      order: [['viewed_at', 'DESC']],
    })

    return entries.map(shape)
  }

  async recordView({ userId = null, guestKey = null, songId }) {
    if (!userId && !guestKey) {
      const error = new Error('Guest key is required when browsing without an authenticated account')
      error.status = 400
      error.code = 'GUEST_KEY_REQUIRED'
      throw error
    }

    const song = await Song.findByPk(songId)
    if (!song) {
      const error = new Error('Song not found')
      error.status = 404
      error.code = 'SONG_NOT_FOUND'
      throw error
    }

    const whereClause = userId ? { user_id: userId, song_id: songId } : { guest_key: guestKey, song_id: songId }
    const existing = await RecentlyViewed.findOne({ where: whereClause })

    if (existing) {
      await existing.update({ viewed_at: new Date() })
      return shape(existing)
    }

    await RecentlyViewed.create({
      user_id: userId || null,
      guest_key: guestKey || null,
      song_id: songId,
      viewed_at: new Date(),
    })

    await this.pruneHistory(userId ? { user_id: userId } : { guest_key: guestKey })

    const created = await RecentlyViewed.findOne({ where: whereClause, include: songInclude })
    return shape(created)
  }

  async clearHistory({ userId = null, guestKey = null }) {
    const whereClause = userId ? { user_id: userId } : { guest_key: guestKey }
    await RecentlyViewed.destroy({ where: whereClause })
    return true
  }

  async mergeGuestHistory({ userId, guestKey }) {
    if (!userId || !guestKey) {
      return []
    }

    const guestEntries = await RecentlyViewed.findAll({ where: { guest_key: guestKey } })
    for (const entry of guestEntries) {
      const existing = await RecentlyViewed.findOne({ where: { user_id: userId, song_id: entry.song_id } })
      if (existing) {
        await existing.update({ viewed_at: entry.viewed_at })
        await entry.destroy()
      } else {
        await entry.update({ user_id, guest_key: null })
      }
    }

    return this.listForViewer({ userId })
  }
}

module.exports = new RecentlyViewedService()
