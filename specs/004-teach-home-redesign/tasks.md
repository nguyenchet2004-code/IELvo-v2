# Tasks: Teaching Studio Homepage Redesign

**Feature ID**: `004-teach-home-redesign`
**Status**: Converged

## Phase 1: SDD Setup
- [x] Create `specs/004-teach-home-redesign/spec.md`
- [x] Create `specs/004-teach-home-redesign/plan.md`
- [x] Create `specs/004-teach-home-redesign/tasks.md`

## Phase 2: Implementation
- [x] Redesign `#teach-home` HTML (header, 2-column cosmic hero + 2×2 telemetry, 3 rich cards, 4 toolkit tiles, Split Desk quick banner)
- [x] Add `/* === TEACH STUDIO HOMEPAGE REDESIGN (004) === */` CSS block (including Light/Dark parity, `prefers-reduced-motion`, and hiding redundant floating corner tool pills on `#teach-home`)
- [x] Add `renderTeachHome()`, `IelvoMotion.animateTeachHome()`, and extended `[data-th-action]` handlers (with `e.stopPropagation()` on popover/drawer triggers)
- [x] Bump `sw.js` `CACHE_NAME` to `'ielvo-v2-shell-v13'` (rebased cleanly onto Part 20 `75bc929`, which used `v12`)

## Phase 3: Verification & Ship
- [x] Syntax check `sw.js` and inline `<script>` blocks in `index.html`
- [x] Playwright audit: live stats populated, click-test actions, visually inspect Light & Dark screenshots, 0 console/page errors
- [x] Converge tasks, commit, and push to `origin main`

## Verification Evidence
- **Syntax**: `node --check sw.js` and Node `vm.Script` check on both inline `<script>` blocks in `index.html` → `SYNTAX OK: 2 inline scripts checked` (0 errors).
- **Playwright E2E (`1366×860`, real `Demo Quản lý` → `Giảng dạy` flow)**:
  - `errs: []` (0 console/page errors)
  - Live telemetry populated (`materials: "1"`, `tests: "5"`, `playlists: "1"`, `classes: "1"`, `students: "1 học viên"`, `cardMat: "1 học liệu"`, `cardTest: "5 bộ đề"`)
  - Corner dock: `floatingTimerHiddenOnHome: true`, `floatingPickerHiddenOnHome: true`, `floatingPlaylistHiddenOnHome: true`, `modeSwitchVisibleOnHome: true`, `floating_timer_visible_on_desk: true`
  - Layout: `deskBannerBottom: 809` (`viewportH: 860`), `dockOverlapsDeskBtn: false`
  - Actions: `timer_open: true`, `picker_open: true`, `playlist_open: true`, `exams_open: true`, `desk_open: true`, `back_to_hub: true`
- **Visual inspection**: Inspected `teach_final_light.png`, `teach_final_dark.png`, and `teach_timer_open.png` via `view_file` — crisp Light/Dark contrast, balanced hierarchy, full Split Desk banner visible above the fold, zero overlap, timer popover aligned cleanly above `Giảng dạy ▾`.
