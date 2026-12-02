# Store-readiness changes — Bravework Mobile (1.0.0)

Prepared for the first store submission of `apps/workspace-app` (Bravework Workspace)
and `apps/kids-app` (Bravework Kids). Everything here is uncommitted on `main`;
`git diff` shows it all.

## What was added

### 1. `eas.json` (new, repo root)
Build profiles for the monorepo. `appVersionSource: "remote"`, so EAS owns
`buildNumber` / `versionCode` once you build.

| Profile | Distribution | Env | Notes |
|---|---|---|---|
| `base` | — | — | Node 22.22.2, shared settings |
| `development` | internal | development | dev client, APK |
| `preview` | internal | preview | APK, for testers |
| `production` | store | production | AAB, `autoIncrement: true` |

`submit.production.android` points at `./secrets/play-service-account.json`
(track `internal`) — **that file does not exist yet**; add it or change the path.
No `ios` submit block yet: it needs your Apple ID, ASC app ID and team ID.

### 2. `.env.production` (new)
Production env file with **both values blank**:
```
EXPO_PUBLIC_API_URL=
EXPO_PUBLIC_SENTRY_DSN=
```
Read this before your first build:
- Expo SDK 58 loads `.env.local` **before** `.env.production`, so the LAN hosts in
  `.env.local` (`http://10.219.77.54:3000`) and `.env` (`http://192.168.1.78:3000`)
  would win in a production build. Either delete `.env.local` before
  `eas build --profile production`, or set the values in EAS instead:
  `npx eas env:create --environment production --name EXPO_PUBLIC_API_URL --value https://...`
- A blank `EXPO_PUBLIC_API_URL` does not fail loudly: `getBaseUrl()` in each
  `context/auth.tsx` falls through to the Metro host / `10.0.2.2:3000`. Check the
  `[ApiClient BaseUrl]` log line in a production build before shipping.
- `EXPO_PUBLIC_*` is inlined in plain text — no secrets there. Paystack stays
  server-side (the web app verifies the reference at `/transaction/verify`).

### 3. Identifiers and store metadata — both `app.json`

| | workspace-app | kids-app |
|---|---|---|
| iOS bundle id | `studio.bravework.workspace` | `studio.bravework.kids` |
| Android package | `studio.bravework.workspace` | `studio.bravework.kids` |
| version | 1.0.0 | 1.0.0 |
| iOS buildNumber | 1 | 1 |
| Android versionCode | 1 | 1 |
| splash bg | `#01365c` navy | `#FEFCE8` cream |
| adaptive icon bg | `#01365c` | `#FEFCE8` |

Change the identifiers now if you want a different domain — they are permanent
once published.

### 4. Real brand icons (new `apps/*/assets/`)
The old `public/assets/icon.png` and `splash.png` were stock photos (football
boots and a running shoe) and were never referenced by either app. Replaced with
compositions of the official logo from `packages/theme/assets`:

| File | Size | Composition |
|---|---|---|
| `icon.png` | 1024×1024 | Workspace: white logo on `#01365c`. Kids: green logo on `#FEFCE8` |
| `adaptive-icon.png` | 1024×1024, transparent | Logo inside the 66% Android safe zone |
| `splash.png` | 1284×2778 | Centred logo on the brand background |

Source: `packages/theme/assets/logo-white.png` and `logo-green.png`, upscaled from
130×150. That is a small source for a 1024 icon — if you have the vector or a
larger PNG of the shield, swap it in and regenerate for a crisper edge.

### 5. Dependency alignment
`expo` `~58.0.26` → `~58.1.0`, `expo-router` `~58.0.32` → `~58.0.33` in the root and
both app `package.json` files. Root `node_modules` now has **expo 58.1.0 and
expo-router 58.0.33**.

**Not finished:** `apps/kids-app/node_modules` still holds its own stale
`expo@58.0.26` / `expo-router@58.0.32` copies, and the folder could not be removed —
every delete attempt (Recycle Bin, `mv`, PowerShell `Remove-Item`) hung or was
refused, which usually means a file inside is locked by another process (Metro, a
VS Code TS server, or an antivirus scan). Until that folder goes, `expo-doctor` on
`kids-app` still reports the two mismatches, and `npm ls` marks them `invalid`.
Fix: stop any running Metro/Expo process, then
`rm -rf apps/kids-app/node_modules && npm install` from the repo root.

## Still blocking a store submission

1. **API URL and Sentry DSN** — fill `.env.production` or EAS env vars (above).
2. **EAS project not linked.** No `extra.eas.projectId` and no `owner` in either
   `app.json`, and no `.expo/project.json`. Run `npx eas-cli init` per app
   (`eas init` in `apps/workspace-app` and `apps/kids-app`) — it adds the project id.
3. **Apple side**: App Store Connect app records, team ID, `eas submit` iOS config,
   privacy policy URL, App Privacy answers.
4. **Google side**: Play Console app records, the service-account JSON at
   `secrets/play-service-account.json`, data safety form.
5. **Kids app store risk**: `bravework-kids` is aimed at children, so Google Play's
   Families policy and Apple's Kids Category rules apply — content ratings, no
   third-party ads/analytics without consent, a parental gate on any external link
   or purchase. Worth reviewing before submission, not a config change.
6. **Privacy manifest**: neither `app.json` declares `ios.privacyManifests` or
   `android.permissions`. Review what the apps actually collect (auth, Sentry) and
   declare it.
7. **Icon source art**: replace the upscaled 130×150 logo with a larger asset if you
   have one.

## Suggested next commands

```bash
# from repo root, after stopping Metro
rm -rf apps/kids-app/node_modules && npm install

cd apps/workspace-app && npx eas-cli init      # links the EAS project
cd ../kids-app && npx eas-cli init

# after .env.production is filled (or EAS env vars are set)
cd apps/workspace-app && npx eas-cli build --profile production
cd ../kids-app && npx eas-cli build --profile production
```
