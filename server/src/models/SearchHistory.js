const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const SearchHistory = sequelize.define('SearchHistory', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: true, references: { model: 'users', key: 'id' } },
  guest_key: { type: DataTypes.STRING(100), allowNull: true },
  query: { type: DataTypes.STRING(100), allowNull: false },
  searched_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
}, {
  tableName: 'search_history',
  indexes: [
    { unique: true, fields: ['user_id', 'query'] },
    { unique: true, fields: ['guest_key', 'query'] },
  ],
})

module.exports = SearchHistory
