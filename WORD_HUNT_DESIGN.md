# Word Hunt — Project and Design Guide

Last updated: 2026-12-04

This is a handoff guide to the Word Hunt app: what it does, how its screens and
gameplay fit together, where the design and assets live, and what has been
completed so far. It describes the current Expo implementation, not just the
original Figma mockup.

## What the project is

Word Hunt is a portrait-first word-search game built with Expo, React Native,
and TypeScript. Players progress through a campaign or start unlimited puzzles
on grids from 5×5 to 10×10. Puzzles use themed word packs, and words can be
selected horizontally, vertically, diagonally, forwards, or backwards as
allowed by the current difficulty.

The app combines a Figma Make visual direction with the original Expo game's
real routing, puzzle generation, progress, settings, audio, and haptics. The
Figma design is a visual reference; its demo state is not used to replace the
app's functioning game logic.

## Platform and framework

| Area | Current implementation |
|---|---|
| App platform | Expo SDK 58, portrait orientation, React Native 0.88 |
| Language | TypeScript with strict checking |
| Navigation | Expo Router file-based routes under `src/app/` |
| Styling | NativeWind 4 with Tailwind CSS 3; React Native styles are also used for layout and platform-specific visuals |
| Board rendering | Shopify React Native Skia |
| Gestures and animation | React Native Gesture Handler, Reanimated, and React Native Worklets |
| Icons and vector art | Lucide React Native and `react-native-svg` |
| Persistence | AsyncStorage |
| Sound and feedback | Expo Audio and Expo Haptics |
| Platforms | iOS, Android, and web through Expo/Metro |

Dependency versions and commands are in [package.json](./package.json). Expo
configuration is in [app.json](./app.json), and cloud build profiles are in
[eas.json](./eas.json).

## Player experience and routes

| Screen / route | Purpose and behavior |
|---|---|
| Home — `/` | Shows the Word Hunt logo and entry points for campaign play, Unlimited, Daily Challenge, and Settings. The Daily entry shows today's theme, completion/resume status, and current streak. Campaign continuation uses the saved highest unlocked level. Implemented in [src/app/index.tsx](./src/app/index.tsx). |
| Level Select — `/levels` | Shows campaign world progress and level tiles. The current level and completed levels are playable; future levels are locked. Completed tiles also show their best earned star count. Implemented in [src/app/levels.tsx](./src/app/levels.tsx). |
| Unlimited — `/unlimited` | Offers 5×5 through 10×10 grids and shows the saved solved count and best time for each size. Each new puzzle chooses a theme. Implemented in [src/app/unlimited.tsx](./src/app/unlimited.tsx). |
| Settings — `/settings` | Controls Light/Dark/System theme, sound effects, music, and vibration; provides the progress-reset confirmation. Implemented in [src/app/settings.tsx](./src/app/settings.tsx). |
| Gameplay — `/game` | Renders a campaign level, Unlimited puzzle, or hidden-word Daily Challenge, with a touch-started active timer, grid, progress, hints, back/restart controls, and a completion overlay with stars, time, and score. Implemented in [src/app/game.tsx](./src/app/game.tsx). |
| App shell and splash | Loads NDS12, resolves the theme, provides app-wide providers, device/status framing, and a short reduced-motion-aware splash. Implemented in [src/app/_layout.tsx](./src/app/_layout.tsx). |

Gameplay route parameters:

- Campaign: `/game?mode=campaign&level=<level>`
- Unlimited: `/game?mode=unlimited&size=<grid-size>`
- Daily Challenge: `/game?mode=daily`

The app retains its completion overlay even though the Figma reference did not
include one. It provides Next level/puzzle, Level map/Change size, and Home
actions.

## How gameplay works

### Puzzle rules and generation

- [src/game/tiers.ts](./src/game/tiers.ts) defines the campaign difficulty
  bands, grid sizes, word-count ranges, directions, reverse-word probability,
  Unlimited presets, level-introduction messages, and par-time constants.
- [src/game/scoring.ts](./src/game/scoring.ts) contains pure par-time, star,
  score, time-formatting, and best-record rules.
- [src/game/hints.ts](./src/game/hints.ts) contains pure hint selection,
  affordability, charge spending, and capped charge-earning rules.
- [src/game/wordPacks.ts](./src/game/wordPacks.ts) contains themed vocabulary
  packs, including animals, food, space, nature, sports, home, ocean, music,
  travel, science, and mythology. The original `WORD_PACKS` array remains the
  campaign rotation; `ALL_WORD_PACKS` adds the new packs for Daily, and
  `UNLIMITED_WORD_PACKS` adds them for Unlimited.
- [src/game/generatePuzzle.ts](./src/game/generatePuzzle.ts) builds grids,
  selects and places words, fills unused cells, and exposes the matching
  helpers used by the board. Campaign levels use deterministic seeds;
  Unlimited puzzles use random themes and avoid recently used packs.
- [src/game/daily.ts](./src/game/daily.ts) and
  [src/game/dailyValidation.ts](./src/game/dailyValidation.ts) generate
  date-keyed 12×12 Daily puzzles and enforce that every target appears exactly
  once and no other word from its theme pack appears in the grid. The 12×12
  grid is exclusive to Daily; Unlimited remains 5×5 through 10×10.

### Board interaction and completion

- [src/components/GameBoard.tsx](./src/components/GameBoard.tsx) draws the
  board and letters with Skia. Gesture Handler and shared values handle
  dragging without re-rendering React on each gesture update. The board snaps
  to horizontal, vertical, and diagonal lines and passes completed selections
  to the puzzle matcher.
- Letter placement is centered using the font's measured glyph bounds, which
  keeps different glyph shapes centered in their cells across grid sizes.
- [src/components/WordList.tsx](./src/components/WordList.tsx) shows target
  words and highlights found words with the matching marker palette.
- [src/components/LevelCompleteModal.tsx](./src/components/LevelCompleteModal.tsx)
  supplies the existing completion actions.
- [src/app/game.tsx](./src/app/game.tsx) owns the current puzzle, found-word
  state, active elapsed-time display, progress display, restart/next-puzzle
  flow, and saving completed campaign, Unlimited, or first-per-date Daily
  results. Daily targets are hidden; only found-word chips are shown.

### Saved progress and preferences

- [src/state/ProgressContext.tsx](./src/state/ProgressContext.tsx) owns
  `highestLevel`, campaign best stars/time/score, per-grid Unlimited solved
  counts and best time/score, Daily history/streak/resume data, the persisted
  hint balance, sound/music/haptics preferences, and the Light/Dark/System
  theme choice.
- [src/state/storage.ts](./src/state/storage.ts) reads and writes the saved
  JSON through AsyncStorage, normalizing missing or corrupt saved fields. The
  storage key is `wordhunt:v1`.
- Resetting progress clears campaign, Unlimited, Daily history/streak/resume,
  and hint progress while preserving the user's settings.

## Design system and visual implementation

### Typography and tokens

- [assets/fonts/NDS12.ttf](./assets/fonts/NDS12.ttf) is loaded by the app shell
  and used by the interface and Skia board. Its license and attribution are
  supplied in [assets/fonts/NDS12-license.txt](./assets/fonts/NDS12-license.txt).
- [src/components/NdsText.tsx](./src/components/NdsText.tsx) applies the
  `font-nds12` NativeWind class to shared text.
- [tailwind.config.js](./tailwind.config.js) contains the extracted Figma
  colors, shadows, radii, NDS12 font settings, weights, sizes, and tracking
  utilities. The app uses class-based dark mode.
- [src/theme.ts](./src/theme.ts) contains shared light/dark, board, and
  found-word marker colors used by React Native and Skia styles.
- [global.css](./global.css), [babel.config.js](./babel.config.js), and
  [metro.config.js](./metro.config.js) connect NativeWind and the SVG
  transformer. SVG TypeScript declarations are in [svg.d.ts](./svg.d.ts);
  NativeWind declarations are in [nativewind-env.d.ts](./nativewind-env.d.ts).

### Screens, textures, and shared UI

- [src/components/Header.tsx](./src/components/Header.tsx) provides the
  full-width solid-blue route header and accessible back/restart controls.
  The distinct device status strip at the top of the app still uses its
  artwork; it is rendered by the app shell.
- [src/components/Button.tsx](./src/components/Button.tsx) is the shared
  animated button. Its surfaces are solid colors; the Reset Progress danger
  variant has separate dark-mode colors and readable text.
- [src/components/DesignTextures.tsx](./src/components/DesignTextures.tsx)
  wraps the ambient SVG texture in a repeating SVG `Pattern`. A
  `LoopingBackgroundProvider` holds one shared Reanimated offset and runs the
  diagonal 118px/22-second loop. Each route renders its own background layer
  using that shared offset, so the visual remains behind the route content
  while the animation phase continues across navigation. It pauses for
  reduced-motion preferences. The module also exposes the top status strip
  artwork.
- [src/components/WordHuntLogo.tsx](./src/components/WordHuntLogo.tsx)
  recreates the logo from React Native SVG primitives.
- [src/components/LevelCompleteModal.tsx](./src/components/LevelCompleteModal.tsx)
  uses the shared button and theme styling for its actions. On web, dismissal
  skips exit motion to avoid a Reanimated DOM cleanup race; native keeps its
  existing exit animation.

Texture source files are in [assets/figma/](./assets/figma/):

| Asset | Current use |
|---|---|
| [looping-background-texture.svg](./assets/figma/looping-background-texture.svg) | Repeating and animated screen background. |
| [status-strip.svg](./assets/figma/status-strip.svg) | Top device status-strip artwork in the app shell. The route header itself is now solid blue. |
| [menu-tile-texture.svg](./assets/figma/menu-tile-texture.svg) | Retained source asset; intentionally not rendered on menu tiles. |
| [button-panel-texture.svg](./assets/figma/button-panel-texture.svg) | Retained source asset; button surfaces now use solid colors. |

The app's icon and splash images are in [assets/images/](./assets/images/).
The app's native Expo icon source is in [assets/expo.icon/](./assets/expo.icon/).

### App shell and platform entry points

- [src/app/_layout.tsx](./src/app/_layout.tsx) loads the NDS12 font, listens
  for OS appearance changes, applies the resolved NativeWind theme, wraps
  routes in progress/audio/background providers, and renders the app shell
  and splash.
- The shell is portrait-first, has a maximum device width of 430px, and uses
  a framed presentation on wider screens. The status strip is separate from
  the screen-level route header.
- [index.tsx](./index.tsx) is the native entry point.
  [index.web.tsx](./index.web.tsx) loads Skia's CanvasKit before importing
  Expo Router for web.
- [src/components/DesignTextures.tsx](./src/components/DesignTextures.tsx)
  uses unique SVG pattern IDs so repeated textures remain independent.

## Audio and haptics

- [src/audio/sound.ts](./src/audio/sound.ts) manages tap, confirm, back,
  toggle, locked, miss, completion, selection-tick, and found-word sounds.
  It caps the short-effect player cache to avoid holding many native players.
- [src/audio/SoundProvider.tsx](./src/audio/SoundProvider.tsx) initializes
  audio, unlocks browser audio after user interaction, follows app foreground
  state, and applies the saved sound/music settings.
- [src/components/GameBoard.tsx](./src/components/GameBoard.tsx) triggers
  selection and success haptics when enabled.
- The runtime audio files are in [assets/audio/](./assets/audio/):
  `back.wav`, `complete.wav`, `confirm.wav`, `found0.wav`–`found4.wav`,
  `locked.wav`, `miss.wav`, `music.wav`, `tap.wav`, `tick0.wav`–`tick9.wav`,
  `toggleOff.wav`, and `toggleOn.wav`.
- [CREDITS.md](./CREDITS.md) records third-party sound and font attribution.
  The source UI sound pack and processing tools are under
  [tools/ui_pack_source/](./tools/ui_pack_source/),
  [tools/import_ui_pack.py](./tools/import_ui_pack.py), and
  [tools/generate_sounds.py](./tools/generate_sounds.py).

## Work completed to date

1. **NativeWind/Tailwind foundation:** configured NativeWind 4 and Tailwind 3,
   connected Babel/Metro/global CSS, added the design token system, and fixed
   a web dark-mode initialization issue by setting class-based dark mode.
2. **Figma design port:** recreated the NDS12 typography, logo, textures,
   shared visual components, and the Home, Level Select, Unlimited, Settings,
   Gameplay, and splash interfaces in the existing Expo routes.
3. **Preserved app behavior:** retained the actual campaign progression,
   Unlimited mode, puzzle generator, saved preferences, audio, haptics,
   gesture selection, and completion modal rather than replacing them with
   the Figma mock's demo state.
4. **Visual and layout review:** fixed back/restart icon visibility, removed
   tile textures, corrected Unlimited row styling/placement, and centered
   letter glyphs in their cells across supported grid sizes.
5. **Ambient motion:** made the background texture loop seamlessly by one
   tile, respecting reduced-motion preferences. A shared app-shell animation
   phase now continues through route transitions instead of restarting on
   each screen.
6. **Header and Reset Progress refinement:** made the gameplay header
   full-bleed while keeping content gutters below it; removed its texture;
   removed button surface texture; improved danger-button contrast in dark
   mode; and changed the web/native confirmation to:
   “This will reset your entire progress. Are you sure you want to continue?”
   The progress-reset action continues to preserve settings.
7. **Timer and scoring:** added an active-play timer that starts on first board
   touch and pauses when play is interrupted; campaign and Unlimited results
   now save best stars, time, and score with backward-compatible storage
   normalization. Existing campaign unlocks still depend only on completion.
8. **Hints:** added persisted, capped hint charges; Peek pulses the first cell
   of a randomly chosen unfound word, and Reveal marks a random unfound word
   through the normal found-word feedback path. Three-star campaign records
   grant a charge once per level; first Daily completions grant a charge, with
   additional rewards at streaks of 7 and 30.
9. **Daily Challenge:** added stable date-keyed 12×12 puzzles with hidden
   targets, strict one-occurrence/no-extra-pack-word validation, resumable
   progress, first-completion history, streaks, and capped hint rewards. The
   Home entry and found-word chips reuse existing styles.
10. **Handoff material:** added
   [FIGMA_PORTING_CHECKLIST.md](./FIGMA_PORTING_CHECKLIST.md) for screens,
   controls, assets, and icons, and
   [NATIVEWIND_SETUP_SUMMARY.md](./NATIVEWIND_SETUP_SUMMARY.md) for setup
   notes.

## Key repository file map

### Expo routes

- [src/app/_layout.tsx](./src/app/_layout.tsx) — providers, theme, font,
  device frame, splash, status strip, router stack.
- [src/app/index.tsx](./src/app/index.tsx) — Home.
- [src/app/levels.tsx](./src/app/levels.tsx) — campaign map.
- [src/app/unlimited.tsx](./src/app/unlimited.tsx) — grid-size chooser.
- [src/app/settings.tsx](./src/app/settings.tsx) — theme, feedback, reset.
- [src/app/game.tsx](./src/app/game.tsx) — campaign, Unlimited, and Daily
  gameplay.

### Components

- [src/components/Button.tsx](./src/components/Button.tsx) — shared button.
- [src/components/DesignTextures.tsx](./src/components/DesignTextures.tsx) —
  SVG patterns and ambient animation.
- [src/components/GameBoard.tsx](./src/components/GameBoard.tsx) — Skia board
  and drag selection.
- [src/components/Header.tsx](./src/components/Header.tsx) — route header and
  back behavior.
- [src/components/LevelCompleteModal.tsx](./src/components/LevelCompleteModal.tsx)
  — completion overlay.
- [src/components/NdsText.tsx](./src/components/NdsText.tsx) — shared NDS12
  text wrapper.
- [src/components/WordHuntLogo.tsx](./src/components/WordHuntLogo.tsx) —
  native SVG logo.
- [src/components/WordList.tsx](./src/components/WordList.tsx) — target and
  found-word chips.

### Game logic, state, and services

- [src/game/generatePuzzle.ts](./src/game/generatePuzzle.ts) — puzzle
  generation, seeding, and word matching.
- [src/game/daily.ts](./src/game/daily.ts) and
  [src/game/dailyValidation.ts](./src/game/dailyValidation.ts) — deterministic
  Daily rules, streaks, resume, and validation.
- [src/game/boardLayout.ts](./src/game/boardLayout.ts) — responsive board and
  cell sizing.
- [src/game/tiers.ts](./src/game/tiers.ts) — difficulty and grid configuration.
- [src/game/wordPacks.ts](./src/game/wordPacks.ts) — themed word vocabulary.
- [src/state/ProgressContext.tsx](./src/state/ProgressContext.tsx) —
  application progress and settings state.
- [src/state/storage.ts](./src/state/storage.ts) — AsyncStorage JSON helpers.
- [src/audio/SoundProvider.tsx](./src/audio/SoundProvider.tsx) — audio
  lifecycle and saved audio preferences.
- [src/audio/sound.ts](./src/audio/sound.ts) — sound players and event API.
- [src/theme.ts](./src/theme.ts) — shared design palette.

### Configuration and project documentation

- [package.json](./package.json), [package-lock.json](./package-lock.json) —
  dependencies and npm scripts.
- [app.json](./app.json), [eas.json](./eas.json) — Expo app and EAS build
  configuration.
- [tailwind.config.js](./tailwind.config.js), [global.css](./global.css),
  [babel.config.js](./babel.config.js), [metro.config.js](./metro.config.js) —
  NativeWind, Tailwind, and SVG bundling.
- [tsconfig.json](./tsconfig.json), [expo-env.d.ts](./expo-env.d.ts),
  [nativewind-env.d.ts](./nativewind-env.d.ts), [svg.d.ts](./svg.d.ts) —
  TypeScript and module declarations.
- [eslint.config.js](./eslint.config.js) — Expo ESLint configuration.
- [README.md](./README.md) — app overview, features, game design, rules,
  theme, and run instructions.
- [RELEASE_NOTES.md](./RELEASE_NOTES.md) — v0.5 release summary.
- [CREDITS.md](./CREDITS.md) — asset attribution.
- [FIGMA_PORTING_CHECKLIST.md](./FIGMA_PORTING_CHECKLIST.md) — Figma
  screen/control/asset checklist.
- [NATIVEWIND_SETUP_SUMMARY.md](./NATIVEWIND_SETUP_SUMMARY.md) — NativeWind
  setup and earlier validation notes.

## Development and verification

This repository uses npm and has a `package-lock.json`.

```bash
npm install
npx expo start
npx expo start --web
npx expo lint
npx tsc --noEmit
npm run test:scoring
npm run test:word-packs
```

For static platform exports:

```bash
npx expo export --platform web
npx expo export --platform android
```

The pure-logic suite generates 365 consecutive Daily puzzles; the latest
scoring-test run measured a slowest generation of 16.30 ms. The word-pack
suite passed maximum 5×5 and 10×10 word counts across 200 seeds per new pack
and covered 365 Daily dates, with a slowest Daily generation of 20.72 ms. Its
strict all-pack validation reports legacy substring pairs in the original
packs; those words remain unchanged to preserve campaign generation. Web and
Android static exports passed after the new packs were added.

## Notes for future contributors

- Keep route screens in `src/app/`; place reusable UI outside that directory.
- Preserve the existing puzzle/progress behavior when changing visuals.
- The design source used an ignored Figma Make reference directory. The app
  imports runtime assets from tracked `assets/`, not from that reference
  directory.
- `menu-tile-texture.svg` and `button-panel-texture.svg` remain as source
  assets but are intentionally not rendered following visual review.
- The NDS12 license is CC BY-NC-SA 3.0. Preserve its attribution and
  non-commercial/share-alike requirements when distributing the app.
- [README.md](./README.md) describes the player-facing app and current
  setup. The active gameplay route is [src/app/game.tsx](./src/app/game.tsx).
- Update this guide in the same iteration as every future implementation or
  design change. Keep the affected file references, project behavior, work
  history, and verification notes current.
