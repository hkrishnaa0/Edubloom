# 7. Gemini Proxy

## Purpose

- Hide Gemini API key from client
- Forward requests to Gemini securely via a minimal server

## Example Express Server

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

## Usage

- Install dependencies: `npm i express cors @google/genai`
- Set API key: `export GOOGLE_API_KEY=...`
- Run: `node server/index.js` or `ts-node server/index.ts`
- Set `VITE_GEMINI_PROXY_URL` in client `.env`
- Remove `VITE_GEMINI_API_KEY` from client env in production

## Diagram

```mermaid
%% See docs/diagrams/gemini-proxy.mmd for source

sequenceDiagram
  participant Client
  participant Proxy
  participant GeminiAPI
  Client->>Proxy: POST /api/generate
  Proxy->>GeminiAPI: Forward request
  GeminiAPI-->>Proxy: Response
  Proxy-->>Client: Response
```

