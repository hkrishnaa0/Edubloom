export type WebSearchResult = {
  title: string
  url: string
  snippet?: string
  icon?: string
}

// DuckDuckGo Instant Answer API (CORS-enabled)
// Note: This is not a full web SERP API but provides timely RelatedTopics/Results.
export async function ddgInstantAnswer(query: string, maxResults = 5): Promise<WebSearchResult[]> {
  const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1&no_redirect=1`
  const res = await fetch(url, { headers: { 'Accept': 'application/json' }, cache: 'no-store' })
  if (!res.ok) return []
  const data = await res.json().catch(() => null as any)
  if (!data) return []

  const items: WebSearchResult[] = []

  // Results array: { FirstURL, Text, Icon }
  if (Array.isArray(data.Results)) {
    for (const r of data.Results) {
      if (r?.FirstURL && r?.Text) {
        items.push({ title: r.Text, url: r.FirstURL, snippet: r.Text, icon: r?.Icon?.URL })
      }
      if (items.length >= maxResults) break
    }
  }

  // RelatedTopics can be nested; flatten
  function flattenTopics(arr: any[]): any[] {
    const out: any[] = []
    for (const t of arr) {
      if (t?.FirstURL && t?.Text) out.push(t)
      if (Array.isArray(t?.Topics)) out.push(...flattenTopics(t.Topics))
    }
    return out
  }

  if (Array.isArray(data.RelatedTopics) && items.length < maxResults) {
    const flat = flattenTopics(data.RelatedTopics)
    for (const t of flat) {
      if (items.find((x) => x.url === t.FirstURL)) continue
      items.push({ title: t.Text, url: t.FirstURL, snippet: t.Text, icon: t?.Icon?.URL })
      if (items.length >= maxResults) break
    }
  }

  // Optional: Abstract/Heading
  if (data.Abstract && data.AbstractURL && items.length < maxResults) {
    items.unshift({ title: data.Heading || query, url: data.AbstractURL, snippet: data.Abstract })
  }

  return items.slice(0, maxResults)
}

export async function webSearchMarkdown(query: string, maxResults = 5): Promise<string> {
  const results = await ddgInstantAnswer(query, maxResults)
  if (!results.length) return 'No live results found.'
  const lines: string[] = []
  lines.push(`Top results for: ${query}`)
  for (const r of results) {
    const title = r.title?.replace(/\s+/g, ' ').trim()
    lines.push(`- [${title}](${r.url})`)
  }
  return lines.join('\n')
}

