import type { LookupResult, WordSense } from '../types'

type ApiMeaning = {
  partOfSpeech: string
  definitions: Array<{
    definition: string
    example?: string
    synonyms?: string[]
  }>
  synonyms?: string[]
}

type ApiEntry = {
  word: string
  phonetic?: string
  phonetics?: Array<{ text?: string }>
  meanings: ApiMeaning[]
}

type WikiDefinition = {
  definition: string
  examples?: string[]
  parsedExamples?: Array<{ example?: string }>
}

type WikiPosBlock = {
  partOfSpeech: string
  definitions: WikiDefinition[]
}

const MAX_SENSES = 8
const MAX_EXAMPLES = 3
const MAX_DEFS_PER_POS = 3

const WIKI_UA = 'LexArthaDictionary/1.0 (personal vocabulary learning app)'

function capitalize(text: string): string {
  if (!text) return text
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function shortDef(definition: string, words = 10): string {
  const cleaned = definition.replace(/\.$/, '').trim()
  const parts = cleaned.split(/\s+/)
  if (parts.length <= words) return cleaned.toLowerCase()
  return `${parts.slice(0, words).join(' ').toLowerCase()}…`
}

function isMultiWord(query: string): boolean {
  return query.trim().split(/\s+/).length > 1
}

function normalizeQuery(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
}

/** Common surface forms idioms appear under across dictionaries */
function queryVariants(query: string): string[] {
  const base = normalizeQuery(query)
  const set = new Set<string>()
  if (!base) return []

  const add = (q: string) => {
    const n = normalizeQuery(q)
    if (n) set.add(n)
  }

  add(base)
  add(base.replace(/[^\w\s'-]/g, ''))
  add(base.replace(/'/g, ''))

  const noArticle = base.replace(/^(a|an|the)\s+/, '')
  add(noArticle)

  // Hyphenated / underscored forms some APIs prefer
  add(base.replace(/\s+/g, '-'))
  add(noArticle.replace(/\s+/g, '-'))

  // Drop trailing punctuation leftovers
  add(base.replace(/[.!?]+$/, ''))

  return [...set]
}

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#0?39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

function isLiteralOnlySense(definition: string): boolean {
  const lower = definition.toLowerCase()
  return (
    lower.includes('used other than figuratively') ||
    lower.includes('see also') ||
    lower.startsWith('alternative form of') ||
    lower.startsWith('the third full-length studio album') ||
    lower.includes('studio album of')
  )
}

function labelPos(pos: string, displayWord: string): string {
  let next = (pos || 'expression').trim() || 'expression'
  if (
    isMultiWord(displayWord) &&
    !/idiom|phrase|expression|proverb/i.test(next)
  ) {
    next = `${next} · idiom`
  }
  return next
}

function examplesForSense(
  word: string,
  partOfSpeech: string,
  definition: string,
  apiExample?: string,
): string[] {
  const examples: string[] = []
  const pos = partOfSpeech.toLowerCase()
  const hint = shortDef(definition, 9)
  const phrase =
    isMultiWord(word) ||
    pos.includes('idiom') ||
    pos.includes('phrase') ||
    pos.includes('expression')

  if (apiExample?.trim()) {
    examples.push(stripHtml(apiExample.trim()))
  }

  const crafted: string[] = []

  if (phrase) {
    crafted.push(`She used “${word}” to mean ${hint}.`)
    crafted.push(`In conversation, “${word}” usually means ${hint}.`)
    crafted.push(`Once you know it, “${word}” is simply: ${hint}.`)
  } else if (pos.includes('verb')) {
    crafted.push(
      `She chose to ${word} carefully, since it meant to ${hint}.`,
    )
    crafted.push(
      `When the team needed to ${hint}, they decided to ${word}.`,
    )
  } else if (pos.includes('noun')) {
    crafted.push(`The ${word} stood out because it was ${hint}.`)
    crafted.push(
      `He explained the ${word} simply: it refers to ${hint}.`,
    )
  } else if (pos.includes('adjective') || pos.includes('adj')) {
    crafted.push(`The mood felt ${word} — ${hint}.`)
    crafted.push(
      `People called it ${word} whenever something was ${hint}.`,
    )
  } else if (pos.includes('adverb')) {
    crafted.push(
      `They spoke ${word}, in a way that was ${hint}.`,
    )
    crafted.push(
      `She handled it ${word}, which matched the idea of being ${hint}.`,
    )
  } else {
    crafted.push(
      `In this sense, “${word}” is used when something is ${hint}.`,
    )
    crafted.push(`${capitalize(word)} here means ${hint}.`)
  }

  for (const sentence of crafted) {
    if (examples.length >= MAX_EXAMPLES) break
    const normalized = sentence.toLowerCase()
    if (examples.some((e) => e.toLowerCase() === normalized)) continue
    examples.push(sentence)
  }

  return examples.slice(0, MAX_EXAMPLES)
}

function collectSynonyms(meanings: ApiMeaning[]): string[] {
  const set = new Set<string>()
  for (const meaning of meanings) {
    for (const s of meaning.synonyms ?? []) set.add(s.toLowerCase())
    for (const def of meaning.definitions) {
      for (const s of def.synonyms ?? []) set.add(s.toLowerCase())
    }
  }
  return [...set].slice(0, 12)
}

function toLookupResult(
  word: string,
  phonetic: string | undefined,
  senses: WordSense[],
  synonyms: string[],
): LookupResult {
  const partsOfSpeech = [...new Set(senses.map((s) => s.partOfSpeech))]
  const primary = senses[0]

  return {
    word,
    phonetic,
    partsOfSpeech,
    senses,
    senseCount: senses.length,
    partOfSpeech: primary.partOfSpeech,
    meaning: primary.definition,
    example: primary.examples[0] ?? '',
    synonyms,
  }
}

function buildSensesFromApi(
  entries: ApiEntry[],
  displayWord: string,
): WordSense[] {
  const senses: WordSense[] = []
  const seen = new Set<string>()

  for (const entry of entries) {
    for (const meaning of entry.meanings ?? []) {
      const pos = labelPos(meaning.partOfSpeech || 'unknown', displayWord)
      let taken = 0
      for (const def of meaning.definitions) {
        if (taken >= MAX_DEFS_PER_POS) break
        if (!def.definition?.trim()) continue
        const key = `${pos}::${def.definition.toLowerCase()}`
        if (seen.has(key)) continue
        seen.add(key)
        taken += 1

        senses.push({
          partOfSpeech: pos,
          definition: def.definition,
          examples: examplesForSense(
            displayWord,
            pos,
            def.definition,
            def.example,
          ),
        })

        if (senses.length >= MAX_SENSES) return senses
      }
    }
  }

  return senses
}

async function soft<T>(promise: Promise<T | null>): Promise<T | null> {
  try {
    return await promise
  } catch {
    return null
  }
}

async function firstHit(
  tasks: Array<() => Promise<LookupResult | null>>,
): Promise<LookupResult | null> {
  for (const task of tasks) {
    const hit = await soft(task())
    if (hit?.senses?.length) return hit
  }
  return null
}

async function lookupFreeDictionary(
  query: string,
): Promise<LookupResult | null> {
  const response = await fetch(
    `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(query)}`,
  )

  if (response.status === 404) return null
  if (!response.ok) return null

  const data = (await response.json()) as ApiEntry[]
  if (!Array.isArray(data) || !data.length) return null

  const displayWord = data[0].word || query
  const senses = buildSensesFromApi(data, displayWord)
  if (!senses.length) return null

  const phonetic =
    data[0].phonetic ||
    data[0].phonetics?.find((p) => p.text)?.text ||
    data.map((e) => e.phonetic).find(Boolean) ||
    undefined

  return toLookupResult(
    displayWord,
    phonetic,
    senses,
    collectSynonyms(data.flatMap((e) => e.meanings ?? [])),
  )
}

async function lookupWiktionaryExact(
  query: string,
): Promise<LookupResult | null> {
  const title = query.trim().toLowerCase().replace(/\s+/g, '_')
  const response = await fetch(
    `https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(title)}`,
    {
      headers: {
        Accept: 'application/json',
        'Api-User-Agent': WIKI_UA,
      },
    },
  )

  if (response.status === 404 || response.status === 429) return null
  if (!response.ok) return null

  const data = (await response.json()) as { en?: WikiPosBlock[] }
  return sensesFromWikiBlocks(query, data.en)
}

function sensesFromWikiBlocks(
  query: string,
  blocks: WikiPosBlock[] | undefined,
): LookupResult | null {
  if (!blocks?.length) return null

  const senses: WordSense[] = []
  const seen = new Set<string>()
  const displayWord = normalizeQuery(query)

  for (const block of blocks) {
    const pos = labelPos(block.partOfSpeech || 'expression', displayWord)
    let taken = 0

    for (const def of block.definitions ?? []) {
      if (taken >= MAX_DEFS_PER_POS) break
      const definition = stripHtml(def.definition || '')
      if (!definition || isLiteralOnlySense(definition)) continue

      const key = `${pos}::${definition.toLowerCase()}`
      if (seen.has(key)) continue
      seen.add(key)
      taken += 1

      const wikiExamples = [
        ...(def.examples ?? []),
        ...((def.parsedExamples
          ?.map((p) => p.example)
          .filter(Boolean) as string[]) ?? []),
      ]
        .map(stripHtml)
        .filter(Boolean)

      senses.push({
        partOfSpeech: pos,
        definition,
        examples: examplesForSense(
          displayWord,
          pos,
          definition,
          wikiExamples[0],
        ),
      })

      if (senses.length >= MAX_SENSES) break
    }
    if (senses.length >= MAX_SENSES) break
  }

  if (!senses.length) return null
  return toLookupResult(displayWord, undefined, senses, [])
}

function scoreTitleMatch(query: string, title: string): number {
  const q = normalizeQuery(query)
  const t = normalizeQuery(title)
  if (t === q) return 100
  if (t === q.replace(/^(a|an|the)\s+/, '')) return 95
  if (q === t.replace(/^(a|an|the)\s+/, '')) return 95
  if (t.includes(q) || q.includes(t)) return 80

  const qWords = new Set(q.split(/\s+/))
  const tWords = t.split(/\s+/)
  const overlap = tWords.filter((w) => qWords.has(w)).length
  return overlap * 10 - Math.abs(tWords.length - qWords.size) * 2
}

async function lookupWiktionaryViaSearch(
  query: string,
): Promise<LookupResult | null> {
  const searchUrl =
    `https://en.wiktionary.org/w/api.php?` +
    new URLSearchParams({
      action: 'query',
      list: 'search',
      srsearch: `"${query}" ${query}`,
      srnamespace: '0',
      srlimit: '8',
      format: 'json',
      origin: '*',
    }).toString()

  const response = await fetch(searchUrl, {
    headers: { 'Api-User-Agent': WIKI_UA },
  })
  if (!response.ok) return null

  const data = (await response.json()) as {
    query?: { search?: Array<{ title: string }> }
  }
  const titles = (data.query?.search ?? [])
    .map((s) => s.title)
    .filter((title) => title.split('').every((c) => {
      const code = c.charCodeAt(0)
      return code >= 32 && code <= 126
    }))
    .sort(
      (a, b) => scoreTitleMatch(query, b) - scoreTitleMatch(query, a),
    )

  for (const title of titles.slice(0, 5)) {
    if (scoreTitleMatch(query, title) < 20) continue
    const hit = await soft(lookupWiktionaryExact(title))
    if (hit) {
      return {
        ...hit,
        word: normalizeQuery(title),
      }
    }
  }

  return null
}

const DATAMUSE_POS: Record<string, string> = {
  n: 'noun',
  v: 'verb',
  adj: 'adjective',
  adv: 'adverb',
  u: 'expression',
  N: 'noun',
}

async function lookupDatamuse(query: string): Promise<LookupResult | null> {
  const url =
    `https://api.datamuse.com/words?` +
    new URLSearchParams({
      sp: query,
      md: 'd',
      max: '8',
    }).toString()

  const response = await fetch(url)
  if (!response.ok) return null

  const rows = (await response.json()) as Array<{
    word: string
    defs?: string[]
    defHeadword?: string
  }>

  if (!Array.isArray(rows) || !rows.length) return null

  // Prefer exact / near-exact spellings with real defs
  const ranked = [...rows].sort((a, b) => {
    const as = scoreTitleMatch(query, a.word)
    const bs = scoreTitleMatch(query, b.word)
    return bs - as
  })

  for (const row of ranked) {
    if (scoreTitleMatch(query, row.word) < 70 && isMultiWord(query)) {
      // For phrases, require a strong match
      if (scoreTitleMatch(query, row.word) < 90) continue
    }

    const defs = (row.defs ?? []).filter(Boolean)
    if (!defs.length) continue

    const displayWord = normalizeQuery(row.word)
    const senses: WordSense[] = []
    const seen = new Set<string>()

    for (const rawDef of defs) {
      if (senses.length >= MAX_SENSES) break
      const tab = rawDef.indexOf('\t')
      const code = tab >= 0 ? rawDef.slice(0, tab).trim() : 'u'
      const definition = (tab >= 0 ? rawDef.slice(tab + 1) : rawDef).trim()
      if (!definition || isLiteralOnlySense(definition)) continue

      const pos = labelPos(DATAMUSE_POS[code] ?? 'expression', displayWord)
      const key = `${pos}::${definition.toLowerCase()}`
      if (seen.has(key)) continue
      seen.add(key)

      senses.push({
        partOfSpeech: pos,
        definition,
        examples: examplesForSense(displayWord, pos, definition),
      })
    }

    if (senses.length) {
      return toLookupResult(displayWord, undefined, senses, [])
    }
  }

  return null
}

/**
 * Look up a word, idiom, or expression across multiple free internet sources.
 * Order: Free Dictionary → Wiktionary (exact + variants) → Wiktionary search → Datamuse.
 * Every returned sense includes a meaning and 1–3 example sentences.
 */
export async function lookupWord(raw: string): Promise<LookupResult> {
  const query = normalizeQuery(raw)
  if (!query) throw new Error('Enter a word or idiom to look up.')
  if (!/[a-z]/i.test(query)) {
    throw new Error('Enter a word or idiom using letters.')
  }

  const variants = queryVariants(query)

  // 1) Free Dictionary — primary + spelling variants
  const freeHit = await firstHit(
    variants.map((v) => () => lookupFreeDictionary(v)),
  )
  if (freeHit) return freeHit

  // 2) Wiktionary exact titles (with/without articles, hyphens)
  const wikiExact = await firstHit(
    variants.map((v) => () => lookupWiktionaryExact(v)),
  )
  if (wikiExact) return wikiExact

  // 3) Wiktionary full-text search → best matching entry
  const wikiSearch = await soft(lookupWiktionaryViaSearch(query))
  if (wikiSearch) return wikiSearch

  // Also search without leading article
  const noArticle = query.replace(/^(a|an|the)\s+/, '')
  if (noArticle !== query) {
    const wikiSearch2 = await soft(lookupWiktionaryViaSearch(noArticle))
    if (wikiSearch2) return wikiSearch2
  }

  // 4) Datamuse lexical / idiom definitions
  const datamuseHit = await firstHit(
    variants.map((v) => () => lookupDatamuse(v)),
  )
  if (datamuseHit) return datamuseHit

  throw new Error(
    isMultiWord(query)
      ? `No definition found for “${query}”. Try another wording of the idiom, or check the spelling.`
      : `No definition found for “${query}”. Try another spelling.`,
  )
}
