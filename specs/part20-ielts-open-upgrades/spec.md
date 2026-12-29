# Feature Specification — Part 20: Comprehensive IELvo-v2 Upgrade

## Problem Statement
Following a code audit of `minhiungan2608/IELTS-OPEN` (v1.0.5, MIT License), several high-impact CD-IELTS exam engine and content import improvements can elevate IELvo-v2's exam fidelity, grading accuracy, persistence, security, and bulk upload experience—including extending ZIP/folder/dedupe/overwrite support to **Materials Upload ("Up tài liệu")**.

## Functional Requirements

### FR-1: Eye-Comfort Sepia Theme, Serif Typography, Zero-Shift Highlights & Table Scroll
- Add **Sepia** (`contrast-sepia`) alongside Light, Dark, and Yellow-on-Black inside `#exam-settings-popover`.
- Add **Clean Sans / Book Serif** toggle for Reading passages (`#passage-content`).
- Apply comfortable academic measure (`max-width: 68ch`, `line-height: 1.8`) and horizontal scroll (`overflow-x: auto`) for wide completion tables.
- Persist display preferences (`contrast`, `fontSize`, `serifPassage`) across sessions while keeping Hub UI un-tinted outside `#view-exam`.
- Render highlights with `box-decoration-break: clone`, theme-tuned colors, and dotted underline for highlights with notes.

### FR-2: Offset-Based Highlight & Inline Note Engine
- Replace `surroundContents`-only DOM highlighting with a persistent offset-based engine (`resolvePaintSegments`, `getSelectionOffsets`, `applyHighlightsToDom`).
- Support multi-paragraph selections, overlapping highlights (newer wins shared interval, zero nested `<mark>` tags), right-click (`contextmenu`) highlight/note toolbar, and click-to-edit/delete on existing `<mark>`.
- Preserve user highlights across Part switches, inside Draft Auto-Save, on Exam Submit (`record.highlights`), and read-only during Review Mode.
- Never overwrite `#right-pane.innerHTML` when painting highlights so `<input>` focus and typed values stay intact.

### FR-3: Smart IELTS Grading & Answer Normalization
- Eliminate the duplicate `function normalizeAns` shadowing bug (L14592 vs L27094).
- Implement `normalizeAnswerToken` (curly quotes, punctuation trimming, whitespace collapse).
- Implement `expandAcceptedAnswers`:
  - Parenthetical optional words/suffixes: `(the) ground crew`, `animal(s)`, `29(th)`, `colo(u)r`.
  - Alternative delimiters `|`, `/`, `;`, `or` while protecting dates (`23/07/1970`) and `10 or more` / `10 or less`.
- Implement `checkAnswer(userAns, correctAns, isMultiSelect)` with multi-select order-independent comparison, leading option letter matching (`B. Solar power` ↔ `B`), and TFNG/YNNG shorthand (`T/F/NG/Y/N`).
- Apply `expandAcceptedAnswers` in Materials Homework grading (`isAnswerMatch`) as well.

### FR-4: Wall-Clock Anti-Drift Timer & Rich IndexedDB Draft Auto-Save / Resume
- Replace naive 1s decrement `setInterval` with 250ms wall-clock `Date.now()` delta tracking (preserving `audioLoadingHoldTimer` and `timerPaused`).
- Store rich drafts (`answers`, `activePartIdx`, `secondsLeft`, `elapsedSeconds`, `partSeconds`, `flags`, `highlights`, `notes`, `audioPos`, `savedAt`) in IndexedDB `drive_meta` store (`exam_draft::<key>`) mirrored to `localStorage`.
- On opening a test with a valid draft (< 7 days old), show `#modal-resume-draft` with **Tiếp tục bài làm** and 2-click **Làm lại từ đầu** (no `window.confirm`).
- Restore Listening audio track & timestamp seamlessly when the candidate clicks Play on the listening gate.

### FR-5: XSS Sanitization (DOMPurify), HTML Cleaner, Multi-Speaker TTS, Library Audits & Quota Errors
- Load DOMPurify 3.2.5 CDN (with offline fallback) and implement `sanitizeExamHtml`, `stripLocatorMarks`, and `cleanExamHtmlText`.
- Sanitize `part.chartSvg`, imported HTML passages, and explanations; replace broken exam `<img>` elements with a clear missing-image placeholder.
- Upgrade fallback Listening TTS to detect speaker prefixes, assign alternating installed `en-GB` (or `en-*`) voices, and retain active utterance references to prevent Chrome garbage-collection cutoff.
- Show `Thiếu bài đọc` and `Thiếu audio` audit badges on loaded library test cards.
- Provide `formatStorageError(err)` Vietnamese quota guidance across IndexedDB/material save operations.

### FR-6: ZIP / `.ielts` / Recursive Folder Import, Global Dropzone, Hash Dedupe & Overwrite (Exams + Materials)
- Shared utilities: `isIgnoredSystemFile`, `extractFilesFromDataTransfer`, `expandArchivesAndFolders` (via JSZip), `computeContentHash` (FNV-1a 64-bit), `findMatchingMediaEntry` (6-tier fallback), `adaptExternalIeltsJson` (supports `IELTS-OPEN` JSONs + `catalog.csv`/`catalog.json`).
- Context-aware `#global-drop-overlay` (zero-flicker `dragDepth` counter) active ONLY in `#hub-tab-import`, `#hub-tab-materials`, or `#modal-material-form` (never during active exams).
- **Exam Import**: Accept `.zip,.ielts` and whole folders (`webkitdirectory`); choose `skip` vs `overwrite` strategy (`#imp-dup-strategy`); 1-click **Ghi đè** button on duplicate rows; preserve existing audio when overwriting a test with no incoming audio; auto-pair media inside ZIP/folder to IndexedDB.
- **Materials Upload ("Up tài liệu")**:
  - Upgrade `#modal-material-form` with `#mat-dropzone`, folder picker (`#mat-form-folder`), `.zip` unpacking, staging queue `_matStagedFiles` with per-file removal, and `#mat-dup-strategy` (`skip` / `overwrite`).
  - Auto-fill `#mat-form-set` from folder/ZIP name when empty.
  - Auto-pair exercise `.json` files (`ielvo-exercise-v1`) to matching documents by basename inside ZIP/folder.
  - Highlight duplicate materials against `getMaterials()`; when overwriting, preserve `id` and existing class/student permissions.
  - Dropping files/folder/ZIP onto `#hub-tab-materials` opens the upload modal pre-populated with those files.

## Acceptance Criteria
1. All `<script>` blocks in `index.html` and `sw.js` pass strict JS syntax compilation (`vm.Script`).
2. Only one canonical `normalizeAns` declaration exists in `index.html` (no hoisting conflict).
3. All unit tests in `scripts/verify-part20.mjs` pass 100%.
4. `sw.js` cache version bumped to `ielvo-v2-shell-v12`.
5. Changes are clean, reviewed via `git diff --stat`, and pushed to GitHub.
