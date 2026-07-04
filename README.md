# Ease Focus (微专注)

> ⚠️ **ARCHIVED PROJECT**: This project is no longer actively maintained. It has been open-sourced as a portfolio piece and a reference for WeChat Mini Program development.

Ease Focus is a WeChat Mini Program built for personal focus and productivity timer management. 

## Technical Highlights

This project demonstrates several advanced features and best practices for WeChat Mini Program development:

- **Multiple Timer Modes**: Countdown, Stopwatch, Pomodoro, and a "Hidden" mode.
- **Robust Offline Support**: Fallback local storage (`offline_records`) that syncs automatically when the cloud is available, ensuring zero data loss during network drops.
- **Session Recovery**: Auto-saves timer state every 30 seconds to recover interrupted focus sessions seamlessly after app restarts or crashes.
- **Experience Modes (UI/UX)**: 
  - *Balanced*: Clean, light UI with DejaVu Sans.
  - *Extreme*: Dark glass-morphism UI, glow/breath effects, and ambient light drift.
  - *Free*: User-configurable component layout.
- **High-Performance Canvas**: Uses Canvas 2D and `requestAnimationFrame` for buttery-smooth focus ring rendering.
- **Internationalization (i18n)**: Full bilingual support (English/Chinese) with a custom event bus (`app.globalData.globalEventBus`) for real-time UI updates.
- **Safe Data Namespacing**: Uses OpenID-based user cache namespacing (`_u_{openid}`) to prevent data leakage on shared devices.

## Architecture & Infrastructure

- **Platform**: WeChat Mini Program (Base library `3.14.2`)
- **Backend**: WeChat Cloud Development (Database, Storage, Cloud Functions)
- **Audio**: Custom white noise playback strategy using a 3-tier loading architecture (local cache -> URL cache -> dynamic cloud URL fetch).
- **Security**: Integrates `wx.openapi.security.msgSecCheck` v2.0 for user-generated content safety.

*For more detailed architecture guidelines, refer to the included `CLAUDE.md` file.*

## Getting Started & Configuration

Since this project relies on WeChat Cloud Development, you need to replace the following placeholders with your own credentials to run or preview the project:

1. **AppID**: In [project.config.json](file:///f:/Ease-Focus/project.config.json), change `"appid": "wx_your_appid_here"` to your own WeChat Mini Program AppID.
2. **Cloud Environment ID**: 
   - In [app.js](file:///f:/Ease-Focus/miniprogram/app.js), change `env: 'your-cloud-env-id'` to your own WeChat Cloud Environment ID.
   - In [focus.js](file:///f:/Ease-Focus/miniprogram/pages/focus/focus.js), replace the placeholder `your-cloud-env-id` in the audio URLs with your own cloud storage bucket ID.

Once configured, import the root directory into **WeChat DevTools** to preview and develop.

## License

This project is licensed under the [MIT License](LICENSE).
