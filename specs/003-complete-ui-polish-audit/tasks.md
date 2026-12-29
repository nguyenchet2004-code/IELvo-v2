# Tasks: Complete UI Polish & Bug Audit

**Feature ID**: `003-complete-ui-polish-audit`  
**Status**: Converged

## Phase 1: SDD Setup
- [x] Create `specs/003-complete-ui-polish-audit/spec.md`
- [x] Create `specs/003-complete-ui-polish-audit/plan.md`
- [x] Create `specs/003-complete-ui-polish-audit/tasks.md`

## Phase 2: Bug Fix & Polish
- [x] Fix Cloud Sync theme overwrite bug (`_localThemeToggledInSession`)
- [x] Add CSS polish for Classroom, Materials, Results, Lobby, standard modals, and Dark Mode glare fixes in `index.html`
- [x] Add `Plus Jakarta Sans` (`<link>`), focus rings, and slim scrollbars to `lexivo.html`
- [x] Add `IelvoMotion.animateSectionCards()` and wire into `renderClassroom()` & `renderMaterials()`
- [x] Bump `sw.js` `CACHE_NAME` to `'ielvo-v2-shell-v11'`

## Phase 3: Full Audit & Ship
- [x] Syntax check `sw.js`, `index.html` (2 scripts, 0 errors), and `lexivo.html` (2 scripts, 0 errors)
- [x] Playwright audit:
  - `dark_persisted_after_cloud_sync: true` & `still_dark_end: true`
  - `drive_badge_bg_dark: "rgba(148, 163, 184, 0.18)"`
  - `results_opened: true`
  - `lexivo_heading_font: "Plus Jakarta Sans", Inter, ...`
  - `index_console_errors: []`, `index_page_errors: []`
  - Visually inspected all 6 true Dark Mode screenshots (Drive, Offline modal, Account modal, Notifications, Vocab Book modal, Results page)
- [x] Converge tasks, commit, and push to GitHub

## Convergence Note
- Zero errors in `index.html` and `sw.js`. The single `lexivo.html` console notice is an external Guardian API CORS restriction on `127.0.0.1`, unrelated to our changes.
- Zero changes to `#view-exam` aesthetics/fonts, Examiner AI v4.1 prompts/scoring, Firestore schema, IndexedDB stores, or `Code.gs`.
