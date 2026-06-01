import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getArtistById, buildUploadUrl } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import SongCard from '../components/SongCard'
import { formatDuration, getInitials, stringToColor } from '../utils/helpers'

function ArtistPage() {
  const { id } = useParams()
  const {
    data: artist,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['artist', id],
    queryFn: () => getArtistById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  })

  if (isLoading) {
    return <LoadingSpinner fullScreen />
  }

  if (isError) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-surface-50 mb-2">Unable to load artist</h2>
        <p className="text-surface-400 text-sm mb-6 max-w-md text-center">
          {error?.message || 'Something went wrong while loading this artist.'}
        </p>
        <div className="flex gap-4">
          <button onClick={() => refetch()} className="btn-primary">
            Try Again
          </button>
          <Link to="/featured" className="btn-secondary">
            Back to Featured
          </Link>
        </div>
      </div>
    )
  }

  if (!artist) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 animate-fade-in">
        <p className="text-surface-400">Artist not found.</p>
        <Link to="/featured" className="btn-secondary mt-4">
          Back to Featured
        </Link>
      </div>
    )
  }

  const songCount = artist.songs?.length || 0
  const avatarColor = stringToColor(artist.name || '')

  return (
    <div className="min-h-screen relative bg-noise pb-16">
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-16 left-1/3 w-[420px] h-[420px] rounded-full bg-primary-600/5 blur-3xl" />
        <div className="absolute bottom-24 right-1/4 w-[360px] h-[360px] rounded-full bg-accent-500/5 blur-3xl" />
      </div>

      <div className="page-container relative pt-8">
        <div className="mb-6">
          <Link to="/featured" className="btn-ghost inline-flex items-center gap-2 text-surface-400 hover:text-surface-100">
            <svg className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Featured
          </Link>
        </div>

        <header className="card glass p-6 md:p-8 mb-10 animate-fade-in overflow-hidden relative">
          <div className="pointer-events-none absolute -top-8 right-12 h-28 w-28 rounded-full bg-primary-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-8 left-12 h-24 w-24 rounded-full bg-accent-500/10 blur-3xl" />
          <div className="flex flex-col lg:flex-row items-center gap-6">
            <div className="w-36 h-36 rounded-full overflow-hidden shadow-2xl bg-surface-800 flex items-center justify-center">
              {artist.image_url ? (
                <img
                  src={buildUploadUrl(artist.image_url)}
                  alt={artist.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: avatarColor }}>
                  <span className="text-white font-display font-black text-5xl opacity-85">
                    {getInitials(artist.name)}
                  </span>
                </div>
              )}
            </div>

            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 badge bg-primary-500/10 text-primary-400 border border-primary-500/20 mb-3 px-3 py-1">
                {artist.country || 'Artist'}
              </div>
              <h1 className="font-display font-black text-4xl md:text-5xl text-surface-50 mb-4">
                {artist.name}
              </h1>
              <p className="text-surface-400 text-sm md:text-base max-w-3xl leading-relaxed text-balance">
                {artist.bio || 'No biography available yet. Explore this artist’s track list below.'}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-4 text-surface-400 text-sm">
                <span className="badge bg-surface-800 border border-surface-700 text-surface-300">
                  {songCount} song{songCount !== 1 ? 's' : ''}
                </span>
                <span className="badge bg-surface-800 border border-surface-700 text-surface-300">
                  {artist.songs?.[0]?.release_year ? `Latest ${artist.songs[0].release_year}` : 'No release year available'}
                </span>
              </div>
            </div>
          </div>
        </header>

        <section aria-labelledby="artist-songs-title" className="animate-slide-up">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
            <div>
              <h2 id="artist-songs-title" className="section-title text-3xl text-surface-50">
                {artist.name}'s Songs
              </h2>
              <p className="text-surface-500 text-sm mt-2">
                Browse the full collection of tracks tied to this artist.
              </p>
            </div>
            <div className="text-surface-500 text-sm">
              Showing {songCount} {songCount === 1 ? 'track' : 'tracks'}
            </div>
          </div>

          {songCount === 0 ? (
            <div className="card p-6 bg-surface-900/70 text-center text-surface-500">
              <p>No songs found for this artist yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {artist.songs.map((song) => (
                <SongCard key={song.id} song={song} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default ArtistPage
