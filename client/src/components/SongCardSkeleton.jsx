function SongCardSkeleton() {
  return (
    <div className="card overflow-hidden" aria-hidden="true">
      {/* Thumbnail skeleton */}
      <div className="aspect-square skeleton" />
      {/* Info skeleton */}
      <div className="p-4 space-y-2">
        <div className="skeleton h-4 w-4/5 rounded" />
        <div className="skeleton h-3 w-3/5 rounded" />
        <div className="skeleton h-3 w-2/5 rounded" />
      </div>
    </div>
  )
}

export default SongCardSkeleton
