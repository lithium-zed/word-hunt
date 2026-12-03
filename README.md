# Word Hunt

Word Hunt is a portrait-first word-search game for iOS, Android, and web. Built
with Expo, React Native, and TypeScript, it combines a campaign with randomized
Unlimited grids and a date-based Daily Challenge.

![Word Hunt logo](./assets/images/word-hunt-logo.png)

## Features

- **Campaign:** unlock a growing sequence of levels, with larger grids and
  more difficult word directions as play progresses.
- **Unlimited:** start a fresh puzzle at 5x5 through 10x10.
- **Daily Challenge:** play one stable, date-keyed 12x12 puzzle each day with
  hidden targets, completion history, streaks, and hint rewards.
- **Scoring and records:** earn up to three stars, track elapsed time and
  score, and save the best campaign and Unlimited records.
- **Hints:** spend hint charges to peek at a target or reveal a found word.
- **Themes:** choose Light, Dark, or follow the system appearance.
- **Feedback:** toggle sound effects, music, and vibration independently.
- **Persistent progress:** campaign unlocks, records, Daily progress, hints,
  settings, and Unlimited mode totals are saved locally.
- **Accessible controls:** native back/restart controls, progress labels,
  button states, switch labels, and reduced-motion-aware animation.

## Game modes

### Campaign

Campaign levels begin as 5x5 puzzles and increase through grids up to 10x10.
Each world shows 30 level tiles. Completing a level unlocks the next level;
completion records remain available on the Level Select screen.

The campaign becomes harder in stages:

| Levels | Grid | Direction changes |
|---|---|---|
| 1-10 | 5x5 | Horizontal and vertical |
| 11-15 | 6x6 | Diagonal words are added |
| 16-20 | 6x6 | Both diagonal directions and some backwards words are added |
| 21-30 | 7x7 | Four directions with increasing difficulty |
| 31-45 | 8x8 | Larger grids and more words |
| 46-60 | 9x9 | Larger grids and higher reverse-word frequency |
| 61+ | 10x10 | Largest campaign grids |

### Unlimited

Unlimited mode offers every grid size from 5x5 to 10x10. Each puzzle uses a
random theme and avoids recently used packs. The Unlimited screen shows solved
puzzles and the best time recorded for each grid size.

### Daily Challenge

The Daily Challenge is deterministic for its calendar date. It always uses a
12x12 board, a daily-themed vocabulary pack, and 11-13 hidden target words.
Restarting the puzzle does not change that day's puzzle.

Daily progress resumes between sessions. The completion history and streak are
saved for up to 60 entries. Completing the first time for a date grants hint
charges; streak milestones at 7 and 30 days grant an additional charge.

## Rules

1. Trace a straight line through adjacent letters to select a word.
2. Words may run horizontally, vertically, or diagonally.
3. Find every listed word to complete a campaign or Unlimited puzzle.
4. In the Daily Challenge, targets are hidden. Found words appear as chips while
   the remaining targets stay secret.
5. Selections may run forwards or backwards when allowed by the puzzle.
6. Complete the board within the active timer. The timer starts on the first
   board touch and pauses while the route is unfocused or the app is inactive.

## Scoring

The result overlay shows stars, elapsed time, score, and whether a personal
record was improved.

- **3 stars:** no hints used and completion within the mode's par time.
- **2 stars:** no more than one hint used and completion within twice par time.
- **1 star:** all other completed puzzles.

The score is based on target word lengths, remaining speed bonus, hint
penalties, and a Daily Challenge completion bonus. Campaign and Unlimited best
records retain the best stars, fastest time, and highest score independently.

## Hints

Hint charges start at 3 and are capped at 9.

- **Peek:** costs 1 charge and pulses the first letter of a random unfound word.
- **Reveal:** costs 2 charges and marks a random unfound word through the normal
  found-word path.

The first three-star campaign completion for a level awards 1 hint charge. The
first Daily Challenge completion awards 1 charge, with a bonus at streak
milestones of 7 and 30.

## Theme and visual design

Word Hunt uses a compact, handheld-device-inspired presentation:

- The NDS12 display font gives the interface a small-screen, pixel-aware look.
- Solid blue route headers and framed white or dark panels create clear content
  hierarchy.
- A repeating, gently looping SVG texture sits behind every route.
- Light mode uses bright neutral panels and cyan, blue, coral, gold, and green
  accents.
- Dark mode uses charcoal surfaces, high-contrast text, and the same accent
  palette.
- Found words use rotating pink, gold, violet, green, orange, and blue markers.
- Buttons, tiles, and toggles provide compact press and confirmation feedback.
- Sound, haptics, and the ambient motion layer respect user preferences and
  reduced-motion behavior.

The app shell presents a portrait device frame on wider screens and maintains a
maximum content width of 430 px.

## App structure

| Area | Purpose |
|---|---|
| `src/app/` | Expo Router routes for Home, Campaign, Unlimited, Daily, Gameplay, and Settings |
| `src/components/` | Shared UI, board, logo, headers, textures, hints, and completion overlay |
| `src/game/` | Puzzle generation, tiers, word packs, Daily rules, hints, and scoring |
| `src/state/` | Progress context and backward-compatible AsyncStorage persistence |
| `src/audio/` | Sound lifecycle, effects, music, and preference integration |
| `src/theme.ts` | Shared light/dark and found-word marker colors |
| `assets/` | Fonts, images, textures, icon assets, and sound files |

## Requirements

- Node.js and npm
- Expo CLI through `npx expo`
- An Expo-compatible iOS, Android, or web environment

## Run locally

```bash
npm install
npx expo start
npx expo start --web
```

For direct Android development:

```bash
npx expo run:android
```

## Development checks

```bash
npx expo lint
npx tsc --noEmit
npm run test:scoring
npm run test:word-packs
```

Static web and Android exports:

```bash
npx expo export --platform web
npx expo export --platform android
```

## Progress storage

Progress is stored through AsyncStorage under `wordhunt:v1`. The saved data
includes:

- Highest unlocked campaign level
- Campaign best stars, time, and score
- Unlimited solved counts and best records
- Daily in-progress state and 60-entry history
- Daily streak and hint rewards
- Hint charge balance
- Light/Dark/System appearance
- Sound, music, and vibration preferences

Resetting progress restores puzzle progress and hint balances while preserving
the selected settings.

## Documentation and credits

- [v0.5 release notes](./RELEASE_NOTES.md)
- [Project and design guide](./WORD_HUNT_DESIGN.md)
- [Figma port checklist](./FIGMA_PORTING_CHECKLIST.md)
- [NativeWind setup summary](./NATIVEWIND_SETUP_SUMMARY.md)
- [Asset and sound credits](./CREDITS.md)
