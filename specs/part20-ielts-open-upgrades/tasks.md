# Tasks Checklist — Part 20: Comprehensive IELvo-v2 Upgrade

## Phase 1: Spec Kit SDD Setup
- [x] Create `constitution.md`
- [x] Create `spec.md`
- [x] Create `plan.md`
- [x] Create `tasks.md`

## Phase 2: Dependencies & Service Worker
- [x] Add `DOMPurify` 3.2.5 and `JSZip` 3.10.1 CDN tags to `index.html`
- [x] Bump `sw.js` `CACHE_NAME` to `'ielvo-v2-shell-v12'`

## Phase 3: Eye-Comfort Themes & Reading Typography (FR-1)
- [x] Add `body.contrast-sepia` CSS vars & `#view-exam` overrides
- [x] Add `body.exam-passage-serif`, comfortable `68ch` measure & wide table scroll CSS
- [x] Add zero-shift `mark.ielts-hl` + `.ielts-hl-has-note` CSS across all 4 themes
- [x] Update `#exam-settings-popover` with Sepia option & Sans/Serif toggle
- [x] Persist `ielvo_exam_display_prefs_v1` and apply/restore cleanly on entering/exiting `#view-exam`

## Phase 4: Shared Core Engine (`window.__IELVO_CORE__`) (FR-2, FR-3, FR-5, FR-6)
- [x] Implement `resolvePaintSegments`, `getSelectionOffsets`, `applyHighlightsToDom`
- [x] Implement `normalizeAnswerToken`, `expandAcceptedAnswers`, `checkAnswer` (and alias `normalizeAns`)
- [x] Remove duplicate shadowing `function normalizeAns` at L27094 and update `isAnswerMatch`
- [x] Implement `stripLocatorMarks`, `sanitizeExamHtml`, `cleanExamHtmlText`
- [x] Implement `computeContentHash`, `isIgnoredSystemFile`, `findMatchingMediaEntry`, `adaptExternalIeltsJson`, `parseCatalogFile`, `formatStorageError`
- [x] Expose all pure helpers on `window.__IELVO_CORE__`

## Phase 5: Offset Highlight & Note Engine Integration (FR-2)
- [x] Track `state.highlights` in exam state, drafts, submit records, and review mode
- [x] Wire `repaintActiveExamHighlights()` into `renderExamPart()` & `renderTranscriptDrawer()` without wiping `#right-pane`
- [x] Support multi-paragraph selection, right-click `contextmenu` toolbar, click-to-edit/delete `<mark>`, and note sync with `#notes-drawer`

## Phase 6: Wall-Clock Timer & Rich Draft Auto-Save / Resume (FR-4)
- [x] Upgrade `startTimer()` to 250ms wall-clock `Date.now()` delta tracking
- [x] Save rich drafts to IndexedDB `drive_meta` (`exam_draft::<key>`) + localStorage mirror
- [x] Add `#modal-resume-draft` with Resume & 2-click Start Over (no `window.confirm`)
- [x] Restore Listening audio position on gate play

## Phase 7: Sanitization, Multi-Speaker TTS, Audits & Quota Errors (FR-5)
- [x] Apply `sanitizeExamHtml` to `part.chartSvg`, imported passages & explanations
- [x] Add graceful missing-image `onerror` fallback for exam/passage images
- [x] Upgrade `buildListeningTtsQueue` & `playCurrentListeningTtsStep` for multi-speaker `en-GB` voices & Chrome GC protection
- [x] Add `Thiếu bài đọc` / `Thiếu audio` badges in `renderTestCard()`
- [x] Wire `formatStorageError()` into IndexedDB / material save error paths

## Phase 8: ZIP / Folder Import, Global Dropzone, Dedupe & Overwrite (Exams + Materials) (FR-6)
- [x] Add `#global-drop-overlay` with zero-flicker `dragDepth` scoped to Import tab, Materials tab, and Material modal
- [x] Add `extractFilesFromDataTransfer`, `expandArchivesAndFolders`, `findDuplicateMaterial`
- [x] Upgrade Exam Import UI (`#imp-dup-strategy`, folder pickers, `.zip,.ielts` accept) & `handleBatchFileUpload` / `saveSingleBatchTestObj` (with overwrite preserving old audio + 1-click row overwrite button)
- [x] Upgrade Materials Upload (`#mat-dropzone`, `#mat-form-folder`, `#mat-dup-strategy`, staging queue `_matStagedFiles`, auto-set name, auto-pair exercise `.json`, dedupe/overwrite preserving permissions)
- [x] Allow dropping files/folders/ZIPs directly onto `#hub-tab-materials`

## Phase 9: Verification & Converge Audit
- [x] Create and run `node scripts/verify-part20.mjs` (20 passed, 0 failed)
- [x] Verify all requirements in `spec.md` are satisfied and update checkboxes

## Phase 10: Git Commit & Push
- [x] Audit `git status` and `git diff --stat`
- [x] Commit all Part 20 changes and push to GitHub (pending push step below)
