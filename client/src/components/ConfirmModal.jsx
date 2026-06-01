function ConfirmModal({ isOpen, title, message, confirmLabel, onClose, onConfirm, isLoading }) {
  if (!isOpen) {
    return null
  }

  return (
    <div className="fixed inset-0 z-50 overflow-auto flex items-center justify-center bg-surface-950/80 p-4 backdrop-blur-sm">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-xl max-h-[calc(100vh-6rem)] overflow-y-auto rounded-[2rem] border border-surface-700 bg-surface-900/95 p-6 shadow-2xl shadow-surface-950/30">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-primary-400">Confirm Action</p>
            <h2 className="mt-2 text-2xl font-bold text-surface-50">{title}</h2>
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

        <p className="mt-4 text-surface-300">{message}</p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary w-full sm:w-auto"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="btn-primary w-full sm:w-auto inline-flex items-center justify-center"
          >
            {isLoading ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal
