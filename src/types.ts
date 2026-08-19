export type WordSense = {
  partOfSpeech: string
  definition: string
  examples: string[]
}

export type VocabEntry = {
  id: string
  word: string
  phonetic?: string
  /** Primary POS for badges / rewrite */
  partOfSpeech: string
  /** Primary definition (first sense) */
  meaning: string
  /** Primary example (first sense) */
  example: string
  senses: WordSense[]
  synonyms: string[]
  savedAt: number
}

export type LookupResult = {
  word: string
  phonetic?: string
  /** Distinct parts of speech present (noun, verb, …) */
  partsOfSpeech: string[]
  senses: WordSense[]
  senseCount: number
  /** Convenience: first sense */
  partOfSpeech: string
  meaning: string
  example: string
  synonyms: string[]
}

export type RewriteResult = {
  original: string
  rewritten: string
  usedWords: string[]
  replacements: Array<{ from: string; to: string }>
}

export type TabId = 'lookup' | 'vocab' | 'rewrite' | 'profile'
