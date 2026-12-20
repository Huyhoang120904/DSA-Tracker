# Unified Content Schema (v2)

All curriculum content for every Cadence track lives in a single bilingual (`{ vi, en }`), JSON-serializable schema defined in `src/content/schema.ts`. A pure compiler (`src/content/compile.ts`) turns each track document into a `TrackRuntime` without bundling unrelated tracks, preserving lazy chunk splitting.

## Architecture

- **`src/content/schema.ts`** — Schema version (`CONTENT_SCHEMA_VERSION = 2`), defaults (`DEFAULT_REVIEW_INTERVALS`, `DEFAULT_STUDY_SESSION`), TypeScript types (including `FoundationTopic`), and identity helpers (`defineWeek`, `defineTrack`, `defineFoundations`).
- **`src/content/compile.ts`** — Pure `compileTrack(content)` compiler that derives `daySlots`, `totalDays`, `totalWeeks`, `phases[].weeks`, `mindmap` nodes/edges, EN base arrays, and VI translation lookup maps.
- **`src/content/validate.ts`** — `validateTrackContent(content)` and `assertValidTrackContent(content)` enforcing bilingual completeness, DAG reachability, mindmap bounds/overlap, URL safety, resource/toolkit references, schedule bounds, and lesson-specific rules.
- **`scripts/validate-content.ts`** — CLI validator (`bun run content:validate`), also supports `--json` to verify JSON serializability and emit full track payloads to stdout.

> Note: `compile.ts` and `validate.ts` never import `DSA_CONTENT` or `SYSTEM_DESIGN_CONTENT` directly so Vite keeps track chunks lazy.

## Directory Layout

```text
src/content/
  schema.ts
  compile.ts
  validate.ts
  tracks/
    <trackId>/
      index.ts        # defineTrack({ schemaVersion: 2, ... })
      track.ts        # metadata, schedule, defaultBookmarks, mindmapLayout, phases, radarDomains
      resources.ts    # UnifiedResource[] with inline { vi, en } summaries
      toolkit.ts      # UnifiedToolkitItem[] and UnifiedQuickRefRow[] with inline { vi, en }
      foundations/
        index.ts      # defineFoundations([...]) aggregating per-topic modules
        01-*.ts       # Individual deep FoundationTopic module
        ...
        10-*.ts
      weeks/
        week-01.ts    # defineWeek({ week: 1, phase, capsule, theory, lessons, ... })
        week-02.ts
        ...
```

## Editing Content

Every user-facing string uses `LocalizedText` (`{ vi: string; en: string }`).

- **Lesson**: Edit `lessons` inside `weeks/week-XX.ts`.
  - `day` is a zero-based offset inside the week (`0 .. duration - 1`).
  - `kind: 'dsa'` requires `leetcodeNum`, `leetcodeUrl` (`https://leetcode.com/problems/<slug>/`), complexities, `pythonToolkit`, and `pythonTemplate`.
  - `kind: 'design'` requires `exerciseType`, `timeboxMinutes` (20–60), `referenceUrl`, `referenceSource`, `prompt`, `functionalRequirements` (>=3), `nonFunctionalRequirements` (>=3), `estimation` (EN must include a digit), `coreEntities` (>=2), `apiSketch`, `highLevelDesign` (>=3), `deepDives` (>=2), and `buildingBlocks` (must reference IDs in `toolkit`).
  - Both kinds require bilingual `hint` (EN > 10 chars) and at least 3 bilingual `edgeCases`.
- **Theory**: Edit `theory` inside `weeks/week-XX.ts` (`readMinutes >= 5`, optional `diagramKey?: number | string` forwarded to `WeekTheoryModule` when defined, `whenToUse >= 3`, `coreTemplate.code > 30 chars`, `dryRun.steps >= 2`, `pitfalls >= 3`, `deepDiveSections >= 3`, `blogQuotes >= 2`, `miniQuiz >= 2`, effective `resourceIds >= 4`).
- **Foundations**: Edit modular per-topic files under `foundations/01-*.ts`..`10-*.ts` and export them via `defineFoundations([...])` in `foundations/index.ts`. Each `FoundationTopic` defines a deep primer ordered by positive integer `order` (`readMinutes >= 15`, bilingual `badge`/`title`/`summary`/`whyItMatters`, optional bilingual `shortTitle` for pill labels, `concepts >= 4` with `bullets >= 3`, `rulesOfThumb >= 3`, `pitfalls >= 3`, `quickCheck >= 3` with unique non-empty `id`, `deepReadings >= 3` canonical `https://` primary sources with `title`, `authorOrSource`, `kind` in `book|blog|paper|docs|course|visualizer`, bilingual `whyRead`, optional bilingual `sectionHint`, optional `estimatedTime`, and optional `level` in `core|deep|reference`, optional 3-column `comparisonTable` with `rows >= 2`, optional `codeExamples`, and optional valid `resourceIds`). Completion is tracked optionally via `CourseStoreState.completedFoundationIds`.
- **Capsule**: Edit `capsule` (`keyPoints >= 3`, valid `resourceIds`).
- **Shared tables**: Edit `resources.ts`, `toolkit.ts`, or track metadata/phases in `track.ts`. `phase.weeks` and mindmap `edges` are derived automatically from each week's `phase` and `prerequisites`.

## Adding Week 13+

1. Create `src/content/tracks/<trackId>/weeks/week-13.ts` using `defineWeek(...)`.
2. Assign:
   - `week: 13` (weeks must remain contiguous `1..N`).
   - `phase`: an existing `phase.id` (or add a new phase in `phases`).
   - `prerequisites`: existing week numbers so the DAG stays acyclic and reachable from Week 1.
   - `mindmap: { cx, y }`: coordinates strictly inside `mindmapLayout.viewBox` with no bounding-box overlap against other weeks (expand `viewBox.height` if needed).
3. Append the new week to `weeks` in `src/content/tracks/<trackId>/index.ts`.
4. Run `bun run content:validate` and `bun run test`.

No edits to hardcoded week counts or translation maps are needed; `totalWeeks`, `totalDays`, `daySlots`, `phases[].weeks`, and mindmap edges are recomputed by `compileTrack`.

## Adding a New Track

1. Add the new track ID to `TrackId` in `src/data/types.ts`.
2. Create `src/content/tracks/<newTrackId>/index.ts` exporting a `defineTrack({ schemaVersion: 2, ... })` payload.
3. Register its lazy runtime via `compileTrack(...)` in the track registry.
4. Add the track to `scripts/validate-content.ts` so CI validates it.

## Adjusting Schedule & Time Intervals

All cadence parameters live on `track.schedule` (and optional per-week overrides on `WeekUnit`):

| Field | Scope | Purpose |
| --- | --- | --- |
| `defaultStartDate` | Track | Default ISO `YYYY-MM-DD` start date |
| `daysPerWeek` | Track | Default number of days per week (integer >= 1) |
| `durationDays` | Week | Overrides `daysPerWeek` for a single week (e.g., 5-day sprint or 10-day deep dive) |
| `reviewDayOffsets` | Track / Week | Zero-based offsets marked as review days (`hasSaturdayReview`, `slotType: 'saturday'`) |
| `capsuleDayOffsets` | Track / Week | Zero-based offsets marked as capsule days (`hasSundayCoreCs`, `slotType: 'sunday'`) |
| `defaultSession` | Track | Default weekday/weekend start time (`HH:mm`) and duration in minutes |
| `timerPresets` | Track | `{ practice, mock }` countdown durations in minutes |
| `reviewIntervals` | Track | `{ yellow: number[], red: number[], reviewDayOfWeek?: 0..6 }` spaced-repetition intervals in days |

When `reviewDayOffsets` or `capsuleDayOffsets` are omitted, weeks of length >= 2 default to `[duration - 2]` and `[duration - 1]`; 1-day weeks default to `[]`. Note that `capsuleDayOffsets` takes precedence for `slotType` if both sets include the same day offset.

Users can override `reviewIntervals` per-browser via `CourseSettings.reviewIntervals` without breaking existing `localStorage` snapshots.

## Validation

```powershell
# Human-readable validation summary (exits 1 on any error)
bun run content:validate

# Verify full JSON serializability and print payload to stdout
bun scripts/validate-content.ts --json
```
