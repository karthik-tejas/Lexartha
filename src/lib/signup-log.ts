import { Capacitor } from '@capacitor/core'
import type { AuthUser } from './auth'

const LOGGED_PREFIX = 'lexartha-signup-logged-'

function loggedKey(uid: string): string {
  return `${LOGGED_PREFIX}${uid}`
}

export function isSignupLogged(uid: string): boolean {
  try {
    return window.localStorage.getItem(loggedKey(uid)) === '1'
  } catch {
    return false
  }
}

export function markSignupLogged(uid: string): void {
  try {
    window.localStorage.setItem(loggedKey(uid), '1')
  } catch {
    // ignore quota errors
  }
}

export async function logSignupIfNeeded(user: AuthUser): Promise<void> {
  if (isSignupLogged(user.uid)) return

  const url = import.meta.env.VITE_SIGNUP_LOG_URL
  const token = import.meta.env.VITE_SIGNUP_LOG_TOKEN

  if (!url || !token) {
    return
  }

  const payload = {
    token,
    uid: user.uid,
    email: user.email ?? '',
    display_name: user.displayName ?? '',
    provider: user.providerId,
    signed_up_at: new Date().toISOString(),
    platform: Capacitor.getPlatform(),
    app_version: import.meta.env.VITE_APP_VERSION ?? '1.0.0',
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      return
    }

    const result = (await response.json()) as { ok?: boolean }
    if (result.ok !== false) {
      markSignupLogged(user.uid)
    }
  } catch {
    // Non-blocking: auth should succeed even if analytics logging fails.
  }
}
