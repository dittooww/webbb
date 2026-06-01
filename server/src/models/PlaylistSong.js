const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const PlaylistSong = sequelize.define('PlaylistSong', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  playlist_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'playlists', key: 'id' } },
  song_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'songs', key: 'id' } },
  position: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
}, {
  tableName: 'playlist_songs',
  indexes: [
    { unique: true, fields: ['playlist_id', 'song_id'] },
    { fields: ['playlist_id', 'position'] },
  ],
})

module.exports = PlaylistSong
