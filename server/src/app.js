const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const compression = require('compression')
const routes = require('./routes')
const apiLimiter = require('./middleware/rateLimiter')
const errorHandler = require('./middleware/errorHandler')

const app = express()

// 1. Security headers configuration via Helmet
app.use(helmet())

// 2. Configure CORS - Restrict allowed origins to frontend client
const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173'
app.use(
  cors({
    origin: allowedOrigin,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)

// 3. Response Gzip Compression
app.use(compression())

// 4. JSON body parsing
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// 5. Health Check endpoint (highly useful for monitoring / containers)
app.get('/api/health', async (req, res) => {
  const { sequelize } = require('./models')
  let dbStatus = 'disconnected'
  try {
    await sequelize.authenticate()
    dbStatus = 'connected'
  } catch (error) {
    console.error('[Health Check] Database connectivity failed:', error.message)
  }

  res.status(200).json({
    success: true,
    data: {
      status: 'OK',
      database: dbStatus,
      timestamp: new Date().toISOString(),
    },
  })
})

// 6. Rate Limiting protection on API routes
app.use('/api', apiLimiter)

// 7. Mount Restful router
app.use('/api', routes)

// 8. 404 fallback routing
app.use((req, res, next) => {
  const error = new Error(`Cannot find endpoint ${req.method} ${req.originalUrl}`)
  error.status = 404
  error.code = 'NOT_FOUND'
  next(error)
})

// 9. Register global centralized error handler
app.use(errorHandler)

module.exports = app
