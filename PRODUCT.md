# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite + TypeScript + Tailwind CSS v3 + Radix UI (shadcn/ui primitives) + Lucide Icons + Framer Motion + Vitest

## Users

Fresher / early-career software engineer working 9–6 Mon–Fri, preparing for Python SWE interviews over 12 weeks (rusty basics, previously forgot solved problems).

## Product Purpose

Daily 45–60 min weekday + deeper weekend DSA study workbench with dynamic start-date scheduling, 1-click missed-day shifting, Green/Yellow/Red spaced repetition, Python pattern templates, curated official docs and engineering blogs, and portable `.md`/`.ics`/`.csv`/`.json` date listings.

## Positioning

Built around 9–6 work reality (zero-guilt day shifting + 20-minute rule + 1-line Pattern Triggers + Saturday review clearance) rather than generic problem lists that cause burnout.

## Operating Context

- Evening desktop study (8:00–9:00 PM Mon–Fri, dim room → Dark default)
- Bright weekend morning blocks (9:00–11:30 AM Sat–Sun → 1-click Light theme switch)
- Responsive mobile view for commute reading and reviewing Pattern Triggers / docs

## Capabilities and Constraints

- Client-only static web application backed by `localStorage` (`cadence_dsa_v1`) with validated JSON backup/restore
- Dynamic Start Date selection with pure UTC date math and instant recalculation of all 84 course days
- Optional 1-click holiday presets (New Year 2027, Tet 2027) and 1-click "Skip Today (+1d)" schedule shifting
- Valid RFC 5545 `.ics` calendar export, dated Markdown (`.md`) export, RFC 4180 `.csv` export, and standalone pre-generated `SCHEDULE.md`
- 96 curated LeetCode problems across 12 weeks (Blind 75 + high-ROI NeetCode 150 essentials + Week 12 timed mocks) with hints, Python templates, edge cases, and 12 Sunday Core CS capsules
- 36+ curated technical resources (official Python docs, pattern blogs, visualizers, Core CS guides)
- Zero backend required; no authentication or remote tracking

## Product Principles

1. **Zero-guilt continuity:** Missed workdays shift the cadence forward cleanly instead of piling up red overdue walls.
2. **Pattern recall over memorization:** Progressive hints, 1-line Pattern Triggers, and +3d/+7d spaced repetition reinforce *why* a pattern works.
3. **Calm, focused desk tool:** High scanability, restrained state motion, progressive disclosure for spoilers, and clear contrast for late-night study.
4. **Portable ownership:** Your entire dated schedule and progress export cleanly to Markdown, iCalendar, CSV, and JSON.

## Accessibility & Inclusion

- WCAG AA contrast (≥ 4.5:1 normal text, ≥ 3:1 UI controls and large text)
- Never rely on color alone for Green/Yellow/Red mastery states — always pair icon + text label
- Visible 2px focus rings across every interactive element
- Full keyboard navigation and `prefers-reduced-motion` support
