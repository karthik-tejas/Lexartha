import { BookOpen, Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { VocabEntry } from '../types'

type VocabProps = {
  entries: VocabEntry[]
  onRemove: (id: string) => void
  onClear: () => void
  onSelectWord: (word: string) => void
}

export function VocabPanel({
  entries,
  onRemove,
  onClear,
  onSelectWord,
}: VocabProps) {
  const [confirmClear, setConfirmClear] = useState(false)

  return (
    <section className="animate-rise mx-auto max-w-3xl">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
            My Vocab
          </h1>
          <p className="mt-2 max-w-md text-[var(--muted)]">
            Words you chose to keep — used when you rewrite sentences.
          </p>
        </div>
        {entries.length > 0 && !confirmClear && (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="min-h-11 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--muted)] transition-colors duration-200 hover:border-red-200 hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
          >
            Clear all
          </button>
        )}
        {confirmClear && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-[var(--muted)]">Remove all words?</span>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="min-h-11 rounded-lg border border-[var(--line)] px-3 text-sm font-medium text-[var(--ink-soft)] transition-colors duration-200 hover:bg-[var(--bg)]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onClear()
                setConfirmClear(false)
              }}
              className="min-h-11 rounded-lg bg-[var(--danger)] px-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-red-700"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--line-strong)] bg-[var(--surface)] px-6 py-16 text-center">
          <BookOpen
            className="mx-auto mb-4 size-9 text-[var(--muted)]"
            strokeWidth={1.5}
            aria-hidden
          />
          <p className="font-[family-name:var(--font-display)] text-xl font-medium text-[var(--ink)]">
            No saved words yet
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--muted)]">
            Look up a word, then tap Save when you want it here.
          </p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {entries.map((entry, index) => (
            <li
              key={entry.id}
              className="animate-rise group rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 transition-colors duration-200 hover:border-[var(--line-strong)]"
              style={{ animationDelay: `${Math.min(index, 8) * 35}ms` }}
            >
              <div className="mb-3 flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onSelectWord(entry.word)}
                  className="min-h-11 text-left"
                >
                  <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--ink)] transition-colors group-hover:text-[var(--primary)]">
                    {entry.word}
                  </h2>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
                    {entry.phonetic && <span>{entry.phonetic}</span>}
                    {entry.word.trim().split(/\s+/).length > 1 && (
                      <span className="rounded-md bg-[var(--primary-soft)] px-2 py-0.5 font-semibold uppercase tracking-wide text-[var(--primary)]">
                        Idiom
                      </span>
                    )}
                    {[
                      ...new Set(
                        (entry.senses?.length
                          ? entry.senses.map((s) => s.partOfSpeech)
                          : [entry.partOfSpeech]
                        ).filter(Boolean),
                      ),
                    ].map((pos) => (
                      <span
                        key={pos}
                        className="rounded-md bg-[var(--bg)] px-2 py-0.5 font-semibold uppercase tracking-wide text-[var(--ink-soft)]"
                      >
                        {pos}
                      </span>
                    ))}
                    {(entry.senses?.length ?? 0) > 1 && (
                      <span className="font-medium text-[var(--primary)]">
                        {entry.senses.length} meanings
                      </span>
                    )}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(entry.id)}
                  aria-label={`Remove ${entry.word} from vocab`}
                  className="inline-flex size-11 items-center justify-center rounded-lg text-[var(--muted)] transition-colors duration-200 hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>

              <p className="mb-3 text-sm leading-relaxed text-[var(--ink-soft)]">
                {entry.meaning}
              </p>
              {entry.example && (
                <p className="border-t border-[var(--line)] pt-3 font-[family-name:var(--font-display)] text-[15px] leading-snug text-[var(--muted)]">
                  “{entry.example}”
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
