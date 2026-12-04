module.exports = {
  globDirectory: 'dist/',
  globPatterns: [
    '**/*.{html,js,css,wasm,ttf,wav,png,svg,json}'
  ],
  swDest: 'dist/sw.js',
  maximumFileSizeToCacheInBytes: 15000000,
  skipWaiting: true,
  clientsClaim: true,
};