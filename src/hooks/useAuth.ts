import { useEffect, useState } from 'react'
import { type AuthUser, subscribeToAuth } from '../lib/auth'
import { isFirebaseConfigured } from '../lib/firebase'
import { logSignupIfNeeded } from '../lib/signup-log'

type UseAuthResult = {
  user: AuthUser | null
  loading: boolean
  configured: boolean
  error: string | null
}

export function useAuth(): UseAuthResult {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const configured = isFirebaseConfigured()

  useEffect(() => {
    if (!configured) {
      setLoading(false)
      return
    }

    return subscribeToAuth(
      (nextUser) => {
        setUser(nextUser)
        setLoading(false)
        if (nextUser) {
          void logSignupIfNeeded(nextUser)
        }
      },
      (message) => {
        setError(message)
        setLoading(false)
      },
    )
  }, [configured])

  return { user, loading, configured, error }
}
