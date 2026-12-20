# Design System — Cadence DSA

## Mode & Visual Direction
- **Surface Mode:** Operate (workbench, schedule, mindmap) paired with **Read** mode (`72ch` column measure, relaxed line-height, hairline separation) for the 12-week visual Theory sections.
- **Lighting:** Dark-first default (`html.dark`) tuned for 8:00–9:00 PM evening desk study in dim rooms, with a 1-click warm alabaster Light theme for bright weekend morning blocks.
- **Signature Elements:**
  1. **Compact 7-Day Current-Week Cadence Strip** (with collapsible 12-week 4-Phase overview drawer) replacing the dense 84-bar mosaic for calm daily focus.
  2. **2-Step Theory → Practice Workbench** inside `Today`: learn the visual mental model, SVG schematic, signal-to-pattern table, Python skeleton, dry-run, and pitfalls before jumping into LeetCode execution.
  3. **Interactive 12-Week Dependency Mindmap** (zero-crossing DAG + sticky Node Inspector + 4-Phase list fallback) inside `Mindmap & Theory` highlighting prerequisite chains live on hover/select.
  4. **Progress Overview Dashboard** (`dashboard` route) uniting a single next-best-action & pace strip, 4-phase / 12-week stacked progress matrix (with clickable theory pills), mastery mix & difficulty breakdown, priority attention watchlist, and 14-day activity cadence.

## Three-Layer Token Architecture
1. **Primitives** (`src/styles/tokens/primitives.css`) — Raw HSL channel ramps (`--p-obsidian-*`, `--p-alabaster-*`, `--p-ink-*`, `--p-cobalt-*`, `--p-emerald-*`, `--p-amber-*`, `--p-crimson-*`), 4px spacing scale (`--space-1`..`--space-16`), fixed rem typography (`--text-xs`..`--text-xl`), radii, and motion durations (`150ms` / `200ms` / `250ms`).
2. **Semantic** (`src/styles/tokens/semantic.css`) — Purpose aliases for Light (`:root`) and Dark (`.dark`): `--background`, `--foreground`, `--rail`, `--rail-foreground`, `--surface`, `--surface-elevated`, `--primary`, `--secondary`, `--muted`, `--border`, `--ring`, and mastery state tokens (`--status-green`, `--status-yellow`, `--status-red` + `-soft` and `-text` contrast-safe variants).
3. **Component** (`src/styles/tokens/components.css`) — Layout & interactive constants (`--rail-width: 15rem`, `--header-height: 3.5rem`, `--row-height: 3rem`, `--timer-ring-size: 7.5rem`, `--theory-measure: 72ch`, `--mindmap-node-radius`, `--mindmap-edge-width`, `--mindmap-edge-active-width`, `--focus-ring-width: 2px`), `.focus-ring`, `.tabular-nums`, and `.skipped-hatch`.

Source-of-truth DTCG JSON: `assets/design-tokens.json`.
Tailwind mapping: `tailwind.config.ts` binds exclusively to `hsl(var(--token) / <alpha-value>)`. Zero raw hex values exist inside `src/components/` or `src/pages/`.

## Typography
- **UI Sans:** `Be Vietnam Pro` (full Vietnamese diacritics support), fallback `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`
- **Monospace:** `JetBrains Mono`, fallback `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
- **Usage:** Monospace + `tabular-nums` reserved strictly for dates, timer digits, LeetCode `#`, Big-O badges, week markers, and Python templates.

## Localization (`vi` Default + `VI / EN` Toggle)
- Full natural Vietnamese UI, all 12 weeks & Core CS capsules, 96 problem hints/edge cases, 10 Python Toolkit items, 38 resource summaries, date formatting (`T2..CN`, `Th1..Th12`), holiday presets (`Tết Dương Lịch 2027`, `Nghỉ Tết Nguyên Đán 2027`), and `.md`/`.ics`/`.csv` exports.
- 1-click `VI / EN` toggle in the top utility bar switches live between Vietnamese and English while preserving standard LeetCode titles and Python code.

## Component & State Vocabulary
- Token-backed Radix UI primitives (`Button`, `Badge`, `Panel`, `Tabs`, `Dialog`, `Input`, `Textarea`, `SelectField`, `Switch`, `ProgressBar`, `DifficultyBadge`, `MasteryBadge`, `EmptyState`).
- Every interactive control supports `default`, `hover`, `focus-visible` (2px offset ring), `active`, and `disabled` states.
- Elevation declared once via crisp 1px borders (`border-border` / `border-border-strong`), reserving soft drop shadow for modal dialogs.
- Mastery states (**Mastered**, **Review +3d**, **Redo +3d/+7d**) always pair a Lucide icon + explicit text label alongside semantic hue for accessibility.

## Track Switcher & System Design Track
- **Track Switcher (`TrackSwitcher.tsx`):** Accessible segmented control (`role="radiogroup"` / `role="radio"`, roving tabindex, Arrow/Home/End keyboard navigation, icon + text, 2px focus ring) at the top of both the desktop rail and mobile drawer. Brand displays `Cadence` + active track label.
- **System Design Workbench (`DesignWorkbench.tsx`):** Mirrors `ProblemWorkbench` visual calm and token discipline with header badges (difficulty, `drill`/`design`/`mock`, timebox, external reference link, Building Block chips) and 4 tabs: *Prompt & Requirements*, *Design Walkthrough* (progressive Core Entities → API/Schema code block with copy → HLD steps), *Deep Dives* (per-item disclosure), and *Checklist & Notes* (failure modes + Pattern Trigger + G/Y/R rating bar).
- **Timer & Delivery Pacing:** `StudyTimer` adapts presets per track (`20 / 35` min DSA, `30 / 45` min SD); SD 45-min mock mode adds subtle Hello Interview checkpoints (`Req 5 · Entities 2 · API 5 · HLD 15 · Deep dives 15`).
- **Architecture Diagrams (`SystemDesignDiagram.tsx`):** 12 responsive bilingual SVG schematics (`viewBox="0 0 640 220"`, `role="img"`, `<title>`/`<desc>`, replay button honoring `prefers-reduced-motion`) styled solely via `hsl(var(--...))` tokens with zero raw hex values, lazy-loaded alongside the System Design chunk.
- **Per-Track Localization & Data Isolation:** `getTrackCopy(trackId, lang)` adapts theory labels (*Trade-off*, *Architecture skeleton*, *Request walkthrough*), toolkit/quick-table headers, and export filenames (`cadence-dsa-*` vs `cadence-sysdesign-*`). Progress lives in separate keys (`cadence_dsa_v1` / `cadence_sysdesign_v1`); `theme` and `lang` are shared via `cadence_prefs_v1`.
- **Community References:** Hello Interview Delivery Framework, Alex Xu (*System Design Interview* Vol 1–2), `donnemartin/system-design-primer`, ByteByteGo `system-design-101`, and Martin Kleppmann (*Designing Data-Intensive Applications*).

## Responsive & Motion Discipline
- Desktop (`>= 1024px`): 240px sticky left navigation rail + sticky 56px utility header + 2-column Today workbench.
- Mobile (`< 1024px`): Slide-over navigation drawer, compact top utility bar, internally scrollable Timetable Strip, and single-column stacked workbench with zero horizontal page overflow.
- Restrained `150ms–250ms` transitions respecting `prefers-reduced-motion`.
