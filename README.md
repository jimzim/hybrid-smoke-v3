# Hybrid Smoke Test (v3) — Tri-Target Counter App

A single-screen React Native counter app, built with **Expo SDK 54 + Expo Router v6 + TypeScript**, that ships from one codebase to **three** runtime targets:

- **iOS** — Expo iOS bundle, source pushed to GitHub
- **Android** — Expo Android bundle, source pushed to GitHub
- **Web** — `expo export --platform web` static output, deployed to Vercel

The screen contains a counter (plus / minus / conditional reset) plus a "platform readout" card that exposes `Platform.OS`, `Platform.Version`, `Dimensions.get('window')`, and (native only) safe-area insets — proving each variant self-identifies at runtime.

---

## Architecture Overview

```
hybrid-smoke-v3/
├── app/                      # Expo Router file-based routes
│   ├── _layout.tsx           # Root layout: SafeAreaProvider + GestureHandlerRootView + Stack
│   └── index.tsx             # Main screen: Title + CounterDisplay + CounterControls + PlatformInfoCard
├── components/               # Reusable UI primitives + composites
│   ├── Button.tsx            # Pressable wrapper with press feedback (Reanimated), hitSlop, a11y
│   ├── Card.tsx              # Surface container
│   ├── CounterControls.tsx   # +/− buttons, conditional reset, haptics, decrement clamp
│   ├── CounterDisplay.tsx    # Large numeric display with count-change animation
│   ├── InfoRow.tsx           # Label/value pair for the platform card
│   ├── PlatformInfoCard.tsx  # Composes InfoRows; hides native-only rows on web
│   └── Title.tsx             # Screen heading
├── hooks/
│   ├── useCounter.ts         # count state with increment/decrement/reset (clamped at 0)
│   └── useScreenDimensions.ts # window dimensions with resize listener
├── constants/                # Design tokens
│   ├── Colors.ts
│   ├── Spacing.ts
│   └── Typography.ts
├── .maestro/                 # Native E2E flows (iOS + Android)
│   ├── counter_increment_decrement.yaml
│   └── platform_info_native.yaml
├── tests/web/                # Playwright web specs
│   ├── counter.spec.ts
│   └── platform-info.spec.ts
├── app.json                  # Expo config: scheme, bundle IDs, plugins
├── babel.config.js           # babel-preset-expo + react-native-reanimated/plugin (LAST)
├── eas.json                  # EAS Build profiles: development, preview, production
├── playwright.config.ts      # Playwright config; webServer serves dist/
└── vercel.json               # SPA rewrites for Vercel
```

**Test-ID strategy:** `testID` on every interactive / asserted element. `react-native-web` automatically exposes `testID` as `data-testid` on the DOM, so Maestro and Playwright assert against the **same identifiers** — this is the load-bearing invariant for cross-platform parity.

---

## Setup

### Prerequisites

- **Node.js 20+** and **npm 10+**
- **Xcode 16+** with iOS Simulator (for iOS builds)
- **Android Studio** with an emulator (for Android builds)
- **Maestro CLI** (for native E2E)
  ```bash
  curl -Ls "https://get.maestro.mobile.dev" | bash
  ```
- **Playwright** browsers (auto-installed by `npx playwright install chromium`)
- **Vercel CLI** (for web deploy)
  ```bash
  npm install -g vercel
  ```
- **GitHub CLI** (`gh`) for creating the repo

### Install

```bash
npm install
```

---

## npm Scripts

| Script | Purpose |
|---|---|
| `npm start` | Start the Expo dev server (Metro) |
| `npm run ios` | Boot the app on iOS Simulator |
| `npm run android` | Boot the app on Android Emulator |
| `npm run web` | Boot the app in the browser via Expo's web dev server |
| `npm run build:web` | Static-export the web build to `dist/` |
| `npm run typecheck` | `tsc --noEmit` (TypeScript strict) |
| `npm run lint` | `eslint . --ext .ts,.tsx` |
| `npm run test:e2e:web` | Run Playwright specs against the served `dist/` |
| `npm run test:e2e:ios` | Run Maestro flows on iOS Simulator |
| `npm run test:e2e:android` | Run Maestro flows on Android Emulator |

---

## EAS Build (Native Release Builds)

The PRD's smoke-build deploys native source to GitHub (no store submission). For preview / production native builds, use EAS Build:

```bash
# One-time login
npx eas-cli@latest login

# Initial config (already done — eas.json is committed)
npx eas-cli@latest build:configure

# Preview builds (internal distribution; iOS uses simulator binary)
npx eas-cli@latest build --platform ios --profile preview
npx eas-cli@latest build --platform android --profile preview

# Production builds
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest build --platform android --profile production
```

`eas.json` defines three profiles:

| Profile | iOS | Android |
|---|---|---|
| `development` | Simulator binary, dev client | APK, dev client |
| `preview` | Simulator binary, internal | APK, internal |
| `production` | Auto-incremented build number | App bundle, auto-incremented version code |

---

## Maestro (Native E2E)

Flows live in `.maestro/`. Each flow uses `appId: com.jimzim.hybridsmokev3` (matches `ios.bundleIdentifier` / `android.package` in `app.json`).

### Setup

```bash
# Install Maestro (one-time)
curl -Ls "https://get.maestro.mobile.dev" | bash

# Verify installation
maestro --version
```

### Run

```bash
# iOS — make sure the iOS Simulator is booted AND the app is installed
xcrun simctl boot "iPhone 17 Pro"  # if not already booted
maestro test -p ios .maestro/

# Android — make sure exactly ONE Android emulator is running
# CRITICAL: kill any iOS simulator first to avoid "Multiple running devices" hang
xcrun simctl shutdown all
adb devices  # should show exactly 1 device
maestro test -p android .maestro/
```

### Flows

- `counter_increment_decrement.yaml` — taps `counter-plus` 3×, `counter-minus` 1×, then `counter-reset`; asserts text values and that the reset button hides at zero.
- `platform_info_native.yaml` — asserts the platform card shows `platform-os`, `platform-version`, `platform-screen`, `platform-insets`.

### Installing the app on a simulator (for Maestro)

The Maestro flows expect the native build to be installed on the simulator. Either:

- Run `npx expo run:ios` once to build & install (Expo Go won't work — Maestro needs the app's real bundle ID), OR
- Install an EAS preview build: `eas build --platform ios --profile preview`, then download and `xcrun simctl install booted path/to/build.app`.

---

## Playwright (Web E2E)

Specs live in `tests/web/`. Playwright's `webServer` config (in `playwright.config.ts`) serves the static `dist/` build via `npx serve` — so the tests run against the same artifact Vercel deploys.

### Setup

```bash
# Already a devDependency — install browsers once
npx playwright install chromium
```

### Run

```bash
# Build the web bundle first
npm run build:web

# Run the specs (Playwright serves dist/ automatically)
npx playwright test
```

### Specs

- `tests/web/counter.spec.ts` — same sequence as the Maestro counter flow, asserting against `data-testid="counter-*"`.
- `tests/web/platform-info.spec.ts` — asserts `data-testid="platform-os"` contains `web` and confirms native-only rows do not render.

---

## Vercel Deployment (Web)

The web variant deploys the static `dist/` export to Vercel.

### One-time setup

```bash
npm install -g vercel
vercel login
```

### Deploy

```bash
# Build the web bundle
npm run build:web

# Deploy the dist/ output to production
vercel deploy dist --prod
```

`vercel.json` configures SPA rewrites so all routes serve `index.html` (Expo Router handles client-side routing).

---

## GitHub Repo Workflow

The native variants (iOS + Android) ship as source pushed to a GitHub repo (no store submission in scope for this smoke build).

### One-time setup

```bash
gh auth login
```

### Create + push

```bash
git init  # already done by create-expo-app
git add .
git commit -m "Initial commit"

# Create a public repo and push the current branch
gh repo create hybrid-smoke-v3 --public --source=. --push
```

After pushing, the repo URL is reported back by `gh` — capture it for the final summary.

---

## Known Gotchas (PRD-mandated)

These are the **CRITICAL** issues called out in the PRD and verified during the build:

1. **`SafeAreaProvider` must wrap the root layout.** Without it, `useSafeAreaInsets()` returns zeros on native. Wired in `app/_layout.tsx`.

2. **Hide the safe-area row on web.** Insets are always zero on web; the `PlatformInfoCard` conditionally renders the `platform-insets` row via `Platform.OS !== 'web'`.

3. **Use the Expo TypeScript template.** This project was scaffolded with `npx create-expo-app@latest --template blank-typescript` and then upgraded to Expo Router by switching `package.json#main` to `expo-router/entry` and adding the `expo-router` plugin to `app.json`.

4. **`react-native-web` MUST be in dependencies.** `expo export --platform web` fails without it. Pinned in `package.json`.

5. **Vercel deploys the `dist/` static export.** Target `dist/` directly: `vercel deploy dist --prod`.

### Other React Native gotchas honored in this build

- **Reanimated babel plugin must be LAST.** `react-native-reanimated/plugin` is the last entry in `babel.config.js` plugins. Forgetting this produces silent runtime failures.
- **`expo-haptics` is `Platform.OS`-gated.** Calls succeed silently on web but log warnings; we wrap them in `if (Platform.OS === 'web') return` in `CounterControls`.
- **`testID` → `data-testid`.** `react-native-web` does this automatically. The Maestro flows and Playwright specs assert against the same IDs (`counter-plus`, `counter-minus`, `counter-reset`, `counter-value`, `platform-os`, `platform-version`, `platform-screen`, `platform-insets`).
- **iOS flexbox + `width: '100%'`.** Avoided. Buttons use explicit `minHeight: 44`, `minWidth: 44` and `alignSelf: 'stretch'` instead of `width: '100%'`.
- **Hooks before early returns.** All `useState`, `useEffect`, etc. are called before any conditional `return null`.
