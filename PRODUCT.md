# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite + TypeScript + Tailwind CSS v3 + Radix UI (shadcn/ui primitives) + Lucide Icons + Framer Motion + Vitest

## Users

Fresher / early-career software engineer working 9–6 Mon–Fri, preparing for Python SWE and System Design interviews across two 12-week tracks (DSA and System Design) sharing one cadence engine.

## Product Purpose

Daily 45–60 min weekday + deeper weekend study workbench with dynamic start-date scheduling, 1-click missed-day shifting, Green/Yellow/Red spaced repetition, Python pattern templates and System Design walkthroughs, curated official docs and engineering blogs, and portable per-track `.md`/`.ics`/`.csv`/`.json` date listings.

## Positioning

Built around 9–6 work reality (zero-guilt day shifting + 20-minute rule + 1-line Pattern Triggers + Saturday review clearance) rather than generic problem lists that cause burnout.

## Operating Context

- Evening desktop study (8:00–9:00 PM Mon–Fri, dim room → Dark default)
- Bright weekend morning blocks (9:00–11:30 AM Sat–Sun → 1-click Light theme switch)
- Responsive mobile view for commute reading and reviewing Pattern Triggers / docs

## Capabilities and Constraints

- Client-only static web application backed by isolated per-track `localStorage` keys (`cadence_dsa_v1` and `cadence_sysdesign_v1`) plus shared preferences (`cadence_active_track_v1`, `cadence_prefs_v1` for theme & language), with track-validated JSON backup/restore
- Async track switcher (`DSA` / `System Design`) keeping System Design data in a separate lazy-loaded bundle chunk so DSA startup stays lightweight
- Dynamic Start Date selection with pure UTC date math and instant recalculation of all 84 course days (DSA default `2026-12-21`, System Design default `2027-03-15` → `2027-06-06`)
- Optional 1-click holiday presets (New Year 2027, Tet 2027, Reunification & Labour Day 2027) and 1-click "Skip Today (+1d)" schedule shifting
- Valid RFC 5545 `.ics` calendar export (per-track PRODID & UID prefix), dated Markdown (`.md`) export, RFC 4180 `.csv` export, and pre-generated `SCHEDULE.md` + `SCHEDULE_SYSTEM_DESIGN.md`
- **DSA track:** 96 curated LeetCode problems across 12 weeks (Blind 75 + high-ROI NeetCode 150 essentials + Week 12 timed mocks), 10 Python Toolkit cards, Big-O table, 12 Sunday Core CS capsules, and 38 curated resources
- **System Design track:** 84 curated drills/designs/45-min timed mocks across 12 weeks (4 phases), 15 Building Blocks (`bb-*`), 14 latency/capacity/availability rules of thumb, 12 Sunday Case Study / Behavioral capsules, 12 bilingual architecture diagrams, and 46 curated resources
- **System Design community references:** Hello Interview Delivery Framework (Requirements → Core Entities → API → High-Level Design → Deep Dives); Alex Xu, *System Design Interview* Vol 1–2; `donnemartin/system-design-primer`; ByteByteGo `system-design-101`; Martin Kleppmann, *Designing Data-Intensive Applications*
- Zero backend required for progress storage; optional server-side Access Key gate for hosted deployments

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
