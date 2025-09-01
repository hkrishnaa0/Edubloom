/* Minimal Gemini assistant client with tool-calling loop.
 * Falls back to local heuristics if API key/network unavailable.
 */
import type { Notice as AppNotice } from '@/lib/types'
import { getNotices as getNoticesFs, getGalleryItems as getGalleryFs, getEvents as getEventsFs, getMediaFiles, getInstitution, getActivityLogsByStudent, getActivities as getActivitiesFs, getStudentById as getStudentByIdFs } from '@/lib/firestoreService'
import { getStudents as getStudentsLocal } from '@/lib/dataService'
import { getAllLocalGallery } from '@/lib/localGallery'
import { loadHistory, saveHistory, type GeminiContent } from '@/lib/assistantMemory'
import { webSearchMarkdown } from '@/lib/webSearch'

export type AssistantPayload = {
  text?: string
  images?: string[]
  videos?: string[]
  notices?: AppNotice[]
  activities?: any[]
}

export type AssistantResponse = {
  text?: string
  content?: { images?: string[]; videos?: string[]; notices?: AppNotice[] }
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
          name: 'web_search',
          description: 'Perform a live DuckDuckGo search and return top links.',
          parameters: {
            type: 'object',
            properties: {
              query: { type: 'string', description: 'Search query text' },
              maxResults: { type: 'number', description: 'Max links to return (default 5, max 10)' },
            },
            required: ['query'],
          },
        },
        {
          name: 'get_recent_notices',
          description: 'Return notices for the user’s institution',
          parameters: {
            type: 'object',
            properties: {
              limit: { type: 'number', description: 'Number of items to return, default 5' },
              order: {
                type: 'string',
                enum: ['asc', 'desc'],
                description: 'Sort order by date, default desc',
              },
              position: {
                type: 'string',
                enum: ['first', 'last', 'recent', 'oldest', 'median'],
                description: 'Return a single item at the given position',
              },
            },
          },
        },
        {
          name: 'get_recent_gallery',
          description: 'Return gallery media URLs from server and local sources',
          parameters: {
            type: 'object',
            properties: {
              limit: { type: 'number', description: 'Number of items to return, default 5' },
              order: {
                type: 'string',
                enum: ['asc', 'desc'],
                description: 'Sort order by date, default desc',
              },
              type: {
                type: 'string',
                enum: ['image', 'video'],
                description: 'Filter by media type',
              },
              position: {
                type: 'string',
                enum: ['first', 'last', 'recent', 'oldest', 'median'],
                description: 'Return a single item at the given position',
              },
              date: { type: 'string', description: 'Exact date (YYYY-MM-DD) to filter by' },
              before: { type: 'string', description: 'Only items before this date (YYYY-MM-DD)' },
              after: { type: 'string', description: 'Only items after this date (YYYY-MM-DD)' },
              from: { type: 'string', description: 'Start date inclusive (YYYY-MM-DD)' },
              to: { type: 'string', description: 'End date inclusive (YYYY-MM-DD)' },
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
          name: 'get_child_activities',
          description:
            'Return activity logs for a child (parent) or multiple students (institute). If category is provided, restrict to students in that category. If no studentId is passed for parents, uses their linked children; for institute, uses all students in their institution.',
          parameters: {
            type: 'object',
            properties: {
              category: { type: 'string', description: 'Filter students by category' },
              studentId: { type: 'string', description: 'Specific student id to fetch logs for' },
              limit: { type: 'number', description: 'Max logs to return (default 10, max 100)' },
              order: { type: 'string', enum: ['asc', 'desc'], description: 'Sort by date' },
              date: { type: 'string', description: 'Exact date (YYYY-MM-DD)' },
              before: { type: 'string', description: 'Only items before this date (YYYY-MM-DD)' },
              after: { type: 'string', description: 'Only items after this date (YYYY-MM-DD)' },
              from: { type: 'string', description: 'Start date inclusive (YYYY-MM-DD)' },
              to: { type: 'string', description: 'End date inclusive (YYYY-MM-DD)' },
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
  switch (name) {
    case 'web_search': {
      const query = String(args?.query || '').trim()
      let max = Number(args?.maxResults || 5)
      if (!query) return { text: 'Please provide a query to search.' }
      if (isNaN(max) || max < 1) max = 1
      if (max > 10) max = 10
      try {
        const md = await webSearchMarkdown(query, max)
        return { text: md }
      } catch {
        return { text: 'Search is unavailable right now.' }
      }
    }
    case 'get_recent_notices': {
      let limit = Number(args?.limit || 5)
      if (isNaN(limit) || limit < 1) limit = 1
      if (limit > 50) limit = 50
      const order = args?.order === 'asc' ? 'asc' : 'desc'
      const position = args?.position
      const list = await getNoticesFs(user?.institutionId)
      const sorted = [...list].sort((a: any, b: any) =>
        order === 'asc'
          ? (a.createdAt || '').localeCompare(b.createdAt || '')
          : (b.createdAt || '').localeCompare(a.createdAt || ''),
      )
      if (position) {
        let idx = 0
        switch (position) {
          case 'last':
            idx = sorted.length - 1
            break
          case 'recent':
            idx = 0
            break
          case 'oldest':
            idx = sorted.length - 1
            break
          case 'median':
            idx = Math.floor((sorted.length - 1) / 2)
            break
          case 'first':
          default:
            idx = 0
        }
        const item = sorted[idx]
        if (item) return { text: `${item.title}\n${item.content || ''}`, notices: [item as AppNotice] }
        return { text: 'No notices found.' }
      }
      return {
        text: sorted.length ? `Here are the requested ${Math.min(sorted.length, limit)} notices.` : 'No notices found.',
        notices: sorted.slice(0, limit) as AppNotice[],
      }
    }
    case 'get_recent_gallery': {
      let limit = Number(args?.limit || 5)
      if (isNaN(limit) || limit < 1) limit = 1
      if (limit > 50) limit = 50
      const order = args?.order === 'asc' ? 'asc' : 'desc'
      const position = args?.position
      const filterType = args?.type === 'video' ? 'video' : args?.type === 'image' ? 'image' : null
      // date filters
      const dateEq = typeof args?.date === 'string' ? String(args.date) : null
      const before = typeof args?.before === 'string' ? String(args.before) : null
      const after = typeof args?.after === 'string' ? String(args.after) : null
      const from = typeof args?.from === 'string' ? String(args.from) : null
      const to = typeof args?.to === 'string' ? String(args.to) : null
      // Prefer new media system (global + institution), then include legacy gallery + local assets
      const media = await getMediaFiles(user?.institutionId, true)
      const legacy = await getGalleryFs(user?.institutionId)
      const local = await getAllLocalGallery()
      type Med = { url: string; date: string; type: 'image' | 'video' }
      const serverMed: Med[] = []
      for (const it of media as any[]) {
        const date = it.createdAt || ''
        if (Array.isArray(it.media) && it.media.length) {
          for (const m of it.media) if (m?.url) serverMed.push({ url: m.url, date, type: m.type === 'video' ? 'video' : 'image' })
        } else if (it.url) {
          serverMed.push({ url: it.url, date, type: it.type === 'video' ? 'video' : 'image' })
        }
      }
      // Legacy fallback collection
      for (const it of legacy as any[]) {
        const date = it.uploadedAt || it.createdAt || ''
        if (Array.isArray(it.media) && it.media.length) {
          for (const m of it.media)
            if (m?.url) serverMed.push({ url: m.url, date, type: m.type === 'video' ? 'video' : 'image' })
        } else if (it.mediaUrl) serverMed.push({ url: it.mediaUrl, date, type: it.mediaType === 'video' ? 'video' : 'image' })
        else if (it.url) serverMed.push({ url: it.url, date, type: 'image' })
      }
      const localMed: Med[] = (local || []).flatMap((g) =>
        (g.media || []).map((m) => ({ url: m.url, date: g.uploadedAt, type: m.type === 'video' ? 'video' : 'image' })),
      )
      let merged = [...serverMed, ...localMed].filter((x) => !!x.url)
      if (filterType) merged = merged.filter((m) => m.type === filterType)
      // apply date filters
      merged = merged.filter((m) => {
        const d = (m.date || '').slice(0, 10)
        if (dateEq && d !== dateEq) return false
        if (before && !(d < before)) return false
        if (after && !(d > after)) return false
        if (from && d < from) return false
        if (to && d > to) return false
        return true
      })
      merged.sort((a, b) =>
        order === 'asc'
          ? (a.date || '').localeCompare(b.date || '')
          : (b.date || '').localeCompare(a.date || ''),
      )
      if (position) {
        let idx = 0
        switch (position) {
          case 'last':
            idx = merged.length - 1
            break
          case 'recent':
            idx = 0
            break
          case 'oldest':
            idx = merged.length - 1
            break
          case 'median':
            idx = Math.floor((merged.length - 1) / 2)
            break
          case 'first':
          default:
            idx = 0
        }
        const item = merged[idx]
        if (!item) return { text: 'No gallery items found.' }
        if (item.type === 'video') return { text: 'Here is the requested video.', videos: [item.url] }
        return { text: 'Here is the requested image.', images: [item.url] }
      }
      const selected = merged.slice(0, limit)
      const images = selected.filter((m) => m.type === 'image').map((m) => m.url)
      const videos = selected.filter((m) => m.type === 'video').map((m) => m.url)
      return {
        text: images.length || videos.length ? 'Here are the requested gallery items.' : 'No gallery items found.',
        images,
        videos,
      }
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
    case 'get_child_activities': {
      let limit = Number(args?.limit || 10)
      if (isNaN(limit) || limit < 1) limit = 1
      if (limit > 100) limit = 100
      const order = args?.order === 'asc' ? 'asc' : 'desc'
      const dateEq = typeof args?.date === 'string' ? String(args.date) : null
      const before = typeof args?.before === 'string' ? String(args.before) : null
      const after = typeof args?.after === 'string' ? String(args.after) : null
      const from = typeof args?.from === 'string' ? String(args.from) : null
      const to = typeof args?.to === 'string' ? String(args.to) : null

      // Build list of student IDs
      const category = typeof args?.category === 'string' ? String(args.category) : null
      let studentIds: string[] = []
      const studentId = args?.studentId && String(args.studentId)
      if (studentId) {
        // Respect category filter if provided
        if (category) {
          try {
            const studs = getStudentsLocal(user?.institutionId as any) as any[]
            const match = studs.find((s) => s.id === studentId && s.category === category)
            if (match) studentIds = [match.id]
          } catch {}
        } else {
          studentIds = [studentId]
        }
      } else if (user?.role === 'parent' && Array.isArray((user as any).childIds) && (user as any).childIds.length) {
        try {
          let studs = getStudentsLocal(user?.institutionId as any) as any[]
          studs = studs.filter((s) => (user as any).childIds.includes(s.id))
          if (category) studs = studs.filter((s) => s.category === category)
          studentIds = studs.map((s) => s.id)
        } catch {
          studentIds = category
            ? []
            : [...(user as any).childIds]
        }
      } else if ((user?.role === 'institute' || user?.role === 'teacher') && user?.institutionId) {
        try {
          let studs = getStudentsLocal(user.institutionId as any) as any[]
          if (category) studs = studs.filter((s) => s.category === category)
          studentIds = studs.map((s) => s.id)
        } catch {}
      } else if (user?.role === 'abs-admin') {
        try {
          let studs = getStudentsLocal() as any[]
          if (category) studs = studs.filter((s) => s.category === category)
          studentIds = studs.map((s) => s.id)
        } catch {}
      }
      if (!studentIds.length) return { text: 'No students found to retrieve activities.' }

      // Map activity titles once
      let acts: any[] = []
      try { acts = await getActivitiesFs(user?.institutionId) as any[] } catch {}
      const titleFor = (actId?: string) => {
        if (!actId) return ''
        const a = acts.find((x) => x.id === actId)
        return a?.titleKey || a?.title || actId
      }
      // Optional student names
      const nameCache: Record<string,string> = {}
      const nameFor = async (sid: string) => {
        if (nameCache[sid]) return nameCache[sid]
        try { const s: any = await getStudentByIdFs(sid); if (s) { const n = `${s.firstName||''} ${s.lastName||''}`.trim(); nameCache[sid] = n || sid; return nameCache[sid] } } catch {}
        return sid
      }

      const rows: Array<{ sid: string; date: string; activityId?: string; freeTextTitle?: string; notes?: string; rating?: number; evidenceUrl?: string }> = []
      for (const sid of studentIds) {
        try {
          const logs = await getActivityLogsByStudent(sid, limit)
          for (const l of logs as any[]) rows.push({
            sid,
            date: l.date || '',
            activityId: l.activityId,
            freeTextTitle: l.freeTextTitle,
            notes: l.observations,
            rating: l.rating,
            evidenceUrl: l.evidenceUrl,
          })
        } catch {}
      }
      let filtered = rows.filter((r) => r.date)
      filtered = filtered.filter((r) => {
        const d = (r.date || '').slice(0,10)
        if (dateEq && d !== dateEq) return false
        if (before && !(d < before)) return false
        if (after && !(d > after)) return false
        if (from && d < from) return false
        if (to && d > to) return false
        return true
      })
      filtered.sort((a,b) => order === 'asc' ? (a.date||'').localeCompare(b.date||'') : (b.date||'').localeCompare(a.date||''))
      filtered = filtered.slice(0, limit)
      if (!filtered.length) return { text: 'No activity logs found.' }
      const logs = await Promise.all(
        filtered.map(async (r) => ({
          studentId: r.sid,
          studentName: await nameFor(r.sid),
          date: r.date,
          activityId: r.activityId,
          activityTitle: r.activityId ? titleFor(r.activityId) : r.freeTextTitle,
          notes: r.notes,
          rating: r.rating,
          evidenceUrl: r.evidenceUrl,
        })),
      )
      // Compose summary
      const lines: string[] = []
      lines.push(`Found ${logs.length} activity log${logs.length>1?'s':''}.`)
      for (const r of logs) {
        const msg = [r.date, r.studentName, r.activityTitle, r.rating ? `rating ${r.rating}` : '', r.notes]
          .filter(Boolean)
          .join(' — ')
        lines.push(msg)
      }
      return { text: lines.join('\n'), activities: logs }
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
            return {
              text: text || toolRes.text,
              content: {
                images: toolRes.images,
                videos: toolRes.videos,
                notices: toolRes.notices as any,
              },
            }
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
          return {
            text: toolRes2.text,
            content: { images: toolRes2.images, videos: toolRes2.videos, notices: toolRes2.notices as any },
          }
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
    } else if (/(^|\b)(search|look up|find|what is|who is|news|latest)(\b|:)/i.test(message)) {
      const m2 = message.match(/(?:search|look up|find)\s*[:\-]?\s*(.*)$/i)
      const q2 = (m2?.[1] || message).trim()
      const r = await execTool('web_search', { query: q2, maxResults: 5 }, user)
      out = { text: r.text }
    } else if (q.includes('notice') || q.includes('update')) {
      const r = await execTool('get_recent_notices', { limit: 5 }, user)
      out = { text: r.text, content: { notices: (r as any).notices } }
    } else if (q.includes('gallery') || q.includes('photo') || q.includes('image') || q.includes('video')) {
      const type = q.includes('video') ? 'video' : (q.includes('photo') || q.includes('image')) ? 'image' : undefined
      // naive NLP for count + date filters
      let limit = 5
      const m = q.match(/\b(\d{1,2})\b/)
      if (m) { const n = parseInt(m[1]); if (!isNaN(n) && n > 0) limit = Math.min(n, 50) }
      let order: 'asc' | 'desc' = 'desc'
      if (q.includes('older') || q.includes('oldest')) order = 'asc'
      if (q.includes('newer') || q.includes('latest') || q.includes('recent')) order = 'desc'
      // dates
      const dateRe = /(\d{4}-\d{2}-\d{2})/
      let date: string | undefined
      let before: string | undefined
      let after: string | undefined
      const onMatch = q.match(/\b(on|for)\s+(\d{4}-\d{2}-\d{2})/)
      if (onMatch) date = onMatch[2]
      const beforeMatch = q.match(/\b(before|until)\s+(\d{4}-\d{2}-\d{2})/)
      if (beforeMatch) before = beforeMatch[2]
      const afterMatch = q.match(/\b(after|since|from)\s+(\d{4}-\d{2}-\d{2})/)
      if (afterMatch) after = afterMatch[2]
      const args: any = { limit, type, order }
      if (date) args.date = date
      if (before) args.before = before
      if (after) args.after = after
      const r = await execTool('get_recent_gallery', args, user)
      out = { text: r.text, content: { images: r.images, videos: r.videos } }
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
