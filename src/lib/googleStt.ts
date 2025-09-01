// Simple Google STT proxy client.
// Expects an env var VITE_GOOGLE_STT_PROXY_URL that accepts POST JSON:
// { audioBase64: string, mimeType: string, languageCode: string }
// and responds with { transcript: string } or compatible shape.

export async function transcribeGoogleAudio(
  audio: Blob,
  languageCode: string
): Promise<string | null> {
  const url = (import.meta as any).env?.VITE_GOOGLE_STT_PROXY_URL as string | undefined
  if (!url) return null

  const mimeType = audio.type || 'audio/m4a'
  const audioBase64 = await blobToBase64(audio)

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audioBase64, mimeType, languageCode }),
    })
    if (!res.ok) return null
    const data = await res.json().catch(() => ({} as any))
    const txt = data?.transcript || data?.text || data?.result || null
    return typeof txt === 'string' && txt.trim() ? txt.trim() : null
  } catch {
    return null
  }
}

async function blobToBase64(b: Blob): Promise<string> {
  const buf = await b.arrayBuffer()
  let binary = ''
  const bytes = new Uint8Array(buf)
  const len = bytes.byteLength
  for (let i = 0; i < len; i++) binary += String.fromCharCode(bytes[i])
  // btoa expects binary string; this is safe for audio bytes
  return btoa(binary)
}

