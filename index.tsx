// Native entry point (Android/iOS). Same as expo-router/entry, but written out
// so the web build can use its own entry (index.web.tsx) that loads Skia first.
import '@expo/metro-runtime';
import { App } from 'expo-router/build/qualified-entry';
import { renderRootComponent } from 'expo-router/build/renderRootComponent';

renderRootComponent(App);
