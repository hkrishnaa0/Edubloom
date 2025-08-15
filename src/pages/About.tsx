import React, { useEffect, useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'

type Person = { name: string; role?: string; photo?: string; link?: string }
type AboutData = {
  socialInitiative?: boolean
  byline?: string
  missionBody?: string
  credits?: {
    boardMembers?: Person[]
    developers?: Person[]
  }
}

export default function About() {
  const { t } = useLanguage()
  const [data, setData] = useState<AboutData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const res = await fetch('/about.json', { cache: 'no-cache' })
        if (!res.ok) throw new Error(`Failed to load about.json: ${res.status}`)
        const json: AboutData = await res.json()
        if (!cancelled) setData(json)
      } catch (e: any) {
        if (!cancelled) setError(e?.message || 'Failed to load')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <header className="space-y-3">
        <h1 className="text-2xl font-bold">{t('about')}</h1>
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-3 py-1 text-sm">
          <span>{t('socialInitiative')}</span>
          <span className="opacity-70">{t('byStudentsOfGrdScib')}</span>
        </div>
        <p className="text-muted-foreground">{t('aboutSubtitle')}</p>
      </header>

      {loading && <p className="text-muted-foreground">{t('loading') || 'Loading...'}</p>}
      {error && <p className="text-destructive">{error}</p>}

      {data && (
        <>
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">{t('ourMission')}</h2>
            <p className="leading-7 text-foreground/90">
              {data.missionBody || t('aboutBody')}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">{t('teamCredits')}</h2>
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium mb-2">{t('boardMembers')}</h3>
                <ul className="space-y-3">
                  {(data.credits?.boardMembers || []).map((p, idx) => {
                    const initials = p.name.split(' ').map(n => n[0]).join('').toUpperCase()
                    const content = (
                      <div className="flex items-center gap-3">
                        <Avatar className="h-16 w-16 rounded-xl">
                          {p.photo ? (
                            <AvatarImage src={p.photo} alt={p.name} />
                          ) : null}
                          <AvatarFallback className="rounded-xl">{initials}</AvatarFallback>
                        </Avatar>
                        <div className="flex items-center gap-3 flex-wrap">
                          {p.link ? (
                            <a href={p.link} target="_blank" rel="noopener noreferrer" className="font-medium hover:underline">
                              {p.name}
                            </a>
                          ) : (
                            <span className="font-medium">{p.name}</span>
                          )}
                          <span className="text-xs text-muted-foreground font-mono">{`23BCC0${String(idx + 1).padStart(2,'0')}`}</span>
                        </div>
                      </div>
                    )
                    return (
                      <li key={p.name} className="list-none">
                        {content}
                      </li>
                    )
                  })}
                </ul>
              </div>
              <div>
                {/* Other Developers */}
                <h3 className="font-medium mb-2">{t('theTeam')}</h3>
                <ul className="space-y-3 mb-6">
                  {(data.credits?.developers || [])
                    .filter(p => p.name.toLowerCase() !== 'harikrishna')
                    .map((p, idx) => {
                    const initials = p.name.split(' ').map(n => n[0]).join('').toUpperCase()
                    const roleNumber = `23BCC0${String(idx + 1).padStart(2, '0')}`
                    const content = (
                      <div className="flex items-center gap-3">
                        <Avatar className="h-16 w-16 rounded-xl">
                          {p.photo ? (
                            <AvatarImage src={p.photo} alt={p.name} />
                          ) : null}
                          <AvatarFallback className="rounded-xl">{initials}</AvatarFallback>
                        </Avatar>
                        <div className="flex items-center gap-3 flex-wrap">
                          {p.link ? (
                            <a href={p.link} target="_blank" rel="noopener noreferrer" className="font-medium hover:underline">
                              {p.name}
                            </a>
                          ) : (
                            <span className="font-medium">{p.name}</span>
                          )}
                          <span className="text-xs text-muted-foreground font-mono">{roleNumber}</span>
                        </div>
                      </div>
                    )
                    return (
                      <li key={p.name} className="list-none">
                        {content}
                      </li>
                    )
                  })}
                </ul>

                {/* App Developer (HariKrishna) last */}
                <h3 className="font-medium mb-2">{t('appDeveloper') || 'App Developer'}</h3>
                <ul className="space-y-3">
                  {(() => {
                    const list = (data.credits?.developers || [])
                    const hari = list.find(p => p.name.toLowerCase() === 'harikrishna')
                    if (!hari) return null
                    const initials = hari.name.split(' ').map(n => n[0]).join('').toUpperCase()
                    const roleNumber = `24BCC0${'01'}`
                    return (
                      <li key={hari.name} className="list-none">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-16 w-16 rounded-xl">
                            {hari.photo ? (
                              <AvatarImage src={hari.photo} alt={hari.name} />
                            ) : null}
                            <AvatarFallback className="rounded-xl">{initials}</AvatarFallback>
                          </Avatar>
                          <div className="flex items-center gap-3 flex-wrap">
                            {hari.link ? (
                              <a href={hari.link} target="_blank" rel="noopener noreferrer" className="font-medium hover:underline">
                                {hari.name}
                              </a>
                            ) : (
                              <span className="font-medium">{hari.name}</span>
                            )}
                            <span className="text-xs text-muted-foreground font-mono">{roleNumber}</span>
                          </div>
                        </div>
                      </li>
                    )
                  })()}
                </ul>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">{t('thankYouForSupport')}</p>
          </section>
        </>
      )}
    </div>
  )
}
