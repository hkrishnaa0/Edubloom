import React from 'react'
import { useLanguage } from '@/contexts/LanguageContext'

export default function About() {
  const { t } = useLanguage()

  return (
    <main className="p-4 sm:p-6 max-w-3xl mx-auto space-y-8">
      <header className="space-y-3">
        <h1 className="text-2xl font-bold">{t('about')}</h1>
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-3 py-1 text-sm">
          <span>{t('socialInitiative')}</span>
          <span className="opacity-70">{t('byStudentsOfGrdScib')}</span>
        </div>
        <p className="text-muted-foreground">{t('aboutSubtitle')}</p>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t('ourMission')}</h2>
        <p className="leading-7 text-foreground/90">
          {t('aboutBody')}
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{t('teamCredits')}</h2>
        <div className="grid sm:grid-cols-2 gap-6">
          <div>
            <h3 className="font-medium mb-2">{t('boardMembers')}</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Nandhana Sunil</li>
              <li>Aswin S.</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium mb-2">{t('theTeam')}</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>Joel</li>
              <li>Vishnu</li>
              <li>Harshan</li>
              <li>Harikrishna</li>
            </ul>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">{t('thankYouForSupport')}</p>
      </section>
    </main>
  )
}
