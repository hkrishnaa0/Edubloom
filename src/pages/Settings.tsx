import React, { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useTheme } from 'next-themes'
import { listVoices, setPreferredVoiceById, getPreferredVoice, speak, type TTSVoice } from '@/lib/tts'
import { Switch } from '@/components/ui/switch'
import { Volume2 } from 'lucide-react'
import InstituteSettings from '@/pages/institute/Settings'
import { updateUserProfile } from '@/lib/firestoreService'

export default function Settings() {
  const { user, reloadUser } = useAuth()
  const { t, language, setLanguage } = useLanguage()
  const { theme, setTheme } = useTheme()
  const [displayName, setDisplayName] = useState(user?.name || '')
  const [saving, setSaving] = useState(false)
  const [voices, setVoices] = useState<TTSVoice[]>([])
  const [voiceId, setVoiceId] = useState<string>('')
  const [ttsEnabled, setTtsEnabled] = useState<boolean>(() => {
    try { return localStorage.getItem('edubloom_tts_enabled') !== '0' } catch { return true }
  })

  const saveProfile = async () => {
    if (!user) return
    setSaving(true)
    try {
      await updateUserProfile(user.uid, { name: displayName })
      await reloadUser()
    } finally {
      setSaving(false)
    }
  }

  React.useEffect(() => {
    let mounted = true
    const load = async () => {
      const list = await listVoices(language as any)
      if (!mounted) return
      setVoices(list)
      const pref = getPreferredVoice()
      if (pref && list.some(v => v.id === pref.id)) setVoiceId(pref.id)
      else if (list.length) setVoiceId(list[0].id)
    }
    load()
    return () => { mounted = false }
  }, [language])

  const saveVoice = async (id: string) => {
    setVoiceId(id)
    await setPreferredVoiceById(id)
  }
  const toggleTts = (on: boolean) => {
    setTtsEnabled(on)
    try { localStorage.setItem('edubloom_tts_enabled', on ? '1' : '0') } catch {}
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-2xl font-bold">{t('settings')}</h1>
        <p className="text-muted-foreground">{t('profileAndSettings')}</p>
      </div>

      {/* Profile */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">{t('profile')}</h2>
        {user?.role === 'institute' ? (
          <InstituteSettings />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="p-4 border rounded-md bg-card space-y-2">
              <Label htmlFor="displayName">{t('name')}</Label>
              <Input id="displayName" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
              <div className="text-sm text-muted-foreground">
                {t('role')}: <span className="capitalize">{user?.role || '—'}</span>
              </div>
              <Button onClick={saveProfile} disabled={saving} className="mt-2 w-fit">
                {saving ? 'Saving…' : t('save')}
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* Preferences */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">{t('settings')}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="p-4 border rounded-md bg-card space-y-2">
            <Label>{t('languageChanged')}</Label>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="ta">தமிழ்</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="p-4 border rounded-md bg-card space-y-2">
            <Label>Theme</Label>
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => setTheme('light')} className={`px-3 py-1 rounded border ${theme==='light'?'bg-primary text-primary-foreground':''}`}>Light</button>
              <button onClick={() => setTheme('dark')} className={`px-3 py-1 rounded border ${theme==='dark'?'bg-primary text-primary-foreground':''}`}>Dark</button>
              <button onClick={() => setTheme('accessible')} className={`px-3 py-1 rounded border ${theme==='accessible'?'bg-primary text-primary-foreground':''}`}>Accessible</button>
              <button onClick={() => setTheme('system')} className={`px-3 py-1 rounded border ${theme==='system'?'bg-primary text-primary-foreground':''}`}>System</button>
            </div>
          </div>
          <div className="p-4 border rounded-md bg-card space-y-3">
            <Label>Font Size</Label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Smaller</span>
              <input
                type="range"
                min={0.9}
                max={1.3}
                step={0.05}
                defaultValue={typeof document !== 'undefined' ? parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--font-scale')) || 1 : 1}
                onChange={(e) => {
                  const v = parseFloat(e.target.value)
                  try { localStorage.setItem('edubloom_font_scale', String(v)) } catch {}
                  document.documentElement.style.setProperty('--font-scale', String(v))
                }}
                aria-label="Font size"
              />
              <span className="text-sm text-muted-foreground">Larger</span>
            </div>
            <div className="flex items-center justify-between">
              <Label>High Contrast</Label>
              <button
                className="px-3 py-1 rounded border"
                onClick={() => {
                  const on = !document.documentElement.classList.contains('high-contrast')
                  document.documentElement.classList.toggle('high-contrast', on)
                  try { localStorage.setItem('edubloom_high_contrast', on ? '1' : '0') } catch {}
                }}
              >
                Toggle
              </button>
            </div>
          </div>
          <div className="p-4 border rounded-md bg-card space-y-3">
            <Label>Voice Output</Label>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Enable Text-to-Speech</span>
              <Switch checked={ttsEnabled} onCheckedChange={toggleTts} />
            </div>
            <div className="grid gap-2">
              <Select value={voiceId} onValueChange={saveVoice}>
                <SelectTrigger className="w-64">
                  <SelectValue placeholder="Select voice" />
                </SelectTrigger>
                <SelectContent>
                  {voices.map(v => (
                    <SelectItem key={v.id} value={v.id}>{v.name} <span className="text-xs text-muted-foreground">({v.lang || v.source})</span></SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button type="button" variant="secondary" className="w-fit gap-2" onClick={() => speak('Hello! வணக்கம்!', 'en')}>
                <Volume2 className="h-4 w-4" /> Test Voice
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* About link removed as page now accessible via navigation */}
    </div>
  )
}
