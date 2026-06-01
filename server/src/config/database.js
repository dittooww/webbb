const { Sequelize } = require('sequelize')
require('dotenv').config()

const dbName = process.env.DB_NAME || 'lyrically'
const dbUser = process.env.DB_USER || 'root'
const dbPass = process.env.DB_PASS || ''
const dbHost = process.env.DB_HOST || 'localhost'
const dbPort = process.env.DB_PORT || 3306

const sequelize = new Sequelize(dbName, dbUser, dbPass, {
  host: dbHost,
  port: dbPort,
  dialect: 'mysql',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  define: {
    timestamps: true,
    underscored: true, // auto convert camelCase to snake_case in DB columns
  },
})

module.exports = sequelize
