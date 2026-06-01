const { User } = require('../models')
const { verifyToken } = require('../services/tokenService')

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || ''
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : ''
    const payload = verifyToken(token)
    const user = await User.findByPk(payload.sub)

    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Authentication failed',
          code: 'USER_NOT_FOUND',
        },
      })
    }

    req.user = user.get({ plain: true })
    next()
  } catch (error) {
    return res.status(error.status || 401).json({
      success: false,
      error: {
        message: error.message || 'Authentication failed',
        code: error.code || 'UNAUTHORIZED',
      },
    })
  }
}

module.exports = authenticate
