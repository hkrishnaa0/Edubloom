import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Home, Users, Megaphone, User, Image } from 'lucide-react'
import BloomieIcon from '@/components/BloomieMascot'
import { startBloomieTour } from '@/lib/mascot'
import { useAuth } from '@/contexts/AuthContext'
import { routes, Role } from '@/routes'
import { useLanguage } from '@/contexts/LanguageContext'
import { useMobile } from '@/hooks/use-mobile'

type Item = {
  key: 'dashboard' | 'students' | 'updates' | 'gallery' | 'assistant'
  label: string
  icon: React.ElementType
  to: string
}

export default function MobileNavBar({ onAssistantClick }: { onAssistantClick?: () => void }) {
  const { user } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const location = useLocation()
  const { isMobile, isTablet } = useMobile()

  if (!user || (!isMobile && !isTablet)) return null

  const role = user.role as Role

  const studentPath =
    role === 'parent'
      ? routes.parent.childActivities!
      : routes[role].students || routes[role].dashboard

  const noticesPath = routes[role].notices
  const eventsPath = routes[role].events

  const items: Item[] = [
    { key: 'dashboard', label: t('dashboard'), icon: Home, to: routes[role].dashboard },
    {
      key: 'students',
      label: role === 'parent' ? t('child') : t('students'),
      icon: role === 'parent' ? User : Users,
      to: studentPath,
    },
    { key: 'assistant', label: (t('assistant') as any) || 'Bloomie', icon: BloomieIcon as any, to: '#' },
    { key: 'updates', label: t('notices'), icon: Megaphone, to: noticesPath },
    { key: 'gallery', label: t('gallery'), icon: Image, to: routes[role].gallery },
  ]

  const isActive = (item: Item) => {
    const p = location.pathname
    if (item.key === 'updates') {
      return p.startsWith(noticesPath) || p.startsWith(eventsPath)
    }
    if (item.key === 'gallery') {
      return p.startsWith(routes[role].gallery)
    }
    if (item.key === 'students') {
      return p.startsWith(studentPath)
    }
    return p.startsWith(item.to)
  }

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card border-t border-border h-16">
      <div className="grid grid-cols-5 h-full">
        {items.map(({ key, label, icon: Icon, to }) => {
          const active = isActive({ key, label, icon: Icon, to })
          return (
            <button
              key={key}
              onClick={() => {
                if (key === 'assistant') { onAssistantClick?.(); return }
                navigate(to)
              }}
              onContextMenu={(e) => { if (key === 'assistant') { e.preventDefault(); startBloomieTour((user?.role as any) || 'parent'); } }}
              onDoubleClick={() => { if (key === 'assistant') startBloomieTour((user?.role as any) || 'parent') }}
              className={`relative flex flex-col items-center justify-center h-full py-1 gap-1 text-xs rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                active ? 'text-primary ring-2 ring-primary/30 bg-accent/30' : 'text-muted-foreground'
              }`}
              aria-label={label}
              aria-current={active ? 'page' : undefined}
              role="link"
              title={label}
              data-tour-id={
                key === 'assistant' ? 'assistant-trigger-mobile' :
                key === 'updates' ? 'nav-notices' :
                key === 'gallery' ? 'nav-gallery' :
                key === 'students' ? (role === 'parent' ? 'nav-childActivities' : 'nav-students') :
                key === 'dashboard' ? 'nav-dashboard' : undefined
              }
            >
              {key === 'assistant' ? (
                <Icon size={24} />
              ) : (
                <Icon className="h-5 w-5" />
              )}
              <span className="leading-none">{label}</span>
              {active && (
                <span
                  aria-hidden
                  className="absolute top-0 h-1 w-6 rounded-b-full bg-current"
                />
              )}
            </button>
          )
        })}
      </div>
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  )
}

// Adapter to use the BloomieMascot in the same slot as lucide icons
// Adapter no longer needed; using BloomieIcon directly
