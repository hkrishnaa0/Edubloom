/* Minimal Gemini assistant client with tool-calling loop.
 * Falls back to local heuristics if API key/network unavailable.
 */
import type { Notice } from '@/lib/types'
import { getNotices as getNoticesFs, getGalleryItems as getGalleryFs, getEvents as getEventsFs, getMediaFiles, getInstitution } from '@/lib/firestoreService'
import { getAllLocalGallery } from '@/lib/localGallery'
import { loadHistory, saveHistory, type GeminiContent } from '@/lib/assistantMemory'

export type AssistantPayload = {
  text?: string
  images?: string[]
  notices?: Notice[]
}

export type AssistantResponse = {
  text?: string
  content?: { images?: string[]; notices?: Notice[] }
}

export type AssistantUser = {
  uid: string
  name?: string
  email?: string
  role?: string
  institutionId?: string
}

async function fetchSystemInstruction(): Promise<string> {
  try {
    const res = await fetch('/assistant-system.md', { cache: 'no-store' })
    if (!res.ok) throw new Error('system prompt not found')
    return await res.text()
  } catch {
    return 'You are Bloomie, a helpful, concise in-app guide for parents, institute staff, and admins.'
  }
}

function hasGeminiKey() {
  return !!(import.meta as any).env?.VITE_GEMINI_API_KEY
}

function getModel() {
  return (import.meta as any).env?.VITE_GEMINI_MODEL || 'gemini-2.5-flash'
}

function toolDeclarations() {
  // Using OpenAPI-like schema (as per @google/genai tools)
  return [
    {
      functionDeclarations: [
        {
          name: 'get_recent_notices',
          description: 'Return latest notices for the user’s institution',
          parameters: {
            type: 'object',
            properties: {
              limit: { type: 'number', description: 'Max items, default 5' },
            },
          },
        },
        {
          name: 'get_recent_gallery',
          description: 'Return latest gallery image URLs from server and local sources',
          parameters: {
            type: 'object',
            properties: {
              limit: { type: 'number', description: 'Max items, default 5' },
            },
          },
        },
        {
          name: 'get_notice_details',
          description: 'Return a single notice by id or title',
          parameters: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
            },
          },
        },
        {
          name: 'get_event_details',
          description: 'Return a single event by id, title, or date (YYYY-MM-DD)',
          parameters: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
              date: { type: 'string' },
            },
          },
        },
        {
          name: 'who_am_i',
          description: 'Return the signed-in user profile summary',
          parameters: { type: 'object', properties: {} },
        },
      ],
    },
  ]
}

async function execTool(
  name: string,
  args: any,
  user: AssistantUser | null | undefined,
): Promise<AssistantPayload> {
  const limit = Math.max(1, Math.min(Number(args?.limit || 5), 10))
  switch (name) {
    case 'get_recent_notices': {
      const list = await getNoticesFs(user?.institutionId)
      const sorted = [...list].sort((a: any, b: any) => (b.createdAt || '').localeCompare(a.createdAt || ''))
      return { text: sorted.length ? `Here are the latest ${Math.min(sorted.length, limit)} notices.` : 'No notices found.', notices: sorted.slice(0, limit) as Notice[] }
    }
    case 'get_recent_gallery': {
      // Prefer new media system (global + institution), then include legacy gallery + local assets
      const media = await getMediaFiles(user?.institutionId, true)
      const legacy = await getGalleryFs(user?.institutionId)
      const local = await getAllLocalGallery()
      type Img = { url: string; date: string }
      const serverImgs: Img[] = []
      for (const it of media as any[]) {
        const date = it.createdAt || ''
        if (Array.isArray(it.media) && it.media.length) {
          for (const m of it.media) if (m?.url) serverImgs.push({ url: m.url, date })
        } else if (it.url) {
          serverImgs.push({ url: it.url, date })
        }
      }
      // Legacy fallback collection
      for (const it of legacy as any[]) {
        const date = it.uploadedAt || it.createdAt || ''
        if (Array.isArray(it.media) && it.media.length) {
          for (const m of it.media) if (m?.url) serverImgs.push({ url: m.url, date })
        } else if (it.mediaUrl) serverImgs.push({ url: it.mediaUrl, date })
        else if (it.url) serverImgs.push({ url: it.url, date })
      }
      const localImgs: Img[] = (local || []).flatMap((g) => (g.media || []).map((m) => ({ url: m.url, date: g.uploadedAt })))
      const merged = [...serverImgs, ...localImgs].filter((x) => !!x.url).sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      const urls = merged.slice(0, limit).map((x) => x.url)
      return { text: urls.length ? 'Here are the latest gallery images.' : 'No gallery images found.', images: urls }
    }
    case 'get_notice_details': {
      const { id, title } = args || {}
      const list = await getNoticesFs(user?.institutionId)
      let found: any = null
      if (id) found = list.find((n: any) => n.id === id)
      if (!found && title) {
        const t = String(title).toLowerCase()
        found = list.find((n: any) => (n.title || '').toLowerCase().includes(t))
      }
      if (!found) return { text: 'No matching notice found.' }
      return { text: `${found.title}\n${found.content || ''}`, notices: [found] }
    }
    case 'get_event_details': {
      const { id, title, date } = args || {}
      const list = await getEventsFs(user?.institutionId)
      let found: any = null
      if (id) found = list.find((e: any) => e.id === id)
      if (!found && title) {
        const t = String(title).toLowerCase()
        found = list.find((e: any) => (e.title || '').toLowerCase().includes(t))
      }
      if (!found && date) {
        const d = String(date)
        found = list.find((e: any) => (e.date || '').startsWith(d))
      }
      if (!found) return { text: 'No matching event found.' }
      const parts = [found.title, found.date, found.description].filter(Boolean).join('\n')
      return { text: parts }
    }
    case 'who_am_i': {
      if (!user) return { text: 'You are not signed in.' }
      let instName = ''
      try {
        if (user.institutionId) {
          const inst = await getInstitution(user.institutionId)
          instName = inst?.name ? `\nInstitution: ${inst.name}` : ''
        }
      } catch {}
      const lines = [
        `Name: ${user.name || 'Unknown'}`,
        `Role: ${user.role || 'Unknown'}`,
        user.email ? `Email: ${user.email}` : null,
      ].filter(Boolean)
      lines.push(instName)
      return { text: lines.join('\n') }
    }
    default:
      return { text: 'Unsupported tool.' }
  }
}

function extractFunctionCalls(result: any): Array<{ name: string; args: any }> {
  // Try SDK shape
  if (Array.isArray(result?.functionCalls) && result.functionCalls.length) {
    return result.functionCalls.map((fc: any) => ({ name: fc.name, args: fc.args }))
  }
  // Try REST shape (candidates[].content.parts[].functionCall)
  const calls: Array<{ name: string; args: any }> = []
  const cands = result?.candidates || []
  for (const c of cands) {
    const parts = c?.content?.parts || []
    for (const p of parts) {
      if (p.functionCall?.name) calls.push({ name: p.functionCall.name, args: p.functionCall.args })
    }
  }
  return calls
}

async function callGeminiOnce(history: any[], systemText: string) {
  const apiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY
  const proxy = (import.meta as any).env?.VITE_GEMINI_PROXY_URL
  const model = getModel()

  // Use proxy if configured (server should attach auth)
  if (proxy) {
    const body = {
      contents: history,
      tools: toolDeclarations(),
      config: {
        systemInstruction: systemText,
        toolConfig: { functionCallingConfig: { mode: 'auto' } },
      },
      model,
    }
    const res = await fetch(proxy, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!res.ok) throw new Error(`Gemini proxy error ${res.status}`)
    return await res.json()
  }

  // Try official @google/genai SDK first
  if (apiKey) {
    try {
      const mod: any = await import('@google/genai')
      const ai = new mod.GoogleGenAI({ apiKey })
      const result = await ai.models.generateContent({
        model,
        contents: history,
        config: {
          tools: toolDeclarations(),
          systemInstruction: systemText,
          toolConfig: { functionCallingConfig: { mode: 'auto' } },
        },
      })
      return result
    } catch (e) {
      // Fallback to REST endpoint
      console.warn('[assistant] @google/genai not available, using REST', e)
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`
      const body = {
        contents: history,
        tools: toolDeclarations(),
        systemInstruction: { role: 'system', parts: [{ text: systemText }] },
        toolConfig: { functionCallingConfig: { mode: 'auto' } },
      }
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) })
      if (!res.ok) throw new Error(`Gemini error ${res.status}`)
      return await res.json()
    }
  }

  throw new Error('Gemini not configured: set VITE_GEMINI_API_KEY or VITE_GEMINI_PROXY_URL')
}

export function createAssistant(user: AssistantUser | null | undefined) {
  let history: GeminiContent[] = []
  let systemText: string | null = null

  async function ensureSystem() {
    if (!systemText) systemText = await fetchSystemInstruction()
    // Hydrate prior conversation for this user
    if (history.length === 0) {
      try { history = loadHistory(user?.uid) as GeminiContent[] } catch {}
    }
  }

  function reset() {
    history = []
    saveHistory(user?.uid, history)
  }

  async function send(message: string): Promise<AssistantResponse> {
    await ensureSystem()

    // Try Gemini tool calling if available
    if (hasGeminiKey() && typeof fetch !== 'undefined') {
      try {
        // Compose user turn
        history = [...history, { role: 'user', parts: [{ text: message }] }]
        saveHistory(user?.uid, history)
        // Loop: model -> functionCalls -> execute -> append -> model...
        for (let i = 0; i < 3; i++) {
          const first = await callGeminiOnce(history, systemText!)
          const calls = extractFunctionCalls(first)
          if (!calls.length) {
            // No tool call; return text
            const text = first?.text || first?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).filter(Boolean).join('\n')
            if (text) {
              history = [...history, { role: 'model', parts: [{ text }] }]
              saveHistory(user?.uid, history)
            }
            return { text }
          }
          // Execute first call (keep simple)
          const { name, args } = calls[0]
          const toolRes = await execTool(name, args, user)
          // Append tool result as a functionResponse
          history = [
            ...history,
            { role: 'model', parts: [{ functionCall: { name, args } }] },
            { role: 'user', parts: [{ functionResponse: { name, response: { result: toolRes } } }] },
          ]
          saveHistory(user?.uid, history)
          // Next iteration: ask model again for final text
          const second = await callGeminiOnce(history, systemText!)
          const secondCalls = extractFunctionCalls(second)
          if (!secondCalls.length) {
            const text = second?.text || second?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).filter(Boolean).join('\n')
            // Try to expose structured payload if toolRes had media or notices
            if (text) {
              history = [...history, { role: 'model', parts: [{ text }] }]
              saveHistory(user?.uid, history)
            }
            return { text: text || toolRes.text, content: { images: toolRes.images, notices: toolRes.notices as any } }
          }
          // If model wants another call, continue loop using next step
          const { name: name2, args: args2 } = secondCalls[0]
          const toolRes2 = await execTool(name2, args2, user)
          history = [
            ...history,
            { role: 'model', parts: [{ functionCall: { name: name2, args: args2 } }] },
            { role: 'user', parts: [{ functionResponse: { name: name2, response: { result: toolRes2 } } }] },
          ]
          saveHistory(user?.uid, history)
          // Return with last tool data if no final text
          return { text: toolRes2.text, content: { images: toolRes2.images, notices: toolRes2.notices as any } }
        }
      } catch (e) {
        // Fall through to local intent handler
        console.warn('[assistant] Gemini call failed, using local handler', e)
      }
    }

    // Local intent fallback
    const q = message.toLowerCase()
    let out: AssistantResponse | null = null
    if (/(who am i)|(who\s*am\s*i)/i.test(q)) {
      const r = await execTool('who_am_i', {}, user)
      out = { text: r.text }
    } else if (q.includes('notice') || q.includes('update')) {
      const r = await execTool('get_recent_notices', { limit: 5 }, user)
      out = { text: r.text, content: { notices: (r as any).notices } }
    } else if (q.includes('gallery') || q.includes('photo') || q.includes('image')) {
      const r = await execTool('get_recent_gallery', { limit: 5 }, user)
      out = { text: r.text, content: { images: r.images } }
    } else if (q.includes('event')) {
      const r = await execTool('get_event_details', {}, user)
      out = { text: r.text }
    } else {
      out = { text: "I can fetch recent notices, gallery images, and your profile. Try 'Recent gallery' or 'Who am I?'" }
    }
    if (out?.text) {
      history = [...history, { role: 'model', parts: [{ text: out.text }] }]
      saveHistory(user?.uid, history)
    }
    return out
  }

  return { send, reset }
}

export function isGeminiConfigured(): boolean {
  return !!((import.meta as any).env?.VITE_GEMINI_API_KEY || (import.meta as any).env?.VITE_GEMINI_PROXY_URL)
}
