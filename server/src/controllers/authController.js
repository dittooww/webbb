const authService = require('../services/authService')

const sendAuthResponse = (res, status, data) => res.status(status).json({
  success: true,
  data,
})

class AuthController {
  async register(req, res, next) {
    try {
      const data = await authService.register(req.body)
      return sendAuthResponse(res, 201, data)
    } catch (error) {
      next(error)
    }
  }

  async login(req, res, next) {
    try {
      const data = await authService.login(req.body)
      return sendAuthResponse(res, 200, data)
    } catch (error) {
      next(error)
    }
  }

  async me(req, res) {
    return sendAuthResponse(res, 200, { user: req.user })
  }
}

module.exports = new AuthController()
