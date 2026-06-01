import { useQuery } from '@tanstack/react-query'
import { getFeatured, buildUploadUrl } from '../services/api'
import SongCard from '../components/SongCard'
import SongCardSkeleton from '../components/SongCardSkeleton'
import { Link } from 'react-router-dom'
import { getInitials, stringToColor } from '../utils/helpers'

function FeaturedPage() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['featured'],
    queryFn: getFeatured,
    staleTime: 5 * 60 * 1000, // cache for 5 minutes
  })

  const songs = data?.songs || []
  const artists = data?.artists || []

  return (
    <div className="min-h-screen relative bg-noise pb-16">
      {/* Decorative Blur Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-20 left-1/4 w-[400px] h-[400px] rounded-full bg-primary-600/5 blur-3xl" />
        <div className="absolute top-40 right-1/4 w-[350px] h-[350px] rounded-full bg-accent-500/5 blur-3xl" />
      </div>

      <div className="page-container relative pt-8 md:pt-12">
        {/* Header Title */}
        <div className="text-center max-w-2xl mx-auto mb-12 md:mb-16 animate-fade-in">
          <div className="inline-flex items-center gap-2 badge bg-primary-500/10 text-primary-400 border border-primary-500/20 mb-4 px-4 py-2">
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            Editor's Choice
          </div>
          <h1 className="font-display font-black text-4xl md:text-5xl text-surface-50 mb-4 leading-tight text-balance">
            Featured <span className="gradient-text">Picks</span>
          </h1>
          <p className="text-surface-400 text-base md:text-lg text-balance">
            Handpicked trending songs and standout artists curated just for you.
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-12">
            {/* Featured Songs Skeleton */}
            <section aria-label="Loading featured songs">
              <h2 className="section-title text-xl mb-6 skeleton w-48 h-7"></h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <SongCardSkeleton key={i} />
                ))}
              </div>
            </section>

            {/* Featured Artists Skeleton */}
            <section aria-label="Loading featured artists" className="pt-8">
              <h2 className="section-title text-xl mb-6 skeleton w-48 h-7"></h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="card p-6 flex flex-col items-center text-center">
                    <div className="w-24 h-24 rounded-full skeleton mb-4" />
                    <div className="skeleton w-32 h-5 mb-2" />
                    <div className="skeleton w-20 h-4" />
                  </div>
                ))}
              </div>
            </section>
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
            <h3 className="text-surface-200 font-semibold mb-2">Failed to load featured content</h3>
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
        {!isLoading && !isError && (
          <div className="space-y-16 animate-slide-up">
            {/* Featured Songs */}
            <section aria-labelledby="featured-songs-title">
              <div className="flex items-center justify-between mb-8 border-b border-surface-800 pb-4">
                <h2 id="featured-songs-title" className="font-display font-bold text-2xl text-surface-50">
                  Featured Songs
                </h2>
                <span className="text-surface-500 text-sm font-medium">
                  {songs.length} item{songs.length !== 1 ? 's' : ''}
                </span>
              </div>

              {songs.length === 0 ? (
                <div className="text-center py-12 card bg-surface-900/50">
                  <p className="text-surface-500 text-sm italic">No featured songs found.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {songs.map((song) => (
                    <SongCard key={song.id} song={song} />
                  ))}
                </div>
              )}
            </section>

            {/* Featured Artists */}
            <section aria-labelledby="featured-artists-title">
              <div className="flex items-center justify-between mb-8 border-b border-surface-800 pb-4">
                <h2 id="featured-artists-title" className="font-display font-bold text-2xl text-surface-50">
                  Spotlight Artists
                </h2>
                <span className="text-surface-500 text-sm font-medium">
                  {artists.length} artist{artists.length !== 1 ? 's' : ''}
                </span>
              </div>

              {artists.length === 0 ? (
                <div className="text-center py-12 card bg-surface-900/50">
                  <p className="text-surface-500 text-sm italic">No featured artists found.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {artists.map((artist) => {
                    const avatarColor = stringToColor(artist.name || '')
                    return (
                      <Link
                        key={artist.id}
                        to={`/artists/${artist.id}`}
                        className="card card-hover p-6 flex flex-col items-center text-center relative group focus-within:ring-2 focus-within:ring-primary-500 focus-within:ring-offset-2 focus-within:ring-offset-surface-950"
                      >
                        {/* Circle Avatar */}
                        <div className="relative w-28 h-28 rounded-full overflow-hidden shadow-xl mb-4 bg-surface-800 border-2 border-surface-700/50 group-hover:border-primary-500 transition-colors duration-300">
                          {artist.image_url ? (
                            <img
                              src={buildUploadUrl(artist.image_url)}
                              alt={`${artist.name} portrait`}
                              loading="lazy"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div
                              className="w-full h-full flex items-center justify-center"
                              style={{ backgroundColor: avatarColor }}
                            >
                              <span className="text-white font-display font-bold text-4xl opacity-80">
                                {getInitials(artist.name)}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Artist Info */}
                        <h3 className="font-display font-bold text-lg text-surface-50 group-hover:text-primary-400 transition-colors duration-200">
                          {artist.name}
                        </h3>
                        {artist.country && (
                          <span className="text-xs text-primary-400 font-medium mb-3">
                            {artist.country}
                          </span>
                        )}
                        {artist.bio && (
                          <p className="text-surface-400 text-xs line-clamp-3 leading-relaxed mt-1 text-balance">
                            {artist.bio}
                          </p>
                        )}
                      </Link>
                    )
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  )
}

export default FeaturedPage
