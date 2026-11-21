# Expo SDK 54 → SDK 57 upgrade

Done in this repo on 21 Nov 2026. Everything below was verified on this machine.

## Version map

| Package | Before (SDK 54) | After (SDK 57) |
| --- | --- | --- |
| expo | ~54.0.0 | ~57.0.33 |
| react-native | 0.81.5 | 0.86.3 |
| react / react-dom | 19.1.0 | 19.2.3 |
| expo-router | ~6.0.0 | ~57.0.31 |
| expo-constants | ~18.0.13 | ~57.0.24 |
| expo-linking | ~8.0.12 | ~57.0.14 |
| expo-status-bar | ~3.0.9 | ~57.0.1 |
| @expo/metro-runtime | ~6.1.2 | ~57.0.18 |
| react-native-safe-area-context | ~5.6.0 | ~5.7.0 |
| react-native-screens | ~4.16.0 | ~4.26.0 |
| react-native-svg | ~15.12.1 | 15.15.4 |
| lucide-react-native | ^0.470.0 | ^1.77.0 |
| typescript | ~5.9.2 | ~6.0.3 |
| @types/react | ~19.1.0 | ~19.2.0 |
| @types/node | (absent) | ^22.10.0 |

Expo changed its library versioning naming with SDK 57: the Expo-authored packages
(`expo-router`, `expo-constants`, `expo-linking`, `expo-status-bar`, `@expo/metro-runtime`)
are now versioned 57.x, which is why they look like a much bigger jump than they are.

## Repo-level changes

- `package.json` (root): `expo`, `expo-constants`, `react` and `react-native` are now direct
  root dependencies. In an npm workspace, React Native has to resolve from the hoisted
  `node_modules`, otherwise `expo-doctor` reports "could not resolve react-native" and each
  app drags a second copy of `expo` into `apps/*/node_modules`. `overrides` and
  `devDependencies` (`@types/react`, `typescript`) were moved to the same versions so the
  hoisted copies are the ones the apps and `packages/theme` type-check against.
- Both `app.json` files: removed `"newArchEnabled": false`. The field no longer exists in the
  SDK 57 config schema (the New Architecture is the default), and keeping it fails the
  schema check in `expo-doctor`.
- `package-lock.json` was regenerated. Stale nested `expo@54`, nested type packages and the
  duplicate `react-native-screens` entry were pruned; the two apps' `node_modules` are now
  kept empty (everything resolves from the root).
- `turbo.json` still uses the old `pipeline` key (Turbo 2 expects `tasks`). Untouched by this
  upgrade — `npm run lint` / `npm run build` still invoke Turbo 1.10 as before.

## Code fixes the new type definitions forced

- `packages/theme/index.ts` — `colors` is now `as const` and the neutral ramp was completed
  with `gray300/400/600/800`. The app code was already reading those shades (and one
  `colors.neutral.900 || colors.neutral.gray900`), which only worked because the object was
  broadly typed. The previous loose typing is also what made `lucide-react-native@0.470`'s
  `LucideProps extends SvgProps` collapse to `{}` under TypeScript 6 / RN 0.86 types, so every
  `<Icon color={...} />` failed; the const-typing fixes that at the source.
- `apps/workspace-app/app/(tabs)/hub.tsx` — `colors.neutral.900 || colors.neutral.gray900`
  → `colors.neutral.gray900` (the `900` key never existed).
- `packages/api-client/client.ts` — removed the duplicate `getOrderDetails(orderId: number)`
  (`GET /api/orders/:id`); the dashboard version `GET /api/user/orders/:id` is the one kept.
  The duplicate was a hard compile error under TS 6.
- `apps/kids-app/components/LessonQuizModal.tsx` — `StyleSheet.absoluteFillObject` →
  `StyleSheet.absoluteFill` (the former is gone from the RN 0.86 types).
- `lucide-react-native` 0.470 declared `SvgProps` inside `extends SvgProps` in a way TS 6
  resolves to an empty type; 1.77 fixes it. No icon call sites had to change.
- `README.md` — SDK line updated to SDK 57 (RN 0.86.3, React 19.2.3).

## How it was verified

```
cd apps/workspace-app && npx expo-doctor@latest   # 21/21 checks passed
cd apps/kids-app      && npx expo-doctor@latest   # 21/21 checks passed
cd apps/workspace-app && npx tsc --noEmit -p tsconfig.json   # no errors in app source
cd apps/kids-app      && npx tsc --noEmit -p tsconfig.json   # no errors in app source
npm test                                          # 248 tests, 95 suites, 0 failures
expo export --platform android (both apps)        # Metro bundles built on RN 0.86.3
```

Note: the `__tests__/*.test.ts` files are executed by `node --test` via `tsx`, not by the
app tsconfig, so the type-check commands above still report errors inside those test files
(union-typed fixtures such as `find()` results being used without a guard). Those are test
fixtures, not app code, and `npm test` passes.

## Not changed / known gaps

- No `android/` or `ios/` folders exist, so no prebuild work was needed. When you next build,
  run `npx expo prebuild` (or EAS Build) fresh — SDK 57's `expo prebuild` clears and regenerates
  native folders by default.
- The workspace app has `web` in its scripts but no `react-dom` / `react-native-web`, so
  `expo export --platform web` fails. Pre-existing; install `react-dom@19.2.3` and
  `react-native-web@^0.21.2` if you need web.
- If you build with Xcode 27 / iOS 27, SDK 57 needs opt-in scene support via
  `expo-build-properties` (`ios.enableSceneSupport`); SDK 58 makes it the default.
- Development builds (`expo-dev-client`) — not used here — must be rebuilt after this upgrade.
