# Feature Specification: Full UI Elevation

**Feature ID**: `002-full-ui-elevation`  
**Status**: In Implementation  
**Governed by**: [../constitution.md](../constitution.md)  
**Skills Applied**: `spec-kit-sdd` · `animejs` (v5.1.0 MIT) · `affectui` (Free `command-menu` & `scroll-area` patterns ported to Vanilla HTML/CSS/JS) · `web-app-development`

## Problem Statement
1. **Header & Navigation**: The Hub header is flat and opaque; active tab indicators swap abruptly without spatial continuity, and there is no fast keyboard command palette (`Ctrl+K` / `⌘K`).
2. **Surface & Typography Consistency**: Several cards in **Settings** and **History** (`#history-weakness-radar`) still use raw `bg-white rounded-xl border-slate-200 shadow-sm` instead of the unified `.study-card` system. Display headings share `Inter` with body copy rather than a refined geometric display face.
3. **Dark Mode Contrast Bugs**: Inside `html.dark-theme #history-weakness-radar`, progress bar tracks (`.bg-slate-200`) and row items (`.bg-slate-50`) render too bright against the dark cosmic surface.
4. **Homepage Skill Quick-Launch & Choreography**: The 4 floating skill links lack card containment/hover affordance, and Manager KPI numbers appear statically.

## User Stories
- **US-1**: As a user navigating the Hub, I see a frosted cosmic glass header with an Anime.js v5 spring sliding pill (`#hub-nav-pill`) tracking the active tab and a `Ctrl+K` / `⌘K` Command Palette for instant jumps to tabs, quick actions, and tests.
- **US-2**: As a user switching between **Home**, **Library**, **Classroom**, **Materials**, **Import**, **History**, and **Settings**, every surface shares unified `.study-card` elevation, `Plus Jakarta Sans` display typography, crisp focus rings, polished dropzones, and slim scrollbars — in both **Light Study** and **Dark Mode**.
- **US-3**: As a Dark Mode user checking **History → Bản đồ điểm yếu**, progress bar tracks and row cards have calm, legible dark contrast instead of glaring light gray.
- **US-4**: As an exam taker inside `#view-exam`, zero decorative motion triggers and `Ctrl+K` is blocked so exam focus remains completely undisturbed.

## Non-Goals
- Does not change `#view-exam` font, contrast modes, layout, or Examiner AI v4.1 / Firestore / IndexedDB / `Code.gs` contracts.
