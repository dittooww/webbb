import { useNavigate } from 'react-router-dom'
import { getInitials, stringToColor, formatDuration, truncate } from '../utils/helpers'
import { buildUploadUrl } from '../services/api'

function SongCard({ song, onClick }) {
  const navigate = useNavigate()
  const bgColor = stringToColor(song.artist_name || song.title || '')
  const albumArtwork = song.album_artwork_url || song.album_info?.artwork_url

  const handleClick = () => {
    if (onClick) {
      onClick(song.id)
    } else {
      navigate(`/lyrics/${song.id}`)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleClick()
    }
  }

  return (
    <article
      id={`song-card-${song.id}`}
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className="card glass card-hover cursor-pointer group focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-surface-950"
      aria-label={`${song.title} by ${song.artist_name}`}
    >
      <div className="relative aspect-square overflow-hidden bg-surface-800">
        {song.thumbnail_url ? (
          <img
            src={buildUploadUrl(song.thumbnail_url)}
            alt={`${song.title} thumbnail`}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: bgColor }}>
            <span className="text-white font-display font-bold text-4xl opacity-80">
              {getInitials(song.artist_name || song.title)}
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-surface-950/95 via-surface-950/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
          <div className="flex items-center gap-2 bg-surface-950/70 rounded-3xl px-3 py-2 backdrop-blur-sm">
            <div className="w-9 h-9 rounded-full bg-primary-500 flex items-center justify-center shadow-lg shadow-primary-500/50 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
              <svg className="w-4 h-4 text-white ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
            <span className="text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-75">
              View Lyrics
            </span>
          </div>
        </div>

        {song.duration && (
          <div className="absolute top-2 right-2 badge bg-surface-950/80 text-surface-300">
            {formatDuration(song.duration)}
          </div>
        )}

        {albumArtwork && buildUploadUrl(albumArtwork) !== buildUploadUrl(song.thumbnail_url) && (
          <div className="absolute bottom-2 right-2 w-10 h-10 rounded-md overflow-hidden border border-white/20 shadow-lg bg-surface-900">
            <img src={buildUploadUrl(albumArtwork)} alt={`${song.album || 'Album'} artwork`} loading="lazy" className="w-full h-full object-cover" />
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-display font-semibold text-surface-50 text-sm leading-tight mb-1 group-hover:text-primary-400 transition-colors duration-200">
          {truncate(song.title, 40)}
        </h3>
        <p className="text-surface-400 text-xs">
          {truncate(song.artist_name, 35)}
        </p>
        {song.album && (
          <p className="text-surface-600 text-xs mt-1 truncate">
            {song.album}
            {song.release_year && ` - ${song.release_year}`}
          </p>
        )}
      </div>
    </article>
  )
}

export default SongCard
