# Design System — Cadence DSA

## Mode & Visual Direction
- **Surface Mode:** Operate (code-led productivity workbench)
- **Lighting:** Dark-first default (`html.dark`) tuned for 8:00–9:00 PM evening desk study in dim rooms, with a 1-click warm alabaster Light theme for bright weekend morning blocks.
- **Signature Element:** Horizontal **12-Week Timetable Rhythm Strip** showing 84 course days across Week 1–12 with weekday/weekend cadence height rhythm, active cursor, skipped/shifted count, and Green/Yellow/Red mastery fills.

## Three-Layer Token Architecture
1. **Primitives** (`src/styles/tokens/primitives.css`) — Raw HSL channel ramps (`--p-obsidian-*`, `--p-alabaster-*`, `--p-ink-*`, `--p-cobalt-*`, `--p-emerald-*`, `--p-amber-*`, `--p-crimson-*`), 4px spacing scale (`--space-1`..`--space-16`), fixed rem typography (`--text-xs`..`--text-xl`), radii, and motion durations (`150ms` / `200ms` / `250ms`).
2. **Semantic** (`src/styles/tokens/semantic.css`) — Purpose aliases for Light (`:root`) and Dark (`.dark`): `--background`, `--foreground`, `--rail`, `--rail-foreground`, `--surface`, `--surface-elevated`, `--primary`, `--secondary`, `--muted`, `--border`, `--ring`, and mastery state tokens (`--status-green`, `--status-yellow`, `--status-red` + `-soft` and `-text` contrast-safe variants).
3. **Component** (`src/styles/tokens/components.css`) — Layout & interactive constants (`--rail-width: 15rem`, `--header-height: 3.5rem`, `--row-height: 3rem`, `--timer-ring-size: 7.5rem`, `--focus-ring-width: 2px`), `.focus-ring`, `.tabular-nums`, and `.skipped-hatch`.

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

## Responsive & Motion Discipline
- Desktop (`>= 1024px`): 240px sticky left navigation rail + sticky 56px utility header + 2-column Today workbench.
- Mobile (`< 1024px`): Slide-over navigation drawer, compact top utility bar, internally scrollable Timetable Strip, and single-column stacked workbench with zero horizontal page overflow.
- Restrained `150ms–250ms` transitions respecting `prefers-reduced-motion`.
