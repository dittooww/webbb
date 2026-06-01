const express = require('express')
const router = express.Router()
const publicController = require('../controllers/publicController')

router.get('/profiles/:username', publicController.getPublicProfile)
router.get('/shared-playlists/:shareSlug', publicController.getSharedPlaylist)

module.exports = router
