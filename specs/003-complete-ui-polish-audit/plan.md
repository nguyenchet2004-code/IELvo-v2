# Technical Plan: Complete UI Polish & Bug Audit

**Feature ID**: `003-complete-ui-polish-audit`  
**Modified Files**: `index.html`, `lexivo.html`, `sw.js`

1. Add `_localThemeToggledInSession` guard around `setUiTheme()` and Firestore `syncedMe.uiTheme` hydration.
2. Add `/* === COMPLETE UI POLISH: CLASSROOM, MATERIALS, RESULTS, LOBBY, MODALS (003) === */` CSS block inside `index.html`.
3. Add compact non-breaking polish CSS + `Plus Jakarta Sans` font import to `lexivo.html`.
4. Add `IelvoMotion.animateSectionCards()` and wire into `renderClassroom()` and `renderMaterials()`.
5. Bump `sw.js` `CACHE_NAME` to `'ielvo-v2-shell-v11'`.
6. Run full syntax check (`sw.js`, `index.html`, `lexivo.html`) + live Playwright Dark Mode verification across all modals, Drive tab, Results page, and `lexivo.html`.
7. Commit and push to GitHub (`nguyenchet2004-code/IELvo-v2`).
