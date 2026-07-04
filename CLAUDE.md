# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Ease Focus (微专注)** — A WeChat Mini Program for personal focus/productivity timer management. Version 1.8.0. AppID: `wx_your_appid_here`. Bilingual (zh/en).

## Development Environment

This is a **WeChat Mini Program** project. There is no npm build step, no linter, and no test suite. All development, preview, and debugging is done through **WeChat DevTools** (微信开发者工具).

- **Open the project** in WeChat DevTools by importing the root directory (`f:\Ease-Focus`).
- **Cloud environment**: `your-cloud-env-id` (configured in `app.js`). Cloud functions must be deployed from WeChat DevTools (right-click the function folder → "Upload and Deploy").
- **npm dependencies** (`miniprogram/package.json`): After `npm install` inside `miniprogram/`, use WeChat DevTools → Tools → Build npm to generate `miniprogram_npm/`.
- **Base library**: Targets `3.14.2`. Uses `style: "v2"` components.

## Architecture

### Directory Layout

```
├── cloudfunctions/        # WeChat Cloud Functions (server-side)
│   ├── login/             # User auth: upserts into Users collection, returns openid
│   └── msgSecCheck/       # Content safety via wx.openapi.security.msgSecCheck v2.0
├── miniprogram/           # Client-side Mini Program code
│   ├── app.js             # App entry: cloud init, silent login, network monitor, event bus, user cache namespace
│   ├── app.json           # Page routes, tab bar config, dark mode, lazy loading
│   ├── app.wxss           # Global CSS variables, animation keyframes, skeleton styles
│   ├── behaviors/         # Reusable Behaviors (WeChat's mixin system)
│   ├── common/fonts/      # @font-face definitions for English-only custom fonts
│   ├── components/        # Shared components (medal-modal, privacy-popup)
│   ├── custom-tab-bar/    # Custom tab bar with i18n-aware labels
│   ├── pages/             # All page modules (each has .js/.json/.wxml/.wxss)
│   ├── utils/             # Shared utilities
│   ├── audio/             # Local sound effects (tap, start, complete, error)
│   └── image/             # All static assets (icons, medals, mode illustrations)
└── project.config.json    # WeChat DevTools project settings
```

### Core Data Flow

1. **Focus session lifecycle**: `index` → `config` (select mode/duration/task) → `focus` (active timer) → `result` (summary). One-click-focus setting skips `config` and launches a stopwatch directly.
2. **Timer modes**: Countdown (standard), Stopwatch (正计时), Pomodoro (25/5 cycles), Hidden (no time display). All use the shared `utils/timer.js` Timer class.
3. **Record persistence**: On focus completion, records are saved to the `FocusRecords` cloud collection. If cloud is unavailable, records fall back to local storage (`offline_records` key, namespaced by openid) and sync on next launch via `syncOfflineRecords()`.
4. **Session recovery**: Every 30 seconds during a focus session, state is written to `current_focus_session` in local storage. On next app launch, `index.js` checks for interrupted sessions and offers to resume.

### Key Patterns

- **Behaviors**: Pages mix in `themeBehavior` (propagates `themeColor` from `globalData.primaryColor`) and `experienceModeBehavior` (manages extreme/balanced/free visual modes, font loading, ring canvas init). The experience mode behavior is the largest shared component — it handles CSS class selection, font family logic, and the `initFocusRing()` canvas setup.
- **i18n**: `utils/i18n.js` exports a singleton `i18n` object with `t(key, replacements?)` and `getCurrentLanguage()`. Translation keys are dot-path into a nested `translations` object (`zh` + `en`). Language changes propagate via `app.globalData.globalEventBus.emit('languageChanged')`. Every page must call `updateTranslations()` in `onShow` and listen for `languageChanged` events.
- **Global Event Bus**: `app.globalData.globalEventBus` — a simple pub/sub (`on`/`off`/`emit`) used for cross-page communication (language switching, theme updates). Listeners must be cleaned up in `onUnload`.
- **User Cache Namespacing**: `app.getUserCacheKey(key)` appends `_u_{openid}` to storage keys to prevent multi-user data leakage on shared devices. Always use this for user-specific cache keys.
- **Sound & Haptics**: `utils/sound.js` provides `playSound(SOUNDS.TAP|START|PAUSE|COMPLETE|ERROR)` and `vibrateLight()`. Both respect user settings stored in the `settings` array in local storage.

### Cloud Database Collections

- **`Users`**: User profiles (openid, nickname, avatar, stats, settings). Keyed by `_openid`.
- **`FocusRecords`**: Individual focus session records (taskName, mode, duration, pause/background records, lap records, exp, timestamps).

### Experience Modes (体验模式)

Three visual modes stored as `experienceMode` in local storage:
- **Balanced** (default): Clean light UI, DejaVu Sans for English, static progress ring.
- **Extreme**: Dark glass-morphism, Montserrat font, glow/breath effects, ambient light drift, double-tap to toggle lap display. Falls back to balanced styling when system theme is light.
- **Free**: User-configurable UI component visibility and layout templates.

Font loading is handled via CSS `@font-face` in `common/fonts/fonts-optimal.wxss` with `unicode-range` restricting custom fonts to Latin characters only. Chinese text always uses system fonts.

### White Noise Audio

Audio files are stored in WeChat Cloud Storage (not locally bundled). The focus page uses a 3-tier loading strategy:
1. Local file cache (`wx.env.USER_DATA_PATH/audio/`)
2. Cached temporary URLs (`audioURLCache`)
3. Dynamic `cloud.getTempFileURL()` call

Files are proactively downloaded during idle time after URL prefetch.

## Important Conventions

- **No module-level `getApp()`** in page files — call `getApp()` inside lifecycle methods to avoid crashes during DevTools hot-reload.
- **Canvas rendering**: Uses `canvas` type 2D (not legacy). DPR scaling is applied manually. `requestAnimationFrame` is used for smooth ring animations on the index page.
- **Dark mode**: Supported via `darkmode: true` in `app.json` and auto-generated `*-wxa-auto-dark.wxss` files. The `onThemeChange` lifecycle is used to react to system theme switches.
- **Primary color**: `#13EC5B` (brand green). Pomodoro mode overrides to `#EC4913` (orange). Defined as `--primary-color` CSS variable and `app.globalData.primaryColor`.
- **Content safety**: User-generated text (task names, nicknames) is checked via the `msgSecCheck` cloud function before saving. The client-side wrapper is `utils/safety.js`.
- **Swipe-back prevention**: During active focus sessions, `wx.enableAlertBeforeUnload()` prevents accidental navigation away.
