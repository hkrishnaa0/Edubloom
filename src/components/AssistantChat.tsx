import React from 'react'
import { Capacitor, registerPlugin } from '@capacitor/core'
import { toast } from '@/hooks/use-toast'
import { Mic, MicOff, Send, Loader2, ChevronLeft, ChevronRight, SquarePen, Volume2, VolumeX } from 'lucide-react'
import BloomieIcon from '@/components/BloomieMascot'
import { useMobile } from '@/hooks/use-mobile'
import { Button, IconButton } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { speakAsync, stopSpeaking } from '@/lib/tts'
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
import { requestMicrophonePermission, startRecording as nativeStartRecording, stopRecording as nativeStopRecording } from '@/lib/capacitorMicrophone'
import { transcribeGoogleAudio } from '@/lib/googleStt'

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
  const voiceModeRef = React.useRef(voiceMode)
  React.useEffect(() => { voiceModeRef.current = voiceMode }, [voiceMode])
  const [speaking, setSpeaking] = React.useState(false)
  const isNative = React.useMemo(() => Capacitor.isNativePlatform(), [])
  const voiceOutputOnly = React.useMemo(() => {
    const v = (import.meta as any)?.env?.VITE_VOICE_OUTPUT_ONLY
    return String(v ?? 'true').toLowerCase() === 'true'
  }, [])
  const googleSttEnabled = React.useMemo(() => !!((import.meta as any).env?.VITE_GOOGLE_STT_PROXY_URL), [])
  const recRef = React.useRef<any>(null)
  const nativeSubsRef = React.useRef<Array<{ remove: () => void }>>([])
  const nativeLastPartialAtRef = React.useRef<number>(0)
  const nativeFinalizeTimerRef = React.useRef<number | null>(null)
  const nativeLastTextRef = React.useRef<string>('')
  const nativeNoSpeechTimerRef = React.useRef<number | null>(null)
  const nativeLoopRef = React.useRef<boolean>(false)
  const nativeTimerRef = React.useRef<number | null>(null)
  // Web speech finalize on silence
  const webFinalizeTimerRef = React.useRef<number | null>(null)
  const webLastPartialAtRef = React.useRef<number>(0)
  const webLastTextRef = React.useRef<string>('')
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

  // Extract media URLs embedded as plain text in assistant messages (e.g., signed links)
  const extractMedia = React.useCallback((raw?: string) => {
    const images: string[] = []
    const videos: string[] = []
    if (!raw) return { text: '', images, videos }
    // Find URLs
    const urlRe = /(https?:\/\/[^\s)]+)/gi
    let text = raw
    const seen = new Set<string>()
    for (const m of raw.matchAll(urlRe)) {
      const u = m[1]
      if (!u || seen.has(u)) continue
      seen.add(u)
      try {
        const noHash = u.split('#')[0]
        const path = noHash.split('?')[0]
        const ext = (path.split('.').pop() || '').toLowerCase()
        if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg'].includes(ext)) images.push(u)
        else if (['mp4', 'webm', 'mov', 'm4v'].includes(ext)) videos.push(u)
      } catch {}
      // Remove raw URLs from visible text to avoid clutter
      text = text.replace(u, '')
    }
    return { text: text.trim(), images, videos }
  }, [])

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
      if (webFinalizeTimerRef.current) { clearTimeout(webFinalizeTimerRef.current); webFinalizeTimerRef.current = null }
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
        if (!voiceOutputOnly && listening) { try { recRef.current?.stop?.() } catch {}; setListening(false) }
        setSpeaking(true)
        await speakAsync(res.text)
      } finally {
        setSpeaking(false)
        if (!voiceOutputOnly && voiceModeRef.current) startStopListening()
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
    try { (rec as any).maxAlternatives = 1 } catch {}
    // continuous helps desktop; some browsers ignore it
    try { (rec as any).continuous = continuous } catch {}
    rec.onresult = (ev: any) => {
      let interim = ''
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const res = ev.results[i]
        if (res.isFinal) {
          const finalText = res[0]?.transcript || ''
          if (finalText.trim()) {
            if (!speaking && voiceModeRef.current) {
              if (webFinalizeTimerRef.current) { clearTimeout(webFinalizeTimerRef.current); webFinalizeTimerRef.current = null }
              if (voiceAutoSend) {
                setText('')
                const p = send(finalText, true)
                p.then(async (res) => {
                  if (res?.text) {
                    try {
                      if (listening) { try { recRef.current?.stop?.() } catch {}; setListening(false) }
                      setSpeaking(true)
                      await speakAsync(res.text)
                    } finally {
                      setSpeaking(false)
                      if (voiceModeRef.current) startStopListening()
                    }
                  }
                }).catch(() => {})
              } else {
                // Do not auto-send; populate input and stop listening
                setText(finalText)
                try { rec.stop() } catch {}
                setListening(false)
              }
            }
          }
        } else {
          interim += res[0]?.transcript || ''
        }
      }
      // Show interim text in the input
      if (interim) {
        setText(interim)
        webLastTextRef.current = interim
        webLastPartialAtRef.current = Date.now()
        if (webFinalizeTimerRef.current) { clearTimeout(webFinalizeTimerRef.current); webFinalizeTimerRef.current = null }
        // Treat last interim as final after brief silence
        webFinalizeTimerRef.current = window.setTimeout(() => {
          const gap = Date.now() - webLastPartialAtRef.current
          if (gap < 1000) return
          const finalText = (webLastTextRef.current || '').trim()
          if (!finalText) return
          if (!speaking && voiceModeRef.current) {
            if (voiceAutoSend) {
              setText('')
              try { recRef.current?.stop?.() } catch {}
              setListening(false)
              send(finalText, true).then(async (res) => {
                if (res?.text) {
                  try { setSpeaking(true); await speakAsync(res.text) } finally { setSpeaking(false) }
                }
              }).catch(() => {})
            } else {
              setText(finalText)
              try { recRef.current?.stop?.() } catch {}
              setListening(false)
            }
          }
        }, 1200) as unknown as number
      }
    }
    rec.onend = () => {
      if (voiceModeRef.current) {
        // restart for continuous one-to-one experience
        if (!speaking && continuous) { try { rec.start() } catch { setListening(false) } }
      } else {
        setListening(false)
      }
    }
    rec.onerror = () => {
      if (voiceModeRef.current) {
        if (!speaking && continuous) { try { rec.start() } catch { setListening(false) } }
      } else {
        setListening(false)
      }
    }
    return rec
  }

  async function ensureNativeReady(Plugin: any): Promise<boolean> {
    try {
      // Check availability
      try {
        const a = await Plugin.available?.()
        const avail = !!(a?.available ?? a?.value ?? a)
        if (!avail) return false
      } catch {}

      // Check/request permissions per plugin docs
      let granted = false
      try {
        const p = await (Plugin.checkPermissions?.() ?? Plugin.hasPermission?.())
        if (p?.speechRecognition) granted = p.speechRecognition === 'granted'
        else granted = !!(p?.permission ?? p?.value ?? p)
      } catch {}
      if (!granted) {
        try {
          const rp = await (Plugin.requestPermissions?.() ?? Plugin.requestPermission?.())
          if (rp?.speechRecognition) granted = rp.speechRecognition === 'granted'
          else granted = !!(rp?.permission ?? rp?.value ?? rp)
        } catch {}
      }
      if (!granted) {
        try { toast({ title: 'Microphone blocked', description: 'Please allow microphone access in system settings.' }) } catch {}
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
      if (speaking) return
      // Disable when in TTS-only mode or on native mobile
      if (voiceOutputOnly) { return }
      if (isNative) { return }
      // Native + Google STT: record small chunks and send to proxy in a loop
      if (isNative && googleSttEnabled) {
        if (!listening) {
          setListening(true)
          nativeLoopRef.current = true
          recRef.current = {
            stop: async () => {
              nativeLoopRef.current = false
              if (nativeTimerRef.current) { clearTimeout(nativeTimerRef.current); nativeTimerRef.current = null }
              try { await nativeStopRecording() } catch {}
              setListening(false)
            }
          }
          const runLoop = async () => {
            if (!nativeLoopRef.current || !voiceModeRef.current) { setListening(false); return }
            try { requestMicrophonePermission() } catch {}
            try {
              await nativeStartRecording()
            } catch {
              nativeLoopRef.current = false
              setListening(false)
              return
            }
            // capture 5 seconds per chunk
            await new Promise<void>((resolve) => {
              nativeTimerRef.current = window.setTimeout(() => resolve(), 5000) as unknown as number
            })
            let blob: Blob | null = null
            try { blob = await nativeStopRecording() } catch {}
            if (!blob) {
              if (nativeLoopRef.current) setTimeout(runLoop, 40)
              else setListening(false)
              return
            }
            const langCode = language === 'ta' ? 'ta-IN' : 'en-US'
            const text = await transcribeGoogleAudio(blob, langCode)
            if (text && text.trim() && !speaking && voiceModeRef.current) {
              if (voiceAutoSend) {
                const p = send(text.trim(), true)
                await p.then(async (res) => {
                  if (res?.text) {
                    try {
                      setSpeaking(true)
                      await speakAsync(res.text)
                    } finally {
                      setSpeaking(false)
                    }
                  }
                }).catch(() => {})
              } else {
                setText(text.trim())
                // Stop loop until user confirms send
                nativeLoopRef.current = false
                setListening(false)
              }
            }
            if (nativeLoopRef.current && voiceModeRef.current) setTimeout(runLoop, 60); else setListening(false)
          }
          runLoop()
        } else {
          nativeLoopRef.current = false
          if (nativeTimerRef.current) { clearTimeout(nativeTimerRef.current); nativeTimerRef.current = null }
          try { await nativeStopRecording() } catch {}
          setListening(false)
        }
        return
      }

      // Web Speech first (primary)
      const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (SR) {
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
        return
      }

      // Fallback to native plugin only if available
      const Plugin = getNativeSpeechPluginSync()
      if (!Plugin) {
        try { toast?.({ title: 'Voice unavailable', description: 'No speech engine found on this device.' }) } catch {}
        return
      }
      const ok = await ensureNativeReady(Plugin)
      if (!ok) {
        try { toast?.({ title: 'Microphone blocked', description: 'Please allow microphone access in system settings.' }) } catch {}
        return
      }
      if (!listening) {
        // Clear old subs
        nativeSubsRef.current.forEach((s) => { try { s.remove() } catch {} })
        nativeSubsRef.current = []
        // Interim updates (per plugin docs: 'partialResults')
        const subPartial = await addAnyListener(Plugin, ['partialResults'], (data: any) => {
          const arr = (data?.matches || data?.value || []) as any[]
          const txt = (arr?.[0] || '').toString()
          if (txt) {
            setText(txt)
            nativeLastTextRef.current = txt
            nativeLastPartialAtRef.current = Date.now()
            if (nativeFinalizeTimerRef.current) { clearTimeout(nativeFinalizeTimerRef.current); nativeFinalizeTimerRef.current = null }
            nativeFinalizeTimerRef.current = window.setTimeout(async () => {
              const gap = Date.now() - nativeLastPartialAtRef.current
              if (gap < 1100) return
              const finalText = (nativeLastTextRef.current || '').trim()
              if (!finalText) return
              if (!speaking && voiceModeRef.current) {
                if (voiceAutoSend) {
                  setText('')
                  const p = send(finalText, true)
                  p.then(async (res) => {
                    if (res?.text) {
                      try {
                        setSpeaking(true)
                        await speakAsync(res.text)
                      } finally {
                        setSpeaking(false)
                        if (voiceModeRef.current && listening) {
                          try { await Plugin.stop() } catch {}
                          try { await Plugin.start({ language: language === 'ta' ? 'ta-IN' : 'en-US', partialResults: true, maxResults: 1, popup: false }) } catch {}
                        }
                      }
                    }
                  }).catch(() => {})
                } else {
                  setText(finalText)
                  try { await Plugin.stop() } catch {}
                  setListening(false)
                }
              }
            }, 1200) as unknown as number
          }
        })
        const subState = await addAnyListener(Plugin, ['listeningState'], (data: any) => {
          const status = data?.status
          if (status === 'stopped' && !voiceModeRef.current) setListening(false)
        })
        nativeSubsRef.current.push(subPartial, subState)
        try {
          await Plugin.start({ language: language === 'ta' ? 'ta-IN' : 'en-US', partialResults: true, maxResults: 1, popup: false })
        } catch {}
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
    } catch {}
  }

  const toggleVoiceMode = () => {
    const next = !voiceMode
    setVoiceMode(next)
    if (voiceOutputOnly) return
    if (next) {
      if (!listening && !speaking) startStopListening()
    } else {
      try { recRef.current?.stop?.() } catch {}
      setListening(false)
    }
  }

  // One-shot mic: short tap starts a single capture that speaks the reply
  const startOneShot = async () => {
    if (speaking || listening) return
    try { requestMicrophonePermission() } catch {}
    // Disable when in TTS-only mode or on native mobile
    if (voiceOutputOnly) { return }
    if (isNative) { return }

    // Native + Google STT one-shot
    if (isNative && googleSttEnabled) {
      try {
        await nativeStartRecording()
      } catch {
        return
      }
      // record up to 5s
      await new Promise<void>((resolve) => {
        nativeTimerRef.current = window.setTimeout(() => resolve(), 5000) as unknown as number
      })
      let blob: Blob | null = null
      try { blob = await nativeStopRecording() } catch {}
      if (!blob) return
      const langCode = language === 'ta' ? 'ta-IN' : 'en-US'
      const text = await transcribeGoogleAudio(blob, langCode)
      if (text && text.trim()) {
        setListening(true)
        const res = await send(text.trim(), false)
        try {
          if (res?.text) {
            setSpeaking(true)
            await speakAsync(res.text)
          }
        } finally {
          setSpeaking(false)
          setListening(false)
        }
      }
      return
    }

    // Web Speech first
    const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (SR) {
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
          if (voiceAutoSend) {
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
          } else {
            setText(finalText)
            setListening(false)
          }
        }
      }
      rec.onend = () => { if (!handled) setListening(false) }
      rec.onerror = () => { setListening(false) }
      try { rec.start() } catch { setListening(false) }
      return
    }

    // Native plugin fallback (on device): use popup one-shot and Promise result
    const Plugin = getNativeSpeechPluginSync()
    if (!Plugin) return
    const ok = await ensureNativeReady(Plugin)
    if (!ok) return
    setListening(true)
    try {
      const out = await Plugin.start({ language: language === 'ta' ? 'ta-IN' : 'en-US', partialResults: false, maxResults: 1, popup: true })
      const finalText = (out?.matches?.[0] || '').toString()
      if (finalText?.trim()) {
        if (voiceAutoSend) {
          const res = await send(finalText.trim(), false)
          try {
            if (res?.text) {
              setSpeaking(true)
              await speakAsync(res.text)
            }
          } finally {
            setSpeaking(false)
          }
        } else {
          setText(finalText.trim())
        }
      }
    } catch {}
    finally {
      try { await Plugin.stop() } catch {}
      setListening(false)
      nativeSubsRef.current.forEach((s) => { try { s.remove() } catch {} })
      nativeSubsRef.current = []
    }
  }

  // Direct mic input now uses the same recognition path as Voice Mode
  // to keep behavior consistent (and respects auto-send env).
  const onMicClick = () => {
    if (speaking) return
    if (!voiceMode) setVoiceMode(true)
    startStopListening()
  }

  // When TTS is active, pause voice recognition; resume if voice mode remains on afterwards
  React.useEffect(() => {
    if (speaking) {
      try { recRef.current?.stop?.() } catch {}
      setListening(false)
    }
    // Do not auto-restart listening after speaking; user can trigger again
  }, [speaking])

  return (
    <div className="flex flex-col h-full">
      {/* Status / Controls */}
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        {!isGeminiConfigured() && (
          <span className="inline-flex items-center rounded-md bg-amber-100 text-amber-900 px-2 py-1 text-xs whitespace-nowrap">
            {(t('assistant') || 'Bloomie')} is in local mode — set VITE_GEMINI_API_KEY or VITE_GEMINI_PROXY_URL
          </span>
        )}
        {/* Voice Output toggle (TTS only, all platforms) */}
        <IconButton
          variant={voiceMode ? 'primary' : 'outline'}
          onClick={toggleVoiceMode}
          title={voiceMode ? 'Voice Output: On' : 'Voice Output: Off'}
          aria-pressed={voiceMode}
          aria-label="Toggle Voice Output"
          data-tour-id="voice-mode-toggle"
          className="ml-auto"
        >
          {voiceMode ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </IconButton>
        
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
          const parsed = m.role === 'assistant' ? extractMedia(m.text) : { text: m.text || '', images: [], videos: [] }
          const mergedImages = Array.from(new Set([...(m.content?.images || []), ...(parsed.images || [])]))
          const mergedVideos = Array.from(new Set([...(m.content?.videos || []), ...(parsed.videos || [])]))
          if (m.role === 'user') {
            return (
              <div key={m.id} className="max-w-[85%] ml-auto bg-primary text-primary-foreground rounded-2xl px-3 py-2 text-sm shadow-sm">
                {m.text}
              </div>
            )
          }
          return (
            <div key={m.id} className="max-w-[95%] mr-auto bg-muted rounded-2xl px-3 py-2 text-sm shadow-sm">
              {parsed.text && (
                <div className="prose prose-sm mb-2 whitespace-pre-wrap">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {parsed.text}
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
              {mergedImages.length > 0 && (
                <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {mergedImages.map((src, i) => (
                    <button
                      key={`${src}-${i}`}
                      type="button"
                      onClick={() =>
                        setLightbox({
                          open: true,
                          media: mergedImages.map((u) => ({ url: u, type: 'photo' as const })),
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
              {mergedVideos.length > 0 && (
                <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {mergedVideos.map((src, i) => (
                    <button
                      key={`${src}-${i}`}
                      type="button"
                      onClick={() =>
                        setLightbox({
                          open: true,
                          media: mergedVideos.map((u) => ({ url: u, type: 'video' as const })),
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
        {/* Mic input (web only) shown when not in TTS-only mode */}
        {!voiceOutputOnly && !isNative && (
          <IconButton
            type="button"
            variant={listening ? 'destructive' : 'secondary'}
            onClick={onMicClick}
            aria-pressed={listening}
            className="h-9 w-9"
            title={speaking ? 'Speaking…' : (listening ? 'Stop voice input' : 'Start voice input')}
            aria-label={speaking ? 'Speaking…' : (listening ? 'Stop voice input' : 'Start voice input')}
            disabled={speaking}
          >
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </IconButton>
        )}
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
