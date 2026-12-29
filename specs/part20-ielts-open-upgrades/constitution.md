# IELvo-v2 Project Constitution

## 1. Zero-Build Self-Contained Architecture
- The core application lives in `index.html` as a single self-contained HTML file deployable directly on GitHub Pages without a bundler or build step.
- Do NOT introduce mandatory build steps or rewrite into React/Vite unless explicitly requested.
- External helper libraries (`DOMPurify`, `JSZip`) are loaded via CDN with SRI-safe `crossorigin="anonymous"` attributes and graceful offline fallbacks when unavailable.

## 2. Backward Compatibility & Data Stability
- Preserve existing Firebase Firestore collections (`lexi_ielts_mock`), Google Drive Apps Script (`Code.gs`) contracts, and all 4-skill exam flows (Listening, Reading, Writing, Speaking), LexiVocab/Dictation, Teaching Mode, and AI Examiner v4.1.
- Keep IndexedDB database `LexiIELTS_AudioDB` at version `2` to avoid blocked upgrades across open tabs; store rich exam drafts inside the existing `drive_meta` object store (`exam_draft::<uid>::<testId>`).
- Bump `CACHE_NAME` in `sw.js` on every behavioral release so installed PWA clients receive updates immediately.

## 3. Security, Accessibility & Offline-First UX
- Sanitize untrusted/imported HTML, SVG charts, and explanations before rendering via `DOMPurify` (with safe fallback when offline).
- Maintain eye-comfort contrast modes (Light, Sepia, Dark, Yellow-on-Black), readable academic typography (Sans/Serif toggle), and zero-shift highlighting.
- Detect storage quota exhaustion (`QuotaExceededError`) and show actionable Vietnamese error guidance.

## 4. Algorithmic Integrity & Attribution
- No duplicate global function declarations that silently shadow each other (specifically eliminate duplicate `normalizeAns`).
- Attribute algorithmic inspiration from `minhiungan2608/IELTS-OPEN` (MIT License) for the offset highlight segment resolver and IELTS answer expansion rules.
- Every core pure helper (grading, highlight segments, content hash, locator stripping, media matching, external schema adaptation, storage error formatting) must be exposed on `window.__IELVO_CORE__` and verified via `scripts/verify-part20.mjs`.
