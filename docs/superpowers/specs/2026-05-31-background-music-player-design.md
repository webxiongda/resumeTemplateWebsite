# Background Music Player Design

## Goal

Add a lightweight background music module to the portfolio site. When a visitor enters the page, the site attempts to play the provided song. The module remains usable when the browser blocks audible autoplay.

## Assets

- Copy `/Users/xiongkuobiao/Desktop/site-theme.mp3` to `public/audio/site-theme.mp3`.
- Reference the file from the browser as `/audio/site-theme.mp3`.

## Component Architecture

Create a client component named `MusicPlayer` under `components/ui/`. Mount it once in `app/layout.tsx` alongside the existing global floating UI components.

`MusicPlayer` owns:

- The `<audio>` element.
- Playback state.
- The autoplay attempt on initial mount.
- The visitor's explicit pause preference in `localStorage`.
- A fixed circular play/pause button in the lower-right corner.

The server-rendered root layout remains responsible only for mounting the component.

## Playback Rules

1. The audio loops continuously after it starts.
2. On initial mount, read the stored visitor preference.
3. If the visitor previously paused the music, remain paused and do not attempt autoplay.
4. Otherwise, attempt audible autoplay.
5. If the browser rejects autoplay, remain paused and expose the play button so the visitor can start playback manually.
6. When the visitor manually pauses, save the paused preference.
7. When the visitor manually resumes playback, clear the paused preference so future entries attempt autoplay again.

## Visual Design

Place a circular floating control in the lower-right corner. Match the existing `ThemeToggle` treatment: elevated background, subtle border, blur, muted foreground color, and accent hover state.

The button displays:

- A pause icon while audio is playing.
- A play icon while audio is paused or autoplay has been blocked.
- An accessible Chinese `aria-label` describing the available action.

No track title, progress bar, volume slider, or expanded panel is included.

## Error Handling

Treat rejected `audio.play()` promises as an expected browser-policy outcome. Keep the player paused and available for manual interaction. Do not display a blocking dialog or write console noise for this expected case.

If a manual play attempt also fails, keep the paused UI state so the visitor can retry.

## Verification

- Confirm the MP3 is served from `/audio/site-theme.mp3`.
- Confirm the component is mounted globally from `app/layout.tsx`.
- Confirm the audio element uses looping playback.
- Confirm the module attempts autoplay only when no paused preference is stored.
- Confirm clicking the control toggles playback and updates the stored pause preference.
- Run lint and build checks.

