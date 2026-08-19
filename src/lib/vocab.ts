import type { VocabEntry } from '../types'

const STORAGE_KEY = 'lexartha-vocab-v1'

function normalizeEntry(raw: VocabEntry): VocabEntry {
  const senses =
    raw.senses?.length > 0
      ? raw.senses
      : [
          {
            partOfSpeech: raw.partOfSpeech || 'unknown',
            definition: raw.meaning,
            examples: raw.example ? [raw.example] : [],
          },
        ]

  return {
    ...raw,
    senses,
    partOfSpeech: raw.partOfSpeech || senses[0].partOfSpeech,
    meaning: raw.meaning || senses[0].definition,
    example: raw.example || senses[0].examples[0] || '',
    synonyms: raw.synonyms ?? [],
  }
}

export function loadVocab(): VocabEntry[] {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ??
      localStorage.getItem('lexora-vocab-v2') ??
      localStorage.getItem('lexora-vocab-v1')
    if (!raw) return []
    const parsed = JSON.parse(raw) as VocabEntry[]
    if (!Array.isArray(parsed)) return []
    return parsed.map(normalizeEntry)
  } catch {
    return []
  }
}

export function saveVocab(entries: VocabEntry[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
}

export function upsertVocab(
  entries: VocabEntry[],
  next: Omit<VocabEntry, 'id' | 'savedAt'> & { id?: string; savedAt?: number },
): VocabEntry[] {
  const normalized = next.word.trim().toLowerCase()
  const existingIndex = entries.findIndex(
    (e) => e.word.toLowerCase() === normalized,
  )

  const entry: VocabEntry = normalizeEntry({
    id: next.id ?? crypto.randomUUID(),
    word: next.word.trim(),
    phonetic: next.phonetic,
    partOfSpeech: next.partOfSpeech,
    meaning: next.meaning,
    example: next.example,
    senses: next.senses ?? [],
    synonyms: next.synonyms,
    savedAt: Date.now(),
  })

  if (existingIndex >= 0) {
    const updated = [...entries]
    updated[existingIndex] = {
      ...entry,
      id: entries[existingIndex].id,
      savedAt: entries[existingIndex].savedAt,
    }
    return [
      updated[existingIndex],
      ...updated.filter((_, i) => i !== existingIndex),
    ]
  }

  return [entry, ...entries]
}

export function removeVocab(entries: VocabEntry[], id: string): VocabEntry[] {
  return entries.filter((e) => e.id !== id)
}
