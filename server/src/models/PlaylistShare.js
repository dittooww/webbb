const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const PlaylistShare = sequelize.define('PlaylistShare', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  playlist_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'playlists', key: 'id' } },
  user_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } },
}, {
  tableName: 'playlist_shares',
  indexes: [{ unique: true, fields: ['playlist_id', 'user_id'] }],
})

module.exports = PlaylistShare
