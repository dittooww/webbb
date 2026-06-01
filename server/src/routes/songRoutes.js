const express = require('express')
const router = express.Router()
const songController = require('../controllers/songController')

router.get('/featured', songController.getFeatured)
router.get('/charts', songController.getCharts)
router.get('/search', songController.searchSongs)
router.get('/filters', songController.getFilterOptions)
router.get('/feed', songController.getNewsFeed)
router.get('/', songController.getAllSongs)
router.post('/', songController.createSong)
router.put('/:id', songController.updateSong)
router.delete('/:id', songController.deleteSong)
router.get('/:id', songController.getSongById)

module.exports = router
