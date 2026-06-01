const rateLimit = require('express-rate-limit')

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  standardHeaders: true, // Return standard rate limit info headers
  legacyHeaders: false, // Disable the deprecated X-RateLimit-* headers
  message: {
    success: false,
    error: {
      message: 'Too many requests from this IP, please try again after 15 minutes.',
      code: 'TOO_MANY_REQUESTS',
    },
  },
})

module.exports = apiLimiter
