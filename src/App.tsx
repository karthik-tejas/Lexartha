import { useCallback, useState } from 'react'
import { AuthScreen, AuthSplash } from './components/AuthScreen'
import { LookupPanel } from './components/LookupPanel'
import { AppHeader, Nav } from './components/Nav'
import { ProfilePanel } from './components/ProfilePanel'
import { RewritePanel } from './components/RewritePanel'
import { VocabPanel } from './components/VocabPanel'
import { useAuth } from './hooks/useAuth'
import { useTheme } from './hooks/useTheme'
import { useVocab } from './hooks/useVocab'
import { signOut } from './lib/auth'
import { lookupWord } from './lib/dictionary'
import type { LookupResult, TabId } from './types'

export default function App() {
  const { user, loading } = useAuth()
  const { theme, setTheme } = useTheme()
  const [tab, setTab] = useState<TabId>('lookup')
  const [result, setResult] = useState<LookupResult | null>(null)
  const [lookupLoading, setLookupLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { entries, addFromLookup, remove, clear, hasWord } = useVocab()

  const handleLookup = useCallback(async (word: string) => {
    setLookupLoading(true)
    setError(null)
    try {
      const next = await lookupWord(word)
      setResult(next)
      setTab('lookup')
    } catch (err) {
      setResult(null)
      setError(err instanceof Error ? err.message : 'Lookup failed.')
    } finally {
      setLookupLoading(false)
    }
  }, [])

  const handleSaveToVocab = useCallback(() => {
    if (!result) return
    addFromLookup(result)
  }, [addFromLookup, result])

  const handleSignOut = useCallback(async () => {
    await signOut()
  }, [])

  if (loading) {
    return <AuthSplash />
  }

  if (!user) {
    return <AuthScreen />
  }

  return (
    <div className="flex min-h-svh flex-col bg-[var(--bg)]">
      <AppHeader />

      <main
        className="mx-auto w-full max-w-2xl flex-1 px-5 py-8"
        style={{
          paddingBottom: 'calc(5.5rem + env(safe-area-inset-bottom))',
        }}
      >
        {tab === 'lookup' && (
          <LookupPanel
            onLookup={handleLookup}
            onSaveToVocab={handleSaveToVocab}
            result={result}
            loading={lookupLoading}
            error={error}
            alreadySaved={result ? hasWord(result.word) : false}
          />
        )}
        {tab === 'vocab' && (
          <VocabPanel
            entries={entries}
            onRemove={remove}
            onClear={clear}
            onSelectWord={(word) => {
              setTab('lookup')
              void handleLookup(word)
            }}
          />
        )}
        {tab === 'rewrite' && <RewritePanel vocab={entries} />}
        {tab === 'profile' && user && (
          <ProfilePanel
            displayName={user.displayName}
            email={user.email}
            providerId={user.providerId}
            theme={theme}
            onThemeChange={setTheme}
            onSignOut={handleSignOut}
          />
        )}
      </main>

      <Nav active={tab} onChange={setTab} vocabCount={entries.length} />
    </div>
  )
}
