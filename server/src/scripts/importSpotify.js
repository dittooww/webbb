const mysql = require('mysql2/promise')
const spotifyImporter = require('../services/spotifyImporter')
const { sequelize } = require('../models')
require('dotenv').config()

const args = Object.fromEntries(
  process.argv.slice(2).map((arg) => {
    const [key, ...rest] = arg.replace(/^--/, '').split('=')
    return [key, rest.join('=') || true]
  })
)

const ensureDatabase = async () => {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
  })
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'lyrically'}\`;`)
  await connection.end()
}

const main = async () => {
  await ensureDatabase()
  await sequelize.authenticate()
  await sequelize.sync()

  const result = await spotifyImporter.importSongs({
    spotifyClientId: args.spotifyClientId || process.env.SPOTIFY_CLIENT_ID,
    spotifyClientSecret: args.spotifyClientSecret || process.env.SPOTIFY_CLIENT_SECRET,
    geniusAccessToken: args.geniusAccessToken || process.env.GENIUS_ACCESS_TOKEN,
    query: args.query,
    playlistId: args.playlistId,
    albumId: args.albumId,
    artistId: args.artistId,
    trackIds: args.trackIds ? String(args.trackIds).split(',').map((id) => id.trim()).filter(Boolean) : [],
    limit: args.limit,
    batchSize: args.batchSize,
    batchDelayMs: args.batchDelayMs,
  })

  console.log(`Imported: ${result.imported}, skipped: ${result.skipped}, failed: ${result.failed}, total: ${result.total}`)
  console.log(JSON.stringify(result, null, 2))
  await sequelize.close()
}

main().catch((error) => {
  console.error(error.message)
  process.exit(1)
})
