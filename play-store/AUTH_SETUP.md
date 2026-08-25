# LexArtha — Authentication & Signup Analytics Setup

This guide configures **Firebase Authentication** (Google Sign-In + email magic link) and **Google Sheets** logging for onboarding analytics.

---

## Part 1: Firebase project

### 1. Create the project

1. Open [Firebase Console](https://console.firebase.google.com/) → **Add project** → name it e.g. `LexArtha`.
2. Disable Google Analytics if you do not need it (optional for auth-only).

### 2. Add the Android app

1. Project settings → **Add app** → **Android**.
2. **Android package name:** `com.lexartha.dictionary`
3. Register the app and download **`google-services.json`**.
4. Place the file here:

```
android/app/google-services.json
```

> Do **not** commit this file to a public repo if you prefer to keep project IDs private. For this repo it is gitignored — copy it locally after clone.

### 3. Register SHA-1 fingerprints (required for Google Sign-In)

In a terminal, from the `android/` folder:

```bash
cd android
./gradlew signingReport
```

Copy the **SHA-1** (and SHA-256) for:

| Keystore | When |
|----------|------|
| **Debug** | Local development / emulator |
| **Release** | Play Store uploads (from your upload keystore) |

In Firebase → Project settings → Your Android app → **Add fingerprint** → paste each SHA-1.

### 4. Enable sign-in providers

Firebase → **Authentication** → **Sign-in method**:

| Provider | Setting |
|----------|---------|
| **Google** | Enable. Set support email. |
| **Email/Password** | Enable → turn on **Email link (passwordless sign-in)** |

### 5. Authorized domains

Authentication → **Settings** → **Authorized domains** — ensure these exist:

- `localhost` (web dev)
- Your Firebase domain: `{project-id}.firebaseapp.com`
- If you host the privacy policy on GitHub Pages, add `karthik-tejas.github.io` (optional for email links)

### 6. Web app config (for the Capacitor WebView layer)

Firebase → Project settings → **General** → **Your apps** → add a **Web** app if you have not already.

Copy the `firebaseConfig` values into a `.env` file at the project root (see `.env.example`).

---

## Part 2: App environment variables

Copy the example file and fill in values:

```bash
cp .env.example .env
```

| Variable | Source |
|----------|--------|
| `VITE_FIREBASE_API_KEY` | Firebase web app config |
| `VITE_FIREBASE_AUTH_DOMAIN` | `{project-id}.firebaseapp.com` |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project ID |
| `VITE_SIGNUP_LOG_URL` | Google Apps Script web app URL (Part 3) |
| `VITE_SIGNUP_LOG_TOKEN` | Secret token you choose (Part 3) |

Rebuild after changing `.env`:

```bash
npm run mobile:sync
```

---

## Part 3: Google Sheet signup log

### 1. Create the spreadsheet

1. Create a new Google Sheet named **LexArtha Signups**.
2. Row 1 headers:

```
uid | email | display_name | provider | signed_up_at | platform | app_version
```

### 2. Add Apps Script

**Extensions → Apps Script** — replace `Code.gs` with:

```javascript
const SHEET_NAME = 'Sheet1';
const SECRET_TOKEN = 'REPLACE_WITH_A_LONG_RANDOM_TOKEN';

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.token !== SECRET_TOKEN) {
      return jsonResponse({ ok: false, error: 'Unauthorized' }, 401);
    }

    const uid = String(body.uid || '').trim();
    const email = String(body.email || '').trim();
    if (!uid) {
      return jsonResponse({ ok: false, error: 'Missing uid' }, 400);
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {
      if (data[i][0] === uid) {
        return jsonResponse({ ok: true, duplicate: true });
      }
    }

    sheet.appendRow([
      uid,
      email,
      String(body.display_name || ''),
      String(body.provider || ''),
      String(body.signed_up_at || new Date().toISOString()),
      String(body.platform || ''),
      String(body.app_version || ''),
    ]);

    return jsonResponse({ ok: true });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) }, 500);
  }
}

function jsonResponse(obj, code) {
  const output = ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
  // Apps Script does not expose HTTP status codes; use body for errors.
  return output;
}
```

3. Set `SECRET_TOKEN` to a long random string (same value as `VITE_SIGNUP_LOG_TOKEN` in `.env`).
4. **Deploy → New deployment → Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy the **Web app URL** → `VITE_SIGNUP_LOG_URL` in `.env`.

### 3. Test the endpoint

```bash
curl -X POST "YOUR_WEB_APP_URL" \
  -H "Content-Type: application/json" \
  -d '{"token":"YOUR_TOKEN","uid":"test-123","email":"test@example.com","provider":"google.com","signed_up_at":"2026-01-01T00:00:00Z","platform":"web","app_version":"1.0.0"}'
```

You should see a new row in the sheet (delete the test row afterward).

---

## Part 4: Android native config

After placing `google-services.json` and `.env`:

```bash
npm install
npm run mobile:sync
```

Open in Android Studio:

```bash
npm run mobile:open
```

Build and run on a device or emulator with Google Play services.

### Email link deep link (optional but recommended)

If email sign-in links do not open the app, add an intent filter to `android/app/src/main/AndroidManifest.xml` inside `MainActivity`:

```xml
<intent-filter android:autoVerify="true">
    <action android:name="android.intent.action.VIEW" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.BROWSABLE" />
    <data
        android:scheme="https"
        android:host="YOUR-PROJECT-ID.firebaseapp.com"
        android:pathPrefix="/__/auth/action" />
</intent-filter>
```

Replace `YOUR-PROJECT-ID` with your Firebase project ID.

---

## Part 5: Verify everything works

| Step | Expected |
|------|----------|
| Fresh install | Auth screen blocks the app |
| Google Sign-In | Lands in Lookup tab |
| Email link | Email arrives → tap link → signed in |
| Google Sheet | One row per new user (no duplicates on re-open) |
| Firebase Console → Authentication | User count matches signups |
| Sign out (header) | Returns to auth screen |

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Google Sign-In fails on Android | Add debug SHA-1 to Firebase; rebuild after `google-services.json` |
| `google-services.json not found` | File must be at `android/app/google-services.json` |
| Sheet row not created | Check `VITE_SIGNUP_LOG_URL` / token; test with curl |
| Email link opens browser only | Add intent filter (Part 4); check `handleCodeInApp` in auth config |
| Build works but auth shows config error | Fill in `.env` and run `npm run build` again |

---

## Where to see signup counts

1. **Firebase Console → Authentication → Users** — live user list and total count.
2. **Google Sheet** — export to Excel anytime (**File → Download → Microsoft Excel**).
