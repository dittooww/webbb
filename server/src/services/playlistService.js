const crypto = require('crypto')
const { Op } = require('sequelize')
const { Playlist, PlaylistSong, PlaylistShare, Song, Artist, User, Bookmark } = require('../models')

const MAX_PLAYLISTS_PER_USER = 50
const MAX_SONGS_PER_PLAYLIST = 500

const createShareSlug = async () => {
  let slug = crypto.randomUUID().replace(/-/g, '').slice(0, 14)
  let existing = await Playlist.findOne({ where: { share_slug: slug } })
  while (existing) {
    slug = crypto.randomUUID().replace(/-/g, '').slice(0, 14)
    existing = await Playlist.findOne({ where: { share_slug: slug } })
  }
  return slug
}

const buildPlaylistSongPayload = (playlistSong) => {
  const plain = playlistSong.get({ plain: true })
  if (plain.song) {
    plain.song.artist_name = plain.song.artist?.name || ''
  }
  return plain
}

class PlaylistService {
  async listForUser(userId) {
    const playlists = await Playlist.findAll({
      where: { user_id: userId },
      include: [
        {
          model: PlaylistSong,
          as: 'playlist_songs',
          required: false,
          include: [
            {
              model: Song,
              as: 'song',
              include: [
                {
                  model: Artist,
                  as: 'artist',
                  attributes: ['id', 'name'],
                },
              ],
            },
          ],
        },
      ],
      order: [['createdAt', 'DESC']],
    })

    return playlists.map((playlist) => {
      const plain = playlist.get({ plain: true })
      plain.song_count = Array.isArray(plain.playlist_songs) ? plain.playlist_songs.length : 0
      delete plain.playlist_songs
      return plain
    })
  }

  async create({ userId, name, description }) {
    if (typeof name !== 'string') {
      const err = new Error('Playlist name is required')
      err.status = 400
      err.code = 'VALIDATION_ERROR'
      throw err
    }

    const trimmedName = name.trim()
    if (trimmedName.length < 1 || trimmedName.length > 100) {
      const err = new Error('Playlist name must be between 1 and 100 characters')
      err.status = 400
      err.code = 'VALIDATION_ERROR'
      throw err
    }

    if (description && String(description).length > 300) {
      const err = new Error('Playlist description must be at most 300 characters')
      err.status = 400
      err.code = 'VALIDATION_ERROR'
      throw err
    }

    const currentCount = await Playlist.count({ where: { user_id: userId } })
    if (currentCount >= MAX_PLAYLISTS_PER_USER) {
      const err = new Error('Playlist limit reached. You can create up to 50 playlists.')
      err.status = 400
      err.code = 'PLAYLIST_LIMIT_REACHED'
      throw err
    }

    const shareSlug = await createShareSlug()
    const playlist = await Playlist.create({
      user_id: userId,
      name: trimmedName,
      description: description ? String(description).trim() : null,
      is_public: false,
      share_slug: shareSlug,
    })

    return playlist.get({ plain: true })
  }

  async getForUser(userId, playlistId) {
    const playlist = await Playlist.findOne({
      where: { id: playlistId, user_id: userId },
      include: [
        {
          model: PlaylistSong,
          as: 'playlist_songs',
          include: [
            {
              model: Song,
              as: 'song',
              include: [
                {
                  model: Artist,
                  as: 'artist',
                  attributes: ['id', 'name'],
                },
              ],
            },
          ],
        },
      ],
    })

    if (!playlist) {
      const err = new Error('Playlist not found')
      err.status = 404
      err.code = 'PLAYLIST_NOT_FOUND'
      throw err
    }

    const plain = playlist.get({ plain: true })
    plain.songs = plain.playlist_songs
      .map(buildPlaylistSongPayload)
      .sort((a, b) => (a.position || 0) - (b.position || 0))
    delete plain.playlist_songs
    return plain
  }

  async addSong(userId, playlistId, songId) {
    const playlist = await Playlist.findByPk(playlistId)
    if (!playlist || playlist.user_id !== userId) {
      const err = new Error('Playlist not found')
      err.status = 404
      err.code = 'PLAYLIST_NOT_FOUND'
      throw err
    }

    const song = await Song.findByPk(songId)
    if (!song) {
      const err = new Error('Song not found')
      err.status = 404
      err.code = 'SONG_NOT_FOUND'
      throw err
    }

    const songCount = await PlaylistSong.count({ where: { playlist_id: playlistId } })
    if (songCount >= MAX_SONGS_PER_PLAYLIST) {
      const err = new Error('Playlist is full. You can add up to 500 songs.')
      err.status = 400
      err.code = 'PLAYLIST_FULL'
      throw err
    }

    const transaction = await Playlist.sequelize.transaction()
    try {
      const existingBookmark = await Bookmark.findOne({ where: { user_id: userId, song_id: songId } })
      if (!existingBookmark) {
        await Bookmark.create({ user_id: userId, song_id: songId }, { transaction })
      }

      const existingEntry = await PlaylistSong.findOne({ where: { playlist_id: playlistId, song_id: songId } })
      if (existingEntry) {
        await transaction.commit()
        return buildPlaylistSongPayload(existingEntry)
      }

      const maxPosition = await PlaylistSong.max('position', { where: { playlist_id: playlistId }, transaction })
      const nextPosition = maxPosition ? Number(maxPosition) + 1 : 1
      const entry = await PlaylistSong.create({
        playlist_id: playlistId,
        song_id: songId,
        position: nextPosition,
      }, { transaction })

      await transaction.commit()
      return buildPlaylistSongPayload(await PlaylistSong.findByPk(entry.id, { include: [{ model: Song, as: 'song', include: [{ model: Artist, as: 'artist', attributes: ['id', 'name'] }] }] }))
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }

  async removeSong(userId, playlistId, songId) {
    const playlist = await Playlist.findOne({ where: { id: playlistId, user_id: userId } })
    if (!playlist) {
      const err = new Error('Playlist not found')
      err.status = 404
      err.code = 'PLAYLIST_NOT_FOUND'
      throw err
    }

    const deleted = await PlaylistSong.destroy({ where: { playlist_id: playlistId, song_id: songId } })
    return deleted > 0
  }

  async reorderSongs(userId, playlistId, orderedSongIds) {
    const playlist = await Playlist.findOne({ where: { id: playlistId, user_id: userId } })
    if (!playlist) {
      const err = new Error('Playlist not found')
      err.status = 404
      err.code = 'PLAYLIST_NOT_FOUND'
      throw err
    }

    if (!Array.isArray(orderedSongIds) || orderedSongIds.length === 0) {
      const err = new Error('A song order array is required')
      err.status = 400
      err.code = 'VALIDATION_ERROR'
      throw err
    }

    const transaction = await Playlist.sequelize.transaction()
    try {
      const playlistEntries = await PlaylistSong.findAll({ where: { playlist_id: playlistId }, order: [['position', 'ASC']], transaction })
      const currentSongIds = playlistEntries.map((entry) => Number(entry.song_id))
      const normalizedOrder = orderedSongIds.map((id) => Number(id)).filter((songId) => currentSongIds.includes(songId))

      if (normalizedOrder.length !== currentSongIds.length) {
        const err = new Error('Song order must include every song in the playlist')
        err.status = 400
        err.code = 'VALIDATION_ERROR'
        throw err
      }

      for (let index = 0; index < normalizedOrder.length; index += 1) {
        const songId = normalizedOrder[index]
        await PlaylistSong.update({ position: index + 1 }, { where: { playlist_id: playlistId, song_id: songId }, transaction })
      }

      await transaction.commit()
      return true
    } catch (error) {
      await transaction.rollback()
      throw error
    }
  }

  async deletePlaylist(userId, playlistId) {
    const playlist = await Playlist.findOne({ where: { id: playlistId, user_id: userId } })
    if (!playlist) {
      const err = new Error('Playlist not found')
      err.status = 404
      err.code = 'PLAYLIST_NOT_FOUND'
      throw err
    }

    await playlist.destroy()
    return true
  }

  async updateVisibility(userId, playlistId, isPublic) {
    const playlist = await Playlist.findOne({ where: { id: playlistId, user_id: userId } })
    if (!playlist) {
      const err = new Error('Playlist not found')
      err.status = 404
      err.code = 'PLAYLIST_NOT_FOUND'
      throw err
    }

    await playlist.update({ is_public: !!isPublic })
    return playlist.get({ plain: true })
  }

  async shareWithUsers(userId, playlistId, invitedUserIds) {
    const playlist = await Playlist.findOne({ where: { id: playlistId, user_id: userId } })
    if (!playlist) {
      const err = new Error('Playlist not found')
      err.status = 404
      err.code = 'PLAYLIST_NOT_FOUND'
      throw err
    }

    if (!Array.isArray(invitedUserIds)) {
      const err = new Error('invited_user_ids must be an array')
      err.status = 400
      err.code = 'VALIDATION_ERROR'
      throw err
    }

    const validTargets = await User.findAll({ where: { id: { [Op.in]: invitedUserIds } } })
    const validIds = validTargets.map((user) => user.id)
    const created = []

    for (const targetId of validIds) {
      const [share] = await PlaylistShare.findOrCreate({
        where: { playlist_id: playlistId, user_id: targetId },
        defaults: { playlist_id: playlistId, user_id: targetId },
      })
      created.push(share.get({ plain: true }))
    }

    return { playlist_id: playlistId, shared_with: created }
  }

  async getSharedPlaylist(shareSlug, viewerUserId = null) {
    const playlist = await Playlist.findOne({
      where: { share_slug: shareSlug },
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'username'],
        },
        {
          model: PlaylistSong,
          as: 'playlist_songs',
          include: [
            {
              model: Song,
              as: 'song',
              include: [
                {
                  model: Artist,
                  as: 'artist',
                  attributes: ['id', 'name'],
                },
              ],
            },
          ],
        },
      ],
    })

    if (!playlist) {
      const err = new Error('Playlist not found')
      err.status = 404
      err.code = 'PLAYLIST_NOT_FOUND'
      throw err
    }

    const isOwner = viewerUserId && Number(viewerUserId) === Number(playlist.user_id)
    if (!playlist.is_public && !isOwner) {
      const hasExplicitAccess = await PlaylistShare.findOne({ where: { playlist_id: playlist.id, user_id: viewerUserId } })
      if (!hasExplicitAccess) {
        const err = new Error('Playlist is private')
        err.status = 403
        err.code = 'PLAYLIST_PRIVATE'
        throw err
      }
    }

    const plain = playlist.get({ plain: true })
    plain.creator_username = plain.creator?.username || null
    plain.songs = plain.playlist_songs
      .map(buildPlaylistSongPayload)
      .sort((a, b) => (a.position || 0) - (b.position || 0))
    delete plain.playlist_songs
    delete plain.creator
    return plain
  }
}

module.exports = new PlaylistService()
