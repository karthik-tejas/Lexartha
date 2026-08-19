import { useCallback, useEffect, useState } from 'react'
import type { LookupResult, VocabEntry } from '../types'
import { loadVocab, removeVocab, saveVocab, upsertVocab } from '../lib/vocab'

export function useVocab() {
  const [entries, setEntries] = useState<VocabEntry[]>(() => loadVocab())

  useEffect(() => {
    saveVocab(entries)
  }, [entries])

  const addFromLookup = useCallback((result: LookupResult) => {
    setEntries((prev) =>
      upsertVocab(prev, {
        word: result.word,
        phonetic: result.phonetic,
        partOfSpeech: result.partOfSpeech,
        meaning: result.meaning,
        example: result.example,
        senses: result.senses,
        synonyms: result.synonyms,
      }),
    )
  }, [])

  const remove = useCallback((id: string) => {
    setEntries((prev) => removeVocab(prev, id))
  }, [])

  const clear = useCallback(() => setEntries([]), [])

  const hasWord = useCallback(
    (word: string) =>
      entries.some((e) => e.word.toLowerCase() === word.trim().toLowerCase()),
    [entries],
  )

  return { entries, addFromLookup, remove, clear, hasWord }
}
