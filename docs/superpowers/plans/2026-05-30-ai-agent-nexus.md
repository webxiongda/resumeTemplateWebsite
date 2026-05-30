# AI Agent Nexus Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a full-page React Three Fiber portfolio experience with an intro sequence, explorable stations, camera flights, HUD content, and full-device controls.

**Architecture:** Replace the long-page home composition with a dynamically loaded client experience. Keep scene configuration typed and shared between the 3D world and overlay navigation. Reuse existing section modules inside HUD panels to preserve the current backend integrations.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, React Three Fiber, Drei, Three.js, Motion, Tailwind CSS

---

### Task 1: Install and describe the 3D runtime

**Files:**
- Modify: `package.json`
- Create: `lib/nexus.ts`
- Test: `tests/nexus-stations.test.mjs`

- [ ] Install `three`, `@react-three/fiber`, and `@react-three/drei`.
- [ ] Add typed station metadata with stable IDs, labels, descriptions, positions, and colors.
- [ ] Add a station configuration test and run `node --test tests/nexus-stations.test.mjs`.

### Task 2: Build the scene

**Files:**
- Create: `components/nexus/NexusScene.tsx`
- Create: `components/nexus/NexusWorld.tsx`

- [ ] Add a capped-DPR Canvas with procedural core, rings, stars, grid, and station nodes.
- [ ] Add pointer selection, camera flights, drag orbit controls, mobile tuning, and reduced-motion behavior.

### Task 3: Build the immersive interface

**Files:**
- Create: `components/nexus/NexusExperience.tsx`
- Create: `components/nexus/NexusIntro.tsx`
- Create: `components/nexus/NexusNavigation.tsx`
- Create: `components/nexus/NexusHud.tsx`

- [ ] Add the 2-4 second initialization sequence and overview hero.
- [ ] Add desktop rail, mobile bottom navigation, keyboard controls, and selection state.
- [ ] Map each station to a readable HUD panel and preserve interactive forms.

### Task 4: Switch the home page and style the experience

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/globals.css`

- [ ] Dynamically load the immersive client component from the server home page.
- [ ] Add HUD, intro, navigation, and WebGL fallback styles.

### Task 5: Verify

**Files:**
- Modify: `README.md`

- [ ] Run `node --test tests/*.test.mjs`.
- [ ] Run `npm run lint`.
- [ ] Run `npm run build`.
- [ ] Verify the experience in Chrome on desktop dimensions and with mobile responsive layout.
- [ ] Document the R3F architecture and performance strategy.
