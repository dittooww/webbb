const { Op } = require('sequelize')
const { Notification, Artist, Song } = require('../models')

const NOTIFICATION_EXPIRY_DAYS = 30

class NotificationService {
  async pruneExpired(userId) {
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - NOTIFICATION_EXPIRY_DAYS)

    await Notification.destroy({
      where: {
        user_id: userId,
        createdAt: { [Op.lt]: cutoff },
      },
    })
  }

  async listForUser(userId) {
    await this.pruneExpired(userId)

    const notifications = await Notification.findAll({
      where: { user_id: userId },
      include: [
        { model: Artist, as: 'artist', attributes: ['id', 'name'] },
        { model: Song, as: 'song', attributes: ['id', 'title'] },
      ],
      order: [['createdAt', 'DESC']],
    })

    return notifications.map((notification) => notification.get({ plain: true }))
  }

  async markAsRead(userId, notificationId) {
    const notification = await Notification.findOne({ where: { id: notificationId, user_id: userId } })
    if (!notification) {
      const err = new Error('Notification not found')
      err.status = 404
      err.code = 'NOTIFICATION_NOT_FOUND'
      throw err
    }

    notification.read_at = new Date()
    await notification.save()
    return notification.get({ plain: true })
  }

  async createForArtistFollowers({ artistId, songId, message }) {
    const { ArtistFollow } = require('../models')
    const follows = await ArtistFollow.findAll({ where: { artist_id: artistId } })
    const notifications = []

    for (const follow of follows) {
      const notification = await Notification.create({
        user_id: follow.user_id,
        artist_id: artistId,
        song_id: songId,
        message,
        read_at: null,
      })
      notifications.push(notification.get({ plain: true }))
    }

    return notifications
  }
}

module.exports = new NotificationService()
