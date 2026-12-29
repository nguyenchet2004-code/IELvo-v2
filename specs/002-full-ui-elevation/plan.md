# Technical Plan: Full UI Elevation

**Feature ID**: `002-full-ui-elevation`  
**Modified Files**: `index.html`, `sw.js`

## Design Mapping
1. **Typography**: Add `Plus Jakarta Sans` (600, 700, 800) to Google Fonts `@import` in `index.html` and apply only to non-exam headings (`#view-auth`, `#view-hub`, `#view-results`).
2. **Header & Sliding Nav Pill**: Frosted glass `#view-hub > header`, `<span id="hub-nav-pill">`, and `#btn-cmd-palette` trigger. Anime.js v5 spring slides `#hub-nav-pill` behind the active `.hub-tab-btn` and hides on Homepage (`home`).
3. **Unified Surface & Form System**: Upgrade `#history-weakness-radar` and the 4 raw Settings cards to `.study-card rounded-2xl`; refine `.study-card`, `.cosmic-glass` hover, `.home-skill-tile`, form focus rings, dropzones, and `.custom-scroll` slim scrollbars.
4. **Dark Mode Fixes**: Override `#history-weakness-radar` `.bg-slate-200`, `.bg-slate-50`, and practice buttons, plus `#history-overview-cards` and `#lib-mode-toggle-wrap` surfaces.
5. **Command Palette (`IelvoCommandPalette`)**: Modal `#modal-cmd-palette` with `Ctrl+K` / `⌘K` toggle (blocked during `#view-exam` and `#view-auth`), role-aware navigation, quick actions, and live search across `state.tests`.
6. **Motion Choreography (`IelvoMotion` extensions)**: `updateHubNavPill`, `initNavPill`, `animateHomeHero`, `animateLibraryGrid`, `animateHistoryOverview`, `animateAuthEntrance` — all honoring `canAnimate()`, calm-exam guard, and `prefers-reduced-motion`.
7. **PWA Cache**: Bump `sw.js` `CACHE_NAME` to `'ielvo-v2-shell-v10'`.
