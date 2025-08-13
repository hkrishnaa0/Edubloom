import React from 'react'
import { useLanguage } from '@/contexts/LanguageContext'

export default function AboutCredits() {
  const { t } = useLanguage()

  return (
    <main className="p-4 sm:p-6 max-w-3xl mx-auto space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">{t('teamCredits')}</h1>
        <p className="text-muted-foreground">{t('teamCreditsSubtitle')}</p>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t('boardMembers')}</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>Nandhana Sunil</li>
          <li>Aswin S.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t('theTeam')}</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>Joel</li>
          <li>Vishnu</li>
          <li>Harshan</li>
          <li>Harikrishna</li>
        </ul>
      </section>

      <footer className="text-sm text-muted-foreground">
        <p>{t('thankYouForSupport')}</p>
      </footer>
    </main>
  )
}
