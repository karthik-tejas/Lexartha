import { Loader2, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import {
  sendEmailSignInLink,
  signInWithGoogle,
} from '../lib/auth'
import { isFirebaseConfigured } from '../lib/firebase'

type AuthScreenProps = {
  onSignedIn?: () => void
}

export function AuthScreen({ onSignedIn }: AuthScreenProps) {
  const [email, setEmail] = useState('')
  const [emailSent, setEmailSent] = useState(false)
  const [busy, setBusy] = useState<'google' | 'email' | null>(null)
  const [error, setError] = useState<string | null>(null)

  const configured = isFirebaseConfigured()

  async function handleGoogle() {
    setError(null)
    setBusy('google')
    try {
      await signInWithGoogle()
      onSignedIn?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.')
    } finally {
      setBusy(null)
    }
  }

  async function handleEmail(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy('email')
    try {
      await sendEmailSignInLink(email)
      setEmailSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send sign-in link.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div
      className="flex min-h-svh flex-col bg-[var(--bg)]"
      style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
    >
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-10">
        <div className="animate-rise mb-10 text-center">
          <p className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[var(--ink)]">
            LexArtha
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">Personal Dictionary</p>
        </div>

        <div className="animate-rise rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-sm">
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--ink)]">
            Sign in to continue
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Create your account to start building your vocabulary.
          </p>

          {!configured && (
            <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              Firebase is not configured. Copy <code className="text-xs">.env.example</code> to{' '}
              <code className="text-xs">.env</code> and follow{' '}
              <code className="text-xs">play-store/AUTH_SETUP.md</code>.
            </p>
          )}

          {error && (
            <p
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
              role="alert"
            >
              {error}
            </p>
          )}

          {emailSent ? (
            <div className="mt-6 rounded-xl bg-[var(--primary-soft)] px-4 py-4 text-sm text-[var(--ink)]">
              <p className="font-semibold text-[var(--primary)]">Check your email</p>
              <p className="mt-1 text-[var(--muted)]">
                We sent a sign-in link to <strong className="text-[var(--ink)]">{email}</strong>.
                Open it on this device to continue.
              </p>
            </div>
          ) : (
            <>
              <button
                type="button"
                disabled={!configured || busy !== null}
                onClick={() => void handleGoogle()}
                className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-sm font-semibold text-[var(--ink)] transition hover:bg-[var(--bg)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy === 'google' ? (
                  <Loader2 className="size-5 animate-spin" aria-hidden />
                ) : (
                  <svg className="size-5" viewBox="0 0 24 24" aria-hidden>
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                )}
                Continue with Google
              </button>

              <div className="my-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-[var(--line)]" />
                <span className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
                  or
                </span>
                <div className="h-px flex-1 bg-[var(--line)]" />
              </div>

              <form onSubmit={(e) => void handleEmail(e)} className="space-y-3">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                    Email
                  </span>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--muted)]"
                      aria-hidden
                    />
                    <input
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      disabled={!configured || busy !== null}
                      className="w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] py-3 pl-10 pr-4 text-sm text-[var(--ink)] outline-none ring-[var(--primary)] transition focus:ring-2 disabled:opacity-50"
                    />
                  </div>
                </label>
                <button
                  type="submit"
                  disabled={!configured || busy !== null}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {busy === 'email' && (
                    <Loader2 className="size-4 animate-spin" aria-hidden />
                  )}
                  Send sign-in link
                </button>
              </form>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-[var(--muted)]">
          By signing in you agree to our privacy policy. Your saved vocabulary stays on this device.
        </p>
      </main>
    </div>
  )
}

export function AuthSplash() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-[var(--bg)]">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="size-8 animate-spin text-[var(--primary)]" aria-hidden />
        <p className="text-sm text-[var(--muted)]">Loading LexArtha…</p>
      </div>
    </div>
  )
}
