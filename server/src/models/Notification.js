const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const Notification = sequelize.define('Notification', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } },
  artist_id: { type: DataTypes.INTEGER, allowNull: true, references: { model: 'artists', key: 'id' } },
  song_id: { type: DataTypes.INTEGER, allowNull: true, references: { model: 'songs', key: 'id' } },
  message: { type: DataTypes.STRING(255), allowNull: false },
  read_at: { type: DataTypes.DATE, allowNull: true },
}, {
  tableName: 'notifications',
})

module.exports = Notification
