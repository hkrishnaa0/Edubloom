import React, { useEffect, useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'

type Person = { name: string; role?: string; photo?: string; link?: string; rollNo?: string }
type AboutData = {
  socialInitiative?: boolean
  byline?: string
  missionBody?: string
  credits?: {
    boardMembers?: Person[]
    // simple schema
    developer?: Person
    team?: Person[]
    // legacy fields for back-compat
    developers?: Person[]
  }
}

export default function AboutCredits() {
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
    return () => { cancelled = true }
  }, [])

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">{t('teamCredits')}</h1>
        <p className="text-muted-foreground">{t('teamCreditsSubtitle')}</p>
      </header>

      {loading && <p className="text-muted-foreground">{t('loading') || 'Loading...'}</p>}
      {error && <p className="text-destructive">{error}</p>}

      {data && (
        <>
          <section className="space-y-3">
            <h2 className="text-lg font-semibold">{t('boardMembers')}</h2>
            <ul className="space-y-3">
              {(data.credits?.boardMembers || []).map((p, idx) => {
                const initials = p.name.split(' ').map(n => n[0]).join('').toUpperCase()
                const roleNumber = p.rollNo || `23BCC0${String(idx + 1).padStart(2, '0')}`
                return (
                  <li key={p.name} className="list-none">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-16 w-16 rounded-xl">
                        {p.photo ? <AvatarImage src={p.photo} alt={p.name} /> : null}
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
                  </li>
                )
              })}
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">{t('theTeam')}</h2>
            {/* App Developer (from simple schema or legacy fallback) */}
            <h3 className="font-medium mb-2">{t('appDeveloper') || 'App Developer'}</h3>
            <ul className="space-y-3 mb-6">
              {(() => {
                // new schema
                let appDev: Person | undefined = data.credits?.developer
                // legacy fallback 1: specific person inside legacy developers
                if (!appDev) {
                  const legacyList = data.credits?.developers || []
                  appDev = legacyList.find(p => p.name.toLowerCase() === 'harikrishna')
                }
                // legacy fallback 2: if old team structure existed, try to infer
                // @ts-expect-error legacy structure possible at runtime
                if (!appDev && data.credits?.team?.appDeveloper) {
                  // @ts-expect-error legacy
                  appDev = data.credits?.team?.appDeveloper
                }
                if (!appDev) return null
                const initials = appDev.name.split(' ').map(n => n[0]).join('').toUpperCase()
                const roleNumber = appDev.rollNo || '—'
                return (
                  <li key={appDev.name} className="list-none">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-16 w-16 rounded-xl">
                        {appDev.photo ? <AvatarImage src={appDev.photo} alt={appDev.name} /> : null}
                        <AvatarFallback className="rounded-xl">{initials}</AvatarFallback>
                      </Avatar>
                      <div className="flex items-center gap-3 flex-wrap">
                        {appDev.link ? (
                          <a href={appDev.link} target="_blank" rel="noopener noreferrer" className="font-medium hover:underline">
                            {appDev.name}
                          </a>
                        ) : (
                          <span className="font-medium">{appDev.name}</span>
                        )}
                        <span className="text-xs text-muted-foreground font-mono">{roleNumber}</span>
                      </div>
                    </div>
                  </li>
                )
              })()}
            </ul>

            {/* Team (others) from simple schema or legacy fallback) */}
            <h3 className="font-medium mb-2">{t('team') || 'Team'}</h3>
            <ul className="space-y-3">
              {(() => {
                // new schema: team array
                const teamList = data.credits?.team
                if (teamList && teamList.length > 0) {
                  return teamList.map((p) => {
                    const initials = p.name.split(' ').map(n => n[0]).join('').toUpperCase()
                    const roleNumber = p.rollNo || '—'
                    return (
                      <li key={p.name} className="list-none">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-16 w-16 rounded-xl">
                            {p.photo ? <AvatarImage src={p.photo} alt={p.name} /> : null}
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
                      </li>
                    )
                  })
                }
                // legacy fallback: derive from developers list excluding app developer
                const legacyDevs = data.credits?.developers || []
                // try to also support legacy team.developers array
                // @ts-expect-error legacy structure possible at runtime
                const legacyTeamDevelopers = data.credits?.team?.developers || []
                const combined: Person[] = (legacyTeamDevelopers.length ? legacyTeamDevelopers : legacyDevs)
                return combined
                  .filter(p => (data.credits?.developer ? p.name !== data.credits?.developer?.name : p.name.toLowerCase() !== 'harikrishna'))
                  .map((p, idx) => {
                    const initials = p.name.split(' ').map(n => n[0]).join('').toUpperCase()
                    const roleNumber = p.rollNo || `23BCC0${String(idx + 1).padStart(2, '0')}`
                    return (
                      <li key={p.name} className="list-none">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-16 w-16 rounded-xl">
                            {p.photo ? <AvatarImage src={p.photo} alt={p.name} /> : null}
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
                      </li>
                    )
                  })
              })()}
            </ul>
          </section>

          <footer className="text-sm text-muted-foreground">
            <p>{t('thankYouForSupport')}</p>
          </footer>
        </>
      )}
    </div>
  )
}
