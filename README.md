# LexArtha — Personal Dictionary

Look up words with **every meaning** (by noun / verb / adjective / …), save what you want to **My Vocab**, and rewrite sentences using your word bank.

Mobile-ready via **Capacitor** for Google Play Store deployment.

## Features

- **Lookup** — All senses grouped by part of speech, each with matching example sentences (2–3). Optional save to My Vocab.
- **My Vocab** — Your personal word bank (on-device storage).
- **Rewrite** — Paste a sentence; LexArtha rewrites it using My Vocab.

## Web (local)

```bash
npm install
npm run dev
```

## Android / Play Store

Full upload walkthrough + all collaterals:

→ **[play-store/PLAY_STORE_GUIDE.md](play-store/PLAY_STORE_GUIDE.md)**

Quick commands:

```bash
npm run mobile:sync    # builds web assets + syncs into android/
npm run mobile:open    # opens the Android project in Android Studio
```

App ID: `com.lexartha.dictionary`  
App name: **LexArtha**

## Stack

- React + TypeScript + Vite + Tailwind
- [Free Dictionary API](https://dictionaryapi.dev/)
- Capacitor 8 (Android)
- `localStorage` for vocab persistence
