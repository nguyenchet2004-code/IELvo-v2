# Technical Plan: Teaching Studio Homepage Redesign

**Feature ID**: `004-teach-home-redesign`  
**Modified Files**: `index.html`, `sw.js`

1. Replace `#teach-home` markup inside `#view-teach` (~lines 7469–7537) while keeping every existing selector (`[data-teach-logo-home]`, `.teach-theme-toggle-btn`, `.teach-theme-moon`, `.teach-theme-sun`, `.teach-theme-label`, `[data-th-action="present|media|exam"]`).
2. Add `/* === TEACH STUDIO HOMEPAGE REDESIGN (004) === */` CSS block before `@media (prefers-reduced-motion: reduce)` with Light & Dark (`html.dark-theme` and `#view-teach[data-td-theme="dark"]`) parity.
3. Add `renderTeachHome()` before `showTeachSubView()` to populate live telemetry (`getMaterials()`, `state.tests`, `getTeachPlaylists()`, `state.classes`, unique students, currently open Split Desk pane title) and call it inside `showTeachSubView('home')`.
4. Add `IelvoMotion.animateTeachHome()` (Anime.js v5 stagger + integer KPI count-up).
5. Extend `[data-th-action]` click handlers for `desk`, `timer`, `picker`, `playlist`, `lexivo`, and `manage`.
6. Bump `sw.js` `CACHE_NAME` to `'ielvo-v2-shell-v12'`.
7. Verify syntax + live Playwright screenshots (Light & Dark) + click-test every action, then commit and push to `origin main`.
