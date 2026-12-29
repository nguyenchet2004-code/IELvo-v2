# Feature Specification: Complete UI Polish & Bug Audit

**Feature ID**: `003-complete-ui-polish-audit`  
**Status**: In Implementation  
**Governed by**: [../constitution.md](../constitution.md)

## Scope
1. **Bug Fix — Cloud Sync Theme Overwrite**: Toggling Light/Dark Mode locally (`setUiTheme(mode, true)`) must not be reverted by subsequent Firestore user hydration (`syncedMe.uiTheme`).
2. **Whole-App Surface & Modal Cohesion**:
   - Elevate remaining raw `.bg-white.rounded-xl.border` cards in **Classroom**, **Materials**, **History**, **Results**, and **Lobby**.
   - Add frosted backdrops, `Plus Jakarta Sans` headings, and crisp Dark Mode borders/sheen across all standard modals.
   - Add subtle dashed borders on empty-state cards.
3. **Dark Mode Glare Fixes**:
   - Fix `#drive-lib-status-badge`, generic `.bg-slate-200` pills/tracks, `#notif-dropdown` unread tint, `#modal-offline-pack` tinted cards, `#modal-vocab-book` chips/delete buttons, and `#modal-account` inputs.
4. **Classroom & Materials Motion**: Add `IelvoMotion.animateSectionCards()` wired into `renderClassroom()` and `renderMaterials()`.
5. **`lexivo.html` Polish**: Add `Plus Jakarta Sans` display headings, slim scrollbars, and crisp focus rings without altering existing layouts or themes.
6. **PWA Cache**: Bump `sw.js` `CACHE_NAME` to `'ielvo-v2-shell-v11'`.

## Non-Goals
- Does not alter `#view-exam` aesthetics/fonts, Examiner AI v4.1 prompts/scoring, Firestore schema, IndexedDB stores, or `Code.gs`.
