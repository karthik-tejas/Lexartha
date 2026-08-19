import { Capacitor } from '@capacitor/core'
import { FirebaseAuthentication } from '@capacitor-firebase/authentication'
import { App as CapApp } from '@capacitor/app'
import {
  type User,
  isSignInWithEmailLink,
  onAuthStateChanged,
  sendSignInLinkToEmail,
  signInWithEmailLink,
  signOut as firebaseSignOut,
} from 'firebase/auth'
import { getFirebaseAuth, isFirebaseConfigured } from './firebase'

const EMAIL_FOR_SIGN_IN_KEY = 'lexartha-email-for-signin'
const ANDROID_PACKAGE = 'com.lexartha.dictionary'

export type AuthUser = {
  uid: string
  email: string | null
  displayName: string | null
  providerId: string
}

function toAuthUser(user: User): AuthUser {
  const provider = user.providerData[0]?.providerId ?? 'unknown'
  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    providerId: provider,
  }
}

function emailLinkSettings() {
  const origin =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : `https://${import.meta.env.VITE_FIREBASE_AUTH_DOMAIN}`

  return {
    url: origin,
    handleCodeInApp: true,
    android: {
      packageName: ANDROID_PACKAGE,
      installApp: false,
      minimumVersion: '1',
    },
  }
}

export async function signInWithGoogle(): Promise<AuthUser> {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase is not configured.')
  }

  const result = await FirebaseAuthentication.signInWithGoogle()
  const user = result.user

  if (!user) {
    throw new Error('Google sign-in did not return a user.')
  }

  return {
    uid: user.uid,
    email: user.email ?? null,
    displayName: user.displayName ?? null,
    providerId: 'google.com',
  }
}

export async function sendEmailSignInLink(email: string): Promise<void> {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase is not configured.')
  }

  const normalized = email.trim().toLowerCase()
  if (!normalized) {
    throw new Error('Enter your email address.')
  }

  const auth = getFirebaseAuth()
  await sendSignInLinkToEmail(auth, normalized, emailLinkSettings())
  window.localStorage.setItem(EMAIL_FOR_SIGN_IN_KEY, normalized)
}

async function completeEmailSignInFromUrl(url: string): Promise<AuthUser | null> {
  if (!isFirebaseConfigured()) return null

  const auth = getFirebaseAuth()
  if (!isSignInWithEmailLink(auth, url)) return null

  const email = window.localStorage.getItem(EMAIL_FOR_SIGN_IN_KEY)
  if (!email) {
    throw new Error('Open the sign-in link on the same device where you requested it.')
  }

  const credential = await signInWithEmailLink(auth, email, url)
  window.localStorage.removeItem(EMAIL_FOR_SIGN_IN_KEY)

  if (typeof window !== 'undefined' && window.history.replaceState) {
    const clean = window.location.pathname + window.location.hash
    window.history.replaceState({}, document.title, clean)
  }

  return toAuthUser(credential.user)
}

export async function completeEmailSignInIfNeeded(): Promise<AuthUser | null> {
  if (typeof window === 'undefined') return null
  return completeEmailSignInFromUrl(window.location.href)
}

export async function signOut(): Promise<void> {
  if (isFirebaseConfigured()) {
    await firebaseSignOut(getFirebaseAuth()).catch(() => undefined)
  }

  if (Capacitor.isNativePlatform()) {
    await FirebaseAuthentication.signOut().catch(() => undefined)
  }
}

export function subscribeToAuth(
  onUser: (user: AuthUser | null) => void,
  onError?: (message: string) => void,
): () => void {
  if (!isFirebaseConfigured()) {
    onUser(null)
    return () => undefined
  }

  const auth = getFirebaseAuth()

  const unsubscribe = onAuthStateChanged(
    auth,
    (user) => {
      onUser(user ? toAuthUser(user) : null)
    },
    (error) => {
      onError?.(error.message)
      onUser(null)
    },
  )

  return unsubscribe
}

let authListenersInitialized = false

export async function initAuthListeners(): Promise<void> {
  if (authListenersInitialized || !isFirebaseConfigured()) return
  authListenersInitialized = true

  await completeEmailSignInIfNeeded().catch(() => undefined)

  if (Capacitor.isNativePlatform()) {
    await CapApp.addListener('appUrlOpen', ({ url }) => {
      void completeEmailSignInFromUrl(url).catch(() => undefined)
    })
  }
}
