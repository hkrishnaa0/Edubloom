import React, { useState } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import aboutData from '@/data/about'
import { Button, IconButton } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'
import { startBloomieTour, getStepsForRole } from '@/lib/mascot'
import { BookOpen } from 'lucide-react'

type Person = { name: string; role?: string; photo?: string; link?: string; rollNo?: string }
type AboutData = {
  socialInitiative?: boolean
  byline?: string
  bylineTa?: string
  missionBody?: string
  credits?: {
    boardMembers?: Person[]
    // simple schema
    developer?: Person
    team?: Person[]
    // legacy fallback
    developers?: Person[]
  }
}

export default function About() {
  const { t, language } = useLanguage()
  const [data, setData] = useState<AboutData | null>(aboutData)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <header className="space-y-3">
        <h1 className="text-2xl font-bold">{t('about')}</h1>
        <div className="inline-flex items-center rounded-full bg-primary/10 text-primary px-3 py-1 text-sm">
          {(() => {
            const displayByline = (language === 'ta' ? aboutData.bylineTa : aboutData.byline) || aboutData.byline
            return <span>{displayByline}</span>
          })()}
        </div>
        <p className="text-muted-foreground">{t('aboutSubtitle')}</p>
        <div className="pt-2">
          <IconButton
            onClick={() => startBloomieTour(getStepsForRole((user?.role as any) || 'parent'))}
            title={t('takeATour') || 'Take a Tour'}
            aria-label={t('takeATour') || 'Take a Tour'}
          >
            <BookOpen className="h-5 w-5" />
          </IconButton>
        </div>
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

          {/* Board Members Section */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">{t('boardMembers')}</h2>
            <div className="grid grid-cols-2 gap-4">
              {(data.credits?.boardMembers || []).map((p, idx) => {
                const initials = p.name.split(' ').map(n => n[0]).join('').toUpperCase()
                return (
                  <div key={p.name} className="flex flex-col items-center gap-4">
                    <Avatar className="h-36 w-32 rounded-xl">
                      {p.photo ? (
                        <AvatarImage src={p.photo} alt={p.name} />
                      ) : null}
                      <AvatarFallback className="rounded-xl text-2xl">{initials}</AvatarFallback>
                    </Avatar>
                    <div className="text-center space-y-2">
                      {p.link ? (
                        <a href={p.link} target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline block text-base">
                          {p.name}
                        </a>
                      ) : (
                        <span className="font-semibold block text-base">{p.name}</span>
                      )}
                      <p className="text-sm text-muted-foreground">{p.rollNo || p.role}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* The Team Section */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">{t('theTeam')}</h2>
            <div className="grid grid-cols-2 gap-4">
              {(() => {
                // new schema preferred
                const team = data.credits?.team
                if (team && team.length) {
                  return team.map((p) => {
                    const initials = p.name.split(' ').map(n => n[0]).join('').toUpperCase()
                    return (
                      <div key={p.name} className="flex flex-col items-center gap-4">
                        <Avatar className="h-36 w-32 rounded-xl">
                          {p.photo ? (
                            <AvatarImage src={p.photo} alt={p.name} />
                          ) : null}
                          <AvatarFallback className="rounded-xl text-2xl">{initials}</AvatarFallback>
                        </Avatar>
                        <div className="text-center space-y-2">
                          {p.link ? (
                            <a href={p.link} target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline block text-base">
                              {p.name}
                            </a>
                          ) : (
                            <span className="font-semibold block text-base">{p.name}</span>
                          )}
                          <p className="text-sm text-muted-foreground">{p.rollNo || p.role}</p>
                        </div>
                      </div>
                    )
                  })
                }
                // legacy fallback
                return (data.credits?.developers || [])
                  .filter(p => p.name.toLowerCase() !== 'harikrishna')
                  .map((p) => {
                    const initials = p.name.split(' ').map(n => n[0]).join('').toUpperCase()
                    return (
                      <div key={p.name} className="flex flex-col items-center gap-4">
                        <Avatar className="h-36 w-32 rounded-xl">
                          {p.photo ? (
                            <AvatarImage src={p.photo} alt={p.name} />
                          ) : null}
                          <AvatarFallback className="rounded-xl text-2xl">{initials}</AvatarFallback>
                        </Avatar>
                        <div className="text-center space-y-2">
                          {p.link ? (
                            <a href={p.link} target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline block text-base">
                              {p.name}
                            </a>
                          ) : (
                            <span className="font-semibold block text-base">{p.name}</span>
                          )}
                          <p className="text-sm text-muted-foreground">{p.rollNo || p.role}</p>
                        </div>
                      </div>
                    )
                  })
              })()}
            </div>
          </section>

          {/* App Developer Section */}
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">{t('appDeveloper') || 'App Developer'}</h2>
            <div className="grid grid-cols-2 gap-4">
              {(() => {
                // new schema
                let appDev: Person | undefined = data.credits?.developer
                // legacy fallback
                if (!appDev) {
                  const list = (data.credits?.developers || [])
                  appDev = list.find(p => p.name.toLowerCase() === 'harikrishna')
                }
                if (!appDev) return null
                const initials = appDev.name.split(' ').map(n => n[0]).join('').toUpperCase()
                return (
                  <div key={appDev.name} className="flex flex-col items-center gap-4">
                    <Avatar className="h-36 w-32 rounded-xl">
                      {appDev.photo ? (
                        <AvatarImage src={appDev.photo} alt={appDev.name} />
                      ) : null}
                      <AvatarFallback className="rounded-xl text-2xl">{initials}</AvatarFallback>
                    </Avatar>
                    <div className="text-center space-y-2">
                      {appDev.link ? (
                        <a href={appDev.link} target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline block text-base">
                          {appDev.name}
                        </a>
                      ) : (
                        <span className="font-semibold block text-base">{appDev.name}</span>
                      )}
                      <p className="text-sm text-muted-foreground">{appDev.rollNo || appDev.role}</p>
                    </div>
                  </div>
                )
              })()}
            </div>
          </section>

          <section className="space-y-3">
            <p className="text-sm text-muted-foreground">{t('thankYouForSupport')}</p>
          </section>
        </>
      )}
    </div>
  )
}
