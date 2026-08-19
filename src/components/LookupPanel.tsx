import { BookmarkPlus, Check, Loader2, Search, X } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { LookupResult, WordSense } from '../types'

type LookupProps = {
  onLookup: (word: string) => Promise<void>
  onSaveToVocab: () => void
  result: LookupResult | null
  loading: boolean
  error: string | null
  alreadySaved: boolean
}

function groupByPartOfSpeech(senses: WordSense[]) {
  const groups: Array<{ partOfSpeech: string; senses: WordSense[] }> = []
  const index = new Map<string, number>()

  for (const sense of senses) {
    const key = sense.partOfSpeech
    const existing = index.get(key)
    if (existing === undefined) {
      index.set(key, groups.length)
      groups.push({ partOfSpeech: key, senses: [sense] })
    } else {
      groups[existing].senses.push(sense)
    }
  }

  return groups
}

export function LookupPanel({
  onLookup,
  onSaveToVocab,
  result,
  loading,
  error,
  alreadySaved,
}: LookupProps) {
  const [query, setQuery] = useState('')
  const [dismissedSave, setDismissedSave] = useState(false)
  const [saveFlash, setSaveFlash] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setDismissedSave(false)
    setSaveFlash(false)
  }, [result?.word])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setDismissedSave(false)
    await onLookup(query)
  }

  async function lookupRelated(word: string) {
    setQuery(word)
    setDismissedSave(false)
    await onLookup(word)
  }

  function handleSave() {
    onSaveToVocab()
    setSaveFlash(true)
  }

  const showSavePrompt = Boolean(result && !alreadySaved && !dismissedSave)
  const groups = result ? groupByPartOfSpeech(result.senses) : []

  return (
    <section className="animate-rise mx-auto max-w-2xl">
      <div className="mb-8">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
          Look up a word
        </h1>
        <p className="mt-2 max-w-md text-[var(--muted)]">
          Look up words, idioms, and expressions — every meaning with matching
          sentences. Save only when you want to keep it.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mb-6">
        <label
          htmlFor="word-search"
          className="mb-2 block text-sm font-medium text-[var(--ink-soft)]"
        >
          Word or idiom
        </label>
        <div className="flex gap-2">
          <div className="flex min-h-12 flex-1 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3.5 transition-colors duration-200 focus-within:border-[var(--primary)]">
            <Search
              className="size-5 shrink-0 text-[var(--muted)]"
              strokeWidth={1.75}
              aria-hidden
            />
            <input
              id="word-search"
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. light, break the ice, piece of cake"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className="w-full border-0 bg-transparent py-3 text-base text-[var(--ink)] outline-none placeholder:text-[var(--muted)]"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  inputRef.current?.focus()
                }}
                aria-label="Clear search"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-[var(--muted)] transition-colors duration-200 hover:bg-[var(--bg)] hover:text-[var(--ink)]"
              >
                <X className="size-4" strokeWidth={2} aria-hidden />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="inline-flex min-h-12 min-w-28 items-center justify-center gap-2 rounded-xl bg-[var(--ink)] px-5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[var(--ink-soft)] disabled:opacity-40"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Searching…
              </>
            ) : (
              'Define'
            )}
          </button>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-red-200 bg-[var(--danger-soft)] px-4 py-3 text-sm text-[var(--danger)]"
        >
          {error}
        </div>
      )}

      {result && (
        <article className="animate-rise-delay overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] shadow-[var(--shadow)]">
          {showSavePrompt && (
            <div
              role="region"
              aria-label="Save to My Vocab"
              className="flex flex-col gap-3 border-b border-[var(--line)] bg-[var(--primary-soft)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
            >
              <div className="min-w-0">
                <p className="font-[family-name:var(--font-display)] text-base font-semibold text-[var(--ink)]">
                  Save “{result.word}” to My Vocab?
                </p>
                <p className="mt-0.5 text-sm text-[var(--muted)]">
                  Optional — only saved words are used in Rewrite.
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => setDismissedSave(true)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3.5 text-sm font-medium text-[var(--ink-soft)] transition-colors duration-200 hover:bg-[var(--bg)]"
                >
                  <X className="size-4" aria-hidden />
                  Not now
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3.5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[var(--primary-hover)]"
                >
                  <BookmarkPlus className="size-4" aria-hidden />
                  Save
                </button>
              </div>
            </div>
          )}

          {(alreadySaved || saveFlash) && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 border-b border-[var(--line)] bg-[var(--success-soft)] px-5 py-3 text-sm font-medium text-[var(--success)] sm:px-6"
            >
              <Check className="size-4 shrink-0" aria-hidden />
              Saved to My Vocab
            </div>
          )}

          <div className="px-5 py-6 sm:px-6">
            <div className="mb-5">
              <h2 className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-[var(--ink)] sm:text-5xl">
                {result.word}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
                {result.phonetic && <span>{result.phonetic}</span>}
                {result.word.trim().split(/\s+/).length > 1 && (
                  <span className="rounded-md bg-[var(--primary-soft)] px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-[var(--primary)]">
                    Idiom / expression
                  </span>
                )}
                {result.partsOfSpeech.map((pos) => (
                  <span
                    key={pos}
                    className="rounded-md bg-[var(--bg)] px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-[var(--ink-soft)]"
                  >
                    {pos}
                  </span>
                ))}
              </div>
              {result.senseCount > 1 && (
                <p className="mt-3 rounded-lg bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink-soft)]">
                  This word has{' '}
                  <span className="font-semibold text-[var(--ink)]">
                    {result.senseCount} meanings
                  </span>
                  {result.partsOfSpeech.length > 1
                    ? ` across ${result.partsOfSpeech.length} parts of speech`
                    : ''}
                  .
                </p>
              )}
            </div>

            <div className="space-y-6">
              {groups.map((group) => (
                <section key={group.partOfSpeech}>
                  <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">
                    As a {group.partOfSpeech}
                    <span className="rounded-md bg-[var(--primary-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--primary)]">
                      {group.senses.length}
                    </span>
                  </h3>

                  <ol className="space-y-4">
                    {group.senses.map((sense, i) => (
                      <li
                        key={`${group.partOfSpeech}-${i}`}
                        className="rounded-xl border border-[var(--line)] p-4"
                      >
                        <p className="text-[15px] leading-relaxed text-[var(--ink)]">
                          <span className="mr-2 inline-flex size-6 items-center justify-center rounded-md bg-[var(--bg)] text-xs font-semibold tabular-nums text-[var(--muted)]">
                            {i + 1}
                          </span>
                          {sense.definition}
                        </p>
                        <div className="mt-3 space-y-2 border-t border-[var(--line)] pt-3">
                          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                            In a sentence
                          </p>
                          {sense.examples.map((example, ei) => (
                            <p
                              key={ei}
                              className="font-[family-name:var(--font-display)] text-[15px] leading-snug text-[var(--ink-soft)] sm:text-base"
                            >
                              “{example}”
                            </p>
                          ))}
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>

            {!alreadySaved && dismissedSave && (
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-medium text-[var(--primary)] transition-colors duration-200 hover:border-[var(--primary)] hover:bg-[var(--primary-soft)]"
                >
                  <BookmarkPlus className="size-4" aria-hidden />
                  Add to My Vocab
                </button>
              </div>
            )}

            {result.synonyms.length > 0 && (
              <div className="mt-6">
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                  Related
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.synonyms.slice(0, 8).map((syn) => (
                    <button
                      key={syn}
                      type="button"
                      onClick={() => void lookupRelated(syn)}
                      className="min-h-9 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink-soft)] transition-colors duration-200 hover:border-[var(--line-strong)] hover:bg-[var(--bg)] hover:text-[var(--ink)]"
                    >
                      {syn}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </article>
      )}

      {!result && !error && !loading && (
        <div className="rounded-2xl border border-dashed border-[var(--line-strong)] bg-[var(--surface)] px-6 py-14 text-center">
          <p className="font-[family-name:var(--font-display)] text-xl font-medium text-[var(--ink)]">
            Try a word to begin
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--muted)]">
            Try a word like light, or an idiom like break the ice or piece of
            cake.
          </p>
        </div>
      )}
    </section>
  )
}
