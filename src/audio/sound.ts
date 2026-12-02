import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { Platform } from 'react-native';

// All sounds are original synthesized files made by tools/generate_sounds.py.
const SFX_SOURCES = {
  tap: require('../../assets/audio/tap.wav'),
  confirm: require('../../assets/audio/confirm.wav'),
  back: require('../../assets/audio/back.wav'),
  toggleOn: require('../../assets/audio/toggleOn.wav'),
  toggleOff: require('../../assets/audio/toggleOff.wav'),
  locked: require('../../assets/audio/locked.wav'),
  miss: require('../../assets/audio/miss.wav'),
  complete: require('../../assets/audio/complete.wav'),
  // One note per letter while swiping (a rising pentatonic scale).
  tick0: require('../../assets/audio/tick0.wav'),
  tick1: require('../../assets/audio/tick1.wav'),
  tick2: require('../../assets/audio/tick2.wav'),
  tick3: require('../../assets/audio/tick3.wav'),
  tick4: require('../../assets/audio/tick4.wav'),
  tick5: require('../../assets/audio/tick5.wav'),
  tick6: require('../../assets/audio/tick6.wav'),
  tick7: require('../../assets/audio/tick7.wav'),
  tick8: require('../../assets/audio/tick8.wav'),
  tick9: require('../../assets/audio/tick9.wav'),
  // Word-found arpeggios, each one higher than the last within a puzzle.
  found0: require('../../assets/audio/found0.wav'),
  found1: require('../../assets/audio/found1.wav'),
  found2: require('../../assets/audio/found2.wav'),
  found3: require('../../assets/audio/found3.wav'),
  found4: require('../../assets/audio/found4.wav'),
} as const;

const MUSIC_SOURCE = require('../../assets/audio/music.wav');

export type SfxName = keyof typeof SFX_SOURCES;

const SFX_VOLUME = 0.8;
const MUSIC_VOLUME = 0.35;
const MUSIC_DUCKED_VOLUME = 0.1;

// Keep only a handful of players alive. On Android every player holds a native media
// player, so creating ~25 at startup can silently fail. Players are made on first use and
// the least recently used one is released when the cap is reached.
const MAX_SFX_PLAYERS = 16;
const PRELOAD: SfxName[] = [
  'tick0',
  'tick1',
  'tick2',
  'tick3',
  'tick4',
  'tick5',
  'tick6',
  'tick7',
  'tap',
  'confirm',
  'back',
  'found0',
  'found1',
  'found2',
  'found3',
  'found4',
];

const players = new Map<string, AudioPlayer>();
let music: AudioPlayer | null = null;
let initialized = false;

let sfxEnabled = true;
let musicWanted = false;
let unlocked = false; // browsers only allow audio after the first tap
let appActive = true;
let duckTimer: ReturnType<typeof setTimeout> | null = null;

// Errors used to be swallowed silently. They now show in the Metro terminal as "[sound] ...".
const log = (...args: unknown[]) => console.warn('[sound]', ...args);
let statusLogsLeft = __DEV__ ? 4 : 0; // dev only: print the state of the first few plays

function evictIdlePlayer(excludeName: string): boolean {
  for (const [name, player] of players) {
    if (name === excludeName || player.playing) continue;
    players.delete(name);
    try {
      player.remove();
    } catch (e) {
      log('could not release', name, e);
    }
    return true;
  }
  return false;
}

function statusOf(p: AudioPlayer) {
  return { isLoaded: p.isLoaded, playing: p.playing, volume: p.volume, muted: p.muted, duration: p.duration };
}

function getPlayer(name: SfxName): AudioPlayer | null {
  const existing = players.get(name);
  if (existing) {
    players.delete(name); // move to the end = most recently used
    players.set(name, existing);
    return existing;
  }
  try {
    const p = createAudioPlayer(SFX_SOURCES[name]);
    p.volume = SFX_VOLUME;
    players.set(name, p);
    let evicted = true;
    while (players.size > MAX_SFX_PLAYERS && evicted) {
      evicted = evictIdlePlayer(name);
    }
    if (players.size > MAX_SFX_PLAYERS) {
      log('SFX player cap exceeded while all cached players are active');
    }
    return p;
  } catch (e) {
    log('could not create player for', name, e);
    return null;
  }
}

export function initAudio() {
  if (initialized) return;
  initialized = true;
  if (Platform.OS === 'ios') {
    // Respect the iPhone silent switch, and don't stop the user's own music app.
    setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch((e) =>
      log('setAudioModeAsync failed', e)
    );
  }
  PRELOAD.forEach((name) => getPlayer(name));
  log('ready on', Platform.OS, '- preloaded', players.size, 'players');
}

export function playSfx(name: SfxName) {
  if (!sfxEnabled) return;
  const p = getPlayer(name);
  if (!p) return;
  try {
    Promise.resolve(p.seekTo(0)).catch((e) => log('seek failed', name, e)); // rewind before replaying
    p.play();
  } catch (e) {
    log('play failed', name, e);
  }
  if (statusLogsLeft > 0) {
    statusLogsLeft--;
    setTimeout(() => log('status after', name, statusOf(p)), 300);
  }
  if (name === 'complete') duckMusic(2300);
}

// Swipe: note = how many letters are selected (1 letter = lowest note).
export function playTick(selectedLength: number) {
  const i = Math.max(0, Math.min(9, selectedLength - 1));
  playSfx(`tick${i}` as SfxName);
}

// Found a word: pass how many words are already found this puzzle (0 = first word).
export function playFound(alreadyFound: number) {
  const i = Math.max(0, Math.min(4, alreadyFound));
  playSfx(`found${i}` as SfxName);
}

// ---------------------------------------------------------------- music
function syncMusic() {
  const shouldPlay = musicWanted && unlocked && appActive;
  try {
    if (shouldPlay) {
      if (!music) {
        music = createAudioPlayer(MUSIC_SOURCE);
        music.loop = true;
        music.volume = MUSIC_VOLUME;
        const m = music;
        if (__DEV__) setTimeout(() => log('music status', statusOf(m)), 1500);
      }
      music.play();
    } else if (music) {
      music.pause();
    }
  } catch (e) {
    log('music failed', e);
  }
}

function duckMusic(ms: number) {
  if (!music) return;
  try {
    music.volume = MUSIC_DUCKED_VOLUME;
    if (duckTimer) clearTimeout(duckTimer);
    duckTimer = setTimeout(() => {
      if (music) music.volume = MUSIC_VOLUME;
    }, ms);
  } catch (e) {
    log('could not duck music', e);
  }
}

export function setSfxEnabled(on: boolean) {
  sfxEnabled = on;
}

export function setMusicEnabled(on: boolean) {
  musicWanted = on;
  syncMusic();
}

export function unlockAudio() {
  unlocked = true;
  syncMusic();
}

export function setAppActive(active: boolean) {
  appActive = active;
  syncMusic();
}
