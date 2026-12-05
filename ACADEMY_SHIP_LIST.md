# Bravework Academy — what's left to ship 1.0.0

Scope: **only `apps/academy-app`**. `apps/kids-app` is parked and untouched.
Snapshot of the repo right now: renamed to Bravework Academy, Studio centred in
the tab bar, "Need us to build it for you?" cross-sell live, `tsc` clean,
229 tests passing, web export bundles.

---

## 1. Status of technical blockers

### 1.1 `app.json` `splash` & `expo-splash-screen` — FIXED
Configured `expo-splash-screen` plugin in `apps/academy-app/app.json` with the new `#000000` splash image (`apps/academy-app/assets/splash.png`) and removed the deprecated top-level `splash` key.

### 1.2 Production API host & Sentry DSN — NEEDS YOUR VALUES
`.env.production` exists with `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_SENTRY_DSN`
**blank**. Two traps:
- `.env.local` (if present) is read **before** `.env.production` in SDK 58, so a LAN host wins in a production build.
- A blank `EXPO_PUBLIC_API_URL` does not fail: `getBaseUrl()` falls back to the Metro host or `10.0.2.2:3000`, so the app ships pointing at a dev machine.
- `EXPO_PUBLIC_SENTRY_DSN` is optional (only needed if you want Sentry crash reporting).

**Fix** — either fill `.env.production` (and ensure no `.env.local` exists) before building, or:
```bash
npx eas env:create --environment production --name EXPO_PUBLIC_API_URL --value https://your-api-domain.com
# Optional:
npx eas env:create --environment production --name EXPO_PUBLIC_SENTRY_DSN --value https://your-sentry-dsn
```
Then verify on a device: the `[ApiClient BaseUrl]` log must show the HTTPS host.

### 1.3 EAS project not linked — NEEDS YOUR EAS LOGIN
No `extra.eas.projectId` in `apps/academy-app/app.json` and no `owner`. `eas build` requires linking an Expo account:
```bash
cd apps/academy-app && npx eas-cli login && npx eas-cli init
```
`eas init` writes the project id; commit that change.

### 1.4 Minor dependency drift — FIXED
Aligned `expo` (`~58.1.1`), `expo-router` (`~58.0.34`), and `expo-splash-screen` (`~58.0.15`) in `apps/academy-app/package.json`.

---

## 2. Distribution plan (Website APK, skipping Play Store & App Store for 1.0.0)

- **Package ID**: `com.bravework.academy` (permanent once users install updates on Android).
- **Build type**: `eas.json` `production` profile is configured for `distribution: "internal"` and `android.buildType: "apk"` so `eas build --platform android --profile production` outputs a signed `.apk` ready to host on your website.
- **Store accounts / Apple / Play Console**: Skipped for 1.0.0. `ios.privacyManifests` and Play Data Safety are not required until you submit to the App Store or Google Play.
- **Privacy Policy**: Reuse your existing web privacy policy and add a short mobile-app section covering API account/course requests, local session/cache storage, and optional crash reporting.
- **Tabs**: All 5 tabs (`Academy`, `Rentals`, `Studio`, `Hub`, `Dashboard`) ship in 1.0.0.
