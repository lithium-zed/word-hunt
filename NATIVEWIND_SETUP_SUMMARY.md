# NativeWind Setup Summary

## What changed

- Installed `nativewind@4.2.7` and Tailwind CSS 3 (`tailwindcss@^3.4.19`).
- Added the NativeWind Babel preset in `babel.config.js`.
- Added `metro.config.js` with NativeWind's Metro integration and `global.css` as input.
- Added `tailwind.config.js` with the app's root entry files and `src/` files as content sources.
- Set Tailwind `darkMode: 'class'` to avoid a NativeWind v4 web runtime error when its stylesheet initializes.
- Imported `global.css` from `src/app/_layout.tsx`, the Expo Router root layout.
- Added `nativewind-env.d.ts` and included it in `tsconfig.json`.
- Updated `package.json` and `package-lock.json`. The project already had compatible direct dependencies for Reanimated and Safe Area Context, and web was already configured to use Metro.

## Version choice

The project uses Expo SDK 58. NativeWind v4.2.7 was selected as the stable release. NativeWind v5 uses Tailwind CSS 4 but is currently a pre-release, so it was not chosen.

## Verification

- `npx expo lint` — passed.
- `npx tsc --noEmit` — passed.
- `npx expo export --platform web` — passed.
- `npx expo export --platform android --output-dir /tmp/word-hunt-nativewind-android-export` — passed.
- `git diff --check` — passed.
- After setting class-based dark mode, the web export passed and the localhost page reloaded without the Expo error overlay.

## Follow-up runtime issue

The initial localhost error was `Cannot manually set color scheme, as dark mode is type 'media'`. The generated CSS had `--css-interop-darkMode:media`, which caused `react-native-css-interop` to throw during web initialization. Setting `darkMode: 'class'` in `tailwind.config.js` changes the generated flag and resolves the runtime error. The app currently has no NativeWind `dark:` utilities, so this does not change its existing screen appearance.

A later TypeScript check reported unresolved imports/types in `@figma_make_ref` Vite files. That path was not present when inspected; investigate separately if the errors persist.

## Notes

NativeWind enables Tailwind-style classes for React Native components; it does not automatically make the app match a Figma design. The design still needs to be translated into supported utility classes, and web-specific CSS from a Vite project may need adaptation for native platforms.
