import { LogOut, Moon, Sun, User } from 'lucide-react'
import { useState } from 'react'
import type { Theme } from '../lib/theme'

type ProfilePanelProps = {
  displayName: string | null
  email: string | null
  providerId: string
  theme: Theme
  onThemeChange: (theme: Theme) => void
  onSignOut: () => void
}

function getInitials(displayName: string | null, email: string | null): string {
  if (displayName?.trim()) {
    const parts = displayName.trim().split(/\s+/).filter(Boolean)
    if (parts.length >= 2) {
      return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase()
    }
    return parts[0].slice(0, 2).toUpperCase()
  }

  if (email) {
    return email.slice(0, 2).toUpperCase()
  }

  return 'LA'
}

function getDisplayLabel(displayName: string | null, email: string | null): string {
  if (displayName?.trim()) return displayName.trim()
  if (email) return email.split('@')[0] ?? 'LexArtha user'
  return 'LexArtha user'
}

function providerLabel(providerId: string): string {
  if (providerId.includes('google')) return 'Google'
  if (providerId.includes('password') || providerId.includes('email')) return 'Email'
  return 'Account'
}

export function ProfilePanel({
  displayName,
  email,
  providerId,
  theme,
  onThemeChange,
  onSignOut,
}: ProfilePanelProps) {
  const [confirmSignOut, setConfirmSignOut] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const name = getDisplayLabel(displayName, email)
  const initials = getInitials(displayName, email)

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await onSignOut()
    } finally {
      setSigningOut(false)
      setConfirmSignOut(false)
    }
  }

  return (
    <section className="animate-rise mx-auto max-w-2xl">
      <div className="mb-8">
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
          Profile
        </h1>
        <p className="mt-2 max-w-md text-[var(--muted)]">
          Your account and app preferences.
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div
            className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary-soft)] font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--primary)]"
            aria-hidden
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-[family-name:var(--font-display)] text-xl font-semibold text-[var(--ink)]">
              {name}
            </p>
            {email && (
              <p className="mt-0.5 truncate text-sm text-[var(--muted)]">{email}</p>
            )}
            <span className="mt-2 inline-flex items-center gap-1 rounded-md bg-[var(--bg)] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-soft)]">
              <User className="size-3" aria-hidden />
              {providerLabel(providerId)}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-sm">
        <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Appearance
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Choose light or dark mode for LexArtha.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onThemeChange('light')}
            aria-pressed={theme === 'light'}
            className={[
              'flex min-h-12 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors duration-200',
              theme === 'light'
                ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-soft)] hover:border-[var(--line-strong)]',
            ].join(' ')}
          >
            <Sun className="size-4" aria-hidden />
            Light
          </button>
          <button
            type="button"
            onClick={() => onThemeChange('dark')}
            aria-pressed={theme === 'dark'}
            className={[
              'flex min-h-12 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors duration-200',
              theme === 'dark'
                ? 'border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]'
                : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-soft)] hover:border-[var(--line-strong)]',
            ].join(' ')}
          >
            <Moon className="size-4" aria-hidden />
            Dark
          </button>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-sm">
        <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          Account
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Sign out to switch accounts or use LexArtha on a shared device.
        </p>

        {!confirmSignOut ? (
          <button
            type="button"
            onClick={() => setConfirmSignOut(true)}
            className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-4 text-sm font-semibold text-[var(--ink-soft)] transition-colors duration-200 hover:border-red-200 hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"
          >
            <LogOut className="size-4" aria-hidden />
            Sign out
          </button>
        ) : (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-sm text-[var(--muted)]">Sign out of LexArtha?</span>
            <button
              type="button"
              onClick={() => setConfirmSignOut(false)}
              disabled={signingOut}
              className="min-h-11 rounded-lg border border-[var(--line)] px-3 text-sm font-medium text-[var(--ink-soft)] transition-colors duration-200 hover:bg-[var(--bg)] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              disabled={signingOut}
              className="min-h-11 rounded-lg bg-[var(--danger)] px-4 text-sm font-semibold text-white transition-opacity duration-200 hover:opacity-95 disabled:opacity-50"
            >
              {signingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
