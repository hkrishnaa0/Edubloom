import React from 'react'

export type TourStep = {
  id: string
  selector: string // CSS selector; first match used
  title?: string
  description?: string
  // Optional i18n keys. If provided, UI will translate via LanguageContext.
  titleKey?: string
  descriptionKey?: string
  // Mobile helpers
  openHamburger?: boolean
}

type TutorialState = {
  active: boolean
  index: number
  steps: TourStep[]
}

type TutorialAPI = {
  state: TutorialState
  start: (steps: TourStep[]) => void
  stop: () => void
  next: () => void
  prev: () => void
}

const TutorialCtx = React.createContext<TutorialAPI | null>(null)

export function TutorialProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<TutorialState>({ active: false, index: 0, steps: [] })

  const start = React.useCallback((steps: TourStep[]) => {
    if (!Array.isArray(steps) || steps.length === 0) return
    setState({ active: true, index: 0, steps })
    try { localStorage.setItem('edubloom_tour_seen', '1') } catch {}
  }, [])

  const stop = React.useCallback(() => setState((s) => ({ ...s, active: false })), [])

  const next = React.useCallback(() => {
    setState((s) => {
      const idx = s.index + 1
      if (idx >= s.steps.length) {
        try { localStorage.setItem('edubloom_tour_completed', '1') } catch {}
        return { ...s, active: false }
      }
      return { ...s, index: idx }
    })
  }, [])

  const prev = React.useCallback(() => {
    setState((s) => ({ ...s, index: Math.max(0, s.index - 1) }))
  }, [])

  // stop marks dismissed
  const _stop = stop
  const wrappedStop = React.useCallback(() => {
    try { localStorage.setItem('edubloom_tour_dismissed', '1') } catch {}
    _stop()
  }, [_stop])

  // Handle global event dispatch to start the tour without hook access
  React.useEffect(() => {
    const handler = (e: Event) => {
      const ev = e as CustomEvent<TourStep[]>
      if (Array.isArray(ev.detail)) start(ev.detail)
    }
    window.addEventListener('edubloom:startTour', handler as any)
    return () => window.removeEventListener('edubloom:startTour', handler as any)
  }, [start])

  const value: TutorialAPI = { state, start, stop: wrappedStop, next, prev }
  return <TutorialCtx.Provider value={value}>{children}</TutorialCtx.Provider>
}

export function useTutorial() {
  const ctx = React.useContext(TutorialCtx)
  if (!ctx) throw new Error('useTutorial must be used within TutorialProvider')
  return ctx
}
