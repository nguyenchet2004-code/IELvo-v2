# Technical Plan: UI Motion Layer & AI Examiner Feedback UX

**Feature ID**: `001-ui-motion-ai-feedback`  
**Files Modified**:
- [index.html](../../index.html)
- [sw.js](../../sw.js)

## Architecture Overview

1. **CDN & Service Worker (`sw.js`)**
   - Load pinned Anime.js v5.1.0 UMD bundle with `defer` after Chart.js in `index.html`:
     `https://cdn.jsdelivr.net/npm/animejs@5.1.0/dist/bundles/anime.umd.min.js`
   - Bump `CACHE_NAME` in `sw.js` from `'ielvo-v2-shell-v8'` to `'ielvo-v2-shell-v9'`.
   - Add `OPTIONAL_CDN_SHELL` cached individually via `Promise.allSettled(...cache.add(u).catch(() => {}))` during SW install.

2. **Theme-Aware CSS Layer (`index.html` before `</style>`)**
   - Define `--aui-*` tokens on `:root` and override on `html.dark-theme`.
   - Styles for `.aui-thinking-pill`, `.aui-rays-spinner`, `.aui-thinking-phase`, `.aui-thinking-meta`, `.aui-thinking-error`.
   - Styles for `.aui-actions-bar`, `.aui-act-btn`, `.aui-eq` mini equalizer, and `.aui-fb-note`.
   - `@media (prefers-reduced-motion: reduce)` rule disabling decorative animations.

3. **JavaScript Modules (`index.html` before `showToast`)**
   - Expose both locally and on `window` (`window.IelvoMotion`, `window.IelvoAiUi`) to guarantee scope safety.
   - **`IelvoMotion`** (Anime.js v5 API only — `animate`, `stagger`, `createSpring`):
     - `prefersReduced()`, `isCalmExamActive()`, `canAnimate(allowDuringExam)`
     - `toastIn(el)`, `toastOut(el, done)`
     - `tabReveal(panelEl)`
     - `resultsHeroReveal(heroEl, targetBand, targetDash)`
     - `aiReportReveal(containerEl)`
     - `modalPanelReveal(modalEl)` & `initModalObserver()`
   - **`IelvoAiUi`** (affectUI Free patterns in Vanilla JS):
     - `mountThinkingLoader(el, { phases, meta, intervalMs })` & `stopThinkingLoader(el)` with `WeakMap` timer tracking
     - `renderErrorCard(title, detail)`
     - `renderActionsBar(g, kind)` backed by bounded `window.__ielvoAiReportStore` `Map` (max 50 entries)
     - `initActionDelegation()` single document click listener for `[data-aui-act]`

4. **Integration Call Sites in `index.html`**
   - `showToast` — toast spring entrance & slide-out exit
   - `switchHubTab` — tab panel reveal & card stagger
   - `showResultsPage` — SVG Band ring & counter reveal (`#res-band-ring-circle`, `#res-band-score-num`)
   - Per-question Speaking AI grading, `gradeSpeakingWithAI`, `gradeWritingWithAI` — `mountThinkingLoader`, `stopThinkingLoader`, `renderErrorCard`
   - `renderSpeakingCriteriaReportHtml`, `renderSpeakingAiReport`, `renderWritingAiReportInto` — `renderActionsBar` + `aiReportReveal`
   - Startup — `IelvoMotion.initModalObserver()` and `IelvoAiUi.initActionDelegation()`
