import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="text-center max-w-md animate-fade-in">
        <div className="text-8xl font-display font-black gradient-text mb-4">
          404
        </div>
        <h1 className="text-2xl font-display font-bold text-surface-50 mb-3">
          Page Not Found
        </h1>
        <p className="text-surface-400 mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link id="not-found-home-link" to="/" className="btn-primary">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Home
        </Link>
      </div>
    </div>
  )
}

export default NotFoundPage
