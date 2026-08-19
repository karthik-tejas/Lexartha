# Upload LexArtha to Google Play Store

This guide covers everything from accounts to publishing.  
Collaterals prepared for you live in the `play-store/` folder.

---

## A. What I prepared for you (already in the repo)

| File | Purpose |
|------|---------|
| `play-store/graphics/icon-512.png` | Play Store **app icon** (512×512) |
| `play-store/graphics/feature-graphic.png` | Play Store **feature graphic** (1024×500) |
| `play-store/graphics/screenshot-1-lookup.png` | Phone screenshot — Lookup |
| `play-store/graphics/screenshot-2-vocab.png` | Phone screenshot — My Vocab |
| `play-store/graphics/screenshot-3-rewrite.png` | Phone screenshot — Rewrite |
| `play-store/STORE_LISTING.md` | App name, short & full description, Data safety tips |
| `play-store/privacy-policy.html` | Privacy policy page (host this publicly) |
| `play-store/create-keystore.sh` | Script to create your upload signing key |
| `android/` | Native Android project (`com.lexartha.dictionary`) |

App ID: **`com.lexartha.dictionary`**  
App name: **LexArtha**  
Version: **1.0** (`versionCode` 1)

---

## B. What only you can do (accounts & identity)

### 1. Google Play Console account
1. Go to [https://play.google.com/console](https://play.google.com/console)
2. Pay the **one-time $25** developer registration fee
3. Complete identity verification (may take hours–days)

### 2. Host the privacy policy (required)
Play requires a public HTTPS URL.

Easy option — GitHub Pages:
1. Create a public GitHub repo (or use this project if public)
2. Put `play-store/privacy-policy.html` in a `docs/` folder (or `gh-pages` branch)
3. **Edit the file** and replace `[ADD YOUR EMAIL ADDRESS HERE]` with your real email
4. Enable Pages → your URL will look like:  
   `https://YOUR_USERNAME.github.io/YOUR_REPO/privacy-policy.html`

Other options: Notion public page, Google Sites, your own domain.

### 3. Install Android Studio
Download: [https://developer.android.com/studio](https://developer.android.com/studio)  
During setup, install Android SDK + accept licenses.

---

## C. Build a signed App Bundle (.aab) — on your Mac

### 1. Sync the latest web app into Android
```bash
cd "/Users/karthikv/Personal Dictionary"
npm run mobile:sync
npm run mobile:open
```

### 2. Create your upload keystore (once)
```bash
chmod +x play-store/create-keystore.sh
./play-store/create-keystore.sh
```
- Choose strong passwords
- For name/org, use your real name or company
- **Back up** `play-store/signing/lexartha-upload.keystore` + passwords somewhere safe (password manager + cloud backup)
- If you lose this keystore, you generally **cannot update** the same Play listing

### 3. Generate the signed bundle in Android Studio
1. Android Studio opens the `android/` project → wait for Gradle sync
2. Menu: **Build → Generate Signed Bundle / APK…**
3. Choose **Android App Bundle**
4. Select keystore: `play-store/signing/lexartha-upload.keystore`
5. Alias: `lexartha` + your passwords
6. Build type: **release**
7. Finish → note the path to the `.aab` (usually under `android/app/release/`)

---

## D. Create the Play Console listing

### 1. Create app
Play Console → **Create app**
- App name: **LexArtha**
- Default language: English (United States) or English (India)
- App or game: **App**
- Free or paid: **Free** (recommended to start)
- Declarations: accept policies

### 2. Dashboard checklist (complete all)
Work through each required section until the dashboard is green:

| Section | What to enter |
|---------|----------------|
| **Privacy policy** | Your hosted `privacy-policy.html` URL |
| **App access** | Login required — Google or email sign-in (see `AUTH_SETUP.md`) |
| **Ads** | No, app does not contain ads |
| **Content rating** | Start questionnaire → Education / Reference style answers |
| **Target audience** | Choose age groups (e.g. 13+ or Everyone as applicable) |
| **News apps** | No |
| **Data safety** | See `STORE_LISTING.md` — account email/name via Firebase; signup analytics in Google Sheet; vocab on device; dictionary API lookups; no ads |
| **Government apps** | No |

### 3. Store listing graphics & text
**Main store listing →**

Upload from `play-store/graphics/`:
- App icon → `icon-512.png`
- Feature graphic → `feature-graphic.png`
- Phone screenshots → all 3 `screenshot-*.png` (minimum 2 required)

Copy text from `play-store/STORE_LISTING.md`:
- Short description
- Full description

Category: **Education**

### 4. Optional but recommended — real device screenshots
The included screenshots are marketing mockups. For best review odds, also capture 2–3 **real** screenshots from an emulator/phone:
1. Run the app (`npm run mobile:open` → Run)
2. Search `eloquent`, save to vocab, open Rewrite
3. Emulator: camera icon / Screenshot  
4. Upload those too (you can replace the mockups)

---

## E. Release tracks (do Internal testing first)

### 1. Internal testing (strongly recommended)
1. Play Console → **Testing → Internal testing → Create new release**
2. Upload your `.aab`
3. Release name: `1.0 (1)`
4. Add yourself as a tester (your Gmail)
5. Save → Review → Start rollout to Internal testing
6. Install via the tester link on your Android phone
7. Verify: lookup word, idiom, save vocab, rewrite, clear search ×

### 2. Closed testing (optional)
Use if you want friends/family to test before production.

### 3. Production
1. **Production → Create new release**
2. Upload the same (or newer) `.aab`
3. Complete any remaining policy items
4. **Send for review**
5. First review often takes **a few days**

---

## F. After you publish — future updates

Every time you change the app:

```bash
npm run mobile:sync
```

Then in `android/app/build.gradle` bump:
```gradle
versionCode 2        // must increase every upload
versionName "1.0.1"  // user-facing version
```

Generate a new signed `.aab` with the **same keystore**, upload a new release.

---

## G. Checklist before you hit “Send for review”

- [ ] Play Console account paid & verified  
- [ ] Privacy policy live with **your email** filled in  
- [ ] Icon, feature graphic, ≥2 phone screenshots uploaded  
- [ ] Short + full description pasted  
- [ ] Data safety form completed honestly  
- [ ] Content rating completed  
- [ ] Signed `.aab` uploaded  
- [ ] Tested on a real phone via Internal testing  
- [ ] Keystore + passwords backed up  

---

## H. Common rejection reasons (avoid these)

- Missing or broken privacy policy URL  
- Data safety answers that contradict the app (e.g. claiming “no data” while sending search queries to APIs — declare dictionary API use for functionality)  
- Low-quality / misleading screenshots  
- Crashes on launch (always test Internal track first)  
- Using a different signing key on an update  

---

## Need help?

If review asks for changes, paste the Play Console email/message here and we can adjust the app or listing copy.
