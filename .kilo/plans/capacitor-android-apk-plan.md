# Capacitor Android APK — Implementation Blueprint

## Project Context
- **Stack**: React 18 + TypeScript + Vite + Tailwind CSS
- **Build output**: `dist/` (configured via `vite.config.ts: base: './'`)
- **Tabs**: Dashboard, Insights, Calculator, Notes, Settings (fixed bottom nav)
- **Themes**: LIGHT, DARK, MIDNIGHT (CSS variables via `data-theme` attribute)
- **Storage**: localStorage (IndexedDB via Capacitor Filesystem for Android)
- **Target**: Android APK via Capacitor, 16GB RAM Windows + GitHub Actions CI

---

## 1. Capacitor Setup & Configuration

### 1.1 Packages to Install

```bash
# Core Capacitor
npm i -D @capacitor/cli
npm i @capacitor/core @capacitor/android

# Required plugins
npm i @capacitor/filesystem @capacitor/status-bar @capacitor/splash-screen @capacitor/app @capacitor/haptics @capacitor/keyboard
```

| Package | Purpose |
|---------|---------|
| `@capacitor/core` | Runtime API bridge |
| `@capacitor/cli` | CLI for `cap sync`, `cap add`, `cap build` |
| `@capacitor/android` | Android platform support |
| `@capacitor/filesystem` | CSV import/export on Android (replaces FileReader) |
| `@capacitor/status-bar` | Status bar styling for themes (LIGHT/DARK/MIDNIGHT) |
| `@capacitor/splash-screen` | Branded launch screen |
| `@capacitor/app` | App lifecycle (back button, state) |
| `@capacitor/haptics` | Tactile feedback for buttons |
| `@capacitor/keyboard` | Keyboard safe-area handling |

### 1.2 Initialize Capacitor

```bash
npx cap init "Budget Calculator" "com.ayuhh.budgetcalculator" --web-dir=dist
```

### 1.3 `capacitor.config.ts` (Exact Configuration)

```typescript
/// <reference types="@capacitor/cli" />
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ayuhh.budgetcalculator',
  appName: 'Budget Calculator',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: true,
  },
  android: {
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: false, // Set true for debug builds only
    overrideUserAgent: 'BudgetCalculator/1.0',
    backgroundColor: '#0F121C', // Matches MIDNIGHT theme
  },
  ios: {
    contentInset: 'automatic',
    scrollEnabled: true,
  },
  plugins: {
    StatusBar: {
      style: 'DARK', // Default; overridden at runtime per theme
      backgroundColor: '#0F121C',
      overlaysWebView: true,
    },
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: true,
      backgroundColor: '#0F121C',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
    },
    Filesystem: {
      // No config needed; uses default sandbox
    },
    Keyboard: {
      resize: 'body',
      style: 'DARK',
      resizeOnFullScreen: true,
    },
  },
};

export default config;
```

### 1.4 Add Android Platform

```bash
npx cap add android
```

This creates `android/` directory with Gradle project.

---

## 2. Mobile WebView & Safe-Area Audit

### 2.1 Current Issues Identified

| File | Issue | Impact |
|------|-------|--------|
| `index.html:7` | `viewport-fit=cover` + `user-scalable=no` | Content clipped by status bar / gesture bar |
| `src/index.css` | No `env(safe-area-inset-*)` CSS variables | Bottom nav, modals, inputs can be obscured |
| `App.tsx:185-216` | Bottom nav `fixed bottom-3` (12px) | Too close to gesture bar; needs `pb-safe` |
| `App.tsx:64` | Header `sticky top-0` | Status bar overlap on Android |
| `src/screens/SettingsScreen.tsx` | Modals full-screen | Keyboard may cover inputs |

### 2.2 Required CSS Changes (`src/index.css` additions)

```css
/* Safe-area CSS variables (add after line 57) */
:root {
  --safe-area-inset-top: env(safe-area-inset-top, 0px);
  --safe-area-inset-bottom: env(safe-area-inset-bottom, 0px);
  --safe-area-inset-left: env(safe-area-inset-left, 0px);
  --safe-area-inset-right: env(safe-area-inset-right, 0px);
}

/* Utility classes for safe-area padding */
.pb-safe { padding-bottom: var(--safe-area-inset-bottom); }
.pt-safe { padding-top: var(--safe-area-inset-top); }
.pl-safe { padding-left: var(--safe-area-inset-left); }
.pr-safe { padding-right: var(--safe-area-inset-right); }

/* Theme-aware status bar background (works with data-theme switching) */
[data-theme='LIGHT']  { --status-bar-bg: #E8D2B5; --status-bar-style: light; }
[data-theme='DARK']   { --status-bar-bg: #0F121C; --status-bar-style: dark; }
[data-theme='MIDNIGHT'] { --status-bar-bg: #000000; --status-bar-style: dark; }
```

**Key**: These CSS variables are consumed by the runtime StatusBar plugin (see §2.4) — no hardcoded colors in JS, ensuring all 3 Liquid Glass themes (Apple Light, Apple Dark, Midnight OLED) get correct status-bar backgrounds and text styles without clashing with `viewport-fit=cover`.

### 2.3 Component Updates Required

| Component | Change |
|-----------|--------|
| `App.tsx` bottom nav | Add `pb-safe` to nav container; change `bottom-3` → `bottom-0` |
| `App.tsx` header | Add `pt-safe` to header |
| `src/index.css` | Add safe-area utilities (above) |
| `index.html` | Keep `viewport-fit=cover`; remove `user-scalable=no` for accessibility |
| Modals (`SettingsScreen.tsx`, `EditExpenseModal.tsx`, etc.) | Add `pb-safe` to modal content wrapper |

### 2.4 Status Bar Runtime Handling (in `useBudgetStore.ts` theme effect)

```typescript
import { StatusBar } from '@capacitor/status-bar';

// Add to existing theme change effect (useBudgetStore.ts lines 124-140)
const updateStatusBar = async (themeMode: ThemeMode) => {
  // Read theme-aware CSS vars set in index.css (§2.2)
  const style = getComputedStyle(document.documentElement);
  const bgColor = style.getPropertyValue('--status-bar-bg').trim();
  const isLight = themeMode === 'LIGHT';
  
  await StatusBar.setStyle({ style: isLight ? 'LIGHT' : 'DARK' });
  await StatusBar.setBackgroundColor({ color: bgColor });
  await StatusBar.setOverlaysWebView({ overlay: true });
};

// Call inside the existing theme effect:
useEffect(() => {
  const root = document.documentElement;
  const mode = store.settings.themeMode;
  root.setAttribute('data-theme', mode);
  // ... existing code ...
  updateStatusBar(mode);  // ← ADD THIS
}, [store.settings.themeMode]);
```

**Why this works**: CSS `--status-bar-bg` variables (defined per theme in `index.css`) are the single source of truth. The runtime reads them via `getComputedStyle`, so status bar always matches the active Liquid Glass theme (Light/Dark/Midnight) without hardcoded color duplication.

### 2.5 Splash Screen Assets

Generate from app icon (512×512 PNG):
```bash
# Using capacitor-resources (one-time)
npm i -D @capacitor/assets
npx capacitor-assets generate --iconBackgroundColor "#0F121C"
```

Places assets in `android/app/src/main/res/` (mipmap, drawable).

---

## 3. Build & Memory Guardrails (16GB RAM)

### 3.1 `android/gradle.properties` (Low-Memory Flags for 16GB RAM Windows)

```properties
# JVM Memory (16GB total → allocate 2GB to Gradle daemon, leave headroom for OS/IDE)
org.gradle.jvmargs=-Xmx2048m -XX:MaxMetaspaceSize=512m -XX:+UseG1GC -XX:+UseStringDeduplication

# Parallel execution capped to avoid OOM (max 2 workers on 16GB)
org.gradle.parallel=true
org.gradle.workers.max=2

# Daemon settings
org.gradle.daemon=true
org.gradle.daemon.idletimeout=300000

# Configuration cache (faster subsequent builds)
org.gradle.configuration-cache=true

# Android Gradle Plugin
android.useAndroidX=true
android.enableJetifier=true

# Build cache
org.gradle.caching=true
```

### 3.2 `android/app/build.gradle` Optimizations

```gradle
android {
    // ... existing config ...

    // Reduce dex memory
    dexOptions {
        javaMaxHeapSize "2g"
        preDexLibraries false
    }

    // Shrink resources for smaller APK
    buildTypes {
        debug {
            minifyEnabled false
            shrinkResources false
        }
        release {
            minifyEnabled true
            shrinkResources true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }

    // NDK not needed; disable to save memory
    defaultConfig {
        ndk {
            abiFilters 'arm64-v8a', 'armeabi-v7a' // Only 2 ABIs
        }
    }
}
```

### 3.3 `.github/workflows/build-apk.yml` (Exact Workflow)

```yaml
name: Build Android APK

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read

jobs:
  build-apk:
    name: Build Debug APK
    runs-on: ubuntu-latest
    timeout-minutes: 45
    env:
      GRADLE_OPTS: "-Dorg.gradle.jvmargs=-Xmx3g -XX:MaxMetaspaceSize=512m -XX:+UseG1GC"
      JAVA_OPTS: "-Xmx3g"

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Setup JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'
          cache: 'gradle'

      - name: Install dependencies
        run: npm ci --prefer-offline --no-audit --no-fund

      - name: TypeCheck
        run: npm run typecheck

      - name: Build Web Assets
        run: npm run build
        env:
          NODE_OPTIONS: "--max-old-space-size=3072"

      - name: Install Capacitor CLI
        run: npm i -D @capacitor/cli

      - name: Sync Capacitor Android
        run: npx cap sync android
        env:
          GRADLE_OPTS: "${{ env.GRADLE_OPTS }}"

      - name: Build Debug APK
        working-directory: ./android
        run: ./gradlew assembleDebug --no-daemon -Dorg.gradle.workers.max=2
        env:
          GRADLE_OPTS: "${{ env.GRADLE_OPTS }}"
          _JAVA_OPTIONS: "-Xmx3g"

      - name: Upload APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: budget-calculator-debug-apk
          path: android/app/build/outputs/apk/debug/app-debug.apk
          retention-days: 30
          compression-level: 6

      - name: Print APK Info
        run: |
          ls -lh android/app/build/outputs/apk/debug/
          file android/app/build/outputs/apk/debug/app-debug.apk
```

### 3.4 Local Build Commands (16GB RAM Windows)

```bash
# 1. TypeCheck
npm run typecheck

# 2. Build web assets (Vite)
npm run build

# 3. Sync Capacitor (copies dist/ to android/app/src/main/assets/public)
npx cap sync android

# 4. Build APK (PowerShell)
cd android
./gradlew assembleDebug --no-daemon -Dorg.gradle.workers.max=2
```

---

## 4. Verification Checklist

### 4.1 Pre-Build Checks

```bash
# Verify TypeScript compiles
npm run typecheck
# ✅ Expected: Exit code 0, no errors

# Verify Vite build succeeds
npm run build
# ✅ Expected: dist/ folder created with index.html, assets/
```

### 4.2 Capacitor Sync Verification

```bash
npx cap sync android
# ✅ Expected: 
#   - "copying web assets" → android/app/src/main/assets/public
#   - "updating android plugins" → android/app/build.gradle dependencies
#   - No errors in output
```

### 4.3 APK Build Verification

```bash
cd android
./gradlew assembleDebug
# ✅ Expected: 
#   - BUILD SUCCESSFUL
#   - APK at: android/app/build/outputs/apk/debug/app-debug.apk
#   - Size: ~15-25 MB (debug)
```

### 4.4 Physical Device Testing (USB Debugging)

```bash
# 1. Enable USB Debugging on Android device
#    Settings → About Phone → Tap Build Number 7x → Developer Options → USB Debugging

# 2. Connect via USB, authorize computer

# 3. Verify device detected
adb devices
# ✅ Expected: device serial listed as "device"

# 4. Install APK
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
# ✅ Expected: "Success"

# 5. Launch app
adb shell am start -n com.ayuhh.budgetcalculator/.MainActivity
# ✅ Expected: App opens on device

# 6. Verify logs (optional)
adb logcat | grep -i budgetcalculator
```

### 4.5 Functional Verification on Device

| Feature | Test Steps | Pass Criteria |
|---------|------------|---------------|
| **Tabs** | Tap each of 5 bottom nav tabs | All 5 screens render, no clipping |
| **Safe Areas** | Check top header (status bar), bottom nav (gesture bar) | No overlap; `pb-safe`/`pt-safe` working |
| **Themes** | Settings → Theme → LIGHT/DARK/MIDNIGHT | Status bar color matches theme |
| **CSV Import** | Settings → Import CSV → pick file | File picker opens, parses, shows toast |
| **CSV Export** | Settings → Export CSV | File saved to Downloads/Files app |
| **localStorage** | Add expense → close app → reopen | Data persists |
| **Keyboard** | Tap any input field | Keyboard appears, content not obscured |
| **Back Button** | Press hardware/gesture back | App exits gracefully (or shows confirm) |
| **Orientation** | Rotate device | Layout adapts, no crash |

### 4.6 Performance Checks

```bash
# APK size (debug)
ls -lh android/app/build/outputs/apk/debug/app-debug.apk
# ✅ Target: < 30 MB

# Release APK size (after minify)
cd android && ./gradlew assembleRelease
ls -lh app/build/outputs/apk/release/app-release-unsigned.apk
# ✅ Target: < 15 MB
```

---

## 5. Implementation Task List (Ordered)

| # | Task | Files to Modify/Create |
|---|------|------------------------|
| 1 | Install Capacitor packages | `package.json` |
| 2 | Initialize Capacitor | `capacitor.config.ts` (new) |
| 3 | Add Android platform | `android/` (generated) |
| 4 | Configure `capacitor.config.ts` | `capacitor.config.ts` |
| 5 | Configure `android/gradle.properties` | `android/gradle.properties` |
| 6 | Configure `android/app/build.gradle` | `android/app/build.gradle` |
| 7 | Add safe-area CSS utilities | `src/index.css` |
| 8 | Update `index.html` viewport | `index.html` |
| 9 | Update App.tsx bottom nav + header | `src/App.tsx` |
| 10 | Update modals for safe-area + keyboard | `src/screens/SettingsScreen.tsx`, `src/components/EditExpenseModal.tsx`, etc. |
| 11 | Add status bar runtime handling | `src/hooks/useBudgetStore.ts` (theme change effect) |
| 12 | Add Filesystem adapter for CSV import | `src/utils/fileReader.ts` (new) |
| 13 | Create GitHub Actions workflow | `.github/workflows/build-apk.yml` (new) |
| 14 | Generate splash/icon assets | Run `npx capacitor-assets generate` |
| 15 | Test local build | Commands in §4.3 |
| 16 | Test on physical device | Steps in §4.4-4.5 |

---

## 6. Open Questions / Decisions Needed

1. **App Icon**: Provide 512×512 PNG for `capacitor-assets generate`, or use placeholder?
2. **Keystore**: For release builds, need signing keystore. Use debug keystore for now?
3. **Minimum SDK**: `minSdkVersion 23` (Android 6.0) OK, or target newer?
4. **Permissions**: Need `INTERNET` (already), `READ_EXTERNAL_STORAGE`/`WRITE_EXTERNAL_STORAGE` for CSV file access on Android 10+?
5. **ProGuard/R8**: Enable for release (`minifyEnabled true`) — any reflection issues with recharts/lucide-react?

---

## 7. Rollback / Recovery

- `npx cap sync` is idempotent; re-run after any config change
- `android/` directory can be deleted and re-created with `npx cap add android`
- GitHub Actions workflow can be re-run from Actions tab

---

## 8. Next Steps

Once decisions in §6 are resolved, the implementation agent can execute tasks 1-16 sequentially. The plan is complete and ready for implementation.