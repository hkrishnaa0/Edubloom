import React from 'react'
import { Spinner } from '@/components/ui/spinner'
import { useLanguage } from '@/contexts/LanguageContext'

export const LoadingScreen: React.FC<{ label?: string }>
  = ({ label }) => {
  const { t } = useLanguage()
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center gap-4 bg-background text-foreground p-6">
      {/* App mark / wordmark could go here if you have it as an asset */}
      <div className="text-center">
        <div className="text-2xl font-semibold tracking-tight">Edubloom</div>
        <div className="text-sm text-muted-foreground mt-1">{t('loading')}</div>
      </div>
      <Spinner size="lg" label={label ?? ''} />
    </div>
  )
}

export default LoadingScreen
