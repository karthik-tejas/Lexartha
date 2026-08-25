import { BookMarked, PencilLine, Search, User } from 'lucide-react'
import type { TabId } from '../types'

type NavProps = {
  active: TabId
  onChange: (tab: TabId) => void
  vocabCount: number
}

const tabs: Array<{ id: TabId; label: string; icon: typeof Search }> = [
  { id: 'lookup', label: 'Lookup', icon: Search },
  { id: 'vocab', label: 'Vocab', icon: BookMarked },
  { id: 'rewrite', label: 'Rewrite', icon: PencilLine },
  { id: 'profile', label: 'Profile', icon: User },
]

export function Nav({ active, onChange, vocabCount }: NavProps) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur-md"
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
      aria-label="Primary"
    >
      <div className="mx-auto grid max-w-lg grid-cols-4 gap-1 px-2 pt-2">
        {tabs.map((tab) => {
          const isActive = active === tab.id
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={[
                'relative flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition-colors duration-200',
                isActive
                  ? 'bg-[var(--bg)] text-[var(--ink)]'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]',
              ].join(' ')}
            >
              <Icon
                className="size-5"
                strokeWidth={isActive ? 2.25 : 1.75}
                aria-hidden
              />
              <span>{tab.label}</span>
              {tab.id === 'vocab' && vocabCount > 0 && (
                <span className="absolute right-2 top-1 inline-flex min-w-5 items-center justify-center rounded-md bg-[var(--primary)] px-1 text-[10px] font-bold tabular-nums text-white">
                  {vocabCount}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}

export function AppHeader() {
  return (
    <header
      className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--surface)]/90 backdrop-blur-md"
      style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
    >
      <div className="mx-auto flex max-w-2xl items-center justify-between px-5 pb-3">
        <div className="flex items-baseline gap-2">
          <span className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-[var(--ink)]">
            LexArtha
          </span>
          <span className="text-sm text-[var(--muted)]">Dictionary</span>
        </div>
      </div>
    </header>
  )
}
