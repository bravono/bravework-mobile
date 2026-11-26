# Expo SDK 57 → SDK 58 upgrade

Done in this repo on 24 Nov 2026. Every step below was verified on this machine.

## Version map

| Package | Before (SDK 57) | After (SDK 58) |
| --- | --- | --- |
| expo | ~57.0.33 | ~58.0.26 |
| react-native | 0.86.3 | 0.88.1 |
| react / react-dom | 19.2.3 | 19.3.0 |
| @types/react | ~19.2.0 | ~19.3.0 |
| expo-router | ~57.0.31 | ~58.0.32 |
| expo-constants | ~57.0.24 | ~58.0.16 |
| expo-linking | ~57.0.14 | ~58.0.17 |
| expo-status-bar | ~57.0.1 | ~58.0.5 |
| @expo/metro-runtime | ~57.0.18 | ~58.0.17 |
| react-native-safe-area-context | ~5.7.0 | ~5.11.1 |
| react-native-screens | ~4.26.0 | ~4.30.1 |
| react-native-svg | 15.15.4 | 15.16.0 |
| typescript | ~6.0.3 | ~6.0.3 (unchanged) |
| lucide-react-native | ^1.77.0 | ^1.79.0 (npm resolved) |

Node.js 22.22.2 satisfies SDK 58's tooling floor (22.13+ on the 22 line, 24.3+ on 24, or 26+).

## Code changes SDK 58 forced

- `apps/workspace-app/app/(tabs)/_layout.tsx` — removed the `initialRouteName="studio"` prop.
  SDK 58's tab navigator (`expo-router`'s standard navigation core) no longer accepts it; the
  initial tab comes from the route group's index route. If you want the first tab pinned to
  something other than the index route, rename the entry file instead of adding the prop back.
- `apps/workspace-app/app/(tabs)/learn.tsx` and
  `apps/workspace-app/components/common/AICustomerServiceModal.tsx` — `useRef<ScrollView>(null)`
  → `useRef<ScrollViewInstance>(null)`, importing the `ScrollViewInstance` type from
  `react-native`. Under RN 0.88's Strict TypeScript API, `ScrollView` is a function component,
  not a type, so `scrollTo` / `scrollToEnd` no longer type-check on the old ref shape.
  Only the ref *type* changed; the component and its behaviour are the same.
- `apps/kids-app` needed no source changes — it type-checks clean against RN 0.88 types.

## What SDK 58 changes that this app does not touch

Checked against the SDK 58 changelog and grepped in the repo, so none of these needed work:

- No `react-native-reanimated` / `react-native-worklets` / `react-native-gesture-handler`.
- No deep imports from `react-native/Libraries/*` in app code, no `InteractionManager`,
  `ImageBackground`, root `Touchable`, `NativeMethods`, `Modal`'s `animated`, or the removed
  `StatusBar` props.
- No `expo-router/react-navigation` deep imports and no `withLayoutContext`.
- No `expo-file-system` (`File.write` is now async), `expo-sqlite`, `expo-notifications`,
  `expo-localization`, `expo-media-library`, `@expo/ui` or `@expo/fingerprint` usage.
- No `android/` or `ios/` folders in either app, so the new scene-based iOS life cycle,
  Android R8 default and `prebuild` regeneration only matter at the next native build.

Behavioural changes worth knowing before you ship a native build:

- **iOS 27 / scene life cycle** — `expo prebuild` now generates `SceneDelegate.swift` and a
  `UIApplicationSceneManifest`. Regenerate native folders fresh (EAS Build does this).
- **Android release builds** — R8 minification is on by default
  (`android.enableMinifyInReleaseBuilds=true`). If a native library misbehaves in a release
  build, that is the first thing to check; opt out with `expo-build-properties`.
- **`NODE_ENV`** — Expo CLI sets it itself now. `NODE_ENV=test npx expo start` loads
  `.env.development`, not `.env.test`. Only relevant if you script env-specific runs.
- **expo-router** — router projects now default to server output, and `.env` loading fills
  `EXPO_PUBLIC_*` at bundle time as before (this repo uses `EXPO_PUBLIC_API_URL`). Nothing in
  the app reads `NODE_ENV`, so no change was needed.
- **Strict TypeScript API** — this is the default in RN 0.87+. If a third-party library trips
  on it, the escape hatch is `"customConditions": ["react-native", "react-native-legacy-deep-imports"]`
  in `tsconfig.json`; the app itself needs none.

## Dependency-tree notes

`package-lock.json` was regenerated. Two things to keep in mind if you reinstall by hand:

1. `react`, `react-native`, `expo` and `expo-constants` are root dependencies on purpose. In an
   npm workspace, React Native must resolve from the hoisted root `node_modules`, or
   `expo-doctor` reports "could not resolve react-native" and each app pulls its own copy of
   `expo` into `apps/*/node_modules`.
2. If `apps/*/node_modules` reappear with their own `@expo/log-box` / `@expo/dom-webview`,
   `expo-doctor` flags duplicate native modules. Delete `apps/*/node_modules` (and the stale
   `apps/*/node_modules/@expo/...` lock entries) and reinstall; the apps then resolve everything
   from the root.

## How it was verified

```
npm install --legacy-peer-deps
cd apps/workspace-app && npx expo install --check    # Dependencies are up to date
cd apps/kids-app      && npx expo install --check    # Dependencies are up to date
cd apps/workspace-app && npx expo-doctor@latest      # 20/20 checks passed
cd apps/kids-app      && npx expo-doctor@latest      # 20/20 checks passed
npm run typecheck                                    # tsc --noEmit, both apps: 0 errors, tests included
npm test                                             # 253 tests, 96 suites, 0 failures
expo export --platform android (both apps)           # bundles built on RN 0.88.1
expo export --platform web (both apps)               # bundles built for web
```

`expo-doctor` runs 20 checks on SDK 58 (21 on SDK 57).

## Follow-up work done straight after this upgrade

1. **Web target re-enabled.** Added `react-dom@19.3.0` and `react-native-web@~0.21.4` to both
   apps and the root. `expo export --platform web` now builds for both: workspace-app emits
   index / learn / studio / rentals / hub / login / signup bundles, kids-app emits its own routes.
2. **Type check fully green.** `tsconfig.json` in both apps now sets `"types": ["node"]`, so the
   `node:test` / `node:assert` imports in `__tests__` resolve. SDK 58's `expo/tsconfig.base`
   otherwise limits ambient types to React, which caused every `node:test` error — and those
   files also lost the `assert.ok()` narrowing that keeps the "possibly undefined" errors quiet
   (@types/node declares `asserts value`). No test code was edited.
3. **`npm run typecheck`** added (root fans out to both workspaces) alongside `npm test`.

## Tooling: Turbo 2, and a working `lint`

- **`turbo.json` → Turbo 2.** `pipeline` became `tasks` (Turbo 2 refuses to start on the old key),
  `turbo` is now `^2.11.13`, and `package.json` declares `devEngines.packageManager`
  (npm 10.9.7) — Turbo 2 will not resolve the workspace without it. Added `typecheck`, `test`
  and `dev` entries so every root script has a task behind it; `build` outputs now include
  `.expo/**` and `web-build/**`, with `.next/cache` excluded from caching.
- **`build` has nothing to do yet.** No workspace defines a `build` script (the apps are run by
  Metro, the packages are consumed as TypeScript source), so `npm run build` reports
  `0 successful, 0 total` instead of failing. Wire it to `expo export` for a real build target.
- **`lint` was never runnable.** There was no ESLint dependency and no config, so
  `eslint .` fell through to `npx`, which pulled ESLint 10 and then died on "couldn't find an
  `eslint.config.*` file". Both apps now have `eslint@^9.39` + `eslint-config-expo@~58.0.4`
  (the SDK 58 config) and a flat `eslint.config.js`. Result: **0 errors, 79 warnings**
  (workspace-app) and **0 errors, 26 warnings** (kids-app); a second run is a Turbo cache hit.
- **React Compiler rules off.** `eslint-plugin-react-hooks` v7 brings compiler-only rules
  (`set-state-in-effect`, `purity`, `immutability`, `preserve-manual-memoization`). The compiler
  is not enabled here, and those rules flagged 31 things that are not bugs — data-loading
  effects, `Date.now()` in state initialisers, memoization the compiler cannot verify. They are
  off in both apps' configs; the correctness rules stay on.
- **Three real lint findings fixed:**
  - `components/dashboard/modals/OrderDetailsModal.tsx` called `useMemo` twice *after*
    `if (!order) return null`, so the hook count changed when `order` arrived
    (`rules-of-hooks`). Both memos now run unconditionally against `order?.…` and the early
    return sits below them.
  - Unescaped apostrophes/quotes in JSX text in `app/auth/login.tsx` (both apps),
    `app/auth/signup.tsx`, `components/dashboard/ReferralsSection.tsx`,
    `components/studio/StudioScopeConfigurator.tsx`, `app/(tabs)/hub.tsx`,
    `app/(tabs)/index.tsx`, `app/(tabs)/parents.tsx` and `components/ChildProfileModal.tsx` now
    use `&apos;` / `&quot;`.
- **`npm test` was silently skipping `packages/theme`.** The script listed `packages/api-client`
  explicitly; it now globs `packages/*/__tests__` and `apps/*/__tests__`, so all 18 Logo tests
  run. Total is **266 tests, 96 suites, 0 failures** (was reporting 253 / 248).

## Still not done

- Development builds (`expo-dev-client`) must be rebuilt after this upgrade; Expo Go from the
  stores will only support SDK 58 once the new client ships.
- No workspace defines a `build` script yet, so `npm run build` is a no-op (see the Tooling section).

