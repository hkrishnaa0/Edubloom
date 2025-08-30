import React, { useEffect, useState } from 'react'
import { WifiOff } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'

export default function SplashScreen() {
  const { language } = useLanguage()
  const [src, setSrc] = useState('/logo.png')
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
    <div className="min-h-screen w-full bg-background text-foreground flex items-center justify-center">
      {online === false && (
        <div className="fixed top-2 left-1/2 -translate-x-1/2 z-50">
          <div className="flex items-center gap-2 bg-amber-100 text-amber-900 border border-amber-200 rounded-md px-3 py-2 shadow-sm">
            <WifiOff className="h-4 w-4" />
            <span className="text-sm font-medium">{offlineMsg}</span>
          </div>
        </div>
      )}
      <div className="flex flex-col items-center gap-6 p-8">
        <div className="relative">
          <img
            src={src}
            alt="App logo"
            onError={() => setSrc('/logo.jpg')}
            className="h-20 md:h-24 w-auto object-contain rounded-md shadow-sm"
          />
          <span className="absolute -inset-2 rounded-xl bg-primary/20 blur-lg" aria-hidden />
        </div>
        <div className="flex items-center gap-3">
          <div className="h-3 w-3 rounded-full bg-secondary animate-ping" aria-hidden />
          <p className="text-sm md:text-base text-muted-foreground">Loading your workspace…</p>
        </div>
      </div>
    </div>
  )
}

