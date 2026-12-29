# IELvo v2 Constitution

> Established via `spec-kit-sdd` for [IELvo-v2](https://github.com/nguyenchet2004-code/IELvo-v2).

## Core Principles

### I. Single-File Zero-Build Architecture
- `index.html` remains a self-contained, zero-build Vanilla HTML/CSS/JS application.
- No bundler, Vite/Webpack build step, or React/TypeScript migration may be introduced unless explicitly requested by the user.
- External libraries must be free/MIT-compatible, loadable via pinned CDN URLs, and gracefully degrade if unavailable.

### II. PWA Offline-First
- Every new CDN dependency must be pinned to an explicit version URL and cached as best-effort (`OPTIONAL_CDN_SHELL`) in `sw.js` so failure of a third-party CDN never breaks local `APP_SHELL` installation.
- `CACHE_NAME` in `sw.js` must be bumped whenever shell assets or CDN lists change.
- Core offline reading, listening, and IndexedDB storage must remain unaffected when offline.

### III. Calm Exam Guarantee & Accessibility
- Active timed exam views (`#view-exam` visible) must remain calm and distraction-free: zero decorative or continuous animations during exam-taking (only unobtrusive feedback toasts and explicit user-triggered post-exam AI grading animations are permitted).
- All CSS animations and JS motion helpers must honor `prefers-reduced-motion: reduce`.
- Interactive feedback components must expose proper ARIA roles/attributes (`role="status"`, `aria-live="polite"`, `aria-pressed`).

### IV. Examiner AI v4.1 & Data Integrity
- IELTS Writing & Speaking Examiner AI v4.1 prompts, scoring ceilings, anti-bias rules, quotas, Firebase Firestore schema (`lexi_ielts_mock`), IndexedDB stores (`tests_pack`, `recordings`), and Google Drive `Code.gs` contracts must not be altered by UI/motion enhancements.
- All timers/intervals created by loading states must be cleanly disposed on re-mount, completion, error, or DOM detachment.

### V. Light & Dark Theme Parity
- Every new UI surface, badge, pill, button, and action bar must use theme-aware CSS custom properties (`--aui-*`) supporting both `html.light-theme` and `html.dark-theme` with legible contrast.

## Governance
- Any new feature or UI upgrade follows the lightweight SDD flow under `specs/<feature-slug>/` (`spec.md`, `plan.md`, `tasks.md`).
- Changes must pass JS syntax verification (`node --check` on `sw.js` and inline `<script>` blocks) and live browser smoke checks before marking converged.
