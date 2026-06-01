const express = require('express')
const router = express.Router()
const songRoutes = require('./songRoutes')
const artistRoutes = require('./artistRoutes')
const authRoutes = require('./authRoutes')
const accountRoutes = require('./accountRoutes')
const publicRoutes = require('./publicRoutes')

// Register sub-routers
router.use('/auth', authRoutes)
router.use('/account', accountRoutes)
router.use('/', publicRoutes)
router.use('/songs', songRoutes)
router.use('/artists', artistRoutes)

module.exports = router
