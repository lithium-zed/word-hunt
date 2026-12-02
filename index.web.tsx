// Web entry point. Skia on web needs its CanvasKit (WebAssembly) file loaded
// BEFORE any screen that imports Skia is evaluated, so the router is imported only after.
import '@expo/metro-runtime';
import { renderRootComponent } from 'expo-router/build/renderRootComponent';
import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';

LoadSkiaWeb({ locateFile: () => '/canvaskit.wasm' }).then(async () => {
  const { App } = await import('expo-router/build/qualified-entry');
  renderRootComponent(App);
});
