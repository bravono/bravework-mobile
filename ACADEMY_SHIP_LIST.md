# Bravework Academy — what's left to ship 1.0.0

Scope: **only `apps/academy-app`**. `apps/kids-app` is parked and untouched.
Snapshot of the repo right now: renamed to Bravework Academy, Studio centred in
the tab bar, "Need us to build it for you?" cross-sell live, `tsc` clean,
229 tests passing, web export bundles.

---

## 1. Blockers — the build cannot ship as it stands

### 1.1 `app.json` has an invalid `splash` key (expo-doctor fails)
SDK 58 removed the top-level `splash` field; it now belongs to the
`expo-splash-screen` plugin, which is not installed. A production build today
gets no splash screen at all.

**Fix**
```bash
cd apps/academy-app
npx expo install expo-splash-screen
```
then in `app.json` replace
```json
"splash": { "image": "./assets/splash.png", "resizeMode": "contain", "backgroundColor": "#01365c" }
```
with the plugin entry
```json
"plugins": [
  "expo-router",
  ["expo-splash-screen", {
    "image": "./assets/splash.png",
    "resizeMode": "contain",
    "backgroundColor": "#01365c"
  }]
]
```
Re-run `npx expo-doctor apps/academy-app` — should go to 20/20.

### 1.2 No production API host
`.env.production` exists with `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_SENTRY_DSN`
**blank**. Two traps:
- `.env.local` (currently `http://10.219.77.54:3000`) is read **before**
  `.env.production` in SDK 58, so a LAN host wins in a store build.
- A blank value does not fail: `getBaseUrl()` falls back to the Metro host or
  `10.0.2.2:3000`, so the app ships pointing at a dev machine.

**Fix** — either fill `.env.production` and delete `.env.local` before building, or
```bash
npx eas env:create --environment production --name EXPO_PUBLIC_API_URL --value https://…
npx eas env:create --environment production --name EXPO_PUBLIC_SENTRY_DSN --value https://…
```
Then verify on a device: the `[ApiClient BaseUrl]` log must show the HTTPS host.

### 1.3 EAS project not linked
No `extra.eas.projectId` in `app.json` and no `owner`. `eas build` will refuse.
```bash
cd apps/academy-app && npx eas-cli login && npx eas-cli init
```
`eas init` writes the project id; commit that change.

### 1.4 Minor dependency drift
`expo-doctor` now wants `expo ~58.1.1` (have 58.1.0) and `expo-router ~58.0.34`
(have 58.0.33). One command:
```bash
cd apps/academy-app && npx expo install --check
```

---

## 2. Store accounts and credentials

| Item | Where |
|---|---|
| App Store Connect app record for `studio.bravework.academy` | App Store Connect |
| Apple team ID + `eas submit` iOS block in `eas.json` | `eas.json` → `submit.production.ios` |
| Play Console app record for `studio.bravework.academy` | Play Console |
| Service account JSON at `secrets/play-service-account.json` (or change the path in `eas.json`) | repo |
| Privacy policy URL (required by both stores) | both listings |

Bundle id / package `studio.bravework.academy` is **permanent once published** —
confirm or change it now.

---

## 3. Before the first public build

- **Icon source art.** The 1024 icons are upscaled from the 130×150 logo in
  `packages/theme/assets`. If you have the shield as SVG or ≥1024px PNG, drop it
  in and regenerate — the current edge is soft.
- **Privacy declarations.** No `ios.privacyManifests` and no `android.permissions`
  are declared. The app collects account data (auth) and sends errors to Sentry;
  App Privacy answers and the Play Data safety form must match that.
- **Tab label check.** The app is now "Bravework Academy" but the bottom bar still
  reads Academy · Rentals · **Studio** · Hub & Wi-Fi · Dashboard, and Academy is
  the landing tab. Decide whether a learner-first app should still carry Rentals
  and Hub at launch, or hide them for 1.0.
- **Cross-sell copy sign-off.** "Need us to build it for you?" appears in the
  course details sheet (with a **Get a quote** button) and as a row above the
  Academy footer. Both route to the Studio tab — confirm that is the intent rather
  than opening a quote form directly.

---

## 4. Build and test

```bash
cd apps/academy-app
npx eas-cli build --profile preview        # APK for a real device
# check [ApiClient BaseUrl], sign-in, course list, enrollment, Paystack checkout
npx eas-cli build --profile production     # AAB, autoIncrement
npx eas-cli submit --profile production    # Play internal track
```

Payments still go through the web app's Paystack flow: the client collects the
reference, the server verifies it at `/transaction/verify` before anything is
marked paid. Confirm the production API host serves those routes before testing
checkout.

---

## 5. Order of work

1. `expo-splash-screen` + `app.json` fix → doctor green (§1.1, §1.4)
2. Fill production env, remove `.env.local` from the build path (§1.2)
3. `eas init` (§1.3)
4. Confirm bundle id and icon art (§2, §3)
5. Store records, service account, privacy policy (§2)
6. Preview build on a device → production build → internal track (§4)
