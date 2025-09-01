import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { routes } from '@/routes'
import LoadingScreen from '@/components/LoadingScreen'

export default function LaunchCeremony() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [contentFaded, setContentFaded] = React.useState(false)
  const [loadingShown, setLoadingShown] = React.useState(false)
  const [showCountdown, setShowCountdown] = React.useState(false)
  const [count, setCount] = React.useState<number | null>(null)

  // Decorative education-themed doodles overlay
  const Doodles: React.FC = () => (
    <svg
      className="absolute inset-0 z-0 h-full w-full opacity-25 text-white pointer-events-none"
      viewBox="0 0 1440 1024"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="ed-doodles" width="180" height="180" patternUnits="userSpaceOnUse">
          <g stroke="currentColor" strokeWidth="1.5" fill="none">
            {/* Book */}
            <g transform="translate(22,24)">
              <path d="M0 6c0-3.3 2.7-6 6-6h38a6 6 0 016 6v30a6 6 0 01-6 6H6a6 6 0 01-6-6V6z" opacity=".7"/>
              <path d="M24 6v36M6 12h18M24 12h20" opacity=".7"/>
            </g>
            {/* Pencil */}
            <g transform="translate(110,20) rotate(20)">
              <path d="M0 24L24 0l10 10L10 34 0 24z" opacity=".75"/>
              <path d="M10 34l4 4 12-12-4-4" opacity=".75"/>
            </g>
            {/* Flask */}
            <g transform="translate(26,110)">
              <path d="M14 0v26c-6 5-10 10-10 16a12 12 0 0024 0c0-6-4-11-10-16V0" opacity=".7"/>
              <path d="M6 26h28" opacity=".5"/>
              <circle cx="14" cy="6" r="2" opacity=".7"/>
            </g>
            {/* Ruler */}
            <g transform="translate(116,116)">
              <rect x="0" y="0" width="48" height="12" rx="3" opacity=".7"/>
              <path d="M6 0v12M12 0v12M18 0v12M24 0v12M30 0v12M36 0v12M42 0v12" opacity=".7"/>
            </g>
            {/* Graduation cap */}
            <g transform="translate(70,66)">
              <path d="M0 10l30-10 30 10-30 10L0 10z" opacity=".7"/>
              <path d="M10 14v10c8 6 22 6 30 0V14" opacity=".7"/>
              <path d="M60 10v16" opacity=".7"/>
            </g>
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#ed-doodles)" />
    </svg>
  )

  const goToDashboard = React.useCallback(() => {
    const role = user?.role as keyof typeof routes | undefined
    if (role && routes[role]?.dashboard) {
      navigate(routes[role].dashboard, { replace: true })
    } else {
      navigate('/', { replace: true })
    }
  }, [navigate, user?.role])

  const startLaunch = React.useCallback(() => {
    // Crossfade out ceremony content
    setContentFaded(true)
    // Start countdown overlay from 5 → 1
    setShowCountdown(true)
    setCount(5)
  }, [])

  // Drive countdown; when finished, show loading overlay
  React.useEffect(() => {
    if (!showCountdown) return
    if (count === null) return
    if (count <= 0) {
      setShowCountdown(false)
      setLoadingShown(true)
      return
    }
    const timer = setTimeout(() => setCount((c) => (c ?? 1) - 1), 1000)
    return () => clearTimeout(timer)
  }, [showCountdown, count])

  // After loading overlay shows, wait 3s then navigate
  React.useEffect(() => {
    if (!loadingShown) return
    const t = setTimeout(() => {
      goToDashboard()
    }, 3000)
    return () => clearTimeout(t)
  }, [loadingShown, goToDashboard])

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[hsl(275_86%_36%)] text-white">
      <Doodles />
      {/* Main content crossfades out */}
      <div className={`relative z-10 mx-auto flex h-full max-w-5xl flex-col items-center justify-center px-6 text-center transition-opacity duration-500 ${contentFaded ? 'opacity-0' : 'opacity-100'}`}>
        <div className="mb-10 flex flex-col items-center">
          <img
            src="/logo.png"
            alt="Edubloom"
            className="h-28 md:h-36 w-auto rounded-2xl bg-white/10 p-3 backdrop-blur-sm ring-1 ring-white/20"
          />
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Edubloom Launch Ceremony
          </h1>
          <p className="mt-3 max-w-prose text-white/85">
            Tap Launch to begin.
          </p>
        </div>

        <button
          onClick={startLaunch}
          disabled={contentFaded}
          className="edb-launch-btn inline-flex items-center justify-center rounded-2xl bg-primary text-primary-foreground px-10 py-6 text-2xl font-black uppercase tracking-wider shadow-lg focus:outline-none focus:ring-4 focus:ring-primary/30 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          Launch
        </button>
      </div>

      {/* Countdown overlay */}
      {showCountdown && count !== null && count > 0 && (
        <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
          <div className="text-[22vw] leading-none font-extrabold drop-shadow-2xl select-none [text-shadow:0_12px_40px_rgba(0,0,0,0.55)]">
            {count}
          </div>
        </div>
      )}

      {/* Loading overlay crossfades in */}
      <div className={`absolute inset-0 z-40 transition-opacity duration-500 ${loadingShown ? 'opacity-100' : 'opacity-0'} ${loadingShown ? '' : 'pointer-events-none'}`}>
        <LoadingScreen label="Loading..." />
      </div>
    </div>
  )
}
