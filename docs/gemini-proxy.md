Gemini proxy (server-side) — hide API key

Overview
- This app can call Gemini directly from the browser using `@google/genai`, but that exposes the API key.
- For production, run a tiny server that forwards requests to Gemini and set `VITE_GEMINI_PROXY_URL` to that endpoint.

Minimal Express server (Node 18+)

```ts
// server/index.ts
import express from 'express'
import cors from 'cors'
import { GoogleGenAI } from '@google/genai'

const app = express()
app.use(cors())
app.use(express.json({ limit: '2mb' }))

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY || process.env.GEMINI_API_KEY })

app.post('/api/generate', async (req, res) => {
  try {
    const { model, contents, config } = req.body || {}
    if (!model || !contents) return res.status(400).json({ error: 'model and contents required' })
    const out = await ai.models.generateContent({ model, contents, config })
    res.json(out)
  } catch (e: any) {
    console.error('proxy error', e)
    res.status(500).json({ error: e?.message || 'proxy failed' })
  }
})

const port = process.env.PORT || 8787
app.listen(port, () => console.log('Gemini proxy listening on :' + port))
```

Run locally
- `npm i express cors @google/genai`
- `export GOOGLE_API_KEY=...`
- `node server/index.js` (or `ts-node server/index.ts`)

Configure the app
- In `.env`, set `VITE_GEMINI_PROXY_URL=http://localhost:8787/api/generate`
- Remove `VITE_GEMINI_API_KEY` from the client env in production

Request shape from the client
```json
{
  "model": "gemini-2.5-flash",
  "contents": [ { "role": "user", "parts": [{ "text": "Recent gallery" }] } ],
  "config": {
    "tools": [ { "functionDeclarations": [ /* ... */ ] } ],
    "systemInstruction": "...",
    "toolConfig": { "functionCallingConfig": { "mode": "auto" } }
  }
}
```

