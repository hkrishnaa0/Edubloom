import React from 'react'
import { Capacitor, registerPlugin } from '@capacitor/core'
import { toast } from '@/hooks/use-toast'
import { Mic, MicOff, Send, Loader2, ChevronLeft, ChevronRight, SquarePen } from 'lucide-react'
import BloomieIcon from '@/components/BloomieMascot'
import { useMobile } from '@/hooks/use-mobile'
import { Button, IconButton } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { speakAsync } from '@/lib/tts'
import { useAuth } from '@/contexts/AuthContext'
import type { Notice } from '@/lib/types'
import { useLanguage } from '@/contexts/LanguageContext'
import NoticeCard from '@/components/NoticeCard'
import { useNavigate } from 'react-router-dom'
import { routes } from '@/routes'
import { createAssistant, isGeminiConfigured } from '@/lib/assistant'
import { loadUiMessages, saveUiMessages, clearUiMessages, clearHistory } from '@/lib/assistantMemory'
import GalleryLightbox from '@/components/GalleryLightbox'
import type { GalleryItem } from '@/types/gallery'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { requestMicrophonePermission } from '@/lib/capacitorMicrophone'

// Resolve native speech plugin when running on device (no hard import needed)
let NativeSpeech: any | null = null
function getNativeSpeechPluginSync() {
  if (!Capacitor.isNativePlatform()) return null
  if (NativeSpeech) return NativeSpeech
  try {
    // Creates a proxy that talks to native if available
    NativeSpeech = registerPlugin<any>('SpeechRecognition')
    return NativeSpeech
  } catch {
    return null
  }
}

type AssistantContent = { images?: string[]; videos?: string[]; notices?: Notice[] }
type ChatMsg = { id: string; role: 'user' | 'assistant'; text?: string; content?: AssistantContent }

function useAssistantData() {
  const { user } = useAuth()
  const [messages, setMessages] = React.useState<ChatMsg[]>([])
  const [isThinking, setIsThinking] = React.useState(false)
  const assistant = React.useMemo(() => createAssistant(user || null), [user?.uid, user?.role, user?.institutionId])
  
  React.useEffect(() => {
    const initial = loadUiMessages(user?.uid) as any
    if (Array.isArray(initial) && initial.length) setMessages(initial)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid])

  const send = async (text: string, tts = false) => {
    if (!text.trim()) return
    // Append user message first and persist
    setMessages((m) => {
      const next = [...m, { id: `${Date.now()}-u`, role: 'user', text }]
      saveUiMessages(user?.uid, next as any)
      return next
    })
    setIsThinking(true)
    try {
      const res = await assistant.send(text)
      const reply: ChatMsg = {
        id: `${Date.now()}-a`,
        role: 'assistant',
        text: res.text,
        content: {
          images: res.content?.images,
          videos: res.content?.videos,
          notices: res.content?.notices as Notice[] | undefined,
        },
      }
      setMessages((m) => {
        const next = [...m, reply]
        saveUiMessages(user?.uid, next as any)
        return next
      })
      return res
    } catch (e) {
      const replyText = 'Sorry, I could not fetch that right now.'
      const reply: ChatMsg = { id: `${Date.now()}-e`, role: 'assistant', text: replyText }
      setMessages((m) => {
        const next = [...m, reply]
        saveUiMessages(user?.uid, next as any)
        return next
      })
      return { text: replyText }
    } finally {
      setIsThinking(false)
    }
  }

  const reset = React.useCallback(() => {
    clearUiMessages(user?.uid)
    clearHistory(user?.uid)
    setMessages([])
    assistant.reset()
  }, [user?.uid, assistant])

  return { messages, isThinking, send, reset }
}

function mockReply(input: string): string {
  // Very simple intent-style replies just for demo UI
  const q = input.toLowerCase()
  if (q.includes('gallery')) return 'Here are the latest gallery highlights: Sports Day, Science Expo, and Art Week.'
  if (q.includes('notice') || q.includes('update')) return 'Today’s notices: PTA meeting on Friday; Bus route change for Grade 6.'
  if (q.includes('attendance')) return 'Attendance tools are available to teachers. Do you want to mark today’s session?'
  if (q.includes('profile')) return 'You can update your avatar, display name, and theme in Settings.'
  return `Got it. You said: “${input}”. I can help with gallery, notices, attendance (teachers), and profile.`
}

function ChatUI({ onSend, onClose }: { onSend: (text: string, tts: boolean) => void; onClose?: () => void }) {
  const { messages, isThinking, send, reset } = useAssistantData()
  const { t, language } = useLanguage()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [text, setText] = React.useState('')
  const [listening, setListening] = React.useState(false)
  const [voiceMode, setVoiceMode] = React.useState(false)
  const [speaking, setSpeaking] = React.useState(false)
  const recRef = React.useRef<any>(null)
  const nativeSubsRef = React.useRef<Array<{ remove: () => void }>>([])
  const nativeLastPartialAtRef = React.useRef<number>(0)
  const nativeFinalizeTimerRef = React.useRef<number | null>(null)
  const nativeLastTextRef = React.useRef<string>('')
  const nativeNoSpeechTimerRef = React.useRef<number | null>(null)
  const listRef = React.useRef<HTMLDivElement | null>(null)
  const [lightbox, setLightbox] = React.useState<{ open: boolean; media: { url: string; type: 'photo' | 'video' }[]; index: number }>({
    open: false,
    media: [],
    index: 0,
  })
  const slides = React.useMemo(() => {
    return (lightbox.media || []).map((m, i) => ({
      id: `assistant-${i}`,
      url: m.url,
      type: m.type,
      item: {
        id: `assistant-${i}`,
        title: `Media ${i + 1}`,
        description: '',
        mediaUrl: m.url,
        mediaType: m.type,
        category: 'activities',
        uploadedBy: 'Assistant',
        uploadedAt: new Date().toISOString(),
        tags: [],
        media: [{ url: m.url, type: m.type }],
      } as GalleryItem,
    }))
  }, [lightbox.media])

  React.useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [messages, isThinking])

  // Cleanup timers/listeners on unmount
  React.useEffect(() => {
    return () => {
      try { recRef.current?.stop?.() } catch {}
      nativeSubsRef.current.forEach((s) => { try { s.remove() } catch {} })
      nativeSubsRef.current = []
      if (nativeFinalizeTimerRef.current) { clearTimeout(nativeFinalizeTimerRef.current); nativeFinalizeTimerRef.current = null }
      if (nativeNoSpeechTimerRef.current) { clearTimeout(nativeNoSpeechTimerRef.current); nativeNoSpeechTimerRef.current = null }
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const val = text
    setText('')
    // Delegate to assistant (it will append the user message and persist memory)
    const res = await send(val, false)
    if (voiceMode && res?.text) {
      try {
        // Pause mic while speaking
        if (listening) { try { recRef.current?.stop?.() } catch {}; setListening(false) }
        setSpeaking(true)
        await speakAsync(res.text)
      } finally {
        setSpeaking(false)
        if (voiceMode) startStopListening()
      }
    }
    onSend?.(val, voiceMode)
  }

  const setupRecognizer = (continuous: boolean) => {
    const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SR) return null
    const rec = new SR()
    rec.lang = language === 'ta' ? 'ta-IN' : 'en-US'
    rec.interimResults = true
    // continuous helps desktop; some browsers ignore it
    try { (rec as any).continuous = continuous } catch {}
    rec.onresult = (ev: any) => {
      let interim = ''
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const res = ev.results[i]
        if (res.isFinal) {
          const finalText = res[0]?.transcript || ''
          if (finalText.trim()) {
            setText('')
            if (!speaking && voiceMode) {
              const p = send(finalText, true)
              p.then(async (res) => {
                if (res?.text) {
                  try {
                    if (listening) { try { recRef.current?.stop?.() } catch {}; setListening(false) }
                    setSpeaking(true)
                    await speakAsync(res.text)
                  } finally {
                    setSpeaking(false)
                    if (voiceMode) startStopListening()
                  }
                }
              }).catch(() => {})
            }
          }
        } else {
          interim += res[0]?.transcript || ''
        }
      }
      // Show interim text in the input
      if (interim) setText(interim)
    }
    rec.onend = () => {
      if (voiceMode) {
        // restart for continuous one-to-one experience
        if (!speaking && continuous) { try { rec.start() } catch { setListening(false) } }
      } else {
        setListening(false)
      }
    }
    rec.onerror = () => {
      if (voiceMode) {
        if (!speaking && continuous) { try { rec.start() } catch { setListening(false) } }
      } else {
        setListening(false)
      }
    }
    return rec
  }

  async function ensureNativeReady(Plugin: any): Promise<boolean> {
    try {
      let avail = true
      try {
        const a = await Plugin.available?.()
        avail = !!(a?.available ?? a?.value ?? a)
      } catch { avail = false }
      if (!avail) return false

      let has = true
      try {
        const h = await Plugin.hasPermission?.()
        has = !!(h?.permission ?? h?.value ?? h)
      } catch { /* older plugin may not have hasPermission; request anyway */ }
      if (!has) {
        try { await Plugin.requestPermission?.() } catch {}
        try {
          const h2 = await Plugin.hasPermission?.()
          has = !!(h2?.permission ?? h2?.value ?? h2)
        } catch {}
      }
      if (!has) {
        toast({ title: 'Microphone blocked', description: 'Please allow microphone access in system settings.' })
        return false
      }
      return true
    } catch {
      return false
    }
  }

  async function addAnyListener(Plugin: any, names: string[], cb: (data: any) => void) {
    for (const n of names) {
      try {
        const sub = await Plugin.addListener?.(n, cb)
        if (sub && typeof sub.remove === 'function') return sub
      } catch {}
    }
    return { remove: () => {} }
  }

  const startStopListening = async () => {
    try {
      // Prefer native plugin on device
      const Plugin = getNativeSpeechPluginSync()
      if (Plugin) {
        const ok = await ensureNativeReady(Plugin)
        if (!ok) {
          // fall through to web
        } else {
        if (!listening) {
          // Clear old subs
          nativeSubsRef.current.forEach((s) => { try { s.remove() } catch {} })
          nativeSubsRef.current = []
          // Interim updates (try multiple event names for compatibility)
          const subPartial = await addAnyListener(Plugin, ['partialResults', 'partialResult', 'partial'], (data: any) => {
            const arr = (data?.value || data?.matches || []) as any[]
            const txt = (arr?.[0] || '').toString()
            if (txt) {
              setText(txt)
              nativeLastTextRef.current = txt
              nativeLastPartialAtRef.current = Date.now()
              if (nativeFinalizeTimerRef.current) { clearTimeout(nativeFinalizeTimerRef.current); nativeFinalizeTimerRef.current = null }
              // Fallback: if no final event arrives shortly, treat last partial as final
              nativeFinalizeTimerRef.current = window.setTimeout(async () => {
                const gap = Date.now() - nativeLastPartialAtRef.current
                if (gap < 1100) return
                const finalText = (nativeLastTextRef.current || '').trim()
                if (!finalText) return
                setText('')
                if (!speaking && voiceMode) {
                  const p = send(finalText, true)
                  p.then(async (res) => {
                    if (res?.text) {
                      try {
                        setSpeaking(true)
                        await speakAsync(res.text)
                      } finally {
                        setSpeaking(false)
                        if (voiceMode && listening) {
                          try { await Plugin.stop() } catch {}
                          try { await Plugin.start({ language: language === 'ta' ? 'ta-IN' : 'en-US', partialResults: true, maxResults: 1 }) } catch {}
                        }
                      }
                    }
                  }).catch(() => {})
                }
              }, 1200) as unknown as number
            }
          })
          // Final results
          const subResult = await addAnyListener(Plugin, ['result', 'finalResults', 'final'], async (data: any) => {
            const finalText = (data?.value?.[0] || data?.matches?.[0] || '').toString()
            if (finalText?.trim()) {
              if (nativeFinalizeTimerRef.current) { clearTimeout(nativeFinalizeTimerRef.current); nativeFinalizeTimerRef.current = null }
              setText('')
              if (!speaking && voiceMode) {
                const p = send(finalText, true)
                p.then(async (res) => {
                  if (res?.text) {
                    try {
                      setSpeaking(true)
                      await speakAsync(res.text)
                    } finally {
                      setSpeaking(false)
                      // keep continuous mode looping
                      if (voiceMode && listening) {
                        try { await Plugin.stop() } catch {}
                        try { await Plugin.start({ language: language === 'ta' ? 'ta-IN' : 'en-US', partialResults: true, maxResults: 1 }) } catch {}
                      }
                    }
                  }
                }).catch(() => {})
              }
            }
          })
          const subError = await addAnyListener(Plugin, ['error'], async () => {
            if (voiceMode) {
              try { await Plugin.stop() } catch {}
              try { await Plugin.start({ language: language === 'ta' ? 'ta-IN' : 'en-US', partialResults: true, maxResults: 1 }) } catch { setListening(false) }
            } else {
              setListening(false)
            }
          })
          nativeSubsRef.current.push(subPartial, subResult, subError)
          await Plugin.start({ language: language === 'ta' ? 'ta-IN' : 'en-US', partialResults: true, maxResults: 1 })
          // If no partials arrive soon (device quirk), fallback to popup UI once
          if (nativeNoSpeechTimerRef.current) { clearTimeout(nativeNoSpeechTimerRef.current); nativeNoSpeechTimerRef.current = null }
          const startedAt = Date.now()
          nativeNoSpeechTimerRef.current = window.setTimeout(async () => {
            if (!voiceMode || !listening) return
            // If no partial since start, try popup one-shot then resume continuous
            if (nativeLastPartialAtRef.current < startedAt) {
              try { await Plugin.stop() } catch {}
              try {
                const popupRes: any = await Plugin.start({ language: language === 'ta' ? 'ta-IN' : 'en-US', partialResults: true, maxResults: 1, popup: true })
              } catch {}
              try { await Plugin.stop() } catch {}
              try { await Plugin.start({ language: language === 'ta' ? 'ta-IN' : 'en-US', partialResults: true, maxResults: 1 }) } catch {}
            }
          }, 2500) as unknown as number
          recRef.current = { stop: async () => { try { await Plugin.stop() } catch {} } }
          setListening(true)
        } else {
          try { await Plugin.stop() } catch {}
          nativeSubsRef.current.forEach((s) => { try { s.remove() } catch {} })
          nativeSubsRef.current = []
          if (nativeFinalizeTimerRef.current) { clearTimeout(nativeFinalizeTimerRef.current); nativeFinalizeTimerRef.current = null }
          if (nativeNoSpeechTimerRef.current) { clearTimeout(nativeNoSpeechTimerRef.current); nativeNoSpeechTimerRef.current = null }
          setListening(false)
        }
        return
        }
      }

      // Web Speech fallback
      const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (!SR) {
        try { toast?.({ title: 'Voice unavailable', description: 'No native or web speech engine found on this device.' }) } catch {}
        return
      }
      try { requestMicrophonePermission() } catch {}
      if (!listening) {
        const rec = setupRecognizer(true)
        if (!rec) return
        recRef.current = rec
        rec.start()
        setListening(true)
      } else {
        recRef.current?.stop?.()
        setListening(false)
      }
    } catch {}
  }

  const toggleVoiceMode = () => {
    const next = !voiceMode
    setVoiceMode(next)
    if (next) {
      if (!listening) startStopListening()
    } else {
      try { recRef.current?.stop?.() } catch {}
      setListening(false)
    }
  }

  // One-shot mic: short tap starts a single capture that speaks the reply
  const startOneShot = async () => {
    if (speaking || listening) return
    try { requestMicrophonePermission() } catch {}

    // Prefer native plugin on device
    const Plugin = getNativeSpeechPluginSync()
    if (Plugin) {
      const ok = await ensureNativeReady(Plugin)
      if (!ok) {
        // fall through to web
      } else {
      // Clear old subs
      nativeSubsRef.current.forEach((s) => { try { s.remove() } catch {} })
      nativeSubsRef.current = []
      setListening(true)
      let handled = false
      const subResult = await addAnyListener(Plugin, ['result', 'finalResults', 'final'], async (data: any) => {
        if (handled) return
        const finalText = (data?.value?.[0] || data?.matches?.[0] || '').toString()
        if (finalText?.trim()) {
          handled = true
          try { await Plugin.stop() } catch {}
          send(finalText, false).then(async (res) => {
            try {
              if (res?.text) {
                setSpeaking(true)
                await speakAsync(res.text)
              }
            } finally {
              setSpeaking(false)
              setListening(false)
              nativeSubsRef.current.forEach((s) => { try { s.remove() } catch {} })
              nativeSubsRef.current = []
            }
          })
        }
      })
      const subError = await addAnyListener(Plugin, ['error'], () => {
        setListening(false)
        nativeSubsRef.current.forEach((s) => { try { s.remove() } catch {} })
        nativeSubsRef.current = []
      })
      nativeSubsRef.current.push(subResult, subError)
      try {
        await Plugin.start({ language: language === 'ta' ? 'ta-IN' : 'en-US', partialResults: true, maxResults: 1 })
      } catch {
        setListening(false)
      }
      return
      }
    }

    // Web fallback
    const rec = setupRecognizer(false)
    if (!rec) return
    recRef.current = rec
    setListening(true)
    let handled = false
    rec.onresult = (ev: any) => {
      let finalText = ''
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const r = ev.results[i]
        if (r.isFinal) finalText += r[0]?.transcript || ''
      }
      if (finalText.trim() && !handled) {
        handled = true
        try { rec.stop() } catch {}
        send(finalText, false).then(async (res) => {
          try {
            if (res?.text) {
              setSpeaking(true)
              await speakAsync(res.text)
            }
          } finally {
            setSpeaking(false)
            setListening(false)
          }
        })
      }
    }
    rec.onend = () => { if (!handled) setListening(false) }
    rec.onerror = () => { setListening(false) }
    try { rec.start() } catch { setListening(false) }
  }

  // Long-press to toggle continuous voice mode on the same mic button
  const pressTimer = React.useRef<number | null>(null)
  const longPressTriggered = React.useRef(false)
  const onMicDown = () => {
    if (speaking) return
    longPressTriggered.current = false
    pressTimer.current = window.setTimeout(() => {
      longPressTriggered.current = true
      toggleVoiceMode()
    }, 600)
  }
  const onMicUp = () => {
    if (pressTimer.current) { clearTimeout(pressTimer.current); pressTimer.current = null }
    if (!longPressTriggered.current) {
      if (voiceMode) startStopListening(); else startOneShot()
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Status / Controls */}
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        {!isGeminiConfigured() && (
          <span className="inline-flex items-center rounded-md bg-amber-100 text-amber-900 px-2 py-1 text-xs whitespace-nowrap">
            {(t('assistant') || 'Bloomie')} is in local mode – set VITE_GEMINI_API_KEY or VITE_GEMINI_PROXY_URL
          </span>
        )}
        {/* Voice mode toggled via mic long-press; no separate button */}
        <IconButton
          variant="outline"
          onClick={reset}
          title="Start a new chat"
          aria-label="Start a new chat"
        >
          <SquarePen className="h-4 w-4" />
        </IconButton>
      </div>
      <div ref={listRef} className="flex-1 overflow-y-auto space-y-3 pr-1">
        {messages.length === 0 && (
          <div className="text-sm text-muted-foreground mt-6">
            Ask me things like “Show recent gallery”, “Today’s notices”, or “Open profile settings”.
          </div>
        )}
        {messages.map((m) => {
          if (m.role === 'user') {
            return (
              <div key={m.id} className="max-w-[85%] ml-auto bg-primary text-primary-foreground rounded-2xl px-3 py-2 text-sm shadow-sm">
                {m.text}
              </div>
            )
          }
          return (
            <div key={m.id} className="max-w-[95%] mr-auto bg-muted rounded-2xl px-3 py-2 text-sm shadow-sm">
              {m.text && (
                <div className="prose prose-sm mb-2 whitespace-pre-wrap">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {m.text}
                  </ReactMarkdown>
                </div>
              )}
              {m.content?.notices && m.content.notices.length > 0 && (
                <div className="mt-2 flex gap-3 overflow-x-auto pb-1">
                  {m.content.notices.map((n) => (
                    <button
                      key={n.id}
                      className="flex-shrink-0 text-left"
                      onClick={() => {
                        const role = (user?.role || 'parent') as keyof typeof routes
                        const path = routes[role].notices
                        if (path) {
                          navigate(path as string)
                          onClose?.()
                        }
                      }}
                      title="Open notices"
                    >
                      <NoticeCard notice={n} variant="mini" />
                    </button>
                  ))}
                </div>
              )}
              {m.content?.images && m.content.images.length > 0 && (
                <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {m.content.images.map((src, i) => (
                    <button
                      key={`${src}-${i}`}
                      type="button"
                      onClick={() =>
                        setLightbox({
                          open: true,
                          media: (m.content?.images || []).map((u) => ({ url: u, type: 'photo' as const })),
                          index: i,
                        })
                      }
                      className="block group"
                      aria-label="Open image"
                    >
                      <img src={src} alt="Gallery item" loading="lazy" decoding="async" className="w-full h-32 sm:h-36 object-cover rounded-md border group-hover:opacity-95" />
                    </button>
                  ))}
                </div>
              )}
              {m.content?.videos && m.content.videos.length > 0 && (
                <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {m.content.videos.map((src, i) => (
                    <button
                      key={`${src}-${i}`}
                      type="button"
                      onClick={() =>
                        setLightbox({
                          open: true,
                          media: (m.content?.videos || []).map((u) => ({ url: u, type: 'video' as const })),
                          index: i,
                        })
                      }
                      className="block group"
                      aria-label="Open video"
                    >
                      <video src={src} className="w-full h-32 sm:h-36 object-cover rounded-md border group-hover:opacity-95" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        })}
        {(voiceMode && listening) && (
          <div className="inline-flex items-center gap-2 text-muted-foreground text-sm">
            <Mic className="h-4 w-4 animate-pulse" /> Listening…
          </div>
        )}
        {isThinking && (
          <div className="inline-flex items-center gap-2 text-muted-foreground text-sm">
            <Loader2 className="h-4 w-4 animate-spin" /> Processing…
          </div>
        )}
      </div>
      <form onSubmit={handleSubmit} className="mt-3 flex items-center gap-1 w-full">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ask about gallery, notices, attendance..."
          className="flex-1 min-w-0"
        />
        <IconButton
          type="button"
          variant={listening ? 'destructive' : 'secondary'}
          onMouseDown={onMicDown}
          onMouseUp={onMicUp}
          onTouchStart={onMicDown}
          onTouchEnd={onMicUp}
          aria-pressed={listening}
          className="h-9 w-9"
          title={speaking ? 'Speaking…' : (listening ? 'Stop voice input' : 'Start voice input')}
          aria-label={speaking ? 'Speaking…' : (listening ? 'Stop voice input' : 'Start voice input')}
          disabled={speaking}
        >
          {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </IconButton>
        <IconButton type="submit" variant="primary" className="h-9 w-9" title="Send" aria-label="Send">
          <Send className="h-4 w-4" />
        </IconButton>
      </form>

      {/* Lightbox for images (reused GalleryLightbox) */}
      <GalleryLightbox
        open={lightbox.open}
        onClose={() => setLightbox((s) => ({ ...s, open: false }))}
        slides={slides}
        startIndex={lightbox.index}
      />
    </div>
  )
}

export default function AssistantChat({
  open: openProp,
  onOpenChange,
  renderTrigger,
}: {
  open?: boolean
  onOpenChange?: (v: boolean) => void
  renderTrigger?: (toggle: () => void) => React.ReactNode
}) {
  const { isMobile, isTablet } = useMobile()
  const isSmall = isMobile || isTablet
  const { t } = useLanguage()
  const [openInternal, setOpenInternal] = React.useState(false)
  const open = openProp ?? openInternal
  const setOpen = (v: boolean) => {
    if (onOpenChange) onOpenChange(v)
    else setOpenInternal(v)
  }

  const handleSend = React.useCallback((_text: string, _tts: boolean) => {
    // placeholder: real wiring can be added here
  }, [])

  const Trigger = renderTrigger ? (
    renderTrigger(() => setOpen(true))
  ) : null

  if (isSmall) {
    return (
      <>
        {Trigger}
        <Sheet open={open} onOpenChange={setOpen}>
          {!Trigger && <SheetTrigger asChild><Button className="hidden" /></SheetTrigger>}
          <SheetContent side="bottom" className="h-dvh p-4">
            <SheetHeader>
              <SheetTitle className="flex items-center gap-2">
                <BloomieIcon size={24} animated className="-ml-0.5" /> {t('assistant') || 'Bloomie'}
              </SheetTitle>
            </SheetHeader>
            <div className="mt-3 h-[calc(100%-3rem)]">
              <ChatUI onSend={handleSend} onClose={() => setOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      </>
    )
  }

  return (
    <>
      {Trigger}
      <Dialog open={open} onOpenChange={setOpen}>
        {!Trigger && <DialogTrigger asChild><Button className="hidden" /></DialogTrigger>}
        <DialogContent className="w-full max-w-2xl p-4">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <BloomieIcon size={24} animated className="-ml-0.5" /> {t('assistant') || 'Bloomie'}
            </DialogTitle>
          </DialogHeader>
          <div className="mt-2 h-[60vh]">
            <ChatUI onSend={handleSend} onClose={() => setOpen(false)} />
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
