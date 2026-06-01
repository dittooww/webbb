import { useParams, Link, useNavigate } from 'react-router-dom'
import { useState, useEffect, useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getBookmarkStatus, getSongById, toggleBookmark, buildUploadUrl } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { formatDuration, getInitials, stringToColor } from '../utils/helpers'
import LoadingSpinner from '../components/LoadingSpinner'

function LyricsDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { isAuthenticated } = useAuth()
  const [copied, setCopied] = useState(false)
  const [shared, setShared] = useState(false)
  const [showScrollTop, setShowScrollTop] = useState(false)
  const [karaokeMode, setKaraokeMode] = useState(false)
  const [autoScroll, setAutoScroll] = useState(true)
  const [currentLineIndex, setCurrentLineIndex] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)

  // Fetch song details by ID
  const { data: song, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['song', id],
    queryFn: () => getSongById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // cache for 5 minutes
  })

  const bookmarkQuery = useQuery({
    queryKey: ['bookmark-status', id],
    queryFn: () => getBookmarkStatus(id),
    enabled: !!id && isAuthenticated,
    staleTime: 60 * 1000,
  })

  const bookmarkMutation = useMutation({
    mutationFn: () => toggleBookmark(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookmark-status', id] })
      queryClient.invalidateQueries({ queryKey: ['account'] })
    },
  })

  const lyricsLines = useMemo(() => {
    // Support both nested lyrics object (song.lyrics.lyrics_text) and flat column (song.lyrics_text)
    const rawLyrics = song?.lyrics?.lyrics_text || song?.lyrics_text || ''
    return rawLyrics
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
  }, [song?.lyrics?.lyrics_text, song?.lyrics_text])

  useEffect(() => {
    if (!karaokeMode || !autoScroll || lyricsLines.length === 0) return

    const interval = window.setInterval(() => {
      setCurrentLineIndex((prevIndex) => (prevIndex + 1) % lyricsLines.length)
    }, 3500)

    return () => window.clearInterval(interval)
  }, [karaokeMode, autoScroll, lyricsLines.length])

  // Watch scroll to show/hide "Back to Top" button
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  const handleCopyLyrics = async () => {
    const text = song?.lyrics?.lyrics_text || song?.lyrics_text
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy lyrics:', err)
    }
  }

  const handleShare = async () => {
    const shareData = {
      title: `${song?.title} - ${song?.artist?.name} Lyrics | Lyrically`,
      text: `Read the lyrics for "${song?.title}" by ${song?.artist?.name} on Lyrically!`,
      url: window.location.href,
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        await navigator.clipboard.writeText(window.location.href)
        setShared(true)
        setTimeout(() => setShared(false), 2000)
      }
    } catch (err) {
      console.error('Error sharing page:', err)
    }
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleToggleKaraoke = () => {
    if (karaokeMode) {
      setKaraokeMode(false)
      return
    }

    setKaraokeMode(true)
    setCurrentLineIndex(0)
  }

  const handleToggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen().catch((err) => {
        console.error('Fullscreen request failed:', err)
      })
    } else {
      await document.exitFullscreen().catch((err) => {
        console.error('Exit fullscreen failed:', err)
      })
    }
  }

  const handleBookmark = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/lyrics/${id}` } } })
      return
    }
    bookmarkMutation.mutate()
  }

  // Loading State
  if (isLoading) {
    return <LoadingSpinner fullScreen />
  }

  // Error State
  if (isError) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-surface-50 mb-2">Failed to load lyrics</h2>
        <p className="text-surface-400 text-sm mb-6 max-w-md text-center">
          {error?.message || "Something went wrong while retrieving the song details."}
        </p>
        <div className="flex gap-4">
          <button onClick={() => refetch()} className="btn-primary">
            Try Again
          </button>
          <Link to="/" className="btn-secondary">
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  if (!song) return null

  const avatarColor = stringToColor(song.artist?.name || song.artist_name || song.title || '')

  return (
    <div className="min-h-screen relative bg-noise pb-16">
      {/* Dynamic colorful blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-10 right-10 w-[500px] h-[500px] rounded-full bg-primary-600/5 blur-3xl animate-pulse-slow" />
        <div className="absolute top-40 left-10 w-[400px] h-[400px] rounded-full bg-accent-500/5 blur-3xl animate-pulse-slow" />
      </div>

      <div className="page-container relative pt-8">
        {/* Navigation / Back button */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="btn-ghost inline-flex items-center gap-2 group text-surface-400 hover:text-surface-100"
          >
            <svg
              className="w-5 h-5 transform group-hover:-translate-x-1 transition-transform"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </button>
        </div>

        {/* Hero Glassmorphism Header */}
        <header className="card glass p-6 md:p-8 mb-8 animate-fade-in overflow-hidden relative">
          <div className="pointer-events-none absolute -top-8 right-10 h-32 w-32 rounded-full bg-primary-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-8 left-10 h-28 w-28 rounded-full bg-accent-500/15 blur-3xl" />
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8">
            {/* Thumbnail Box */}
            <div className="w-48 h-48 md:w-56 md:h-56 rounded-2xl overflow-hidden shadow-2xl bg-surface-800 flex-shrink-0 relative group">
              {song.thumbnail_url ? (
                <img
                  src={buildUploadUrl(song.thumbnail_url)}
                  alt={`${song.title} artwork`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div
                  className="w-full h-full flex items-center justify-center"
                  style={{ backgroundColor: avatarColor }}
                >
                  <span className="text-white font-display font-black text-6xl opacity-80">
                    {getInitials(song.artist?.name || song.artist_name || song.title)}
                  </span>
                </div>
              )}
            </div>

            {/* Information info */}
            <div className="flex-1 text-center md:text-left flex flex-col justify-between h-full pt-2">
              <div>
                <div className="inline-flex items-center gap-2 badge bg-primary-500/10 text-primary-400 border border-primary-500/20 mb-3 px-3 py-1">
                  {song.album || 'Single'}
                  {song.release_year && ` · ${song.release_year}`}
                </div>
                <h1 className="font-display font-black text-3xl md:text-5xl text-surface-50 mb-3 leading-tight">
                  {song.title}
                </h1>
                <p className="text-lg md:text-xl text-surface-300 font-medium mb-4">
                  by {song.artist?.id || song.artist_id ? (
                    <Link to={`/artists/${song.artist?.id || song.artist_id}`} className="text-primary-400 hover:underline">
                      {song.artist?.name || song.artist_name}
                    </Link>
                  ) : (
                    <span className="text-primary-400">{song.artist?.name || song.artist_name}</span>
                  )}
                </p>
              </div>

              {/* Utility tags / duration */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-4">
                {song.duration && (
                  <span className="text-surface-400 text-sm flex items-center gap-1.5">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {formatDuration(song.duration)}
                  </span>
                )}
                {(song.lyrics?.language || song.lyrics_language) && (
                  <span className="badge bg-surface-800 text-surface-300 border border-surface-700">
                    Language: {(song.lyrics?.language || song.lyrics_language).toUpperCase()}
                  </span>
                )}
              </div>

              {/* Utility Actions */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-6">
                <button
                  onClick={handleCopyLyrics}
                  className="btn-primary"
                  aria-label="Copy lyrics"
                >
                  {copied ? (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                      Copied!
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                      </svg>
                      Copy Lyrics
                    </>
                  )}
                </button>

                <button
                  onClick={handleShare}
                  className="btn-secondary"
                  aria-label="Share song page"
                >
                  {shared ? (
                    <>Link Copied!</>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 10.742l4.742-2.422M8.684 13.258l4.742 2.422M18 12a3 3 0 11-6 0 3 3 0 016 0zm-8-6a3 3 0 11-6 0 3 3 0 016 0zm8 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      Share
                    </>
                  )}
                </button>

                <button
                  onClick={handleBookmark}
                  className={bookmarkQuery.data?.bookmarked ? 'btn-primary' : 'btn-secondary'}
                  aria-label={bookmarkQuery.data?.bookmarked ? 'Remove bookmark' : 'Bookmark song'}
                  disabled={bookmarkMutation.isPending}
                >
                  <svg className="w-4 h-4" fill={bookmarkQuery.data?.bookmarked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-4-7 4V5z" />
                  </svg>
                  {bookmarkQuery.data?.bookmarked ? 'Bookmarked' : 'Bookmark'}
                </button>
              </div>
            </div>
          </div>
        </header>

        <section className="card p-6 md:p-8 mb-8 animate-fade-in border-primary-500/20">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 badge bg-primary-500/10 text-primary-400 border border-primary-500/20 mb-3 px-3 py-1">
                Karaoke Mode
              </div>
              <h2 className="section-title text-2xl mb-2">Sing Along Panel</h2>
              <p className="text-surface-400 text-sm max-w-2xl">
                Switch into karaoke mode to highlight each line of the lyrics, auto-scroll through the song, or go fullscreen for a distraction-free singalong.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleToggleKaraoke}
                className={karaokeMode ? 'btn-primary' : 'btn-secondary'}
              >
                {karaokeMode ? 'Exit Karaoke' : 'Start Karaoke'}
              </button>
              <button
                onClick={handleToggleFullscreen}
                className="btn-secondary"
              >
                {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              </button>
            </div>
          </div>

          {karaokeMode && lyricsLines.length > 0 && (
            <div className="mt-6 rounded-2xl border border-primary-500/20 bg-surface-950/90 p-6 shadow-2xl shadow-primary-500/10">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-primary-300">Now singing</p>
                  <p className="text-sm text-surface-400 mt-1">Line {currentLineIndex + 1} of {lyricsLines.length}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setAutoScroll((value) => !value)}
                    className={autoScroll ? 'btn-primary' : 'btn-secondary'}
                  >
                    {autoScroll ? 'Auto-scroll On' : 'Auto-scroll Off'}
                  </button>
                  <button
                    onClick={() => setCurrentLineIndex((prev) => Math.max(prev - 1, 0))}
                    className="btn-secondary"
                    disabled={currentLineIndex === 0}
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentLineIndex((prev) => (prev + 1) % lyricsLines.length)}
                    className="btn-secondary"
                  >
                    Next
                  </button>
                </div>
              </div>

              <div className="mt-5 h-2 rounded-full bg-surface-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-500 transition-all duration-300"
                  style={{ width: `${((currentLineIndex + 1) / lyricsLines.length) * 100}%` }}
                />
              </div>

              <div className="mt-6 rounded-3xl bg-surface-900/80 border border-surface-800 p-6 md:p-8 min-h-[12rem] relative overflow-hidden">
                <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-surface-950/90 to-transparent pointer-events-none" />
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-surface-950/90 to-transparent pointer-events-none" />
                <div className="relative grid gap-4">
                  <p className="text-sm text-surface-500 text-center opacity-70 truncate">
                    {lyricsLines[currentLineIndex - 1] ?? ''}
                  </p>
                  <p key={currentLineIndex} className="text-2xl md:text-4xl font-display font-bold text-surface-50 leading-relaxed text-center transition-all duration-500 ease-out">
                    {lyricsLines[currentLineIndex]}
                  </p>
                  <p className="text-sm text-surface-500 text-center opacity-70 truncate">
                    {lyricsLines[currentLineIndex + 1] ?? ''}
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Two-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start animate-slide-up">
          {/* Lyrics Container (Main Column) */}
          <div className="lg:col-span-2">
            <section className="card p-6 md:p-8" aria-label="Song lyrics">
              <div className="flex items-center justify-between border-b border-surface-800 pb-4 mb-6">
                <h2 className="section-title text-2xl">Lyrics</h2>
                <button
                  onClick={handleCopyLyrics}
                  className="btn-ghost text-xs flex items-center gap-1 hover:bg-surface-800 p-1.5 rounded-lg"
                  title="Copy lyrics"
                >
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>

              {(song.lyrics?.lyrics_text || song.lyrics_text) ? (
                <div className="lyrics-text whitespace-pre-wrap select-text">
                  {song.lyrics?.lyrics_text || song.lyrics_text}
                </div>
              ) : (
                <div className="text-center py-12 text-surface-500">
                  <p>Lyrics are not available for this song yet.</p>
                </div>
              )}
            </section>
          </div>

          {/* Artist Sidebar */}
          <aside className="space-y-6">
            {/* Artist Card */}
            <section className="card p-6" aria-label="About the artist">
              <h2 className="section-title text-lg border-b border-surface-800 pb-3 mb-4">
                About the Artist
              </h2>

                {song.artist?.image_url && (
                  <div className="w-full aspect-video rounded-xl overflow-hidden mb-4 bg-surface-800">
                    <img
                      src={buildUploadUrl(song.artist.image_url)}
                      alt={song.artist.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

              <h3 className="font-display font-bold text-xl text-surface-100 mb-1">
                {song.artist?.name}
              </h3>

              {song.artist?.country && (
                <div className="badge bg-primary-500/10 text-primary-400 border border-primary-500/20 mb-3 px-2 py-0.5">
                  {song.artist.country}
                </div>
              )}

              {song.artist?.bio ? (
                <p className="text-surface-400 text-sm leading-relaxed text-balance">
                  {song.artist.bio}
                </p>
              ) : (
                <p className="text-surface-500 text-sm italic">
                  Biography is not available.
                </p>
              )}
            </section>

            {/* Quick Tips or Sharing */}
            <div className="card glass p-6 text-center">
              <svg className="w-8 h-8 text-accent-500 mx-auto mb-2 opacity-80" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
              <h4 className="text-sm font-semibold text-surface-100 mb-1">Sing Along</h4>
              <p className="text-xs text-surface-400 text-balance">
                Use your desktop or mobile device to display the lyrics as you listen to your favorite streaming service!
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* Floating Scroll to Top button */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 p-3 rounded-full bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-600/30 hover:scale-105 active:scale-95 transition-all z-40 border border-primary-500"
          aria-label="Scroll to top"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        </button>
      )}
    </div>
  )
}

export default LyricsDetailPage
