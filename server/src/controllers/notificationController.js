const notificationService = require('../services/notificationService')

class NotificationController {
  async listNotifications(req, res, next) {
    try {
      const notifications = await notificationService.listForUser(req.user.id)
      return res.status(200).json({ success: true, data: notifications })
    } catch (error) {
      next(error)
    }
  }

  async markNotificationRead(req, res, next) {
    try {
      const notificationId = parseInt(req.params.notificationId, 10)
      if (Number.isNaN(notificationId) || notificationId <= 0) {
        return res.status(400).json({
          success: false,
          error: { message: 'Invalid notification ID format.', code: 'INVALID_PARAMS' },
        })
      }

      const notification = await notificationService.markAsRead(req.user.id, notificationId)
      return res.status(200).json({ success: true, data: notification })
    } catch (error) {
      next(error)
    }
  }
}

module.exports = new NotificationController()
