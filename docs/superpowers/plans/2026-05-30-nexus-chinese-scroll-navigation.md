# Nexus 中文滚动导航 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the 3D Nexus readable in Chinese and navigable by ordinary scroll or touch gestures.

**Architecture:** Keep the R3F world unchanged. Add a small navigation helper for boundary-aware wheel decisions, then connect desktop wheel and mobile touch gestures in `NexusExperience`. Localize visible labels in the station model and overlay components.

**Tech Stack:** React 19, TypeScript, React Three Fiber, Motion, Node test runner

---

### Task 1: Define scroll navigation behavior

**Files:**
- Create: `lib/nexus-navigation.ts`
- Test: `tests/nexus-navigation.test.mjs`

- [ ] Add a failing test that requires boundary-aware navigation.
- [ ] Add `getScrollDirection` and `canNavigateFromScroll`.
- [ ] Run `node --test tests/nexus-navigation.test.mjs`.

### Task 2: Connect default page, wheel, and touch

**Files:**
- Modify: `components/nexus/NexusExperience.tsx`
- Modify: `components/nexus/NexusHud.tsx`
- Test: `tests/nexus-stations.test.mjs`

- [ ] Add a failing source contract test for default profile and gesture listeners.
- [ ] Default to profile after intro completion.
- [ ] Forward the HUD scroll container ref and navigate only at scroll boundaries.
- [ ] Add touch start/end handling with a minimum swipe distance and transition lock.

### Task 3: Localize user-facing labels

**Files:**
- Modify: `lib/nexus.ts`
- Modify: `components/nexus/NexusIntro.tsx`
- Modify: `components/nexus/NexusNavigation.tsx`
- Modify: `components/nexus/NexusHud.tsx`
- Modify: `components/nexus/NexusExperience.tsx`

- [ ] Replace explanatory English labels with Chinese equivalents.
- [ ] Keep only decorative `NEXUS` branding and technical names.

### Task 4: Verify

**Files:**
- Modify: `README.md`

- [ ] Document Chinese-first scroll behavior.
- [ ] Run `node --test tests/*.test.mjs`.
- [ ] Run `npm run lint`.
- [ ] Run `npm run build`.
- [ ] Verify default profile, boundary-aware wheel navigation, and mobile controls in the browser.
