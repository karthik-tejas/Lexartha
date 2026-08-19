import { ArrowRight, Loader2, Sparkles } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import type { RewriteResult, VocabEntry } from '../types'
import { rewriteWithVocab } from '../lib/rewrite'

type RewriteProps = {
  vocab: VocabEntry[]
}

function highlightWords(text: string, words: string[]) {
  if (words.length === 0) return text
  const pattern = new RegExp(
    `\\b(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`,
    'gi',
  )
  const parts = text.split(pattern)
  const lower = new Set(words.map((w) => w.toLowerCase()))

  return parts.map((part, i) =>
    lower.has(part.toLowerCase()) ? (
      <mark key={`${part}-${i}`} className="word-highlight">
        {part}
      </mark>
    ) : (
      <span key={`${part}-${i}`}>{part}</span>
    ),
  )
}

export function RewritePanel({ vocab }: RewriteProps) {
  const [sentence, setSentence] = useState('')
  const [result, setResult] = useState<RewriteResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const vocabPreview = useMemo(
    () => vocab.slice(0, 8).map((v) => v.word),
    [vocab],
  )

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    await new Promise((r) => setTimeout(r, 220))
    try {
      const next = rewriteWithVocab(sentence, vocab)
      setResult(next)
    } catch (err) {
      setResult(null)
      setError(err instanceof Error ? err.message : 'Could not rewrite.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="animate-rise mx-auto max-w-2xl">
      <div className="mb-8">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
          Rewrite
        </h1>
        <p className="mt-2 max-w-lg text-[var(--muted)]">
          Paste a sentence. LexArtha rewrites it using words from My Vocab.
        </p>
      </div>

      {vocab.length > 0 ? (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
            Using
          </span>
          {vocabPreview.map((word) => (
            <span
              key={word}
              className="rounded-md bg-[var(--primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--primary)]"
            >
              {word}
            </span>
          ))}
          {vocab.length > 8 && (
            <span className="text-xs text-[var(--muted)]">
              +{vocab.length - 8} more
            </span>
          )}
        </div>
      ) : (
        <div className="mb-5 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted)]">
          My Vocab is empty. Save a few words from Lookup first.
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mb-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow)]"
      >
        <label
          htmlFor="sentence-input"
          className="mb-2 block text-sm font-medium text-[var(--ink-soft)]"
        >
          Your sentence
        </label>
        <textarea
          id="sentence-input"
          value={sentence}
          onChange={(e) => setSentence(e.target.value)}
          rows={4}
          placeholder="e.g. I felt really happy when I heard the good news about the project."
          className="w-full resize-y rounded-xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-base leading-relaxed text-[var(--ink)] outline-none transition-colors duration-200 placeholder:text-[var(--muted)] focus:border-[var(--primary)]"
        />
        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={loading || !sentence.trim() || vocab.length === 0}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--primary)] px-5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[var(--primary-hover)] disabled:opacity-40"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Rewriting…
              </>
            ) : (
              <>
                <Sparkles className="size-4" aria-hidden />
                Rewrite
              </>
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
        <div className="animate-rise-delay space-y-3">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-stretch">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                Original
              </h3>
              <p className="leading-relaxed text-[var(--muted)]">
                {result.original}
              </p>
            </div>
            <div className="hidden items-center justify-center sm:flex">
              <ArrowRight className="size-5 text-[var(--muted)]" aria-hidden />
            </div>
            <div className="rounded-2xl border border-[var(--primary)]/25 bg-[var(--primary-soft)] p-5">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--primary)]">
                Rewritten
              </h3>
              <p className="font-[family-name:var(--font-display)] text-lg leading-snug text-[var(--ink)] sm:text-xl">
                {highlightWords(result.rewritten, result.usedWords)}
              </p>
            </div>
          </div>

          {result.usedWords.length > 0 && (
            <p className="text-sm text-[var(--muted)]">
              Used:{' '}
              <span className="font-semibold text-[var(--primary)]">
                {result.usedWords.join(', ')}
              </span>
            </p>
          )}
        </div>
      )}
    </section>
  )
}
