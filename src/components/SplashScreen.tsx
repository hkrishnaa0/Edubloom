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
      <div className="flex flex-col items-center gap-7 p-8">
        <div className="relative">
          <div className="absolute -inset-6 rounded-full bg-gradient-to-tr from-primary/20 via-secondary/20 to-accent/20 blur-2xl animate-pulse" aria-hidden />
          <img
            src={src}
            alt="App logo"
            onError={() => setSrc('/logo.jpg')}
            className="relative h-20 md:h-24 w-auto object-contain rounded-md shadow-sm"
          />
        </div>
        <div className="w-56 h-2 rounded-full bg-muted overflow-hidden" role="progressbar" aria-label="Loading">
          <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-primary/60 via-secondary/60 to-accent/60 animate-[shimmer_1.2s_ease_infinite]" />
        </div>
        <div className="text-sm md:text-base text-muted-foreground">{language === 'ta' ? 'உங்கள் பணிமனையைத் தயாராக்குகிறோம்…' : 'Preparing your workspace…'}</div>
      </div>
    </div>
  )
}

