const { Op } = require('sequelize')
const { Artist, Album, Song, Lyrics } = require('../models')
const sequelize = require('../config/database')

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const stripHtml = (value = '') => String(value)
  .replace(/<script[\s\S]*?<\/script>/gi, '')
  .replace(/<style[\s\S]*?<\/style>/gi, '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"')
  .replace(/&#x27;|&#39;/g, "'")
  .replace(/\s+/g, ' ')
  .trim()

const normalize = (value = '') => String(value)
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ')
  .trim()

const similarityScore = (track, result) => {
  const haystack = normalize(`${result.title || ''} ${result.primary_artist?.name || ''}`)
  const title = normalize(track.name)
  const artist = normalize(track.artists?.[0]?.name)
  let score = 0
  if (haystack.includes(title)) score += 2
  if (artist && haystack.includes(artist)) score += 2
  return score
}

const requestJson = async (url, options = {}, attempt = 0) => {
  if (typeof fetch !== 'function') {
    throw new Error('This Node.js runtime does not provide fetch. Use Node 18 or newer.')
  }

  const response = await fetch(url, options)
  if (response.status === 429 && attempt < 3) {
    const retryAfter = Number(response.headers.get('retry-after') || 2)
    await sleep(retryAfter * 1000)
    return requestJson(url, options, attempt + 1)
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    const error = new Error(detail || `Request failed with status ${response.status}`)
    error.status = response.status
    throw error
  }

  return response.json()
}

const chunk = (items, size) => {
  const chunks = []
  for (let index = 0; index < items.length; index += size) {
    chunks.push(items.slice(index, index + size))
  }
  return chunks
}

class SpotifyImporter {
  async getSpotifyToken({ clientId, clientSecret }) {
    const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64')
    try {
      const data = await requestJson('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'grant_type=client_credentials',
      })
      return data.access_token
    } catch (error) {
      if (error.status === 400 || error.status === 401) {
        throw new Error('Spotify authentication failed. Check the Client ID and Client Secret.')
      }
      throw error
    }
  }

  async fetchSpotifyTracks({ token, trackIds = [], query, playlistId, albumId, artistId, limit = 20 }) {
    const headers = { Authorization: `Bearer ${token}` }

    if (trackIds.length) {
      const data = await requestJson(`https://api.spotify.com/v1/tracks?ids=${trackIds.join(',')}`, { headers })
      return data.tracks.filter(Boolean)
    }

    if (playlistId) {
      const data = await requestJson(`https://api.spotify.com/v1/playlists/${playlistId}/tracks?limit=${Math.min(limit, 100)}`, { headers })
      return data.items.map((item) => item.track).filter(Boolean)
    }

    if (albumId) {
      const data = await requestJson(`https://api.spotify.com/v1/albums/${albumId}/tracks?limit=${Math.min(limit, 50)}`, { headers })
      return Promise.all(data.items.map((track) => requestJson(`https://api.spotify.com/v1/tracks/${track.id}`, { headers })))
    }

    if (artistId) {
      const data = await requestJson(`https://api.spotify.com/v1/artists/${artistId}/top-tracks?market=US`, { headers })
      return data.tracks.slice(0, limit)
    }

    if (!query) {
      throw new Error('Provide a Spotify query, trackIds, playlistId, albumId, or artistId.')
    }

    const data = await requestJson(
      `https://api.spotify.com/v1/search?type=track&limit=${Math.min(limit, 50)}&q=${encodeURIComponent(query)}`,
      { headers }
    )
    return data.tracks.items
  }

  async fetchLyrics({ geniusAccessToken, track }) {
    if (!geniusAccessToken) {
      return { lyricsText: '', geniusSongId: null, warning: 'Genius token was not provided.' }
    }

    const headers = { Authorization: `Bearer ${geniusAccessToken}` }
    try {
      const search = await requestJson(
        `https://api.genius.com/search?q=${encodeURIComponent(`${track.name} ${track.artists?.[0]?.name || ''}`)}`,
        { headers }
      )

      const hits = search.response?.hits || []
      if (!hits.length) {
        return { lyricsText: '', geniusSongId: null, warning: 'No Genius match found.' }
      }

      const best = hits
        .map((hit) => hit.result)
        .sort((a, b) => similarityScore(track, b) - similarityScore(track, a))[0]

      let lyricsText = ''
      if (best.url) {
        const html = await fetch(best.url).then((response) => response.text())
        const lyricBlocks = [...html.matchAll(/data-lyrics-container="true"[^>]*>([\s\S]*?)<\/div>/gi)]
        lyricsText = stripHtml(lyricBlocks.map((match) => match[1]).join('\n'))
      }

      return {
        lyricsText,
        geniusSongId: best.id ? String(best.id) : null,
        warning: lyricsText ? null : 'Genius match found, but lyrics text could not be extracted.',
      }
    } catch (error) {
      if (error.status === 401) {
        throw new Error('Genius authentication failed. Check the API access token.')
      }
      return { lyricsText: '', geniusSongId: null, warning: error.message }
    }
  }

  async validateGeniusToken(geniusAccessToken) {
    if (!geniusAccessToken) return

    try {
      await requestJson('https://api.genius.com/account', {
        headers: { Authorization: `Bearer ${geniusAccessToken}` },
      })
    } catch (error) {
      if (error.status === 401) {
        throw new Error('Genius authentication failed. Check the API access token.')
      }
      throw error
    }
  }

  async importTrack(track, { geniusAccessToken }) {
    const existing = await Song.findOne({ where: { spotify_track_id: track.id } })
    if (existing) {
      return { status: 'skipped', reason: 'Duplicate Spotify track ID', song_id: existing.id, spotify_track_id: track.id }
    }

    const artistName = track.artists?.[0]?.name || 'Unknown Artist'
    const [artist] = await Artist.findOrCreate({
      where: { name: artistName },
      defaults: { name: artistName },
    })

    const albumName = track.album?.name || null
    const albumArtwork = track.album?.images?.[0]?.url || null
    const releaseYear = track.album?.release_date ? Number(String(track.album.release_date).slice(0, 4)) : null
    let album = null
    if (albumName) {
      const albumWhere = track.album?.id
        ? { spotify_album_id: track.album.id }
        : { [Op.and]: [{ artist_id: artist.id }, { name: albumName }] }

      const [albumRecord] = await Album.findOrCreate({
        where: albumWhere,
        defaults: {
          name: albumName,
          artist_id: artist.id,
          artwork_url: albumArtwork,
          release_year: releaseYear,
          spotify_album_id: track.album?.id || null,
        },
      })
      album = albumRecord
    }

    const lyricsResult = await this.fetchLyrics({ geniusAccessToken, track })
    const transaction = await sequelize.transaction()
    try {
      const song = await Song.create({
        title: track.name,
        artist_id: artist.id,
        album: albumName,
        album_id: album?.id || null,
        album_artwork_url: albumArtwork,
        release_year: releaseYear,
        duration: track.duration_ms ? Math.round(track.duration_ms / 1000) : null,
        thumbnail_url: albumArtwork,
        spotify_track_id: track.id,
        genius_song_id: lyricsResult.geniusSongId,
        views: 0,
      }, { transaction })

      await Lyrics.create({
        song_id: song.id,
        lyrics_text: lyricsResult.lyricsText || '',
        language: 'en',
      }, { transaction })

      await transaction.commit()
      return {
        status: 'imported',
        song_id: song.id,
        spotify_track_id: track.id,
        lyrics: lyricsResult.lyricsText ? 'fetched' : 'empty',
        warning: lyricsResult.warning,
      }
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }

  async importSongs(options) {
    const geniusAccessToken = options.geniusAccessToken || process.env.GENIUS_ACCESS_TOKEN

    const token = await this.getSpotifyToken({
      clientId: options.spotifyClientId || process.env.SPOTIFY_CLIENT_ID,
      clientSecret: options.spotifyClientSecret || process.env.SPOTIFY_CLIENT_SECRET,
    })
    await this.validateGeniusToken(geniusAccessToken)

    const tracks = await this.fetchSpotifyTracks({
      token,
      trackIds: options.trackIds || [],
      query: options.query,
      playlistId: options.playlistId,
      albumId: options.albumId,
      artistId: options.artistId,
      limit: Number(options.limit) || 20,
    })

    const results = []
    const batchSize = Math.max(1, Math.min(Number(options.batchSize) || 5, 20))
    const batchDelayMs = Math.max(0, Number(options.batchDelayMs) || 1000)
    const batches = chunk(tracks, batchSize)

    for (let batchIndex = 0; batchIndex < batches.length; batchIndex += 1) {
      const batch = batches[batchIndex]
      for (const track of batch) {
        try {
          results.push(await this.importTrack(track, { geniusAccessToken }))
        } catch (error) {
          results.push({
            status: 'failed',
            spotify_track_id: track.id,
            title: track.name,
            error: error.message,
          })
        }
      }

      if (batchIndex < batches.length - 1 && batchDelayMs > 0) {
        await sleep(batchDelayMs)
      }
    }

    return {
      imported: results.filter((result) => result.status === 'imported').length,
      skipped: results.filter((result) => result.status === 'skipped').length,
      failed: results.filter((result) => result.status === 'failed').length,
      total: results.length,
      batch_size: batchSize,
      results,
    }
  }
}

module.exports = new SpotifyImporter()
