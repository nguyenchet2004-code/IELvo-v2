# Tasks: UI Motion Layer & AI Examiner Feedback UX

**Feature ID**: `001-ui-motion-ai-feedback`  
**Status**: Converged

## Phase 1: Spec Kit SDD Setup
- [x] Create `specs/constitution.md`
- [x] Create `specs/001-ui-motion-ai-feedback/spec.md`
- [x] Create `specs/001-ui-motion-ai-feedback/plan.md`
- [x] Create `specs/001-ui-motion-ai-feedback/tasks.md`

## Phase 2: Anime.js v5 CDN & PWA Service Worker
- [x] Add pinned `animejs@5.1.0` UMD `<script defer>` to `index.html`
- [x] Bump `CACHE_NAME` to `ielvo-v2-shell-v9` and add `OPTIONAL_CDN_SHELL` caching in `sw.js`

## Phase 3: affectUI-Inspired CSS Tokens & Components
- [x] Add `--aui-*` light/dark CSS tokens and `.aui-thinking-*` / `.aui-actions-*` styles before `</style>` in `index.html`
- [x] Add `@media (prefers-reduced-motion: reduce)` guards for all new animations

## Phase 4: JS Modules & Hook Wiring
- [x] Add `IelvoMotion` (Anime.js v5) and `IelvoAiUi` (affectUI Free patterns) helpers before `showToast` in `index.html`
- [x] Wire `showToast`, `switchHubTab`, and `showResultsPage`
- [x] Wire per-question Speaking, overall Speaking, and Writing AI grading loaders, error cards, actions bar, and reveals
- [x] Initialize `IelvoMotion.initModalObserver()` and `IelvoAiUi.initActionDelegation()` at startup

## Phase 5: Verification & Convergence
- [x] Verify JS syntax (`node --check sw.js` and all inline `<script>` blocks in `index.html`) — 0 errors
- [x] Verify live in headless Chromium via Playwright (Light & Dark mode, Anime.js v5.1.0 loaded, live spring/ring/counter/toast/modal animations, calm exam guard, ThinkingLoader phase rotation & timer, MessageActions toggle, 0 console/page errors)
- [x] Update task statuses and verify `git status --short` / `git diff --stat`

## Convergence Note
- Verified against `specs/constitution.md` and `specs/001-ui-motion-ai-feedback/spec.md`.
- Note on `defer`: `animejs@5.1.0` loads with `defer` so it never blocks initial HTML parsing offline; `IelvoMotion.canAnimate()` safely no-ops until `window.anime` is ready or if offline.
- No IELTS Examiner v4.1 prompts, scoring rules, quotas, Firestore schema, IndexedDB stores, or `Code.gs` contracts were modified.
