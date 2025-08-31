import React from 'react'
import { useTutorial } from '@/contexts/TutorialContext'
import BloomieIcon from '@/components/BloomieMascot'
import { useLanguage } from '@/contexts/LanguageContext'

function getRect(selector: string): DOMRect | null {
  try {
    const list = Array.from(document.querySelectorAll(selector)) as HTMLElement[]
    if (!list.length) return null
    // Prefer visible elements
    const visible = list
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.width > 0 && r.height > 0)
    if (!visible.length) return null
    const vw = typeof window !== 'undefined' ? window.innerWidth : 0
    const vh = typeof window !== 'undefined' ? window.innerHeight : 0
    const isMobile = vw <= 480
    // Heuristic: on mobile prefer items closest to the bottom nav; otherwise take first
    const pick = isMobile
      ? visible.sort((a, b) => (b.r.top - a.r.top))[0]
      : visible[0]
    try {
      // Ensure target is scrolled into view before measuring
      pick.el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' as any })
    } catch {}
    const rr = pick.el.getBoundingClientRect()
    return rr as DOMRect
  } catch {
    return null
  }
}

export default function TutorialOverlay() {
  const { state, next, prev, stop } = useTutorial()
  const { active, index, steps } = state
  const { t } = useLanguage()
  // refs/effects must be declared before any conditional return to keep hook order stable
  const tipRef = React.useRef<HTMLDivElement | null>(null)
  const touchStart = React.useRef<{ x: number; y: number; t: number } | null>(null)
  React.useEffect(() => {
    if (!active) return
    const el = tipRef.current
    if (!el) return
    const focusables = el.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    ;(focusables[0] || el).focus()
  }, [active, index])

  const [rect, setRect] = React.useState<DOMRect | null>(null)

  React.useEffect(() => {
    if (!active) return
    const step = steps[index]
    if (!step) return

    let cancelled = false
    const measure = () => {
      if (cancelled) return
      setRect(getRect(step.selector))
    }

    if (step.openHamburger) {
      try {
        const open = document.getElementById('mobile-menu')
        if (!open) {
          const btn = document.querySelector('[data-tour-id="hamburger"]') as HTMLElement | null
          btn?.click()
        }
      } catch {}
      const id = setTimeout(measure, 300)
      return () => { cancelled = true; clearTimeout(id) }
    }

    measure()
    return () => { cancelled = true }
  }, [active, index, steps])

  if (!active) return null

  // safe defaults
  const vw = typeof window !== 'undefined' ? window.innerWidth : 0
  const vh = typeof window !== 'undefined' ? window.innerHeight : 0
  const r = rect || new DOMRect(vw * 0.5 - 120, vh * 0.4, 240, 80)
  const bottomNavHeight = 64 // height of mobile nav bar (h-16)

  const pad = 8
  const top = Math.max(0, r.top - pad)
  const left = Math.max(0, r.left - pad)
  const width = Math.min(vw - left, r.width + pad * 2)
  const height = Math.min(vh - top, r.height + pad * 2)

  const step = steps[index]
  const tr = (key?: string, fallback?: string) => {
    if (!key) return fallback || ''
    const res = t(key)
    return res === key ? (fallback || '') : res
  }

  // Position tooltip below or above the spotlight depending on space
  const spaceBelow = vh - (top + height)
  const isMobile = vw <= 480
  const tooltipWidth = Math.min(isMobile ? 300 : 360, vw - 24)
  const tooltipLeft = Math.min(Math.max(12, left + width / 2 - tooltipWidth / 2), vw - tooltipWidth - 12)
  const threshold = isMobile ? 100 : 140
  const tooltipTop = spaceBelow > threshold ? (top + height + 12) : Math.max(12, top - (isMobile ? 100 : 120))

  const below = spaceBelow > threshold
  const centerX = left + width / 2
  const useBottomSheet = isMobile && !below && top < 100

  const onTouchStart = (e: React.TouchEvent) => {
    const t0 = e.touches[0]
    touchStart.current = { x: t0.clientX, y: t0.clientY, t: Date.now() }
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    const s = touchStart.current
    touchStart.current = null
    if (!s) return
    const t1 = e.changedTouches[0]
    const dx = t1.clientX - s.x
    const dy = t1.clientY - s.y
    const dt = Date.now() - s.t
    if (dt < 600 && Math.abs(dx) > 40 && Math.abs(dy) < 60) {
      if (dx < 0) next(); else prev();
    }
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); stop(); return }
    if (e.key !== 'Tab') return
    const el = tipRef.current
    if (!el) return
    const focusables = Array.from(
      el.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
    ).filter((x) => !x.hasAttribute('disabled'))
    if (focusables.length === 0) { e.preventDefault(); el.focus(); return }
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    const activeEl = document.activeElement as HTMLElement | null
    if (e.shiftKey) {
      if (activeEl === first || !el.contains(activeEl)) { e.preventDefault(); last.focus() }
    } else {
      if (activeEl === last) { e.preventDefault(); first.focus() }
    }
  }

  return (
    <div className="fixed inset-0 z-[1000]" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <style>{`
        @keyframes bloomie-sheet { from { transform: translateY(12px); opacity: .96 } to { transform: translateY(0); opacity: 1 } }
      `}</style>
      {/* Auto-open hamburger for steps that need the menu (mobile only) */}
      {/* Dimmer with a rectangular hole using 4 slices */}
      <div className="pointer-events-auto fixed inset-0" onClick={next}>
        {/* top slice */}
        <div className="absolute left-0 right-0 bg-black/50" style={{ top: 0, height: top }} />
        {/* bottom slice */}
        <div className="absolute left-0 right-0 bg-black/50" style={{ top: top + height, bottom: 0 }} />
        {/* left slice */}
        <div className="absolute bg-black/50" style={{ top, left: 0, width: left, height }} />
        {/* right slice */}
        <div className="absolute bg-black/50" style={{ top, left: left + width, right: 0, height }} />
      </div>
      {/* Highlight border */}
      <div
        className="fixed rounded-lg ring-2 ring-primary ring-offset-2 ring-offset-transparent pointer-events-none transition-all duration-200"
        style={{ top, left, width, height }}
      />
      {/* Tooltip */}
      <div
        ref={tipRef}
        className={`fixed bg-popover text-popover-foreground border border-border rounded-md shadow-lg p-3 focus:outline-none ${useBottomSheet ? 'left-3 right-3 animate-[bloomie-sheet_180ms_ease-out]' : ''} relative`}
        style={
          useBottomSheet
            ? { bottom: `calc(env(safe-area-inset-bottom, 0px) + ${bottomNavHeight + 12}px)` }
            : { top: tooltipTop, left: tooltipLeft, width: tooltipWidth, paddingBottom: below ? 'calc(env(safe-area-inset-bottom, 0px) + 12px)' : undefined }
        }
        role="dialog"
        aria-labelledby="edubloom-tour-title"
        aria-modal="true"
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-2 mb-1">
          <BloomieIcon size={22} animated />
          <div id="edubloom-tour-title" className="font-semibold">{tr(step.titleKey, step.title)}</div>
        </div>
        {!useBottomSheet && (
          <div
            className="pointer-events-none absolute"
            style={{
              left: Math.max(14, Math.min(centerX - tooltipLeft, tooltipWidth - 14)) - 8,
              top: below ? -8 : undefined,
              bottom: below ? undefined : -8,
              width: 0,
              height: 0,
              borderLeft: '8px solid transparent',
              borderRight: '8px solid transparent',
              borderTop: below ? '8px solid var(--popover)' : undefined,
              borderBottom: !below ? '8px solid var(--popover)' : undefined,
            }}
          />
        )}
        <div className="text-sm text-muted-foreground mb-3 whitespace-pre-line">{tr(step.descriptionKey, step.description)}</div>
        <div className="flex items-center justify-between">
          <button
            className="text-xs px-2 py-1 rounded-md border border-border hover:bg-muted"
            onClick={prev}
          >
            {t('back') || 'Back'}
          </button>
          <div className="text-xs text-muted-foreground">{index + 1} / {steps.length}</div>
          <div className="flex items-center gap-2">
            <button
              className="text-xs px-2 py-1 rounded-md border border-border hover:bg-muted"
              onClick={stop}
            >
              {t('skip') || 'Skip'}
            </button>
            <button
              className="text-xs px-3 py-1 rounded-md bg-primary text-primary-foreground hover:opacity-90"
              onClick={next}
            >
              {index + 1 >= steps.length ? (t('finish') || 'Finish') : (t('next') || 'Next')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

