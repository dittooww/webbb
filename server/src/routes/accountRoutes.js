const express = require('express')
const router = express.Router()
const accountController = require('../controllers/accountController')
const playlistController = require('../controllers/playlistController')
const recentlyViewedController = require('../controllers/recentlyViewedController')
const searchHistoryController = require('../controllers/searchHistoryController')
const artistFollowController = require('../controllers/artistFollowController')
const notificationController = require('../controllers/notificationController')
const authenticate = require('../middleware/authMiddleware')

router.use(authenticate)

router.get('/', accountController.getAccount)
router.get('/profile', accountController.getProfile)
router.put('/profile', accountController.updateProfile)

router.get('/bookmarks/:songId', accountController.getBookmarkStatus)
router.post('/bookmarks/:songId', accountController.toggleBookmark)
router.delete('/bookmarks/:songId', accountController.removeBookmark)

router.get('/playlists', playlistController.listPlaylists)
router.post('/playlists', playlistController.createPlaylist)
router.get('/playlists/:playlistId', playlistController.getPlaylist)
router.delete('/playlists/:playlistId', playlistController.deletePlaylist)
router.post('/playlists/:playlistId/songs/:songId', playlistController.addSongToPlaylist)
router.delete('/playlists/:playlistId/songs/:songId', playlistController.removeSongFromPlaylist)
router.patch('/playlists/:playlistId/order', playlistController.reorderPlaylist)
router.patch('/playlists/:playlistId/visibility', playlistController.togglePlaylistVisibility)
router.post('/playlists/:playlistId/shares', playlistController.sharePlaylistWithUsers)

router.get('/recently-viewed', recentlyViewedController.listHistory)
router.post('/recently-viewed', recentlyViewedController.recordView)
router.post('/recently-viewed/merge', recentlyViewedController.mergeGuestHistory)
router.delete('/recently-viewed', recentlyViewedController.clearHistory)

router.get('/search-history', searchHistoryController.listHistory)
router.post('/search-history', searchHistoryController.recordSearch)
router.delete('/search-history', searchHistoryController.clearHistory)
router.delete('/search-history/:historyId', searchHistoryController.clearHistoryItem)

router.get('/artists/following', artistFollowController.listFollowing)
router.post('/artists/:artistId/follow', artistFollowController.followArtist)
router.delete('/artists/:artistId/follow', artistFollowController.unfollowArtist)

router.get('/notifications', notificationController.listNotifications)
router.post('/notifications/:notificationId/read', notificationController.markNotificationRead)

module.exports = router
