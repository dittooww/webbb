import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  getAccount,
  removeBookmark,
  updateProfile,
} from '../services/api'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'
import SongFormModal from '../components/SongFormModal'
import { getInitials, stringToColor } from '../utils/helpers'

function AccountPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [editMode, setEditMode] = useState(false)
  const [showSongModal, setShowSongModal] = useState(false)
  const [profileForm, setProfileForm] = useState({ bio: '', is_public_profile: false })
  const navigate = useNavigate()

  const accountQuery = useQuery({
    queryKey: ['account'],
    queryFn: getAccount,
  })

  const removeMutation = useMutation({
    mutationFn: removeBookmark,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['account'] })
    },
  })

  const updateProfileMutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['account'] })
      setEditMode(false)
    },
  })

  useEffect(() => {
    if (accountQuery.data?.profile) {
      setProfileForm({
        bio: accountQuery.data.profile.bio || '',
        is_public_profile: Boolean(accountQuery.data.profile.is_public_profile),
      })
    }
  }, [accountQuery.data?.profile])

  if (accountQuery.isLoading) return <LoadingSpinner fullScreen />

  const profile = accountQuery.data?.profile ?? {}
  const bookmarks = accountQuery.data?.bookmarks ?? []
  return (
    <div className="min-h-screen relative bg-noise pb-16">
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-12 left-1/3 w-[420px] h-[420px] rounded-full bg-primary-600/5 blur-3xl" />
        <div className="absolute bottom-24 right-1/4 w-[360px] h-[360px] rounded-full bg-accent-500/5 blur-3xl" />
      </div>

      <div className="page-container py-10">
        <section className="mb-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div
                className="w-20 h-20 rounded-full flex-shrink-0 overflow-hidden shadow-2xl border-2 border-surface-800"
                style={{ backgroundColor: stringToColor(profile.username || accountQuery.data?.user?.username || '') }}
                aria-hidden={!profile.avatar_data}
              >
                {profile.avatar_data ? (
                  <img
                    src={`data:${profile.avatar_mime};base64,${profile.avatar_data}`}
                    alt={`${profile.username || accountQuery.data?.user?.username} avatar`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-white font-display font-black text-2xl">
                      {getInitials(profile.username || accountQuery.data?.user?.username || '')}
                    </span>
                  </div>
                )}
              </div>
              <div>
                <h1 className="section-title text-3xl mb-1">My Account</h1>
                <p className="font-display text-2xl font-bold text-surface-100">
                  {accountQuery.data?.user?.username || user?.username}
                </p>
                <p className="text-sm text-surface-500 mt-1">{profile.email || accountQuery.data?.user?.email || 'No email available'}</p>
              </div>
            </div>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setEditMode((value) => !value)}
            >
              {editMode ? 'Cancel Edit' : 'Edit Profile'}
            </button>
            <button
              type="button"
              className="btn-primary ml-2"
              onClick={() => setShowSongModal(true)}
            >
              Add Song
            </button>
          </div>
        </section>

        <SongFormModal
          isOpen={showSongModal}
          onClose={() => setShowSongModal(false)}
          onSaved={(savedSong) => {
            setShowSongModal(false)
            // Navigate to the newly created song's lyrics/detail page
            if (savedSong && savedSong.id) {
              navigate(`/lyrics/${savedSong.id}`)
            }
          }}
        />

        <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr] mb-10">
          <div className="card p-6">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="section-title text-xl">Profile Overview</h2>
                <p className="text-sm text-surface-500">Manage your account details and bio.</p>
              </div>
              <span className="badge bg-primary-500/10 text-primary-300 border border-primary-500/20">
                {profile.is_public_profile ? 'Public' : 'Private'}
              </span>
            </div>

            {editMode ? (
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  updateProfileMutation.mutate(profileForm)
                }}
                className="space-y-5"
              >
                <div>
                  <label className="block text-sm font-medium text-surface-300 mb-2" htmlFor="bio">
                    Bio
                  </label>
                  <textarea
                    id="bio"
                    value={profileForm.bio}
                    onChange={(event) => setProfileForm((prev) => ({ ...prev, bio: event.target.value }))}
                    className="input-field w-full min-h-[120px] resize-none"
                    maxLength={300}
                  />
                  <p className="text-xs text-surface-500 mt-1">{profileForm.bio.length}/300 characters</p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={profileForm.is_public_profile}
                      onChange={(event) => setProfileForm((prev) => ({ ...prev, is_public_profile: event.target.checked }))}
                      className="form-checkbox h-4 w-4 text-primary-500"
                    />
                    <span className="text-sm text-surface-300">Make my profile public</span>
                  </label>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button type="submit" className="btn-primary" disabled={updateProfileMutation.isLoading}>
                    {updateProfileMutation.isLoading ? 'Saving...' : 'Save Profile'}
                  </button>
                  <button type="button" className="btn-secondary" onClick={() => setEditMode(false)}>Cancel</button>
                </div>
                {updateProfileMutation.isError && (
                  <p className="text-sm text-rose-300">{updateProfileMutation.error?.message || 'Failed to update profile.'}</p>
                )}
              </form>
            ) : (
              <div className="space-y-4">
                <p className="text-surface-300">{profile.bio || 'Tell the world more about yourself here.'}</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-surface-800 bg-surface-950/80 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-surface-500">Bookmarks</p>
                    <p className="mt-2 text-surface-100 text-xl font-semibold">{bookmarks.length}</p>
                  </div>
                  <div className="rounded-2xl border border-surface-800 bg-surface-950/80 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-surface-500">Profile visibility</p>
                    <p className="mt-2 text-surface-100 text-xl font-semibold">{profile.is_public_profile ? 'Public' : 'Private'}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="section-title text-xl">Bookmarked Lyrics</h2>
                <p className="text-sm text-surface-500">Quick access to your favorite songs.</p>
              </div>
              <span className="badge bg-primary-500/10 text-primary-300 border border-primary-500/20">{bookmarks.length}</span>
            </div>

            {accountQuery.isError && (
              <div className="text-red-200 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2">{accountQuery.error?.message || 'Could not load bookmarks.'}</div>
            )}

            {!accountQuery.isError && bookmarks.length === 0 && (
              <div className="py-12 text-center text-surface-400">
                <p>No bookmarks yet.</p>
                <Link to="/" className="btn-primary mt-4">Browse songs</Link>
              </div>
            )}

            {bookmarks.length > 0 && (
              <div className="divide-y divide-surface-800">
                {bookmarks.map((bookmark) => (
                  <div key={bookmark.id} className="flex flex-col sm:flex-row sm:items-center gap-3 py-4 transform transition hover:-translate-y-1 hover:shadow-lg rounded-lg border border-surface-800 p-3">
                    <Link to={`/lyrics/${bookmark.song_id}`} className="flex-1 group">
                      <h3 className="font-display font-semibold text-surface-100 group-hover:text-primary-300">{bookmark.song?.title}</h3>
                      <p className="text-sm text-surface-500">{bookmark.song?.artist_name}{bookmark.song?.album && ` — ${bookmark.song.album}`}</p>
                    </Link>
                    <button className="btn-secondary justify-center" onClick={() => removeMutation.mutate(bookmark.song_id)} disabled={removeMutation.isPending}>Remove</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

export default AccountPage
