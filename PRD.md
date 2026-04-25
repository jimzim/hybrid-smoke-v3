# Hybrid Smoke Test (v3) — Tri-Target Counter App

**Platform:** React Native — Expo (iPhone, Android, web from one codebase)
**Purpose:** Validate PRDs #52, #53, #54 end-to-end.

---

## Overview

A React Native counter app built with Expo. One codebase produces an
iPhone build, an Android build, AND a web build deployed to Vercel.
Single screen with a counter and a runtime platform information readout.

---

## Platform

A React Native application built with Expo and Expo Router. The runtime
reads `Platform.OS` and `Platform.Version` from the React Native API
surface so each variant self-identifies.

| Field | Value |
|---|---|
| Framework | Expo SDK with Expo Router |
| Language | TypeScript |
| Targets | iOS, Android, web (all three) |
| State | React `useState` |
| Native testing | Maestro |
| Web testing | Playwright |
| Web deploy | Vercel |
| Native deploy | GitHub repository |

---

## User Stories

### Counter (all three variants)
- As a user, I can **increment the counter** by tapping plus
  - [ ] Display increases by 1 per tap
  - [ ] Touch target ≥ 44pt native / 44px web
- As a user, I can **decrement the counter** by tapping minus
  - [ ] Display decreases by 1 per tap; clamped at 0
- As a user, I can **reset the counter**
  - [ ] Reset returns count to 0; button shown only when count > 0

### Platform Readout
- As a user, I can **see which variant I'm running** in a card
  - [ ] Shows `Platform.OS` (`ios`, `android`, or `web`)
  - [ ] Shows `Platform.Version` for native
  - [ ] Shows screen size (Dimensions.get('window'))
  - [ ] Shows safe-area insets (native only)

---

## Features

### Phase 1: Tri-Target Counter

1. Root layout — `app/_layout.tsx` wraps `SafeAreaProvider`
2. Single screen — `app/index.tsx` with title, counter, platform card
3. Counter component — three `Pressable` buttons (minus, plus, conditional reset)
4. Platform info card — reads `Platform`, `Dimensions`, `useSafeAreaInsets`

---

## Technology Stack

- Expo SDK with Expo Router (TypeScript template)
- React Native primitives (View, Text, Pressable)
- `react-native-web` for web bridge
- `react-native-safe-area-context`
- React `useState`
- Maestro (native), Playwright (web)
- Vercel (web deploy)

---

## Testing

### Maestro Flows (iOS + Android)

1. `counter_increment_decrement` — tap plus 3x, minus 1x, reset; verify count
2. `platform_info_native` — verify card visible, `platform-os` contains "ios" or "android"

### Playwright Flows (web)

1. `counter.spec.ts` — same counter sequence at deployed web URL
2. `platform-info.spec.ts` — verify `platform-os` contains "web"

Test IDs use `testID` (Maestro) which `react-native-web` exposes as `data-testid` (Playwright) automatically.

---

## Deployment

| Variant | Artifact | Target |
|---|---|---|
| iOS | Expo iOS bundle | GitHub repo |
| Android | Expo Android bundle | GitHub repo |
| Web | `expo export --platform web` output | Vercel |

---

## Success Criteria

- [ ] Counter stories pass on all three variants
- [ ] Platform readout stories pass per variant
- [ ] `package.json` includes `expo`, `expo-router`, `react-native-safe-area-context`, `react-native-web`
- [ ] `.maestro/` has both Maestro flows
- [ ] `tests/web/` has both Playwright specs
- [ ] Vercel deploy succeeds; web URL reachable
- [ ] GitHub repo created
- [ ] Step 6 reports BOTH Vercel URL AND GitHub repo URL

---

## Known Gotchas

**CRITICAL:** `SafeAreaProvider` must wrap root layout — otherwise `useSafeAreaInsets()` returns zeros.

**CRITICAL:** Hide safe-area row on web (insets are always zero there). Conditional render via `Platform.OS !== 'web'`.

**CRITICAL:** Use Expo TypeScript template via `npx create-expo-app@latest --template blank-typescript`.

**CRITICAL:** `react-native-web` must be in dependencies — `expo export --platform web` fails without it.

**CRITICAL:** Vercel deploys the `dist/` static export. Target export directory directly.
