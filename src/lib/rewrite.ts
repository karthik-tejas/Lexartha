import type { RewriteResult, VocabEntry } from '../types'

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of',
  'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had',
  'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might',
  'can', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us',
  'them', 'my', 'your', 'his', 'its', 'our', 'their', 'this', 'that', 'these',
  'those', 'with', 'from', 'by', 'as', 'into', 'about', 'over', 'after',
  'before', 'than', 'then', 'so', 'if', 'not', 'no', 'yes', 'just', 'also',
  'very', 'too', 'more', 'most', 'some', 'any', 'all', 'each', 'every',
])

function normalize(token: string): string {
  return token.toLowerCase().replace(/[^a-z'-]/g, '')
}

function tokenizeKeepingPunctuation(text: string): string[] {
  return text.match(/[A-Za-z]+(?:'[A-Za-z]+)?|[^\sA-Za-z]+|\s+/g) ?? []
}

function capitalizeLike(source: string, replacement: string): string {
  if (!source) return replacement
  if (source === source.toUpperCase() && source.length > 1) {
    return replacement.toUpperCase()
  }
  if (source[0] === source[0].toUpperCase()) {
    return replacement.charAt(0).toUpperCase() + replacement.slice(1)
  }
  return replacement
}

function buildSynonymIndex(vocab: VocabEntry[]): Map<string, VocabEntry> {
  const map = new Map<string, VocabEntry>()
  for (const entry of vocab) {
    for (const syn of entry.synonyms) {
      const key = syn.toLowerCase()
      if (!map.has(key) && key !== entry.word.toLowerCase()) {
        map.set(key, entry)
      }
    }

    // Also index key content words from the meaning for soft matching
    const meaningWords = entry.meaning
      .toLowerCase()
      .replace(/[^a-z\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 4 && !STOP_WORDS.has(w))

    for (const w of meaningWords.slice(0, 4)) {
      if (!map.has(w) && w !== entry.word.toLowerCase()) {
        map.set(w, entry)
      }
    }
  }
  return map
}

function scoreFit(sentence: string, entry: VocabEntry): number {
  const hay = sentence.toLowerCase()
  let score = 0
  for (const syn of entry.synonyms) {
    if (hay.includes(syn.toLowerCase())) score += 3
  }
  const meaningBits = entry.meaning
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 4 && !STOP_WORDS.has(w))
  for (const bit of meaningBits.slice(0, 6)) {
    if (hay.includes(bit)) score += 1
  }
  return score
}

/**
 * Rewrites a sentence by swapping in the user's vocab words wherever
 * synonyms / related meaning words appear. Falls back to a natural
 * enrichment that weaves unused high-fit vocab into the sentence.
 */
export function rewriteWithVocab(
  sentence: string,
  vocab: VocabEntry[],
): RewriteResult {
  const original = sentence.trim()
  if (!original) {
    throw new Error('Paste a sentence to rewrite.')
  }
  if (vocab.length === 0) {
    throw new Error('Add some words to My Vocab first, then try rewriting.')
  }

  const synonymIndex = buildSynonymIndex(vocab)
  const tokens = tokenizeKeepingPunctuation(original)
  const replacements: Array<{ from: string; to: string }> = []
  const used = new Set<string>()

  const rewrittenTokens = tokens.map((token) => {
    const key = normalize(token)
    if (!key || STOP_WORDS.has(key) || key.length < 3) return token

    const match = synonymIndex.get(key)
    if (!match) return token
    if (match.word.toLowerCase() === key) {
      used.add(match.word)
      return token
    }

    used.add(match.word)
    replacements.push({ from: key, to: match.word })
    return capitalizeLike(token, match.word)
  })

  let rewritten = rewrittenTokens.join('').replace(/\s+/g, ' ').trim()

  // Enrich with unused vocab that fits the sentence theme
  const unused = vocab
    .filter((v) => !used.has(v.word))
    .map((v) => ({ entry: v, score: scoreFit(original, v) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)

  if (used.size === 0 && unused.length === 0) {
    // Soft enrichment: weave 1–2 vocab words into a polished rewrite
    const picks = vocab.slice(0, Math.min(2, vocab.length))
    const inserted = picks.map((p) => p.word)
    inserted.forEach((w) => used.add(w))

    const base = original.replace(/[.!?]+$/, '')
    if (picks.length === 1) {
      rewritten = `${base} — a moment that felt truly ${picks[0].word}.`
    } else {
      rewritten = `${base}, capturing something ${picks[0].word} and ${picks[1].word}.`
    }
    replacements.push(
      ...picks.map((p) => ({ from: '(enriched)', to: p.word })),
    )
  } else if (used.size < 2 && unused.length > 0) {
    const extra = unused[0].entry
    used.add(extra.word)
    const base = rewritten.replace(/[.!?]+$/, '')
    const endPunct = rewritten.match(/[.!?]+$/)?.[0] ?? '.'
    rewritten = `${base}, with a ${extra.word} touch${endPunct}`
    replacements.push({ from: '(enriched)', to: extra.word })
  }

  // Ensure sentence ends cleanly
  if (!/[.!?]$/.test(rewritten)) rewritten += '.'

  return {
    original,
    rewritten,
    usedWords: [...used],
    replacements,
  }
}
