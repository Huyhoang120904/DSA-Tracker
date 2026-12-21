# Design System — Cadence

## Mode & Visual Direction
- **Surface Mode:** Operate (workbench, schedule, mindmap) paired with **Read** mode (`72ch` column measure, relaxed line-height, hairline separation) for the 15-week visual Theory sections and 10 deep Foundations primers per track.
- **Lighting:** Dark-first default (`html.dark`) tuned for 8:00–9:00 PM evening desk study in dim rooms, with a 1-click warm alabaster Light theme for bright weekend morning blocks.
- **Signature Elements:**
  1. **Compact 7-Day Current-Week Cadence Strip** (with collapsible 15-week 5-Phase overview drawer) for calm daily focus.
  2. **2-Step Theory → Practice Workbench** inside `Today`: learn the visual mental model, SVG schematic, signal-to-pattern table, core template, dry-run, and pitfalls before executing the daily problem, design, or lab.
  3. **Interactive 15-Week Dependency Mindmap** (zero-crossing DAG + sticky Node Inspector + 5-Phase list fallback) inside `Mindmap & Theory` highlighting prerequisite chains live on hover/select (`760×1160` layout for DevOps).
  4. **Progress Overview Dashboard** (`dashboard` route) uniting a single next-best-action & pace strip, 5-phase / 15-week stacked progress matrix (with clickable theory pills), mastery mix & difficulty/exercise-type breakdown, priority attention watchlist, and 14-day activity cadence.

## Three-Layer Token Architecture
1. **Primitives** (`src/styles/tokens/primitives.css`) — Raw HSL channel ramps (`--p-obsidian-*`, `--p-alabaster-*`, `--p-ink-*`, `--p-cobalt-*`, `--p-emerald-*`, `--p-amber-*`, `--p-crimson-*`), 4px spacing scale (`--space-1`..`--space-16`), fixed rem typography (`--text-xs`..`--text-xl`), radii, and motion durations (`150ms` / `200ms` / `250ms`).
2. **Semantic** (`src/styles/tokens/semantic.css`) — Purpose aliases for Light (`:root`) and Dark (`.dark`): `--background`, `--foreground`, `--rail`, `--rail-foreground`, `--surface`, `--surface-elevated`, `--primary`, `--secondary`, `--muted`, `--border`, `--ring`, and mastery state tokens (`--status-green`, `--status-yellow`, `--status-red` + `-soft` and `-text` contrast-safe variants).
3. **Component** (`src/styles/tokens/components.css`) — Layout & interactive constants (`--rail-width: 15rem`, `--header-height: 3.5rem`, `--row-height: 3rem`, `--timer-ring-size: 7.5rem`, `--theory-measure: 72ch`, `--mindmap-node-radius`, `--mindmap-edge-width`, `--mindmap-edge-active-width`, `--focus-ring-width: 2px`), `.focus-ring`, `.tabular-nums`, and `.skipped-hatch`.

Source-of-truth DTCG JSON: `assets/design-tokens.json`.
Tailwind mapping: `tailwind.config.ts` binds exclusively to `hsl(var(--token) / <alpha-value>)`. Zero raw hex, `rgb(...)`, or numeric `hsl(...)` literals exist inside `src/components/`, `src/pages/`, or SVG diagram modules (enforced by `scripts/check-hygiene.ts`).

## Typography
- **UI Sans:** `Be Vietnam Pro` (full Vietnamese diacritics support), fallback `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`
- **Monospace:** `JetBrains Mono`, fallback `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`
- **Usage:** Monospace + `tabular-nums` reserved strictly for dates, timer digits, LeetCode `#`, Big-O/SLO/DORA badges, week markers, CLI verification commands, and YAML/HCL/Bash/Dockerfile/Python templates.

## Localization (`vi` Default + `VI / EN` Toggle)
- Full natural Vietnamese UI across all three 15-week tracks (10 Foundations, 15 week capsules, lessons, hints/edge cases, toolkit summaries/notes, quick-ref rows, and resource summaries), date formatting (`T2..CN`, `Th1..Th12`), holiday presets (`Tết Dương Lịch 2027`, `Nghỉ Tết Nguyên Đán 2027`), and `.md`/`.ics`/`.csv` exports.
- 1-click `VI / EN` toggle in the top utility bar switches live between Vietnamese and English while preserving standard lesson titles, CLI commands, tool names, and code/config blocks.

## Component & State Vocabulary
- Token-backed Radix UI primitives (`Button`, `Badge`, `Panel`, `Tabs`, `Dialog`, `Input`, `Textarea`, `SelectField`, `Switch`, `ProgressBar`, `DifficultyBadge`, `MasteryBadge`, `EmptyState`).
- Every interactive control supports `default`, `hover`, `focus-visible` (2px offset ring), `active`, and `disabled` states.
- Elevation declared once via crisp 1px borders (`border-border` / `border-border-strong`), reserving soft drop shadow for modal dialogs.
- Mastery states (**Mastered**, **Review +3d**, **Redo +3d/+7d**) and exercise types (`Drill`, `Design`/`Lab`, `Incident`, `Mock`) always pair a Lucide icon + explicit text label alongside semantic hue for accessibility.

## Track Switcher, Workbenches & Diagrams
- **3-Column Track Switcher (`TrackSwitcher.tsx`):** Accessible segmented control (`role="radiogroup"` / `role="radio"`, roving tabindex, Arrow/Home/End keyboard navigation, Lucide icon + compact label, 2px focus ring) at the top of both the 240px desktop rail and mobile drawer. With 3 tracks registered, renders an equal 3-column grid (`grid grid-cols-3`) displaying `DSA` · `SD` · `DevOps` with full `title`/`aria-label`, zero orphan row, 44px mobile touch targets, and zero horizontal overflow at 390px.
- **System Design Workbench (`DesignWorkbench.tsx`):** Mirrors `ProblemWorkbench` visual calm and token discipline with header badges (`drill`/`design`/`mock`, timebox, external reference link, Building Block chips) and 4 tabs: *Prompt & Requirements*, *Design Walkthrough* (progressive Core Entities → API/Schema code block with copy → HLD steps), *Deep Dives* (per-item disclosure), and *Checklist & Notes* (failure modes + Pattern Trigger + G/Y/R rating bar).
- **DevOps Lab Workbench (`LabWorkbench.tsx`):** Same calm hairline rhythm, monospace `environment` strip, clickable Day-0 Toolkit chips (`do-tool-*`), semantic exercise badges (`Drill` neutral, `Lab` primary, `Incident` red, `Mock` yellow), and 4 horizontally scrollable underline tabs: *Lab Brief* (`objective`, `prerequisites`, progressive hint), *Steps & Config* (numbered `steps` visible immediately; `Config Skeleton` and `Verification Checks` accordions **collapsed by default** with per-block Copy and a `Reveal all / Hide all` toggle), *Troubleshooting* (progressive Q&A reveals), and *Hardening & Notes* (edge-case checklist + Pattern Trigger + G/Y/R footer).
- **Timer & Delivery Pacing:** `StudyTimer` adapts presets per track (`20 / 35` min DSA, `30 / 45` min SD & DevOps); SD 45-min mock mode adds Hello Interview checkpoints, and DevOps 45-min mock mode highlights operational checkpoints (`Triage 5 · Inspect 10 · Fix 15 · Verify 8 · Postmortem 7`). `TodayView` displays a collapsible 5-step operational protocol for DevOps labs.
- **Lazy Bilingual SVG Diagrams (`SystemDesignDiagram.tsx`, `DevOpsDiagram.tsx`):** 15 responsive bilingual schematics per track (`viewBox="0 0 640 220"`, `role="img"`, unique `<title>`/`<desc>`, replay button honoring `prefers-reduced-motion`) styled solely via `hsl(var(--...))` tokens with zero raw colors, lazy-loaded via `React.lazy()` in `WeekTheorySection.tsx`.
- **Per-Track Localization & Data Isolation:** `getTrackCopy(trackId, lang)` and `getLabCopy(lang)` adapt theory labels, toolkit/quick-table headers, and export filenames (`cadence-dsa-*`, `cadence-sysdesign-*`, `cadence-devops-*`). Progress lives in separate keys (`cadence_dsa_v1`, `cadence_sysdesign_v1`, `cadence_devops_v1`); `theme` and `lang` are shared via `cadence_prefs_v1`.

## Responsive & Motion Discipline
- Desktop (`>= 1024px`): 240px sticky left navigation rail + sticky 56px utility header + 2-column Today workbench.
- Mobile (`< 1024px`): Slide-over navigation drawer, compact top utility bar, internally scrollable Timetable Strip, 44px touch targets (`max-lg:min-h-[44px]`), and single-column stacked workbench with zero horizontal page overflow at 390px.
- Restrained `150ms–250ms` transitions respecting `prefers-reduced-motion`.
