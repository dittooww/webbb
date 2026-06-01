const { SearchHistory } = require('../models')
const { Op } = require('sequelize')

const HISTORY_LIMIT = 30
const HISTORY_EXPIRY_DAYS = 30

class SearchHistoryService {
  async pruneHistory(whereClause) {
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - HISTORY_EXPIRY_DAYS)

    await SearchHistory.destroy({ where: { ...whereClause, searched_at: { [Op.lt]: cutoff } } })

    const entries = await SearchHistory.findAll({
      where: whereClause,
      order: [['searched_at', 'ASC']],
    })

    if (entries.length > HISTORY_LIMIT) {
      const toRemove = entries.slice(0, entries.length - HISTORY_LIMIT)
      await SearchHistory.destroy({ where: { id: toRemove.map((entry) => entry.id) } })
    }
  }

  async listForViewer({ userId = null, guestKey = null }) {
    const whereClause = userId ? { user_id: userId } : { guest_key: guestKey }
    await this.pruneHistory(whereClause)

    return SearchHistory.findAll({
      where: whereClause,
      order: [['searched_at', 'DESC']],
    })
  }

  async recordSearch({ userId = null, guestKey = null, query }) {
    if (!userId && !guestKey) {
      const err = new Error('Guest key is required when browsing without an authenticated account')
      err.status = 400
      err.code = 'GUEST_KEY_REQUIRED'
      throw err
    }

    const trimmedQuery = String(query || '').trim()
    if (!trimmedQuery) {
      const err = new Error('Search query is required')
      err.status = 400
      err.code = 'VALIDATION_ERROR'
      throw err
    }

    const whereClause = userId ? { user_id: userId, query: trimmedQuery } : { guest_key: guestKey, query: trimmedQuery }
    const existing = await SearchHistory.findOne({ where: whereClause })

    if (existing) {
      await existing.update({ searched_at: new Date() })
      return existing
    }

    await SearchHistory.create({
      user_id: userId || null,
      guest_key: guestKey || null,
      query: trimmedQuery,
      searched_at: new Date(),
    })

    await this.pruneHistory(userId ? { user_id: userId } : { guest_key: guestKey })
    return SearchHistory.findOne({ where: whereClause })
  }

  async clearHistory({ userId = null, guestKey = null }) {
    const whereClause = userId ? { user_id: userId } : { guest_key: guestKey }
    await SearchHistory.destroy({ where: whereClause })
    return true
  }

  async clearHistoryItem({ userId = null, guestKey = null, historyId }) {
    const whereClause = userId ? { user_id: userId, id: historyId } : { guest_key: guestKey, id: historyId }
    const deleted = await SearchHistory.destroy({ where: whereClause })
    return deleted > 0
  }

  async mergeGuestHistory({ userId, guestKey }) {
    if (!userId || !guestKey) {
      return []
    }

    const guestEntries = await SearchHistory.findAll({ where: { guest_key: guestKey } })
    for (const entry of guestEntries) {
      const existing = await SearchHistory.findOne({ where: { user_id: userId, query: entry.query } })
      if (existing) {
        await existing.update({ searched_at: entry.searched_at })
        await entry.destroy()
      } else {
        await entry.update({ user_id, guest_key: null })
      }
    }

    return this.listForViewer({ userId })
  }
}

module.exports = new SearchHistoryService()
