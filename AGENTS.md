# AGENTS.md

## Cursor Cloud specific instructions

LexArtha is a client-only React + TypeScript + Vite + Tailwind app (no backend server). Vocabulary is persisted in `localStorage`. Dictionary lookups call free public APIs at runtime (`api.dictionaryapi.dev`, `en.wiktionary.org`, `api.datamuse.com`), so network egress to those hosts is required for the Lookup feature to return results. There is no automated test suite.

Standard commands are defined in `package.json` scripts:
- `npm run dev` — Vite dev server on `http://localhost:5173/` (development mode).
- `npm run lint` — `oxlint` (config in `.oxlintrc.json`).
- `npm run build` — `tsc -b && vite build` (typecheck + production build).
- `mobile:*` scripts drive Capacitor/Android and require Android Studio + a `google-services.json`; they are not runnable in this headless cloud environment.

Non-obvious caveat — auth gate blocks the main UI: The entire app (Lookup / My Vocab / Rewrite / Profile) is gated behind Firebase authentication in `src/App.tsx` (`if (!user) return <AuthScreen />`). Firebase is only considered configured when `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, and `VITE_FIREBASE_PROJECT_ID` are set (see `.env.example` and `src/lib/firebase.ts`). Without a real Firebase project the sign-in screen renders with its buttons disabled and you cannot reach the core UI. Sign-in methods are Google (native/Capacitor only) and Firebase email magic-link (needs a live Firebase project + email access), so neither completes in a headless VM.

To develop/test the core UI (Lookup/Vocab/Rewrite) without a Firebase project, temporarily bypass the auth gate in `src/App.tsx` locally (e.g. short-circuit the `if (!user)` / `if (loading)` returns) and revert before committing. Full sign-in requires setting the `VITE_FIREBASE_*` values in a root `.env` per `play-store/AUTH_SETUP.md`. Optional signup analytics uses `VITE_SIGNUP_LOG_URL` / `VITE_SIGNUP_LOG_TOKEN` (a Google Apps Script webhook) and is non-blocking when unset.
