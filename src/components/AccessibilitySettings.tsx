import React from 'react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Accessibility, Volume2 } from 'lucide-react'
import { listVoices, setPreferredVoiceById, speak, getPreferredVoice } from '@/lib/tts'

type Props = {
  triggerClassName?: string
}

export default function AccessibilitySettings({ triggerClassName }: Props) {
  const { theme, setTheme } = useTheme()
  const [open, setOpen] = React.useState(false)
  const [fontScale, setFontScale] = React.useState<number>(() => {
    if (typeof document !== 'undefined') {
      const v = getComputedStyle(document.documentElement).getPropertyValue('--font-scale')
      const num = parseFloat(v) || 1
      return num
    }
    try { const saved = localStorage.getItem('edubloom_font_scale'); if (saved) return parseFloat(saved) } catch {}
    return 1
  })
  const [highContrast, setHighContrast] = React.useState<boolean>(() => {
    try { return localStorage.getItem('edubloom_high_contrast') === '1' } catch { return false }
  })
  const [ttsEnabled, setTtsEnabled] = React.useState<boolean>(() => {
    try { return localStorage.getItem('edubloom_tts_enabled') !== '0' } catch { return true }
  })
  const [voices, setVoices] = React.useState<{ id: string; name: string; lang: string }[]>([])
  const [voiceId, setVoiceId] = React.useState<string | undefined>(() => getPreferredVoice()?.id)

  React.useEffect(() => {
    listVoices().then(v => setVoices(v))
  }, [])

  const applyFontScale = (value: number) => {
    setFontScale(value)
    try { localStorage.setItem('edubloom_font_scale', String(value)) } catch {}
    if (typeof document !== 'undefined') {
      document.documentElement.style.setProperty('--font-scale', String(value))
    }
  }

  const applyHighContrast = (on: boolean) => {
    setHighContrast(on)
    try { localStorage.setItem('edubloom_high_contrast', on ? '1' : '0') } catch {}
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('high-contrast', on)
    }
  }

  const applyTtsEnabled = (on: boolean) => {
    setTtsEnabled(on)
    try { localStorage.setItem('edubloom_tts_enabled', on ? '1' : '0') } catch {}
  }

  const onChangeVoice = async (id: string) => {
    setVoiceId(id)
    await setPreferredVoiceById(id)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" className={triggerClassName} aria-label="Accessibility settings">
          <Accessibility className="h-5 w-5 mr-2" /> Accessibility
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Accessibility Settings</DialogTitle>
        </DialogHeader>

        {/* Theme */}
        <div className="space-y-2 mt-2">
          <Label className="text-sm">Theme</Label>
          <RadioGroup
            value={theme as string}
            onValueChange={(v) => setTheme(v)}
            className="grid grid-cols-2 gap-2"
          >
            <div className="flex items-center gap-2 p-2 rounded-md border border-border">
              <RadioGroupItem id="th-light" value="light" />
              <Label htmlFor="th-light">Light</Label>
            </div>
            <div className="flex items-center gap-2 p-2 rounded-md border border-border">
              <RadioGroupItem id="th-dark" value="dark" />
              <Label htmlFor="th-dark">Dark</Label>
            </div>
            <div className="flex items-center gap-2 p-2 rounded-md border border-border">
              <RadioGroupItem id="th-accessible" value="accessible" />
              <Label htmlFor="th-accessible">Accessible</Label>
            </div>
            <div className="flex items-center gap-2 p-2 rounded-md border border-border">
              <RadioGroupItem id="th-system" value="system" />
              <Label htmlFor="th-system">System</Label>
            </div>
          </RadioGroup>
        </div>

        {/* Font size */}
        <div className="space-y-3 mt-4">
          <div className="flex items-center justify-between">
            <Label className="text-sm">Font Size</Label>
            <span className="text-xs text-muted-foreground">{Math.round(fontScale * 100)}%</span>
          </div>
          <Slider
            value={[fontScale]}
            onValueChange={(v) => applyFontScale(Number(v[0]))}
            min={0.9}
            max={1.3}
            step={0.05}
          />
        </div>

        {/* Contrast */}
        <div className="flex items-center justify-between mt-4">
          <div className="space-y-0.5">
            <Label className="text-sm">High Contrast</Label>
            <div className="text-xs text-muted-foreground">Adds stronger borders and focus rings</div>
          </div>
          <Switch checked={highContrast} onCheckedChange={applyHighContrast} aria-label="Toggle high contrast" />
        </div>

        {/* TTS */}
        <div className="space-y-2 mt-4">
          <div className="flex items-center justify-between">
            <Label className="text-sm">Text-to-Speech</Label>
            <Switch checked={ttsEnabled} onCheckedChange={applyTtsEnabled} aria-label="Toggle TTS" />
          </div>
          <div className="grid grid-cols-1 gap-2 mt-2">
            <Label className="text-xs text-muted-foreground">Preferred Voice</Label>
            <Select value={voiceId} onValueChange={onChangeVoice}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Auto" />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {voices.map(v => (
                  <SelectItem key={v.id} value={v.id}>{v.name} {v.lang ? `(${v.lang})` : ''}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button type="button" variant="secondary" className="justify-center gap-2" onClick={() => speak('Hello! வணக்கம்!', 'en')}>
              <Volume2 className="h-4 w-4" /> Test Voice
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

