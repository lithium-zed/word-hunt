# Figma Make to Expo Porting Checklist

The Expo app uses the Figma Make design as its visual reference while retaining
the existing Expo Router screens, saved progress, puzzle generation, selection
logic, audio, haptics, and completion flow.

## Screens and overlays

- [x] **Home** — logo, continue/play action, Unlimited action, Settings action,
  daily brain-break label, and streak panel. The existing `highestLevel` drives
  the continue label.
- [x] **Level Select** — world progress panel and campaign tile grid. The Figma
  mock enables only Level 1; Expo keeps its real persisted unlock rules.
- [x] **Unlimited** — six grid-size options from 5×5 through 10×10, estimated
  word counts, solved totals, and random puzzle themes.
- [x] **Settings** — Light/Dark/System radio-style theme control; Sound effects,
  Music, and Vibration switches; reset confirmation and audio attribution.
- [x] **Puzzle Gameplay** — topic/progress display, restart/back controls,
  square letter board, word bank, and directional-selection hint. Existing
  horizontal, vertical, diagonal, forward, and reverse word selection remains.
- [x] **Splash overlay** — Word Hunt logo, initialization/ready text,
  eight-segment indicator, version label, and reduced-motion timeout.
- [x] **Existing Expo completion modal** — the Figma `App.tsx` has no modal.
  Keep the app's completion modal with Next level/puzzle, Level map/Change size,
  and Home actions.
- [x] **Navigation** — no persistent bottom navigation; secondary screens use
  the existing back behavior.

## Controls and tiles

- [x] Home: Play Level, Unlimited, and Settings.
- [x] Level Select: 30 visible level tiles initially; current/completed/locked
  states follow actual campaign progress, with additional levels as progress
  grows.
- [x] Unlimited: six mechanical grid-size buttons (5×5, 6×6, 7×7, 8×8, 9×9,
  10×10).
- [x] Settings: three theme choices, three feedback switches, and Reset
  progress.
- [x] Gameplay: Back, Restart, draggable letter cells, and word-bank chips.
- [x] Completion modal: Next level/puzzle, Level map/Change size, and Home.
- [x] Icon-only controls have accessible labels; theme and switch controls
  expose radio/switch state.

## Design assets and typography

- [x] `public/assets/8970b.svg` — cyan top status-strip texture.
- [x] `public/assets/a3aa5.svg` — retained as a source asset; button surfaces
  now use solid colors without the texture.
- [x] `public/textures/looping-background-texture.svg` — repeated ambient
  screen texture, wrapped in an SVG `Pattern` with a seamless 22-second
  diagonal loop. A shared app-shell animation phase continues across route
  changes and pauses for reduced-motion preferences.
- [x] `public/textures/menu-tile-texture.svg` — retained as a source asset, but
  intentionally not rendered after visual review to keep tile surfaces clean.
- [x] `public/word-hunt-logo.svg` — logo reproduced with React Native SVG
  primitives in `src/components/WordHuntLogo.tsx`.
- [x] `public/fonts/NDS12.woff` — converted to `assets/fonts/NDS12.ttf`,
  loaded with `useFonts`, mapped to NativeWind's `font-nds12`, and used by the
  Skia letter board. Preserve the supplied font license and attribution.
- [x] Design tokens: custom colors, shadows, radii, and NDS12 typography are
  represented in `tailwind.config.js`.

## Figma icon inventory

Icons used by the reference UI and represented by the native icon library:
`ArrowLeft`, `BarChart3`, `BookOpen`, `Check`, `ChevronRight`, `Gamepad2`,
`Grid3X3`, `Infinity`, `Lightbulb`, `LockKeyhole`, `Moon`, `Palette`,
`RefreshCw`, `Settings`, `Sparkles`, `Sun`, `Volume2`, `VolumeX`, and `Zap`.
