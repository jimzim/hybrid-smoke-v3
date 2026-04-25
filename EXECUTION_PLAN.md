# Execution Plan — Hybrid Smoke Test v3 (Tri-Target Counter App)

## 1. Executive Summary

**What we're building:** A single-screen React Native counter app, built with
Expo + Expo Router, that ships from one TypeScript codebase to **three**
runtime targets:

- **iOS** — Expo iOS bundle, source pushed to GitHub
- **Android** — Expo Android bundle, source pushed to GitHub
- **Web** — `expo export --platform web` static output, deployed to Vercel

The screen contains a counter (plus / minus / conditional reset) plus a
"platform readout" card that exposes `Platform.OS`, `Platform.Version`,
`Dimensions.get('window')`, and (native only) safe-area insets — proving
each variant self-identifies at runtime.

**Total tasks:** 66 (extracted; none deleted, none modified).

**Sub-platforms in scope:** `["ios", "android", "web"]` — `state.json`
declares `platform: "native"` with no explicit `subPlatforms` override,
so PRD #54's hybrid default applies. The PRD itself mandates all three.

**Key tech choices:**

| Concern | Choice | Why |
|---|---|---|
| Framework | Expo SDK 52+ + Expo Router v4 | One bundler, three targets, file-based routing |
| Language | TypeScript (strict) | PRD requirement |
| Web bridge | `react-native-web` | Required — `expo export --platform web` fails without it |
| Safe area | `react-native-safe-area-context` | PRD: `useSafeAreaInsets()` returns zeros without `SafeAreaProvider` |
| State | React `useState` (via `useCounter` hook) | PRD specifies useState; no Zustand needed for one screen |
| Animation | Reanimated 3 (count tick) | Smooth count-change feedback |
| Haptics | `expo-haptics` | Native-only press feedback |
| Native e2e | Maestro | PRD-mandated |
| Web e2e | Playwright | PRD-mandated |
| Native deploy | GitHub repo (source) | PRD: GitHub for iOS + Android |
| Web deploy | Vercel (`dist/` static) | PRD: Vercel hosts the web variant |

**Test-ID strategy:** `testID` on every interactive / asserted element.
`react-native-web` automatically exposes `testID` as `data-testid` on the
DOM, so Maestro and Playwright assert against the **same identifiers** —
this is the load-bearing invariant for cross-platform parity.

---

## 2. Batches

Each batch lists its task IDs, what gets built, and the validation
checkpoint that gates moving on. Dependencies are honored: every task's
`blockedBy` is satisfied by the time its batch starts.

### Batch 0 — Foundation & Bootstrap (Tasks #1–#11)

**Tasks:** #1, #2, #3, #4, #5, #6, #7, #8, #9, #10, #11

**Builds:**
- Expo TypeScript project initialized via `npx create-expo-app@latest --template blank-typescript`
- Runtime deps: `expo-router`, `react-native-safe-area-context`,
  `react-native-web`, `react-dom`, `expo-haptics`,
  `react-native-reanimated`, `react-native-gesture-handler`
- `app.json` with scheme, iOS bundle ID, Android package, all 3 platforms
- `tsconfig.json` strict + path aliases (`@/components`, `@/hooks`, `@/constants`)
- `babel.config.js` with `expo-router/babel` and `react-native-reanimated/plugin`
- `metro.config.js` for tri-platform bundling
- `app/`, `components/`, `constants/`, `hooks/` directory tree
- `constants/Colors.ts`, `constants/Spacing.ts`, `constants/Typography.ts`
- `package.json` scripts: `start`, `ios`, `android`, `web`, `build:web`, `lint`, `typecheck`
- `.gitignore` covering Expo, `node_modules`, `dist`, native build outputs

**Validation checkpoint (BLOCKING — Task #11 is the gate):**
- `npx tsc --noEmit` clean
- `npx expo run:ios` boots the app on iOS Simulator with **no crash**
- Hello-world Expo Router screen renders
- **Do not advance to Batch 1 until #11 is verified passing.**

---

### Batch 1 — Design System & UI Primitives (Tasks #12, #13, #14, #16, #18, #19, #20, #25, #29, #31)

**Tasks:** #12, #13, #14, #16, #18, #19, #20, #25, #29, #31

**Builds:**
- `components/Button.tsx` — `Pressable` wrapper with press feedback
- `components/Card.tsx` — styled `View` container
- `components/CounterDisplay.tsx` — large numeric display
- `components/InfoRow.tsx` — label/value pair for the platform card
- `components/Title.tsx` — screen heading
- `hooks/useCounter.ts` — count state + increment/decrement/reset
- `hooks/useScreenDimensions.ts` — wraps `Dimensions.get('window')` with a listener
- Press feedback (opacity/scale) wired into `Button`
- `hitSlop` ≥ 44pt on every touch target
- `accessibilityLabel` / `accessibilityHint` on all interactive primitives

**Validation checkpoint:**
- `npx tsc --noEmit` clean, `npx eslint . --ext .ts,.tsx` clean
- iOS Simulator: visual smoke-render of each primitive on a scratch screen
- Android Emulator: same primitives render (catches platform-specific styling early)
- Web (`npx expo start --web`): same primitives render

---

### Batch 2 — Composite Feature Components (Tasks #15, #17, #27, #28, #30)

**Tasks:** #15, #17, #27, #28, #30

**Builds:**
- `components/CounterControls.tsx` — composes 3 `Button`s (minus, plus, conditional reset) wired to `useCounter`
- Reset button **conditional rendering** when `count > 0` (PRD acceptance criterion)
- Decrement **clamped at 0** with visual disabled state (PRD acceptance criterion)
- `components/PlatformInfoCard.tsx` — composes `InfoRow`s reading `Platform`, `Dimensions`, `useSafeAreaInsets`
- Safe-area row **hidden on web** via `Platform.OS !== 'web'` (PRD CRITICAL gotcha — insets are always zero on web)

**Validation checkpoint:**
- iOS Simulator: counter increments/decrements/resets correctly; reset hidden when count is 0
- iOS Simulator: platform card shows `ios` + version + screen size + insets (non-zero)
- Web: platform card shows `web` + screen size, **no insets row visible**
- Android Emulator: same as iOS, but `android` + version + insets

---

### Batch 3 — App Shell & Main Screen (Tasks #21, #22, #23, #26)

**Tasks:** #21, #22, #23, #26

**Builds:**
- `app/_layout.tsx` — wraps `<SafeAreaProvider>` around `<Stack>` (PRD CRITICAL: without `SafeAreaProvider`, `useSafeAreaInsets()` returns zeros)
- `app/index.tsx` — composes `Title`, `CounterDisplay`, `CounterControls`, `PlatformInfoCard` into the single screen
- StatusBar style configured per screen
- Reanimated count-change animation on the `CounterDisplay` (subtle scale/fade tick)

**Validation checkpoint:**
- iOS Simulator: full screen renders, counter works, platform card correct, safe areas respected
- Android Emulator: same — verify hardware back button does the right thing (no crash exiting the only screen)
- Web (`npx expo start --web`): full screen renders, counter works, no insets row
- All three platforms again: this is the **first full-stack platform parity gate**

---

### Batch 4 — Polish & Native Branding (Tasks #24, #32, #35, #36, #37, #38)

**Tasks:** #24, #32, #35, #36, #37, #38

**Builds:**
- `expo-haptics` light/medium impact on counter actions (native only — no-ops on web)
- `expo-splash-screen` with branded splash, hidden once fonts/assets are ready
- `assets/icon.png` — 1024×1024 (App Store + Play Store)
- `assets/adaptive-icon.png` — Android adaptive icon foreground + background config in `app.json`
- `assets/splash.png` — splash image
- `assets/notification-icon.png` — Android notification icon

**Validation checkpoint:**
- iOS Simulator: splash visible on cold start, then app appears; counter buttons trigger haptic
- Android Emulator: adaptive icon renders in launcher; splash visible
- Web: no haptic call errors logged (must be Platform.OS-gated)
- `npx expo export --platform web` still succeeds (catches asset misconfiguration early)

---

### Batch 5 — Test-ID Coverage (Tasks #33, #34, #42)

**Tasks:** #33, #34, #42

**Builds:**
- `testID="counter-plus"`, `counter-minus`, `counter-reset`, `counter-value` on counter elements
- `testID="platform-os"`, `platform-version`, `platform-screen`, `platform-insets` on platform-card rows
- **Discovery gate (#42):** before writing any e2e test, `grep -r "testID=" app components` to confirm every required ID is actually wired into a rendered element

**Validation checkpoint:**
- Grep output enumerates all 8 required IDs (4 counter + 4 platform)
- Each ID resolves to a rendered, interactable element on iOS, Android, and Web
- Web only: confirm `data-testid` attribute appears on the DOM nodes (this is what Playwright will assert against)

---

### Batch 6 — Native E2E Setup: Maestro Flows (Tasks #41, #43, #44, #45)

**Tasks:** #41, #43, #44, #45

**Builds:**
- `.maestro/` directory; Maestro CLI install instructions documented in README (deferred to Batch 11)
- `.maestro/counter_increment_decrement.yaml` — tap plus 3×, minus 1×, reset; assert `counter-value` text transitions correctly
- `.maestro/platform_info_native.yaml` — assert `platform-os` text contains `"ios"` or `"android"`
- `appId` in each flow matches the iOS bundle ID / Android package configured in Batch 0

**Note on flow naming:** The PRD specifies a single iOS+Android pair of flows
that share assertions. `Platform.OS` differs at runtime, but flow YAML is
identical except for `appId` resolution — Maestro picks the right binary
via the `-p ios` / `-p android` flag at run time. **No `-ios.yaml` /
`-android.yaml` suffixing is needed for this PRD** (no platform-specific
selectors diverge: counter buttons use `testID`, not resource-id vs
accessibility-label).

**Validation checkpoint:**
- `maestro test .maestro/counter_increment_decrement.yaml` parses (dry-run / lint)
- `maestro test .maestro/platform_info_native.yaml` parses
- `appId` values match `app.json` exactly

---

### Batch 7 — Web Build Pipeline (Tasks #50, #51, #52)

**Tasks:** #50, #51, #52

**Builds:**
- `npx expo export --platform web` succeeds; `dist/` populated with `index.html` + JS/CSS bundles
- `vercel.json` with SPA rewrite (`{ "rewrites": [{ "source": "/(.*)", "destination": "/" }] }`)
- `eas.json` with `development`, `preview`, `production` profiles for iOS + Android

**Validation checkpoint:**
- `dist/index.html` exists and contains a root `<div id="root">`
- `dist/_expo/static/js/web/*.js` bundle present
- `vercel.json` valid JSON
- `eas.json` validates (`npx eas-cli@latest build:configure --check` if available, else schema spot-check)

---

### Batch 8 — Web E2E: Playwright Setup & Specs (Tasks #46, #47, #48, #49)

**Tasks:** #46, #47, #48, #49

**Builds:**
- `@playwright/test` installed; `playwright.config.ts` configured
- `webServer` block in `playwright.config.ts` serves `dist/` (e.g. `npx serve dist -p 4173`) so tests run against the built artifact
- `tests/web/counter.spec.ts` — same sequence as Maestro counter flow, asserting against `data-testid="counter-*"`
- `tests/web/platform-info.spec.ts` — asserts `data-testid="platform-os"` contains `"web"`

**Validation checkpoint:**
- `npx playwright test --list` enumerates both specs
- Specs reference the **same test IDs** the Maestro flows use (cross-platform parity invariant)

---

### Batch 9 — Run E2E Tests (Tasks #56, #57, #58)

**Tasks:** #56, #57, #58

**Run:**
- `npx playwright test` against the served `dist/` build → must pass 100%
- `maestro test .maestro/ -p ios` against iOS Simulator with the app installed → must pass 100%
- `maestro test .maestro/ -p android` against Android Emulator with the app installed → must pass 100%

**Validation checkpoint:**
- All three runs green
- If any fail: fix in earlier batch (component / testID / flow), re-run — do **not** advance with red tests

---

### Batch 10 — Store Screenshots (Tasks #39, #40)

**Tasks:** #39, #40

**Builds:**
- iOS screenshots captured on Simulator (6.7" iPhone Pro Max + 6.5" + 5.5" sizes for App Store) and stored under `assets/screenshots/ios/`
- Android screenshots captured on Emulator (Phone, 7" Tablet, 10" Tablet for Play Store) and stored under `assets/screenshots/android/`

**Validation checkpoint:**
- Each required size has at least one PNG
- Files referenced in the README's "App Store assets" section

---

### Batch 11 — Documentation (Tasks #59, #60, #61, #62, #63, #64)

**Tasks:** #59, #60, #61, #62, #63, #64

**Builds — `README.md` with these sections:**
- Setup (`npm install`, prerequisites: Xcode + iOS Simulator, Android Studio + emulator, Maestro CLI, Playwright)
- Architecture overview (Expo Router, components, hooks, design tokens)
- npm scripts reference (`start`, `ios`, `android`, `web`, `build:web`, `lint`, `typecheck`, `test:e2e:web`, `test:e2e:ios`, `test:e2e:android`)
- EAS commands (`eas build --platform ios --profile preview`, etc.)
- Maestro test setup + execution
- Playwright test setup + execution
- Vercel deployment process (`vercel deploy dist/ --prod`)
- GitHub repo creation + push workflow
- **Known Gotchas section** copied verbatim from PRD § "Known Gotchas":
  1. `SafeAreaProvider` must wrap root layout
  2. Hide safe-area row on web
  3. Use Expo TypeScript template
  4. `react-native-web` must be in dependencies
  5. Vercel deploys `dist/` directly

**Validation checkpoint:**
- README renders cleanly (markdown lint)
- Every script in `package.json` is documented
- Every Known Gotcha from the PRD appears

---

### Batch 12 — Deploy & Final Verification (Tasks #53, #54, #55, #65, #66)

**Tasks:** #53, #54, #55, #65, #66

**Builds / runs:**
- `git init` + initial commit (with `.gitignore` from Batch 0 honored — no `node_modules`, no `dist`)
- `gh repo create` + push to GitHub → **capture URL** for the final summary
- `vercel deploy dist/ --prod` → **capture production URL** for the final summary
- Final summary report listing **both** the GitHub repo URL **and** the Vercel production URL (PRD success criterion)
- **PRD Feature Verification** on iOS Simulator, Android Emulator, AND web:
  - Counter increments by 1 per tap
  - Counter decrements by 1 per tap, clamps at 0
  - Reset returns count to 0; reset button hidden when count is 0
  - Platform card shows correct `Platform.OS` per variant
  - Platform card shows version (native) and screen size (all)
  - Safe-area row visible on native, hidden on web

**Validation checkpoint (final gate):**
- Vercel URL loads the app; counter + platform card behave per PRD
- GitHub repo URL is public and contains source (no `dist/`, no `node_modules`)
- All Maestro + Playwright runs from Batch 9 still green
- `npx tsc --noEmit` and `npx eslint . --ext .ts,.tsx` clean
- Final summary message contains **both** URLs

---

## 3. Tech Defaults

Aligned with the PRD; deviations from the global default noted.

- **Expo SDK 52+** (React Native 0.83+), TypeScript strict, **Expo Router v4** (file-based routing)
- **No NativeWind** — PRD says nothing about Tailwind, and a single-screen app doesn't need a styling system; using StyleSheet + design tokens (`constants/Colors.ts`, `Spacing.ts`, `Typography.ts`) keeps surface area minimal. *(Deviation from the global default — accepted per PRD scope.)*
- **No expo-sqlite / kv-store** — PRD uses `useState`. No persistence required. *(Deviation — accepted.)*
- **No react-native-maps** — out of scope.
- **No bottom-sheet, no Zustand** — single screen, useState only.
- **react-native-web** — REQUIRED (PRD CRITICAL).
- **react-native-safe-area-context** — PRD-mandated.
- **expo-haptics** — counter feedback.
- **react-native-reanimated 3** + babel plugin — count-change animation.
- **react-native-gesture-handler** — required peer for Reanimated; root must wrap in `<GestureHandlerRootView>` if any gesture is used.
- **expo-image** — not strictly needed (no images in counter UI), skipping.
- **Maestro** — native e2e.
- **Playwright** — web e2e.
- **Jest + RNTL** — not in scope (no unit tests requested by PRD; keep budget on the e2e harness that the PRD actually calls out).
- **EAS Build** — configured (`eas.json`) but `eas build` invocation is **out of scope** for this smoke build (PRD: native deploy is GitHub source push, not store submission).
- **Vercel** — `vercel deploy dist/ --prod` for the web variant.

---

## 4. Platform Verification Strategy

After each batch, verify on the platforms listed in that batch's
checkpoint. Cadence:

| Batch | iOS Sim | Android Emu | Web (`expo start --web`) | Web build (`expo export`) |
|---|---|---|---|---|
| 0 | ✅ (gate) | — | — | — |
| 1 | ✅ | ✅ | ✅ | — |
| 2 | ✅ | ✅ | ✅ | — |
| 3 | ✅ | ✅ | ✅ | — |
| 4 | ✅ | ✅ | ✅ | ✅ |
| 5 | ✅ | ✅ | ✅ | — |
| 6 | (parses only) | (parses only) | — | — |
| 7 | — | — | — | ✅ |
| 8 | — | — | — | (Playwright runs against served `dist/`) |
| 9 | ✅ (Maestro) | ✅ (Maestro) | ✅ (Playwright) | ✅ |
| 10 | ✅ (screenshots) | ✅ (screenshots) | — | — |
| 11 | — | — | — | — |
| 12 | ✅ (PRD verify) | ✅ (PRD verify) | ✅ (PRD verify, deployed URL) | ✅ |

**Rule:** Batch 0–3 are the heaviest "all three platforms every batch"
phase because that's where divergence bugs hide. Batch 4–6 stay
iOS-primary with Android + web as smoke checks. Batch 9 + 12 are full
matrix again because they're the gates.

---

## 5. Validation Checkpoints (consolidated)

After every batch, before advancing:

```bash
npx tsc --noEmit                          # TypeScript: must be clean
npx eslint . --ext .ts,.tsx               # Lint: must be clean
```

Plus the platform smoke runs from § 4 for that batch.

After Batch 9: `maestro test .maestro/ -p ios` AND `-p android` AND
`npx playwright test` all green.

After Batch 12: full PRD feature verification on all three variants;
final summary contains **both** URLs.

---

## 6. Build Commands Reference

```bash
# Development
npx expo start                          # Start dev server (Metro)
npx expo start --web                    # Web dev server
npx expo run:ios                        # iOS Simulator dev build
npx expo run:android                    # Android Emulator dev build

# Type checking & lint
npx tsc --noEmit
npx eslint . --ext .ts,.tsx

# E2E
maestro test .maestro/ -p ios           # Native iOS (sim must be running, app installed)
maestro test .maestro/ -p android       # Native Android (emu must be running, app installed)
npx playwright test                     # Web (playwright config serves dist/)

# Web build
npx expo export --platform web          # Static export to dist/

# Native release builds (configured but not invoked in this smoke run)
eas build --platform ios --profile preview
eas build --platform android --profile preview

# Distribution
vercel deploy dist/ --prod              # Web deploy (capture URL)
gh repo create <name> --public --source=. --push   # Native source deploy (capture URL)
```

---

## 7. Final Batch (Batch 12) — Required Outputs

Per the PRD success criteria, Batch 12 must produce, in this order:

1. README.md complete (Batch 11 already wrote it; Batch 12 verifies it)
2. Maestro flows pass on iOS Simulator AND Android Emulator (Batch 9 already proved it; Batch 12 re-verifies as part of PRD feature verification)
3. Playwright specs pass against the deployed Vercel URL (re-run after deploy to confirm prod parity)
4. App Store / Play Store screenshots captured (Batch 10) and referenced in README
5. **PRD Feature Verification on all three platforms** — counter stories + platform readout stories pass on iOS, Android, and the live Vercel web URL
6. Clean build test:
   ```bash
   rm -rf node_modules .expo dist
   npm install
   npx expo export --platform web
   npx tsc --noEmit
   npx eslint . --ext .ts,.tsx
   ```
7. **Final summary message** with BOTH:
   - Vercel production URL (web variant)
   - GitHub repo URL (iOS + Android source)

---

## 8. Known React Native Gotchas (notes for execute phase)

PRD-specific (CRITICAL):
- **`SafeAreaProvider` must wrap root layout** — otherwise `useSafeAreaInsets()` returns zeros on native. Wired in `app/_layout.tsx` (Batch 3 / Task #21).
- **Hide safe-area row on web** — insets are always zero on web; conditional render via `Platform.OS !== 'web'`. Wired in `PlatformInfoCard` (Batch 2 / Task #30).
- **Use Expo TypeScript template** — `npx create-expo-app@latest --template blank-typescript` (Batch 0 / Task #1).
- **`react-native-web` must be in dependencies** — `expo export --platform web` fails without it (Batch 0 / Task #2).
- **Vercel deploys the `dist/` static export** — target `dist/` directly via `vercel deploy dist/ --prod` (Batch 12 / Task #55).

General React Native:
- **Reanimated** — `react-native-reanimated/plugin` MUST be the **last** entry in `babel.config.js` plugins. Forgetting this produces silent runtime failures.
- **Gesture Handler** — if any gesture is used, wrap root in `<GestureHandlerRootView>`. (We're not using gestures directly, but it's a peer of Reanimated and worth confirming.)
- **`expo-haptics`** — calls succeed silently on web but log warnings; gate with `Platform.OS !== 'web'` for cleanliness.
- **Android hardware back button** — single-screen app; back press exits the app. Verify no crash on exit.
- **StatusBar style** — light content on dark headers, dark on light. Set per screen, not globally.
- **Font loading** — if custom fonts are added later, use `expo-font` + `expo-splash-screen.preventAutoHideAsync()` until ready. Current scope: system fonts only, so splash hides as soon as JS loads.
- **`testID` → `data-testid`** — `react-native-web` does this automatically. Do NOT use `nativeID` — Maestro can't see it.
- **NativeWind not used** — no Tailwind utility/web-RN-mapping gotchas to worry about.
- **Maps not used** — no `react-native-maps` web-fallback to worry about.
- **SQLite not used** — no `sql.js` polyfill to worry about.

---

## 9. Task → Batch Index (all 66 tasks accounted for)

| Batch | Task IDs | Count |
|---|---|---|
| 0 — Foundation | #1, #2, #3, #4, #5, #6, #7, #8, #9, #10, #11 | 11 |
| 1 — UI Primitives | #12, #13, #14, #16, #18, #19, #20, #25, #29, #31 | 10 |
| 2 — Composite Features | #15, #17, #27, #28, #30 | 5 |
| 3 — App Shell | #21, #22, #23, #26 | 4 |
| 4 — Polish & Branding | #24, #32, #35, #36, #37, #38 | 6 |
| 5 — Test IDs | #33, #34, #42 | 3 |
| 6 — Maestro Flows | #41, #43, #44, #45 | 4 |
| 7 — Web Build Pipeline | #50, #51, #52 | 3 |
| 8 — Playwright Setup | #46, #47, #48, #49 | 4 |
| 9 — Run E2E | #56, #57, #58 | 3 |
| 10 — Screenshots | #39, #40 | 2 |
| 11 — Documentation | #59, #60, #61, #62, #63, #64 | 6 |
| 12 — Deploy & Final | #53, #54, #55, #65, #66 | 5 |
| **Total** | | **66** |

All 66 extracted tasks preserved. No task descriptions modified.
