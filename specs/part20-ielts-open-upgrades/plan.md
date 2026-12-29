# Technical Implementation Plan — Part 20

## Target Files
- `index.html` (single-file PWA — surgical edits only)
- `sw.js` (bump `CACHE_NAME` to `'ielvo-v2-shell-v12'`)
- `specs/part20-ielts-open-upgrades/*` (SDD documentation)
- `scripts/verify-part20.mjs` (automated Node.js syntax, DOM, and pure-core unit tests)

## Anchor Mapping in `index.html`
1. **Head CDN scripts (`<head>`, L9–L13):** Add DOMPurify 3.2.5 and JSZip 3.10.1 (`crossorigin="anonymous"`).
2. **Theme & Highlight CSS (L16–L52, L468–L490, L2035–L2125):** Add `body.contrast-sepia`, `body.exam-passage-serif`, `.exam-reading-prose`, `.inspera-table-wrap`, and `mark.ielts-hl*` styles.
3. **Exam Settings Popover & Modals (L3899–L3910, L5110–L5145):** Add Sepia `<option>`, Clean Sans / Book Serif toggle, `#global-drop-overlay`, and `#modal-resume-draft`.
4. **Import & Materials Upload UI (L4375–L4510, L6690–L6705):** Add `#imp-dup-strategy`, folder pickers, `.zip,.ielts` accept filters, `#mat-dropzone`, `#mat-form-folder`, `#mat-dup-strategy`, `#mat-staged-list`.
5. **Library Audit Badges (`renderTestCard`, L11855–L11892):** Display `Thiếu bài đọc` / `Thiếu audio` badges on loaded non-stub tests.
6. **Core Grading & Sanitizer (`L14590–L14615`, remove duplicate `normalizeAns` at `L27094`):** Install `window.__IELVO_CORE__` pure helpers for grading, highlights, hashing, locator stripping, HTML sanitization, media matching, external schema adaptation, and quota error formatting.
7. **Timer & Audio TTS (`startTimer` L12850, `buildListeningTtsQueue` L16816, `playCurrentListeningTtsStep` L16713):** Wall-clock delta timer + multi-speaker `en-GB` voices + retained utterance ref.
8. **Offset Highlight Engine (`L16936–L17018`, `renderExamPart` L13140, `submitExam` L15134, selection handlers L21066):** Full offset persistence across parts, drafts, and review mode with right-click support.
9. **Exam & Material Import Pipelines (`L17985–L18260`, `L27997–L28246`, `L28990–L29005`):** Recursive folder extraction, JSZip expansion, catalog enrichment, 6-tier media matching, content-hash dedupe, skip/overwrite, and auto-pairing of material exercise `.json` files.
10. **Rich Drafts (`L32727–L32786`, `startExam` L12635):** IndexedDB `drive_meta` (`exam_draft::<key>`) + localStorage mirror + `#modal-resume-draft` 2-click reset.
11. **Global Dropzone & Display Prefs (`L20562`, `L21278`):** Persisted `ielvo_exam_display_prefs_v1` and context-scoped global file/folder/zip dropzone.

## Verification Strategy
- `node scripts/verify-part20.mjs` verifies:
  - Zero syntax errors across all inline `<script>` blocks in `index.html` and `sw.js`.
  - Required IDs, CSS classes, CDN scripts, and absence of duplicate `normalizeAns`.
  - Comprehensive unit tests executed directly against `window.__IELVO_CORE__` extracted from `index.html`.
- `git diff --stat` and `git status` before commit & push.
