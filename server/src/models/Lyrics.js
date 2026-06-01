const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const Lyrics = sequelize.define('Lyrics', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  song_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    references: {
      model: 'songs',
      key: 'id',
    },
  },
  lyrics_text: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: true,
    },
  },
  language: {
    type: DataTypes.STRING(10),
    defaultValue: 'en',
    allowNull: false,
  },
}, {
  tableName: 'lyrics',
})

module.exports = Lyrics
