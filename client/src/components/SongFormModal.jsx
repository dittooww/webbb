import { useEffect, useMemo, useState } from 'react'
import LoadingSpinner from './LoadingSpinner'
import { createSong, updateSong, getArtists } from '../services/api'

const DEFAULT_FORM_STATE = {
  title: '',
  artist_id: '',
  artist_name: '',
  album: '',
  release_year: '',
  duration: '',
  thumbnail_url: '',
  is_featured: false,
  views: '0',
  lyrics_text: '',
  lyrics_language: 'en',
}

function SongFormModal({ isOpen, onClose, onSaved, song }) {
  const [formState, setFormState] = useState(DEFAULT_FORM_STATE)
  const [artists, setArtists] = useState([])
  const [artistsLoading, setArtistsLoading] = useState(false)
  const [artistsError, setArtistsError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen) return

    setFormState({
      title: song?.title || '',
      artist_id: song?.artist_id ? `${song.artist_id}` : '',
      artist_name: song?.artist?.name || song?.artist_name || '',
      album: song?.album || '',
      release_year: song?.release_year ? `${song.release_year}` : '',
      duration: song?.duration ? `${song.duration}` : '',
      thumbnail_url: song?.thumbnail_url || '',
      is_featured: song?.is_featured || false,
      views: song?.views != null ? `${song.views}` : '0',
      lyrics_text: song?.lyrics?.lyrics_text || '',
      lyrics_language: song?.lyrics?.language || 'en',
    })
    setSubmitError('')
    setArtistsError('')
    fetchArtists()
  }, [isOpen, song])

  useEffect(() => {
    if (!isOpen) return

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  const fetchArtists = async () => {
    setArtistsLoading(true)
    setArtistsError('')
    try {
      const data = await getArtists()
      setArtists(data)
    } catch (error) {
      setArtistsError(error.message || 'Unable to load artists')
    } finally {
      setArtistsLoading(false)
    }
  }

  const validationErrors = useMemo(() => {
    const errors = {}
    if (!formState.title.trim()) {
      errors.title = 'Title is required'
    }
    if (!formState.artist_name || !formState.artist_name.trim()) {
      errors.artist_name = 'Artist is required'
    }

    if (formState.release_year) {
      const year = Number(formState.release_year)
      const maxYear = new Date().getFullYear() + 1
      if (Number.isNaN(year) || year < 1900) {
        errors.release_year = 'Year must be 1900 or later'
      } else if (year > maxYear) {
        errors.release_year = 'Year cannot be more than 1 year in the future'
      }
    }

    if (formState.duration) {
      const duration = Number(formState.duration)
      if (Number.isNaN(duration) || duration < 1) {
        errors.duration = 'Duration must be at least 1 second'
      }
    }

    if (formState.views) {
      const views = Number(formState.views)
      if (Number.isNaN(views) || !Number.isInteger(views)) {
        errors.views = 'Views must be a number'
      }
    }

    return errors
  }, [formState])

  const isFormValid = Object.keys(validationErrors).length === 0

  const handleChange = (field, value) => {
    setFormState((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!isFormValid || isSubmitting) return

    setIsSubmitting(true)
    setSubmitError('')

    const payload = {
      title: formState.title.trim(),
      // Send artist_name so backend can find or create the artist
      artist_name: formState.artist_name.trim(),
      album: formState.album || null,
      release_year: formState.release_year ? Number(formState.release_year) : null,
      duration: formState.duration ? Number(formState.duration) : null,
      thumbnail_url: formState.thumbnail_url || null,
      is_featured: formState.is_featured,
      views: formState.views ? Number(formState.views) : 0,
      lyrics_text: formState.lyrics_text.trim() || undefined,
      lyrics_language: formState.lyrics_text.trim() ? formState.lyrics_language : undefined,
    }

    try {
      const savedSong = song ? await updateSong(song.id, payload) : await createSong(payload)
      onSaved(savedSong)
      setFormState(DEFAULT_FORM_STATE)
    } catch (error) {
      setSubmitError(error.message || 'Unable to save song')
    } finally {
      setIsSubmitting(false)
    }
  }

  const modalTitle = song ? 'Edit Song' : 'Add Song'

  if (!isOpen) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 overflow-auto flex items-center justify-center bg-surface-950/80 p-4 backdrop-blur-sm">
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-3xl max-h-[calc(100vh-6rem)] overflow-y-auto rounded-[2rem] border border-surface-700 bg-surface-900/95 p-6 shadow-2xl shadow-surface-950/30 backdrop-blur-xl transition-all duration-300"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-primary-400">Song Form</p>
            <h2 className="mt-1 text-2xl font-bold text-surface-50">{modalTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-surface-700 bg-surface-800 p-2 text-surface-400 transition hover:border-surface-600 hover:text-surface-100"
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {submitError && (
          <div className="mt-4 rounded-3xl border border-rose-500/20 bg-rose-500/10 p-4 text-rose-100">
            {submitError}
          </div>
        )}

        <div className="mt-6 grid gap-4 xl:grid-cols-2">
          <label className="space-y-2">
            <span className="text-sm text-surface-200">Title</span>
            <input
              type="text"
              value={formState.title}
              onChange={(event) => handleChange('title', event.target.value)}
              className="input-field"
              placeholder="Song title"
              disabled={isSubmitting}
            />
            {validationErrors.title && <p className="text-sm text-rose-300">{validationErrors.title}</p>}
          </label>

          <label className="space-y-2">
            <span className="text-sm text-surface-200">Artist</span>
            <input
              type="text"
              list="artists-list"
              value={formState.artist_name}
              onChange={(event) => handleChange('artist_name', event.target.value)}
              className="input-field"
              placeholder={artistsLoading ? 'Loading artists...' : 'Type artist name'}
              disabled={isSubmitting}
            />
            <datalist id="artists-list">
              {artists.map((artist) => (
                <option key={artist.id} value={artist.name} />
              ))}
            </datalist>
            {validationErrors.artist_name && <p className="text-sm text-rose-300">{validationErrors.artist_name}</p>}
            {artistsError && <p className="text-sm text-rose-300">{artistsError}</p>}
          </label>

          <label className="space-y-2">
            <span className="text-sm text-surface-200">Release Year</span>
            <input
              type="number"
              value={formState.release_year}
              onChange={(event) => handleChange('release_year', event.target.value)}
              className="input-field"
              placeholder="e.g. 2025"
              disabled={isSubmitting}
            />
            {validationErrors.release_year && <p className="text-sm text-rose-300">{validationErrors.release_year}</p>}
          </label>

          <label className="space-y-2">
            <span className="text-sm text-surface-200">Duration (seconds)</span>
            <input
              type="number"
              value={formState.duration}
              onChange={(event) => handleChange('duration', event.target.value)}
              className="input-field"
              placeholder="120"
              disabled={isSubmitting}
            />
            {validationErrors.duration && <p className="text-sm text-rose-300">{validationErrors.duration}</p>}
          </label>

          <label className="space-y-2">
            <span className="text-sm text-surface-200">Views</span>
            <input
              type="number"
              value={formState.views}
              onChange={(event) => handleChange('views', event.target.value)}
              className="input-field"
              placeholder="0"
              disabled={isSubmitting}
            />
            {validationErrors.views && <p className="text-sm text-rose-300">{validationErrors.views}</p>}
          </label>

          <label className="space-y-2">
            <span className="text-sm text-surface-200">Thumbnail URL</span>
            <input
              type="url"
              value={formState.thumbnail_url}
              onChange={(event) => handleChange('thumbnail_url', event.target.value)}
              className="input-field"
              placeholder="https://example.com/cover.jpg"
              disabled={isSubmitting}
            />
          </label>

          <label className="col-span-full space-y-2">
            <span className="text-sm text-surface-200">Album</span>
            <input
              type="text"
              value={formState.album}
              onChange={(event) => handleChange('album', event.target.value)}
              className="input-field"
              placeholder="Album name"
              disabled={isSubmitting}
            />
          </label>

          <label className="col-span-full space-y-2">
            <span className="text-sm text-surface-200">Lyrics</span>
            <textarea
              value={formState.lyrics_text}
              onChange={(event) => handleChange('lyrics_text', event.target.value)}
              rows={6}
              className="input-field resize-none"
              placeholder="Paste full lyrics here"
              disabled={isSubmitting}
            />
          </label>
        </div>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1 text-surface-400 text-sm">
            <p>Note: lyrics are optional and will be created or updated automatically.</p>
            <p>Press Escape or click outside to cancel.</p>
          </div>
          <button
            type="submit"
            disabled={!isFormValid || isSubmitting}
            className="btn-primary inline-flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <LoadingSpinner size="sm" />
                Saving...
              </span>
            ) : (
              song ? 'Save Changes' : 'Create Song'
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default SongFormModal
