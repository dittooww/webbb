import { useEffect, useMemo, useState } from 'react'
import LoadingSpinner from '../components/LoadingSpinner'
import SongFormModal from '../components/SongFormModal'
import ConfirmModal from '../components/ConfirmModal'
import { getSongs, deleteSong, buildUploadUrl } from '../services/api'

function AdminDashboard() {
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [pageError, setPageError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [activeSong, setActiveSong] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteLoadingId, setDeleteLoadingId] = useState(null)

  const fetchSongs = async () => {
    setLoading(true)
    setPageError('')
    try {
      const data = await getSongs({ limit: 100, offset: 0 })
      setSongs(data.songs || [])
    } catch (error) {
      setPageError(error.message || 'Unable to load songs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSongs()
  }, [])

  useEffect(() => {
    if (!successMessage) return undefined
    const timer = window.setTimeout(() => setSuccessMessage(''), 5000)
    return () => window.clearTimeout(timer)
  }, [successMessage])

  const handleOpenCreate = () => {
    setActiveSong(null)
    setIsFormOpen(true)
  }

  const handleOpenEdit = (song) => {
    setActiveSong(song)
    setIsFormOpen(true)
  }

  const handleSaved = (song) => {
    setSuccessMessage('Song saved successfully')
    setIsFormOpen(false)
    setActiveSong(null)
    fetchSongs()
  }

  const handleDelete = (song) => {
    setDeleteTarget(song)
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleteLoadingId(deleteTarget.id)
    try {
      await deleteSong(deleteTarget.id)
      setSuccessMessage('Song deleted successfully')
      fetchSongs()
    } catch (error) {
      setPageError(error.message || 'Unable to delete song')
    } finally {
      setDeleteLoadingId(null)
      setDeleteTarget(null)
    }
  }

  const tableContent = useMemo(() => {
    if (loading) {
      return (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="glass card p-4 animate-pulse" />
          ))}
        </div>
      )
    }

    if (songs.length === 0) {
      return (
        <div className="glass card p-8 text-center text-surface-400">
          No songs found. Start by adding a new song to the catalog.
        </div>
      )
    }

    return (
      <div className="overflow-hidden rounded-3xl border border-surface-800 shadow-xl shadow-surface-950/10">
        <table className="min-w-full text-left text-sm text-surface-200">
          <thead className="bg-surface-900/80 border-b border-surface-800">
            <tr>
              <th className="px-4 py-4 font-medium">#</th>
              <th className="px-4 py-4 font-medium">Thumbnail</th>
              <th className="px-4 py-4 font-medium">Title</th>
              <th className="px-4 py-4 font-medium">Artist</th>
              <th className="px-4 py-4 font-medium">Year</th>
              <th className="px-4 py-4 font-medium">Views</th>
              <th className="px-4 py-4 font-medium">Featured</th>
              <th className="px-4 py-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {songs.map((song, index) => (
              <tr key={song.id} className="border-b border-surface-800 hover:bg-surface-900/70 transition-colors">
                <td className="px-4 py-4 align-middle text-surface-400">{index + 1}</td>
                <td className="px-4 py-4 align-middle">
                  {song.thumbnail_url ? (
                    <img
                      src={buildUploadUrl(song.thumbnail_url)}
                      alt={song.title}
                      className="w-16 h-16 rounded-2xl object-cover shadow-sm"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-800 text-surface-500">
                      <span className="text-xs">No image</span>
                    </div>
                  )}
                </td>
                <td className="px-4 py-4 align-middle font-medium text-surface-100">{song.title}</td>
                <td className="px-4 py-4 align-middle text-surface-400">{song.artist_name}</td>
                <td className="px-4 py-4 align-middle text-surface-400">{song.release_year || '-'}</td>
                <td className="px-4 py-4 align-middle text-surface-400">{new Intl.NumberFormat().format(song.views || 0)}</td>
                <td className="px-4 py-4 align-middle">
                  {song.is_featured ? (
                    <span className="badge bg-primary-500/15 text-primary-200">Featured</span>
                  ) : (
                    <span className="badge bg-surface-800 text-surface-400">Standard</span>
                  )}
                </td>
                <td className="px-4 py-4 align-middle space-x-2">
                  <button
                    type="button"
                    title="Edit song"
                    onClick={() => handleOpenEdit(song)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-surface-700 bg-surface-900 text-surface-200 transition hover:border-primary-500 hover:text-primary-300"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.121 2.121 0 113 3L7 19l-4 1 1-4 12.5-12.5z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    title="Delete song"
                    onClick={() => handleDelete(song)}
                    disabled={deleteLoadingId === song.id}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-surface-700 bg-surface-900 text-surface-200 transition hover:border-red-500 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {deleteLoadingId === song.id ? (
                      <div className="w-5 h-5 rounded-full border-2 border-surface-700 border-t-red-400 animate-spin" />
                    ) : (
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M3 6h18" />
                        <path d="M8 6V4h8v2" />
                        <path d="M19 6l-1 14H6L5 6" />
                        <path d="M10 11v6" />
                        <path d="M14 11v6" />
                      </svg>
                    )}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }, [loading, songs, deleteLoadingId])

  return (
    <div className="page-container py-10">
      <div className="glass card p-6 mb-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-primary-400">Admin Dashboard</p>
            <h1 className="mt-2 text-3xl font-display font-bold text-surface-50">Manage Songs & Lyrics</h1>
            <p className="mt-2 max-w-2xl text-surface-400">
              Add, edit, and remove songs with lyrics. All actions are saved securely to the database and cascade lyrics removal automatically.
            </p>
          </div>
          <button type="button" className="btn-primary" onClick={handleOpenCreate}>
            Add Song
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="mb-6 rounded-3xl border border-primary-500/20 bg-primary-500/10 p-4 text-primary-100 shadow-lg shadow-primary-500/10">
          <div className="flex items-center justify-between gap-4">
            <span>{successMessage}</span>
            <button
              type="button"
              onClick={() => setSuccessMessage('')}
              className="text-primary-200 hover:text-primary-100"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {pageError && (
        <div className="mb-6 rounded-3xl border border-rose-500/20 bg-rose-500/10 p-4 text-rose-100 shadow-lg shadow-rose-500/10">
          <div className="flex items-center justify-between gap-4">
            <span>{pageError}</span>
            <button
              type="button"
              onClick={() => setPageError('')}
              className="text-rose-200 hover:text-rose-100"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {tableContent}

      <SongFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSaved={handleSaved}
        song={activeSong}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Song"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action will also remove its lyrics.`}
        confirmLabel="Delete"
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        isLoading={deleteLoadingId === deleteTarget?.id}
      />
    </div>
  )
}

export default AdminDashboard
