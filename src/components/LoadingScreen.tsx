import React, { useEffect, useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { WifiOff } from 'lucide-react'

export const LoadingScreen: React.FC<{ label?: string, subtitle?: string }>
  = ({ label, subtitle }) => {
  const { t, language } = useLanguage()
  const [online, setOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true)

  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])

  const offlineMsg = language === 'ta'
    ? 'இணைய இணைப்பு இல்லை. சில செயல்கள் தோல்வியடையலாம்.'
    : 'No internet connection. Some actions may fail.'

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center gap-5 bg-background text-foreground p-6">
      {online === false && (
        <div className="fixed top-2 left-1/2 -translate-x-1/2 z-50">
          <div className="flex items-center gap-2 bg-amber-100 text-amber-900 border border-amber-200 rounded-md px-3 py-2 shadow-sm">
            <WifiOff className="h-4 w-4" />
            <span className="text-sm font-medium">{offlineMsg}</span>
          </div>
        </div>
      )}
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary/20 via-secondary/20 to-accent/20 blur-xl animate-pulse" aria-hidden />
            <img
              src="/logo.png"
              alt="App Logo"
              onError={(e) => {
                const target = e.target as HTMLImageElement
                target.onerror = null
                target.src = '/logo.jpg'
              }}
              className="relative h-16 md:h-20 w-auto object-contain drop-shadow-sm"
            />
          </div>
        </div>
        <div className="space-y-1">
          <div className="text-2xl font-semibold tracking-tight">Edubloom</div>
          <div className="text-sm text-muted-foreground">{label || t('loading')}</div>
          {subtitle ? <div className="text-xs text-muted-foreground/80">{subtitle}</div> : null}
        </div>
      </div>
      <div className="w-56 h-2 rounded-full bg-muted overflow-hidden" role="progressbar" aria-label={label || t('loading')} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-primary/60 via-secondary/60 to-accent/60 animate-[shimmer_1.2s_ease_infinite]" />
      </div>
    </div>
  )
}

export default LoadingScreen

/* Tailwind keyframes (via arbitrary value) fallback for shimmer */
/* If you prefer, add to tailwind.config extend.keyframes for 'shimmer' */
