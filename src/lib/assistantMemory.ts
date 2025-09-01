// Simple localStorage-backed memory for the Assistant
// Stores two views:
// 1) Model history (Gemini-compatible): array of { role, parts }
// 2) UI messages: array of { id, role, text?, content? }

export type GeminiPart =
  | { text: string }
  | { functionCall: { name: string; args?: any } }
  | { functionResponse: { name: string; response: any } }

export type GeminiContent = { role: 'user' | 'model'; parts: GeminiPart[] }

export type UiMsg = {
  id: string
  role: 'user' | 'assistant'
  text?: string
  content?: { images?: string[]; notices?: any[] }
}

const uiKey = (uid?: string | null) => `assistant_ui_${uid || 'anon'}`
const histKey = (uid?: string | null) => `assistant_hist_${uid || 'anon'}`

export function loadUiMessages(uid?: string | null): UiMsg[] {
  try {
    const raw = localStorage.getItem(uiKey(uid))
    return raw ? (JSON.parse(raw) as UiMsg[]) : []
  } catch {
    return []
  }
}

export function saveUiMessages(uid: string | null | undefined, msgs: UiMsg[]) {
  try {
    localStorage.setItem(uiKey(uid || null), JSON.stringify(msgs.slice(-100)))
  } catch {}
}

export function clearUiMessages(uid?: string | null) {
  try { localStorage.removeItem(uiKey(uid)) } catch {}
}

export function loadHistory(uid?: string | null): GeminiContent[] {
  try {
    const raw = localStorage.getItem(histKey(uid))
    return raw ? (JSON.parse(raw) as GeminiContent[]) : []
  } catch {
    return []
  }
}

export function saveHistory(uid: string | null | undefined, hist: GeminiContent[]) {
  try {
    // keep last 40 turns max to avoid excessive context
    localStorage.setItem(histKey(uid || null), JSON.stringify(hist.slice(-40)))
  } catch {}
}

export function clearHistory(uid?: string | null) {
  try { localStorage.removeItem(histKey(uid)) } catch {}
}

