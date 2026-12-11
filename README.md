# Salon Cards

An authenticated salon capture desk. Log a salon's **name**, **owner**, **contact number**,
**email**, **address** and whether they are **interested**, and each entry becomes a card saved to the
signed-in user's profile. Only the salon name is required, so partly-filled cards still work.
Copy a card as text, copy the whole set, or download a spreadsheet (CSV) that opens in Excel or
Google Sheets.

Built as a separate app with the same authentication method and `secrets.json` shape as the
current Sales Trail app, plus Firebase Firestore persistence for accounts and cards.

---

## What it does

| Area | Detail |
| --- | --- |
| **Capture form** | **Business type** (salon / coffee shop), name, owner name, contact number, email, address, **WiFi on site** (yes / no / not captured), **interest** (interested / not interested), **meeting schedule**, notes. Only the name is required — blank fields stay blank on the card and in the exports. |
| **Cards** | Every card shows the details that were captured ("Not given" for blanks), the **WiFi cell**, the interest chip, meeting date/time, notes, who captured it and when. Search across all fields. |
| **Meeting schedule** | Optional date + time per salon, shown on the card, counted in the *Meetings booked* KPI, and included in both exports. |
| **Send as text** | Copy one card or the filtered set as clean text blocks. Download the set as `.txt`. |
| **Send as spreadsheet** | Download a **separate CSV per type** — `salon-cards-…csv` or `coffee-shops-…csv` — with columns `Name, Business Type, Owner Name, Contact Number, Email, Address, WiFi, Interest, Meeting, Notes, Captured By, Captured At` and a UTF-8 BOM for Excel. Salon and coffee-shop rows are never mixed. |
| **Ownership** | Cards are saved against the logged-in user. Capturers see their own cards; admins see the whole desk and can filter to *All cards* or *Mine*. |
| **Profile** | Edit name, phone and avatar colour; change password; see capture totals, storage mode, last sync and `secrets.json` status. |

---

## Authentication (same method as Sales Trail)

- Passwords hashed with **scrypt** and a per-user salt.
- Sessions are **HMAC-SHA256 signed tokens** in an **HttpOnly, SameSite=Lax cookie**, valid 7 days.
- Signing key generated once in `data/session.key`.
- Login rate limiting (12 attempts / 15 minutes per address).
- First-run bootstrap admin and an idempotent developer super admin.
- All `/api/salons*`, `/api/bootstrap`, `/api/auth/profile`, `/api/auth/password` and export routes
  require a session.

`server/auth.mjs` is a direct adaptation of the current app's auth module.

### Google sign-in

The login screen has a **Continue with Google** button, using the same Firebase method as Sales Trail:

1. The browser signs in with the Firebase web SDK (popup) using the public web config from
   `GET /api/firebase/web-config`.
2. The returned Firebase `idToken` is posted to `POST /api/auth/google`.
3. The server verifies it with the Identity Toolkit `accounts:lookup` endpoint, finds or provisions
   the matching app account (first sign-in creates a `rep` unless the email is the super admin), and
   issues the usual HMAC session cookie.

To enable it, turn on **Google** in Firebase console → Authentication → Sign-in method, then set
`GOOGLE_SIGNIN_ENABLED=true` on the server to advertise the provider in
`GET /api/auth/status` and `/api/firebase/web-config`. The button is always rendered; the note under
it explains when the provider is not yet enabled.

---

## Firebase persistence

- `server/firebase.mjs` signs a service-account JWT (RS256), exchanges it for an OAuth token and
  talks to **Firestore over REST** — no SDK and no browser credentials.
- Firestore is the source of truth for the `users` and `salons` collections. A local JSON mirror in
  `data/cache/` keeps the app usable if Firebase is temporarily unreachable; writes are attempted
  again on the next change and failures are visible in Profile → Data & persistence.
- The service account lives in `secrets/serviceAccount.json` (copied from the current app) and is
  **git-ignored**. It is never served over HTTP.
- `firestore.rules` keeps client access closed; only the server's admin credentials can read or
  write. Deploy them with:

```bash
firebase deploy --only firestore:rules
```

---

## Quick start

```bash
pnpm install
pnpm dev            # API on 5194, UI on 5195
```

Production:

```bash
pnpm build          # tsc + vite build -> dist/
pnpm start          # server + UI on http://localhost:5194
```

First boot creates an admin (`admin@saloncards.app` / `salon1234`) unless accounts already exist in
Firestore, and always ensures the developer super admin
(`thabisokeletsi@gmail.com` / `trail1234`). The server prints whichever accounts it created; the
login screen shows first-run credentials too.

Environment overrides: `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_PASSWORD`,
`PORT`, `FIREBASE_SERVICE_ACCOUNT`, `FIREBASE_SERVICE_ACCOUNT_JSON`, `SESSION_SECRET`,
`GOOGLE_SIGNIN_ENABLED`, `FIREBASE_WEB_CONFIG_JSON`, `SALON_CARDS_DATA_DIR`.

---

## Deploy to Vercel

The repo ships `vercel.json` and `api/index.mjs`: Vercel builds the Vite app into `dist/` and runs
the whole API as one Node function. The function does not listen on a port; it exports the same
handler the local server uses.

1. Import the GitHub repo at [vercel.com/new](https://vercel.com/new).
2. Keep these project settings:
   - **Root Directory**: repository root (leave empty)
   - **Framework Preset**: Vite
   - **Build Command**: `pnpm build`
   - **Output Directory**: `dist`
3. Add these **Environment Variables** (Production and Preview):
   - `FIREBASE_SERVICE_ACCOUNT_JSON` — the full contents of `secrets/serviceAccount.json`, or its
     base64 encoding.
   - `SESSION_SECRET` — any random string of **32+ characters**. Every function instance signs
     sessions with it, so logins survive cold starts and multiple instances.
   - `GOOGLE_SIGNIN_ENABLED=true` — once Google is enabled in Firebase Authentication.
4. Redeploy.

Copy the service-account JSON from this machine (PowerShell):

```powershell
Get-Content -Raw secrets\serviceAccount.json | Set-Clipboard
```

Generate a session secret:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))" | Set-Clipboard
```

`secrets/` and `data/` are excluded from both git and Vercel uploads, so credentials never leave
the dashboard. On Vercel the API returns a `503` with a setup message if either variable is missing,
which prevents the default local accounts from ever being exposed on a public URL. Firestore stays
the source of truth; the serverless `/tmp` mirror is per-instance only.

For Google sign-in, add the **bare hostname** to Firebase → Authentication → Settings →
Authorized domains, e.g. `infocap-ten.vercel.app` (no `https://` and no trailing slash).

---

## Data

```
data/
  secrets.json        # copied SMTP config (git-ignored)
  session.key         # generated session signing key (git-ignored)
  cache/
    users.json        # local mirror of the Firestore users collection
    salons.json       # local mirror of the Firestore salons collection
secrets/
  serviceAccount.json # Firebase admin credentials (git-ignored)
```

Firestore collections:

- `users` — id, name, email, salt, passwordHash, role, phone, colour, active, timestamps.
- `salons` — id, salonName, ownerName, contactNumber, email, address, interest, notes, meetingAt (ISO),
  capturedById, capturedBy, timestamps.

---

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Status, counts, secrets flags, Firebase store status |
| GET | `/api/auth/status` | Bootstrap state + first-run credentials |
| POST | `/api/auth/login` | Email/password sign-in; sets the session cookie |
| POST | `/api/auth/google` | Verifies a Firebase Google `idToken`; sets the session cookie |
| GET | `/api/firebase/web-config` | Public Firebase web config + Google provider status |
| POST | `/api/auth/logout` | Clears the session cookie |
| GET | `/api/auth/me` | Current session user |
| PATCH | `/api/auth/profile` | Name, phone, avatar colour |
| POST | `/api/auth/password` | Change password |
| GET | `/api/bootstrap` | Session, visible cards, stats, users, store/secrets status |
| GET | `/api/salons` | List visible cards (`q`, `scope=mine`) |
| POST | `/api/salons` | Create a card owned by the session user |
| PATCH | `/api/salons/:id` | Edit your card (admins may edit any) |
| DELETE | `/api/salons/:id` | Delete your card (admins may delete any) |
| GET | `/api/export.csv` | CSV of the visible/filtered set |
| GET | `/api/export.txt` | Text blocks of the visible/filtered set |

---

## Project layout

```
server/
  index.mjs       # HTTP server, routing, static app
  auth.mjs        # scrypt + HMAC sessions (copied method)
  store.mjs       # Firestore-first store with local mirror
  firebase.mjs    # service-account JWT + Firestore REST
  firebase-web.mjs # public web config + Google idToken verification
  export.mjs      # text blocks + CSV
src/
  api/            # types + typed client
  store/          # zustand session/cards store
  components/     # Login, TopBar, Dashboard, SalonCard, SalonForm, Profile
  lib/            # client-side card text + Firebase Google sign-in
scripts/dev.mjs   # one-command dev launcher (Windows-safe)
api/index.mjs     # Vercel serverless entry (re-exports the shared handler)
vercel.json       # build/output + /api rewrite
firestore.rules   # deny-all client rules
firebase.json
```

---

## Security notes

- `secrets/`, `data/`, `node_modules/` and `dist/` are git-ignored. Service-account and SMTP
  credentials must never be committed.
- CORS is not enabled; the app is same-origin and the API is intended to run beside the UI.
- IDs and session checks are enforced server-side; the client's scope filter is convenience only.
