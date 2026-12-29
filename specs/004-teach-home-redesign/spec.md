# Feature Specification: Teaching Studio Homepage Redesign

**Feature ID**: `004-teach-home-redesign`  
**Status**: In Implementation  
**Governed by**: [../constitution.md](../constitution.md)

## Problem Statement
The Teaching Studio homepage (`#teach-home`) looks sparse and underwhelming: a minimal centered heading above 3 nearly empty cards floating in wide blank space, with no live classroom stats, no quick access to live classroom tools (timer, random picker, playlist, Lexivo), and no quick jump into the Split-Screen Teaching Desk.

## Goals
1. **Frosted Studio Header**: Keep brand logo & theme toggle, add a direct `← Quản lý` button.
2. **2-Column Cosmic Studio Hero**: Clear value proposition + 3 primary CTAs (Present Materials, Review Exams, Session Playlist) paired with a 2×2 live telemetry glass grid (Materials, Exams, Playlists, Classes & Students).
3. **3 Signature Feature Cards**: Top accent hairline (`blue`/`purple`/`emerald`), Aurora Halo icons, concise descriptions, capability micro-chips, live item counts, and sliding arrow affordance.
4. **Live Classroom Toolkit Strip**: 4 quick-action tiles for `Đồng hồ lớp học`, `Gọi tên ngẫu nhiên`, `Bộ bài giảng`, and `Từ vựng Lexivo`.
5. **Split Desk Quick Banner**: Direct entry into the 2-pane Teaching Desk showing live loaded document status when available.
6. **Anime.js v5 Choreography & Full Light/Dark Parity**: Smooth entrance stagger and KPI count-up inside `#teach-home`, honoring `prefers-reduced-motion: reduce`.

## Non-Goals
- Does not modify `#view-exam`, Examiner AI v4.1, Firestore schema, or `Code.gs`.
