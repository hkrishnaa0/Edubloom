import React, { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useTheme } from 'next-themes'
import { listVoices, setPreferredVoiceById, getPreferredVoice, type TTSVoice } from '@/lib/tts'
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
            <div className="flex gap-2">
              <button onClick={() => setTheme('light')} className={`px-3 py-1 rounded border ${theme==='light'?'bg-primary text-primary-foreground':''}`}>Light</button>
              <button onClick={() => setTheme('dark')} className={`px-3 py-1 rounded border ${theme==='dark'?'bg-primary text-primary-foreground':''}`}>Dark</button>
              <button onClick={() => setTheme('system')} className={`px-3 py-1 rounded border ${theme==='system'?'bg-primary text-primary-foreground':''}`}>System</button>
            </div>
          </div>
          <div className="p-4 border rounded-md bg-card space-y-2">
            <Label>Voice Output</Label>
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
          </div>
        </div>
      </section>

      {/* About link removed as page now accessible via navigation */}
    </div>
  )
}
