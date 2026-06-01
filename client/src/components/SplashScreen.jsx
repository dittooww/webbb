import { useEffect, useState } from 'react'

function SplashScreen({ isReady }) {
  const [minimumElapsed, setMinimumElapsed] = useState(false)
  const [timedOut, setTimedOut] = useState(false)
  const [isDismissed, setIsDismissed] = useState(false)

  useEffect(() => {
    const minimumTimer = window.setTimeout(() => setMinimumElapsed(true), 1000)
    const maximumTimer = window.setTimeout(() => setTimedOut(true), 5500)
    return () => {
      window.clearTimeout(minimumTimer)
      window.clearTimeout(maximumTimer)
    }
  }, [])

  const shouldHide = isReady && minimumElapsed

  useEffect(() => {
    if (!shouldHide) return undefined
    const dismissTimer = window.setTimeout(() => setIsDismissed(true), 450)
    return () => window.clearTimeout(dismissTimer)
  }, [shouldHide])

  if (isDismissed) return null

  return (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center bg-surface-950/95 backdrop-blur-xl transition-all duration-500 ease-out ${shouldHide ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 left-1/2 w-72 h-72 rounded-full bg-primary-700/20 blur-3xl animate-float" />
        <div className="absolute bottom-10 right-10 w-60 h-60 rounded-full bg-accent-500/20 blur-3xl animate-float" style={{ animationDelay: '220ms' }} />
      </div>

      <div className="relative z-10 rounded-[2rem] border border-white/10 bg-surface-950/95 shadow-2xl shadow-primary-500/20 p-10 w-full max-w-md text-center">
        <div className="relative mx-auto mb-8 w-24 h-24 rounded-[2.5rem] bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-xl shadow-primary-500/30 overflow-hidden">
          <div className="absolute inset-0 rounded-[2.5rem] border border-white/10" />
          <div className="absolute inset-0 rounded-[2.5rem] ring-4 ring-white/10 animate-pulse-ring" />
          <svg className="w-10 h-10 text-white relative z-10" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
          </svg>
        </div>

        <h1 className="font-display font-black text-4xl text-surface-50 mb-3 tracking-tight">Lyrically</h1>
        <p className="text-surface-400 text-sm leading-relaxed mb-8">
          Your music lyrics companion is loading. Get ready to explore songs, karaoke, and the stories behind every line.
        </p>

        <div className="flex items-center justify-center gap-3 mb-3">
          <span className="splash-dot animate-dot-delay-0" />
          <span className="splash-dot animate-dot-delay-150" />
          <span className="splash-dot animate-dot-delay-300" />
        </div>

        {timedOut ? (
          <p className="text-sm text-red-300">It’s taking longer than expected. Thanks for your patience.</p>
        ) : (
          <p className="text-sm text-surface-500">Loading your lyric universe…</p>
        )}
      </div>
    </div>
  )
}

export default SplashScreen
