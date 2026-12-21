# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite + TypeScript + Tailwind CSS v3 + Radix UI (shadcn/ui primitives) + Lucide Icons + Framer Motion + Vitest

## Users

Fresher / early-career software engineer working 9–6 Mon–Fri, preparing for Python SWE, System Design, and DevOps/SRE interviews and day-to-day operations across three 15-week tracks sharing one Unified Content Schema v2 cadence engine.

## Product Purpose

Daily 45–60 min weekday + deeper weekend study workbench with dynamic start-date scheduling, 1-click missed-day shifting, Green/Yellow/Red spaced repetition, Python pattern templates, System Design walkthroughs, hands-on DevOps/SRE labs and incident drills, curated official docs and engineering blogs, and portable per-track `.md`/`.ics`/`.csv`/`.json` date listings.

## Positioning

Built around 9–6 work reality (zero-guilt day shifting + 20/30-minute rules + 1-line Pattern Triggers + Saturday review clearance) rather than generic problem lists that cause burnout.

## Operating Context

- Evening desktop study (8:00–9:00 PM Mon–Fri, dim room → Dark default)
- Bright weekend morning blocks (9:00–11:30 AM Sat–Sun → 1-click Light theme switch)
- Responsive mobile view for commute reading and reviewing Pattern Triggers / docs

## Capabilities and Constraints

- Client-only static web application backed by isolated per-track `localStorage` keys (`cadence_dsa_v1`, `cadence_sysdesign_v1`, and `cadence_devops_v1`) plus shared preferences (`cadence_active_track_v1`, `cadence_prefs_v1` for theme & language), with track-validated JSON backup/restore
- Async 3-track switcher (`DSA` · `SD` · `DevOps`) keeping System Design and DevOps data (and `DevOpsDiagram`) in separate lazy-loaded bundle chunks so initial startup stays lightweight
- Dynamic Start Date selection with pure UTC date math and instant recalculation of all 105 course days per track (DSA default `2026-12-21` → `2027-04-04`, System Design default `2027-03-15` → `2027-06-27`, DevOps default `2027-06-28` → `2027-10-10`)
- Optional 1-click holiday presets (New Year 2027, Tet 2027, Reunification & Labour Day 2027) and 1-click "Skip Today (+1d)" schedule shifting
- Valid RFC 5545 `.ics` calendar export (per-track PRODID & UID prefix), dated Markdown (`.md`) export, RFC 4180 `.csv` export, and pre-generated `SCHEDULE.md`, `SCHEDULE_SYSTEM_DESIGN.md`, and `SCHEDULE_DEVOPS.md`
- **DSA track:** 120 curated LeetCode problems across 15 weeks (5 phases), 10 Foundations primers, 10 Python Toolkit cards, 7 Big-O quick-ref rows, 15 Sunday Core CS capsules, and 45 curated resources
- **System Design track:** 105 curated drills/designs/45-min timed mocks across 15 weeks (5 phases), 10 Foundations primers, 15 Building Blocks (`bb-*`), 14 latency/capacity/availability rules of thumb, 15 Sunday Case Study / Behavioral capsules, 15 bilingual architecture diagrams, and 56 curated resources
- **DevOps & SRE track:** 105 curated drills/labs/incidents/45-min timed mocks across 15 weeks (5 phases, cloud-agnostic core + AWS IaC/cloud), 10 Foundations primers, 15 Toolkit cards (`do-tool-*`), 15 operational quick-ref rows (DORA, error budgets, burn-rate alerts, K8s exit codes, container footprints, Terraform state, TLS, Linux limits, DR tiers, cardinality), 15 Sunday Postmortem / Runbook / Behavioral capsules, 15 bilingual SVG schematics (`DevOpsDiagram.tsx`), and 56 curated `do-*` resources
- **Community references:**
  - *System Design:* Hello Interview Delivery Framework; Alex Xu, *System Design Interview* Vol 1–2; `donnemartin/system-design-primer`; ByteByteGo `system-design-101`; Martin Kleppmann, *Designing Data-Intensive Applications*
  - *DevOps & SRE:* `roadmap.sh/devops`; `MichaelCade/90DaysOfDevOps`; `bregman-arie/devops-exercises`; Google SRE Book & Workbook; DORA Research; official Linux/systemd, Nginx, Git, Docker, Kubernetes, Helm, Argo CD, GitHub Actions, Terraform, Ansible, Packer, AWS, Prometheus, Grafana, OpenTelemetry, Vault, Trivy, Sigstore/Cosign, SLSA, and OPA documentation
- Zero backend required for progress storage; optional server-side Access Key gate for hosted deployments

## Product Principles

1. **Zero-guilt continuity:** Missed workdays shift the cadence forward cleanly instead of piling up red overdue walls.
2. **Pattern recall over memorization:** Progressive hints, 1-line Pattern Triggers, and +3d/+7d spaced repetition reinforce *why* a pattern or runbook step works.
3. **Calm, focused desk tool:** High scanability, restrained state motion, progressive disclosure for spoilers/configs, and clear contrast for late-night study.
4. **Portable ownership:** Your entire dated schedule and progress export cleanly to Markdown, iCalendar, CSV, and JSON.

## Accessibility & Inclusion

- WCAG AA contrast (≥ 4.5:1 normal text, ≥ 3:1 UI controls and large text)
- Never rely on color alone for Green/Yellow/Red mastery states — always pair icon + text label
- Visible 2px focus rings across every interactive element
- Full keyboard navigation, 44px mobile touch targets, and `prefers-reduced-motion` support
