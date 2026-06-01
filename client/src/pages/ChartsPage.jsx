import { useQuery } from '@tanstack/react-query'
import { useNavigate, Link } from 'react-router-dom'
import { getCharts, buildUploadUrl } from '../services/api'
import { formatDuration, getInitials, stringToColor } from '../utils/helpers'
import LoadingSpinner from '../components/LoadingSpinner'

function ChartsPage() {
  const navigate = useNavigate()
  
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['charts'],
    queryFn: () => getCharts(20), // get top 20 charts
    staleTime: 2 * 60 * 1000, // cache for 2 minutes
  })

  const songs = data?.songs || []
  const topSong = songs[0] // Rank #1 song
  const remainingSongs = songs.slice(1) // Rank #2 onwards

  // Formatter for views (e.g., 24500 -> 24.5K)
  const formatViews = (count) => {
    if (!count) return '0'
    if (count >= 1000) {
      return (count / 1000).toFixed(1).replace(/\.0$/, '') + 'K'
    }
    return count.toString()
  }

  return (
    <div className="min-h-screen relative bg-noise pb-16">
      {/* Decorative background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-10 right-10 w-[500px] h-[500px] rounded-full bg-primary-600/5 blur-3xl" />
        <div className="absolute bottom-10 left-10 w-[450px] h-[450px] rounded-full bg-accent-500/5 blur-3xl" />
      </div>

      <div className="page-container relative pt-8 md:pt-12">
        {/* Header Title */}
        <div className="text-center max-w-2xl mx-auto mb-12 animate-fade-in">
          <div className="inline-flex items-center gap-2 badge bg-primary-500/10 text-primary-400 border border-primary-500/20 mb-4 px-4 py-2">
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6h-6z" />
            </svg>
            Live Standings
          </div>
          <h1 className="font-display font-black text-4xl md:text-5xl text-surface-50 mb-4 leading-tight">
            Top <span className="gradient-text">Charts</span>
          </h1>
          <p className="text-surface-400 text-base md:text-lg">
            The most searched and viewed lyrics, updated in real time.
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-6">
            <div className="card p-6 skeleton h-64 w-full" />
            <div className="space-y-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="card p-4 skeleton h-20 w-full" />
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {isError && !isLoading && (
          <div className="text-center py-16 animate-fade-in max-w-md mx-auto">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/10 flex items-center justify-center">
              <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
            </div>
            <h3 className="text-surface-200 font-semibold mb-2">Failed to load charts</h3>
            <p className="text-surface-500 text-sm mb-6">{error?.message || 'Please check your connection.'}</p>
            <button
              onClick={() => refetch()}
              className="btn-primary"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Content */}
        {!isLoading && !isError && songs.length === 0 && (
          <div className="text-center py-16 card max-w-md mx-auto bg-surface-900/50">
            <p className="text-surface-500 text-sm italic">No tracks in charts right now.</p>
          </div>
        )}

        {!isLoading && !isError && songs.length > 0 && (
          <div className="space-y-8 animate-slide-up">
            {/* Rank #1 Spotlight Hero */}
            {topSong && (
              <section aria-labelledby="spotlight-title">
                <div className="card border-yellow-500/20 bg-gradient-to-r from-yellow-500/5 via-surface-900/90 to-surface-900 p-6 md:p-8 shadow-xl shadow-yellow-500/5 relative overflow-hidden group">
                  {/* Decorative background number */}
                  <div className="absolute right-4 bottom-[-30px] font-display font-black text-[120px] md:text-[180px] text-yellow-500/5 select-none pointer-events-none line-height-none">
                    1
                  </div>

                  <div className="flex flex-col md:flex-row items-center gap-6 md:gap-8 relative z-10">
                    {/* Artwork */}
                    <div className="w-40 h-40 rounded-2xl overflow-hidden shadow-2xl bg-surface-800 flex-shrink-0 border border-yellow-500/20">
                      {topSong.thumbnail_url ? (
                        <img
                          src={buildUploadUrl(topSong.thumbnail_url)}
                          alt={`${topSong.title} artwork`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div
                          className="w-full h-full flex items-center justify-center"
                          style={{ backgroundColor: stringToColor(topSong.artist_name || '') }}
                        >
                          <span className="text-white font-display font-bold text-5xl opacity-80">
                            {getInitials(topSong.artist_name || topSong.title)}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Meta */}
                    <div className="flex-1 text-center md:text-left">
                      <div className="inline-flex items-center gap-1.5 badge bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 mb-3 px-3 py-1 font-semibold text-xs uppercase tracking-wider">
                        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                        #1 Song on Charts
                      </div>
                      
                      <h2 id="spotlight-title" className="font-display font-black text-2xl md:text-4xl text-surface-50 mb-2 leading-tight group-hover:text-yellow-400 transition-colors duration-200">
                        {topSong.title}
                      </h2>
                      
                      <p className="text-lg text-surface-300 font-medium mb-4">
                        {topSong.artist_name}
                      </p>

                      <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-surface-400 text-sm mb-6">
                        {topSong.album && <span>{topSong.album}</span>}
                        {topSong.duration && (
                          <span className="flex items-center gap-1.5">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {formatDuration(topSong.duration)}
                          </span>
                        )}
                        <span className="flex items-center gap-1.5 bg-yellow-500/10 text-yellow-400 px-2 py-0.5 rounded text-xs font-semibold">
                          {formatViews(topSong.views)} views
                        </span>
                      </div>

                      <Link
                        to={`/lyrics/${topSong.id}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-yellow-500 hover:bg-yellow-400 text-surface-950 font-bold text-sm transition-all duration-200 active:scale-95 shadow-lg shadow-yellow-500/20"
                      >
                        Read Lyrics
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Leaderboard Table / List */}
            <section aria-label="Tangga lagu lengkap" className="space-y-3">
              {remainingSongs.map((song, index) => {
                const rank = index + 2 // starts from rank 2
                const avatarColor = stringToColor(song.artist_name || '')

                return (
                  <article
                    key={song.id}
                    onClick={() => navigate(`/lyrics/${song.id}`)}
                    className="card card-hover p-4 flex items-center justify-between gap-4 cursor-pointer group focus-within:ring-2 focus-within:ring-primary-500 focus-within:ring-offset-2 focus-within:ring-offset-surface-950"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      {/* Rank Number */}
                      <span className="font-display font-black text-2xl md:text-3xl text-surface-600 group-hover:text-primary-400 w-8 text-center transition-colors duration-200">
                        {rank}
                      </span>

                      {/* Thumbnail */}
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-surface-800 flex-shrink-0">
                        {song.thumbnail_url ? (
                          <img
                            src={buildUploadUrl(song.thumbnail_url)}
                            alt={`${song.title} thumbnail`}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div
                            className="w-full h-full flex items-center justify-center"
                            style={{ backgroundColor: avatarColor }}
                          >
                            <span className="text-white font-display font-bold text-lg">
                              {getInitials(song.artist_name || song.title)}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Title & Artist */}
                      <div className="min-w-0">
                        <h3 className="font-display font-bold text-surface-50 text-sm md:text-base leading-tight truncate group-hover:text-primary-400 transition-colors duration-200">
                          {song.title}
                        </h3>
                        <p className="text-surface-400 text-xs md:text-sm truncate">
                          {song.artist_name}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6 flex-shrink-0">
                      {/* Views */}
                      <div className="text-right hidden sm:block">
                        <span className="text-surface-300 font-semibold text-sm">
                          {formatViews(song.views)}
                        </span>
                        <p className="text-surface-500 text-[10px] uppercase tracking-wider font-semibold">
                          Views
                        </p>
                      </div>

                      {/* Action Arrow */}
                      <div className="w-8 h-8 rounded-full bg-surface-800 group-hover:bg-primary-500 flex items-center justify-center text-surface-400 group-hover:text-white transition-all duration-300 shadow">
                        <svg className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </article>
                )
              })}
            </section>
          </div>
        )}
      </div>
    </div>
  )
}

export default ChartsPage
