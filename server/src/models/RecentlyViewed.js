const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const RecentlyViewed = sequelize.define('RecentlyViewed', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: true, references: { model: 'users', key: 'id' } },
  guest_key: { type: DataTypes.STRING(100), allowNull: true },
  song_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'songs', key: 'id' } },
  viewed_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
  tableName: 'recently_viewed',
  indexes: [
    { unique: true, fields: ['user_id', 'song_id'] },
    { unique: true, fields: ['guest_key', 'song_id'] },
  ],
})

module.exports = RecentlyViewed
