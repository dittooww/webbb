const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const Bookmark = sequelize.define('Bookmark', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id',
    },
  },
  song_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'songs',
      key: 'id',
    },
  },
}, {
  tableName: 'bookmarks',
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'song_id'],
    },
  ],
})

module.exports = Bookmark
