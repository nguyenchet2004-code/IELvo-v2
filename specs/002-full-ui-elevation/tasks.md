# Tasks: Full UI Elevation

**Feature ID**: `002-full-ui-elevation`  
**Status**: Converged

## Phase 1: SDD Setup
- [x] Create `specs/002-full-ui-elevation/spec.md`
- [x] Create `specs/002-full-ui-elevation/plan.md`
- [x] Create `specs/002-full-ui-elevation/tasks.md`

## Phase 2: Typography & Elevation CSS
- [x] Add `Plus Jakarta Sans` font import in `index.html`
- [x] Add `/* === FULL UI ELEVATION (002-full-ui-elevation) === */` CSS block (frosted header, `#hub-nav-pill`, `.study-card` refinement, `.home-skill-tile`, form focus rings, dropzones, Dark Mode fixes, `.custom-scroll`, `.aui-cmd-*`, reduced-motion)

## Phase 3: HTML Structure
- [x] Add `#hub-nav-pill` and `#btn-cmd-palette` in `#view-hub > header`
- [x] Unify `#history-weakness-radar` and Settings cards onto `.study-card rounded-2xl`
- [x] Add `#modal-cmd-palette` dialog markup

## Phase 4: JS Modules & Hooks
- [x] Add `data-kpi-count` and `.home-skill-tile` upgrades in `renderHomepage`
- [x] Add `data-weak-bar` in `renderHistoryWeaknessRadar`
- [x] Extend `IelvoMotion` (`updateHubNavPill`, `initNavPill`, `animateHomeHero`, `animateLibraryGrid`, `animateHistoryOverview`, `animateAuthEntrance`)
- [x] Add `IelvoCommandPalette` module and wire `Ctrl+K` / `⌘K` + button + backdrop (with lazy `_bindModalElements()` fix for script parse order)
- [x] Wire hooks in `switchHubTab`, `renderLibrary`, `renderHistory`, `renderHomepage`, and startup

## Phase 5: Service Worker & Verification
- [x] Bump `sw.js` `CACHE_NAME` to `'ielvo-v2-shell-v10'`
- [x] Verify JS syntax (`node --check sw.js` and 2 inline `<script>` blocks — 0 errors)
- [x] Run Playwright verification & inspect 6 Light/Dark screenshots (0 console errors, 0 page errors, `#hub-nav-pill` sliding coordinates verified across all 6 tabs, `Ctrl+K` verified open/filter/Enter/Esc & blocked in `#view-exam`, Dark Mode weakness radar track `rgba(148, 163, 184, 0.18)`, `Plus Jakarta Sans` on Hub vs `Inter` preserved in `#view-exam`)
- [x] Converge tasks and report summary in Vietnamese

## Convergence Note
- Caught and fixed one real runtime timing issue during Playwright verification: `#modal-cmd-palette` sits below inline `<script>` #1, so listeners are now bound safely via `_bindModalElements()` on `DOMContentLoaded` and lazily inside `open()`.
- Zero changes made to `#view-exam` aesthetics/fonts, Examiner AI v4.1 scoring logic, Firestore schema, IndexedDB stores, or `Code.gs`.
