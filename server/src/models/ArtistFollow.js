const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const ArtistFollow = sequelize.define('ArtistFollow', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'users', key: 'id' } },
  artist_id: { type: DataTypes.INTEGER, allowNull: false, references: { model: 'artists', key: 'id' } },
}, {
  tableName: 'artist_follows',
  indexes: [{ unique: true, fields: ['user_id', 'artist_id'] }],
})

module.exports = ArtistFollow
