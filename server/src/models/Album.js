const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const Album = sequelize.define('Album', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
    },
  },
  artist_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'artists',
      key: 'id',
    },
  },
  artwork_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  release_year: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  spotify_album_id: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: true,
  },
}, {
  tableName: 'albums',
  indexes: [
    {
      fields: ['artist_id', 'name'],
    },
  ],
})

module.exports = Album
