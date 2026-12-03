# Word Hunt

A word search game built with Expo, React Native, and TypeScript.

The interface uses a Nintendo DS-inspired handheld shell, with Light, Dark, and
System appearance options. The NDS12 font package and its license are included
in `assets/fonts/nds12/`; see [CREDITS.md](./CREDITS.md) before redistribution.

## Run the app

Install dependencies and start Expo:

```bash
npm install
npx expo start
```

Screens are in `src/app/`, shared UI is in `src/components/`, and puzzle
generation and matching are in `src/game/`.
