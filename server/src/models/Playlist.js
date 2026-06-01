const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const Playlist = sequelize.define('Playlist', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: { len: [1, 100], notEmpty: true },
  },
  description: {
    type: DataTypes.STRING(300),
    allowNull: true,
    validate: { len: [0, 300] },
  },
  is_public: { type: DataTypes.BOOLEAN, defaultValue: false, allowNull: false },
  share_slug: { type: DataTypes.STRING(80), allowNull: false, unique: true },
}, {
  tableName: 'playlists',
})

module.exports = Playlist
