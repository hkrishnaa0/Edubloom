import React, { useEffect, useState } from 'react'
import { Spinner } from '@/components/ui/spinner'
import { useLanguage } from '@/contexts/LanguageContext'
import { WifiOff } from 'lucide-react'

export const LoadingScreen: React.FC<{ label?: string }>
  = ({ label }) => {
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
      <div className="text-center space-y-3">
        <div className="flex justify-center">
          <img
            src="/logo.png"
            alt="App Logo"
            onError={(e) => {
              const target = e.target as HTMLImageElement
              target.onerror = null
              target.src = '/logo.jpg'
            }}
            className="h-16 md:h-20 w-auto object-contain"
          />
        </div>
        <div>
          <div className="text-2xl font-semibold tracking-tight">Edubloom</div>
          <div className="text-sm text-muted-foreground mt-1">{t('loading')}</div>
        </div>
      </div>
      <Spinner size="lg" label={label ?? ''} />
    </div>
  )
}

export default LoadingScreen
