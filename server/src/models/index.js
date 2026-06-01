const sequelize = require('../config/database')
const Artist = require('./Artist')
const Song = require('./Song')
const Lyrics = require('./Lyrics')
const Album = require('./Album')
const User = require('./User')
const Bookmark = require('./Bookmark')
const Playlist = require('./Playlist')
const PlaylistSong = require('./PlaylistSong')
const PlaylistShare = require('./PlaylistShare')
const RecentlyViewed = require('./RecentlyViewed')
const SearchHistory = require('./SearchHistory')
const ArtistFollow = require('./ArtistFollow')
const Notification = require('./Notification')

// Set up associations
Artist.hasMany(Song, { foreignKey: 'artist_id', as: 'songs', onDelete: 'CASCADE', hooks: true })
Song.belongsTo(Artist, { foreignKey: 'artist_id', as: 'artist', onDelete: 'RESTRICT', hooks: true, constraints: true })

Artist.hasMany(Album, { foreignKey: 'artist_id', as: 'albums', onDelete: 'CASCADE', hooks: true })
Album.belongsTo(Artist, { foreignKey: 'artist_id', as: 'artist', onDelete: 'CASCADE', hooks: true, constraints: true })

Album.hasMany(Song, { foreignKey: 'album_id', as: 'songs', onDelete: 'SET NULL', hooks: true })
Song.belongsTo(Album, { foreignKey: 'album_id', as: 'album_info', onDelete: 'SET NULL', hooks: true, constraints: true })

Song.hasOne(Lyrics, { foreignKey: 'song_id', as: 'lyrics', onDelete: 'CASCADE', hooks: true })
Lyrics.belongsTo(Song, { foreignKey: 'song_id', as: 'song', onDelete: 'CASCADE', hooks: true, constraints: true })

User.hasMany(Bookmark, { foreignKey: 'user_id', as: 'bookmarks', onDelete: 'CASCADE', hooks: true })
Bookmark.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE', hooks: true, constraints: true })

Song.hasMany(Bookmark, { foreignKey: 'song_id', as: 'bookmarks', onDelete: 'CASCADE', hooks: true })
Bookmark.belongsTo(Song, { foreignKey: 'song_id', as: 'song', onDelete: 'CASCADE', hooks: true, constraints: true })

User.hasMany(Playlist, { foreignKey: 'user_id', as: 'playlists', onDelete: 'CASCADE', hooks: true })
Playlist.belongsTo(User, { foreignKey: 'user_id', as: 'creator', onDelete: 'CASCADE', hooks: true, constraints: true })

Playlist.hasMany(PlaylistSong, { foreignKey: 'playlist_id', as: 'playlist_songs', onDelete: 'CASCADE', hooks: true })
PlaylistSong.belongsTo(Playlist, { foreignKey: 'playlist_id', as: 'playlist', onDelete: 'CASCADE', hooks: true, constraints: true })

Song.hasMany(PlaylistSong, { foreignKey: 'song_id', as: 'playlist_songs', onDelete: 'CASCADE', hooks: true })
PlaylistSong.belongsTo(Song, { foreignKey: 'song_id', as: 'song', onDelete: 'CASCADE', hooks: true, constraints: true })

Playlist.hasMany(PlaylistShare, { foreignKey: 'playlist_id', as: 'shares', onDelete: 'CASCADE', hooks: true })
PlaylistShare.belongsTo(Playlist, { foreignKey: 'playlist_id', as: 'playlist', onDelete: 'CASCADE', hooks: true, constraints: true })

User.hasMany(PlaylistShare, { foreignKey: 'user_id', as: 'shared_playlists', onDelete: 'CASCADE', hooks: true })
PlaylistShare.belongsTo(User, { foreignKey: 'user_id', as: 'shared_with', onDelete: 'CASCADE', hooks: true, constraints: true })

User.hasMany(RecentlyViewed, { foreignKey: 'user_id', as: 'recently_viewed', onDelete: 'CASCADE', hooks: true })
RecentlyViewed.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE', hooks: true, constraints: true })
RecentlyViewed.belongsTo(Song, { foreignKey: 'song_id', as: 'song', onDelete: 'CASCADE', hooks: true, constraints: true })

User.hasMany(SearchHistory, { foreignKey: 'user_id', as: 'search_history', onDelete: 'CASCADE', hooks: true })
SearchHistory.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE', hooks: true, constraints: true })

Artist.hasMany(ArtistFollow, { foreignKey: 'artist_id', as: 'artist_followers', onDelete: 'CASCADE', hooks: true })
ArtistFollow.belongsTo(Artist, { foreignKey: 'artist_id', as: 'artist', onDelete: 'CASCADE', hooks: true, constraints: true })

User.hasMany(ArtistFollow, { foreignKey: 'user_id', as: 'artist_follows', onDelete: 'CASCADE', hooks: true })
ArtistFollow.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE', hooks: true, constraints: true })

User.hasMany(Notification, { foreignKey: 'user_id', as: 'notifications', onDelete: 'CASCADE', hooks: true })
Notification.belongsTo(User, { foreignKey: 'user_id', as: 'user', onDelete: 'CASCADE', hooks: true, constraints: true })
Notification.belongsTo(Artist, { foreignKey: 'artist_id', as: 'artist', onDelete: 'SET NULL', hooks: true, constraints: true })
Notification.belongsTo(Song, { foreignKey: 'song_id', as: 'song', onDelete: 'SET NULL', hooks: true, constraints: true })

module.exports = {
  sequelize,
  Artist,
  Song,
  Lyrics,
  Album,
  User,
  Bookmark,
  Playlist,
  PlaylistSong,
  PlaylistShare,
  RecentlyViewed,
  SearchHistory,
  ArtistFollow,
  Notification,
}
