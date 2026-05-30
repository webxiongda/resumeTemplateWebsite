# AI Agent Nexus 3D Experience Design

## Goal

Transform the portfolio from a traditional long page into an explorable React Three Fiber technology space. The experience should prioritize spectacle while preserving access to every existing resume section and interactive form.

## Experience

The visitor first sees a 2-4 second initialization sequence:

```text
INITIALIZING AGENT NEXUS
LOADING MULTI-PLATFORM CORE
SYNCING EXPERIENCE NODES
SYSTEM ONLINE
```

The sequence resolves into a central energy core surrounded by seven selectable stations:

- `PROFILE`
- `SKILL MATRIX`
- `CAREER PATH`
- `PROJECT LAB`
- `LIVE DATA`
- `ASK AI`
- `CONTACT`

Selecting a station triggers a camera flight and opens its corresponding resume content inside a HUD panel. A map navigation rail and next/previous controls keep exploration understandable. The user can always return to the central overview.

## Visual Language

The world represents multi-platform engineering and AI-assisted development:

- A rotating emissive polyhedral core represents the engineer.
- Orbital rings and pulsing beams represent shared infrastructure.
- Floating stations represent resume domains.
- Stars, fragments, and grid planes provide depth.
- Purple-blue light preserves the existing accent color.
- Dark mode is the canonical 3D presentation. Light mode remains supported with adjusted canvas opacity and HUD colors.

## Architecture

`NexusExperience` owns the current station and overlays. `NexusScene` owns the Canvas and 3D world. Station configuration is stored as typed data so the scene, desktop rail, mobile rail, and content HUD stay synchronized.

The existing resume sections remain reusable content. The immersive experience renders them inside a controlled HUD viewport instead of the original document flow. Existing API-backed chat, guestbook, and contact modules remain unchanged.

## Interaction

- Desktop: pointer movement adds parallax; drag rotates the camera; clicking a station flies to it.
- Mobile: swipe drag rotates the camera; tapping stations or bottom navigation flies to them.
- Keyboard: arrow keys cycle stations; Escape returns to overview.
- Reduced motion: skip intro timing, remove camera flights, and disable continuous rotation while preserving navigation.

## Performance

- Dynamically load the immersive client experience.
- Use procedural geometry rather than large GLTF assets.
- Cap device pixel ratio and particle counts on smaller screens.
- Disable expensive post-processing on mobile.
- Keep the original content APIs and forms mounted only when their station is opened.

## Testing

- Assert that station configuration covers all seven destinations.
- Assert that each station maps to a valid HUD module.
- Run lint and production build.
- Verify loading sequence, overview, station navigation, mobile controls, dark/light theme, and reduced-motion behavior in a browser.
