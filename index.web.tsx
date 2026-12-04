// Web entry point. Skia on web needs its CanvasKit (WebAssembly) file loaded
// BEFORE any screen that imports Skia is evaluated, so the router is imported only after.
import '@expo/metro-runtime';
import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { renderRootComponent } from 'expo-router/build/renderRootComponent';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

LoadSkiaWeb({ locateFile: () => '/canvaskit.wasm' }).then(async () => {
  const { App } = await import('expo-router/build/qualified-entry');
  renderRootComponent(App);
});
