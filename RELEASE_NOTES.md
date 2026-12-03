# Word Hunt v0.5

Release date: 2026-12-04

## Overview

Word Hunt v0.5 is a complete, portrait-first word-search experience with three
ways to play: a progressive campaign, randomized Unlimited puzzles, and a
date-based Daily Challenge. It is available through the Expo app for iOS,
Android, and web.

## New and completed for v0.5

### Three game modes

- Campaign progression across unlocked level tiles.
- Unlimited grids from 5x5 through 10x10.
- Daily 12x12 puzzles with stable date-keyed themes and targets.
- Resume support for unfinished Daily Challenge runs.

### Campaign progression

- Deterministic seeded campaign puzzles.
- Grid growth from 5x5 to 10x10.
- Horizontal and vertical play, followed by diagonals and backwards words.
- Saved unlock state and per-level best stars, time, and score.

### Unlimited play

- 5x5, 6x6, 7x7, 8x8, 9x9, and 10x10 preset support.
- A fresh random theme for each puzzle.
- Recently used themes are rotated out of the next selection when possible.
- Solved counts and personal records per grid size.

### Daily Challenge

- One hidden-target puzzle per calendar date.
- 11-13 theme-based words on a 12x12 board.
- Strict puzzle validation for target and extra-pack-word collisions.
- Saved 60-entry completion history and resumable progress.
- Daily streak tracking and current streak display.

### Scoring and hints

- Active-play timer that pauses when play is interrupted.
- One-star, two-star, and three-star completion ratings.
- Word-length, speed, hint, and Daily bonuses.
- Persisted hint balance capped at 9 charges.
- Peek and Reveal hint actions.
- Hint rewards for three-star campaign records and Daily completions.
- Extra Daily rewards at 7-day and 30-day streak milestones.

### Theme and interface

- Light, Dark, and System appearance modes.
- NDS12 typography and a compact handheld-device-inspired interface.
- Animated repeating background texture with reduced-motion support.
- Framed presentation on wide screens.
- Solid route headers, accessible controls, progress bars, and completion
  overlays.
- Independent sound, music, and vibration settings.

### Persistence

- AsyncStorage-backed progress and preferences under `wordhunt:v1`.
- Backward-compatible saved-progress normalization.
- Progress reset that preserves settings.

### Platforms and tooling

- Expo SDK 58 with React Native 0.88 and TypeScript.
- Expo Router navigation.
- NativeWind and Tailwind styling.
- React Native Skia board rendering.
- Gesture Handler and Reanimated interactions.
- iOS, Android, and web support.

## Known release scope

This release includes the complete campaign, Unlimited, and Daily play flows,
but it is a pre-1.0 release: campaign content and difficulty values may continue
to evolve. The app stores local progress on the device or browser and does not
provide account synchronization.
