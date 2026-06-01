const mysql = require('mysql2/promise')
const app = require('./app')
const { sequelize } = require('./models')
require('dotenv').config()

const PORT = process.env.PORT || 3000

async function startServer() {
  try {
    console.log('[Server] Initializing Lyrically backend...')
    
    const dbHost = process.env.DB_HOST || 'localhost'
    const dbPort = process.env.DB_PORT || 3306
    const dbUser = process.env.DB_USER || 'root'
    const dbPass = process.env.DB_PASS || ''
    const dbName = process.env.DB_NAME || 'lyrically'

    // Automatically create database if not exists
    try {
      console.log(`[Server] Ensuring database "${dbName}" exists...`)
      const connection = await mysql.createConnection({
        host: dbHost,
        port: dbPort,
        user: dbUser,
        password: dbPass,
      })
      await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`)
      await connection.end()
      console.log(`[Server] Database "${dbName}" verified/created.`)
    } catch (dbInitErr) {
      console.error('[Server] WARNING: Could not pre-verify/create database via mysql2:', dbInitErr.message)
    }

    // Test Database connection and sync models
    try {
      await sequelize.authenticate()
      console.log('[Server] Database connection successful.')
      
      const forceSync = process.env.DB_SYNC_FORCE === 'true'
      const alterSync = !forceSync && process.env.DB_SYNC_ALTER === 'true'
      await sequelize.sync({ force: forceSync, alter: alterSync })
      console.log(`[Server] Database schemas synced successfully (force: ${forceSync}, alter: ${alterSync}).`)
    } catch (dbError) {
      console.error('[Server] Error: Failed to connect to Database!', dbError.message)
      console.error('[Server] The application will continue booting but DB operations will fail.')
    }

    // Start Express Listener
    app.listen(PORT, () => {
      console.log(`[Server] Backend API is listening on http://localhost:${PORT}`)
      console.log(`[Server] Current Environment: ${process.env.NODE_ENV || 'development'}`)
    })
  } catch (err) {
    console.error('[Server] Critical error starting Express server:', err.message)
    process.exit(1)
  }
}

startServer()
