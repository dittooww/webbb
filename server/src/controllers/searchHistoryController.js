const searchHistoryService = require('../services/searchHistoryService')

class SearchHistoryController {
  async listHistory(req, res, next) {
    try {
      const history = await searchHistoryService.listForViewer({
        userId: req.user ? req.user.id : null,
        guestKey: req.headers['x-guest-key'] || req.body?.guest_key || null,
      })

      return res.status(200).json({ success: true, data: history })
    } catch (error) {
      next(error)
    }
  }

  async recordSearch(req, res, next) {
    try {
      const entry = await searchHistoryService.recordSearch({
        userId: req.user ? req.user.id : null,
        guestKey: req.headers['x-guest-key'] || req.body?.guest_key || null,
        query: req.body.query,
      })

      return res.status(201).json({ success: true, data: entry })
    } catch (error) {
      next(error)
    }
  }

  async clearHistory(req, res, next) {
    try {
      const cleared = await searchHistoryService.clearHistory({
        userId: req.user ? req.user.id : null,
        guestKey: req.headers['x-guest-key'] || req.body?.guest_key || null,
      })

      return res.status(200).json({ success: true, data: { cleared } })
    } catch (error) {
      next(error)
    }
  }

  async clearHistoryItem(req, res, next) {
    try {
      const removed = await searchHistoryService.clearHistoryItem({
        userId: req.user ? req.user.id : null,
        guestKey: req.headers['x-guest-key'] || req.body?.guest_key || null,
        historyId: req.params.historyId,
      })

      return res.status(200).json({ success: true, data: { removed } })
    } catch (error) {
      next(error)
    }
  }
}

module.exports = new SearchHistoryController()
