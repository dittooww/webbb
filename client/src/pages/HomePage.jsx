import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getNewsFeed, getSongFilters, getSongs, buildUploadUrl } from '../services/api'
import { useDebounce } from '../hooks/useDebounce'
import SongCard from '../components/SongCard'
import SongCardSkeleton from '../components/SongCardSkeleton'
import SearchBar from '../components/SearchBar'

const PAGE_SIZE = 20
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'az', label: 'A-Z' },
  { value: 'za', label: 'Z-A' },
  { value: 'popular', label: 'Most popular' },
]

function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '')
  const [page, setPage] = useState(Number(searchParams.get('page') || 0))
  const debouncedSearch = useDebounce(searchQuery, 300)

  const artistId = searchParams.get('artist_id') || ''
  const album = searchParams.get('album') || ''
  const sort = searchParams.get('sort') || 'newest'

  useEffect(() => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      if (debouncedSearch.trim()) next.set('search', debouncedSearch.trim())
      else next.delete('search')
      next.set('page', String(page))
      return next
    }, { replace: true })
  }, [debouncedSearch, page, setSearchParams])

  const songsParams = useMemo(() => ({
    limit: PAGE_SIZE,
    offset: page * PAGE_SIZE,
    artist_id: artistId || undefined,
    album: album || undefined,
    sort,
    search: debouncedSearch.trim() || undefined,
  }), [album, artistId, debouncedSearch, page, sort])

  const feedQuery = useQuery({
    queryKey: ['news-feed'],
    queryFn: getNewsFeed,
    staleTime: 5 * 60 * 1000,
  })

  const filtersQuery = useQuery({
    queryKey: ['song-filters', artistId],
    queryFn: () => getSongFilters({ artist_id: artistId || undefined }),
    staleTime: 5 * 60 * 1000,
  })

  const songsQuery = useQuery({
    queryKey: ['songs', songsParams],
    queryFn: () => getSongs(songsParams),
    keepPreviousData: true,
    staleTime: 60 * 1000,
  })

  const songs = songsQuery.data?.songs ?? []
  const pagination = songsQuery.data?.pagination
  const news = feedQuery.data?.news ?? []
  const recentAlbums = feedQuery.data?.recentAlbums ?? []
  const recentSongs = feedQuery.data?.recentSongs ?? []
  const featuredSongs = feedQuery.data?.featured?.songs ?? []
  const artists = filtersQuery.data?.artists ?? []
  const albums = filtersQuery.data?.albums ?? []

  const updateFilter = (key, value) => {
    setPage(0)
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      if (value) next.set(key, value)
      else next.delete(key)
      if (key === 'artist_id') next.delete('album')
      next.set('page', '0')
      return next
    })
  }

  const clearFilters = () => {
    setSearchQuery('')
    setPage(0)
    setSearchParams(new URLSearchParams())
  }

  return (
    <>
      <section className="page-container py-10 md:py-14 relative overflow-hidden">
        <div className="pointer-events-none absolute -left-24 top-12 h-72 w-72 rounded-full bg-primary-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 top-24 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl" />
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] items-start">
          <div className="hero-panel p-8 md:p-10">
            <div className="mb-5 hero-pill">
              Trending now
            </div>
            <h1 className="font-display font-black text-4xl md:text-6xl text-surface-50 mb-4 leading-tight text-balance">
              Music news, releases, and lyrics
            </h1>
            <p className="text-surface-400 text-lg mb-6 max-w-2xl">
              Discover new releases, follow featured artists, and jump straight into the words behind the songs.
            </p>
            <div className="mt-6 max-w-xl">
              <SearchBar
                key={searchQuery ? 'search-active' : 'search-empty'}
                onSearch={(q) => { setSearchQuery(q); setPage(0) }}
                initialValue={searchQuery}
              />
              {debouncedSearch.trim() && (
                <div className="mt-5 card glass border-primary-500/20 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-surface-100">Search results</h3>
                      <p className="text-sm text-surface-500">Find songs instantly as you type.</p>
                    </div>
                    <span className="text-xs text-surface-500">Showing top results</span>
                  </div>
                  {songsQuery.isLoading ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {Array.from({ length: 4 }).map((_, index) => (
                        <div key={index} className="h-24 rounded-2xl bg-surface-800 animate-pulse" />
                      ))}
                    </div>
                  ) : songs.length > 0 ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {songs.slice(0, 4).map((song) => (
                        <Link key={song.id} to={`/lyrics/${song.id}`} className="group rounded-3xl border border-surface-800 bg-surface-900 p-4 transition hover:border-primary-500/40 hover:bg-surface-800">
                          <p className="font-semibold text-surface-100 truncate">{song.title}</p>
                          <p className="text-sm text-surface-500 mt-1 truncate">{song.artist_name}</p>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-surface-500">No results found. Try a different keyword.</p>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="card glass p-6 md:p-8 relative overflow-hidden">
            <div className="pointer-events-none absolute -right-6 top-4 h-28 w-28 rounded-full bg-primary-500/10 blur-3xl" />
            <h2 className="section-title text-xl mb-4">Featured</h2>
            <div className="space-y-4">
              {featuredSongs.slice(0, 3).map((song) => (
                <Link key={song.id} to={`/lyrics/${song.id}`} className="flex items-center gap-3 group">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-surface-800 flex-shrink-0">
                    {song.thumbnail_url && <img src={buildUploadUrl(song.thumbnail_url)} alt="" className="w-full h-full object-cover" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-surface-100 group-hover:text-primary-300 truncate">{song.title}</p>
                    <p className="text-xs text-surface-500 truncate">{song.artist_name}</p>
                  </div>
                </Link>
              ))}
              {featuredSongs.length === 0 && <p className="text-sm text-surface-500">Featured songs will appear here.</p>}
            </div>
          </div>
        </div>
      </section>

      <section className="page-container pb-10">
        <div className="grid gap-4 md:grid-cols-3">
          {news.slice(0, 3).map((item) => (
            <Link key={item.id} to={`/lyrics/${item.song_id}`} className="card card-hover p-4">
                  <div className="aspect-video rounded-lg overflow-hidden bg-surface-800 mb-3">
                {item.image_url && <img src={buildUploadUrl(item.image_url)} alt="" className="w-full h-full object-cover" />}
              </div>
              <h2 className="font-display font-semibold text-surface-50 mb-1">{item.title}</h2>
              <p className="text-sm text-surface-500">{item.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="page-container pb-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title text-xl">Recently Released Albums</h2>
              <Link to="/featured" className="text-sm text-primary-300 hover:text-primary-200">Browse featured</Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {recentAlbums.map((albumItem) => (
                <Link key={albumItem.id} to={`/lyrics/${albumItem.song_id}`} className="card card-hover p-3 flex gap-3">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-surface-800 flex-shrink-0">
                    {albumItem.artwork_url && <img src={buildUploadUrl(albumItem.artwork_url)} alt="" className="w-full h-full object-cover" />}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-surface-100 truncate">{albumItem.album}</p>
                    <p className="text-sm text-surface-500 truncate">{albumItem.artist_name}</p>
                    <p className="text-xs text-surface-600">{albumItem.release_year || 'New release'}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="section-title text-xl mb-4">Artists With New Songs</h2>
            <div className="card p-4 divide-y divide-surface-800">
              {recentSongs.slice(0, 5).map((song) => (
                <Link key={song.id} to={`/lyrics/${song.id}`} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0 group">
                  <span className="text-surface-200 group-hover:text-primary-300 truncate">{song.artist_name}</span>
                  <span className="text-sm text-surface-500 truncate">{song.title}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="page-container pb-16" aria-label="Song list">
        <div className="card p-4 mb-6">
          <div className="grid gap-3 md:grid-cols-4">
            <label>
              <span className="text-xs text-surface-400 block mb-1">Artist</span>
              <select className="input-field" value={artistId} onChange={(event) => updateFilter('artist_id', event.target.value)}>
                <option value="">All artists</option>
                {artists.map((artist) => (
                  <option key={artist.id} value={artist.id}>{artist.name} ({artist.song_count})</option>
                ))}
              </select>
            </label>

            <label>
              <span className="text-xs text-surface-400 block mb-1">Album</span>
              <select className="input-field" value={album} onChange={(event) => updateFilter('album', event.target.value)}>
                <option value="">All albums</option>
                {albums.map((albumItem) => (
                  <option key={`${albumItem.artist_id}-${albumItem.album}`} value={albumItem.album}>
                    {albumItem.album} ({albumItem.song_count})
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="text-xs text-surface-400 block mb-1">Sort</span>
              <select className="input-field" value={sort} onChange={(event) => updateFilter('sort', event.target.value)}>
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>

            <div className="flex items-end">
              <button className="btn-secondary w-full justify-center" onClick={clearFilters}>Clear filters</button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h2 className="section-title text-xl">
            {debouncedSearch.trim() ? `Results for "${debouncedSearch}"` : 'Browse All Songs'}
          </h2>
          {pagination && (
            <span className="text-surface-500 text-sm">
              {pagination.total.toLocaleString()} matching song{pagination.total === 1 ? '' : 's'}
            </span>
          )}
        </div>

        {songsQuery.isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" aria-label="Loading songs">
            {Array.from({ length: PAGE_SIZE }).map((_, i) => <SongCardSkeleton key={i} />)}
          </div>
        )}

        {songsQuery.isError && !songsQuery.isLoading && (
          <div className="text-center py-16 animate-fade-in">
            <h3 className="text-surface-200 font-semibold mb-2">Failed to load songs</h3>
            <p className="text-surface-500 text-sm mb-6">{songsQuery.error?.message || 'Please check your connection.'}</p>
            <button id="home-retry-btn" onClick={() => songsQuery.refetch()} className="btn-primary">
              Try Again
            </button>
          </div>
        )}

        {!songsQuery.isLoading && !songsQuery.isError && songs.length === 0 && (
          <div className="text-center py-16 animate-fade-in">
            <h3 className="text-surface-200 font-semibold mb-2">No songs found</h3>
            <p className="text-surface-500 text-sm">Try a different search or filter combination.</p>
          </div>
        )}

        {!songsQuery.isLoading && !songsQuery.isError && songs.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 animate-fade-in" aria-label={`${songs.length} songs`}>
            {songs.map((song) => <SongCard key={song.id} song={song} />)}
          </div>
        )}

        {!songsQuery.isLoading && !songsQuery.isError && pagination && (
          <div className="flex items-center justify-center gap-3 mt-10">
            <button
              id="pagination-prev"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
              className="btn-secondary disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Previous page"
            >
              Previous
            </button>
            <span className="text-surface-400 text-sm">Page {page + 1}</span>
            <button
              id="pagination-next"
              onClick={() => setPage((p) => p + 1)}
              disabled={!pagination.hasMore}
              className="btn-secondary disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Next page"
            >
              Next
            </button>
          </div>
        )}
      </section>
    </>
  )
}

export default HomePage
