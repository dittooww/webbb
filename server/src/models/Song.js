const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const Song = sequelize.define('Song', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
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
  album: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  album_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'albums',
      key: 'id',
    },
  },
  album_artwork_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  spotify_track_id: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: true,
  },
  genius_song_id: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  release_year: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 1900,
      max: new Date().getFullYear() + 1,
    },
  },
  duration: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 1,
    },
  },
  thumbnail_url: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  is_featured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    allowNull: false,
  },
  views: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false,
  },
}, {
  tableName: 'songs',
})

module.exports = Song
