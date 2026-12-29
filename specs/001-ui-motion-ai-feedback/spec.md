# Feature Specification: UI Motion Layer & AI Examiner Feedback UX

**Feature ID**: `001-ui-motion-ai-feedback`  
**Status**: In Implementation  
**Skills Applied**: `spec-kit-sdd` · `animejs` (v5.1.0 MIT) · `affectui` (Free component patterns ported to Vanilla HTML/CSS/JS)

## Problem Statement
1. UI transitions in `index.html` (toasts, Hub tab switches, modals, Band score reveal, AI report cards) appear abruptly or rely only on basic opacity fades.
2. AI grading loading states across Writing and Speaking currently show a single plain text line (`Đang chấm bằng IELvo Examiner AI v4.1...`) with no sense of real progress, phase, or elapsed time.
3. Finished AI Examiner reports lack quick post-feedback actions (Copy summary, Read aloud, Helpful/Not helpful feedback).

## User Stories

### US-1: Smooth, Calm Motion Layer (`animejs` v5.1.0)
- **As a student/teacher**, I want smooth spring/ease transitions on toasts, Hub tab switches, modals, the Results Band ring/score reveal, and AI report cards so the app feels responsive and polished.
- **As an exam taker**, I want `#view-exam` to stay calm and distraction-free with zero decorative animations while taking a timed test.
- **As a motion-sensitive user**, I want `prefers-reduced-motion: reduce` to disable non-essential animations automatically.

### US-2: Phased AI Thinking Loader (`affectui` `thinking-loader` pattern)
- **As a student/teacher waiting on Gemini AI**, I want to see a calm bordered pill with an 8-ray animated spinner, shimmering real grading phases, elapsed time (`0s`, `1s`, ...), and the active route/modality tag (e.g., `Task 2 + ảnh biểu đồ`, `Audio-Only`, `Transcript-Only (PR = N/A)`).
- **Acceptance criteria**:
  - Rotates through realistic phases without looping back after the final phase.
  - Cleans up both intervals immediately on completion, error, re-mount, or element removal.
  - Displays a calm error callout (`.aui-thinking-error`) if grading fails.

### US-3: Quiet AI Report Actions Bar (`affectui` `message-actions` pattern)
- **As a student/teacher reviewing an AI Examiner report**, I want a quiet bar at the bottom of Writing and Speaking AI reports with:
  - **Sao chép (Copy)** — copies a structured Vietnamese summary and morphs into a checkmark (`Đã sao chép`).
  - **Đọc to (Read Aloud)** — reads `examinerVerdict` + key tips via `window.speechSynthesis` with a 3-bar mini equalizer indicator, stopping cleanly when toggled off or when another report starts speaking.
  - **Hữu ích / Chưa ổn (Thumbs Up / Down)** — stores feedback locally in `localStorage` (`lexi_ai_feedback_v1`) and displays a quiet inline acknowledgement.

## Edge Cases & Non-Goals
- **Offline / CDN blocked**: App works identically without errors if `cdn.jsdelivr.net` is unreachable (`IelvoMotion.canAnimate()` returns `false`).
- **Large Band rounding**: Counter animation always settles on the exact original `data-band-label` text on completion.
- **No React / No Pro components**: Uses only free MIT Anime.js v5 and design patterns inspired by affectUI's Free `thinking-loader` and `message-actions` components.
- **Non-goal**: Does not modify IELTS Examiner v4.1 prompts, scoring rules, quotas, Firestore schema, or `Code.gs`.
