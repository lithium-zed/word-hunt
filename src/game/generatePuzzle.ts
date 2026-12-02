import { TIERS, sizeForLevel, type Dir, type Tier } from './tiers';
import { WORD_PACKS, type WordPack } from './wordPacks';

export interface Cell { r: number; c: number }
export interface PlacedWord { word: string; start: Cell; end: Cell }
export interface Puzzle {
  size: number;
  grid: string[][];
  words: PlacedWord[];
  packId: string;
  theme: string;
  seed: number;
}

const VEC: Record<Dir, [number, number]> = {
  H: [0, 1],
  V: [1, 0],
  D: [1, 1],
  A: [1, -1],
};

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// ---------- Seeded random (same seed = same puzzle) ----------
export function mulberry32(a: number) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type Rng = () => number;
const randInt = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1));

function shuffle<T>(arr: T[], rng: Rng): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Generation ----------
function directionsFor(tier: Tier): [number, number][] {
  const v = tier.dirs.map((d) => VEC[d]);
  return tier.reversed ? [...v, ...v.map(([r, c]) => [-r, -c] as [number, number])] : v;
}

function pickWords(tier: Tier, pack: WordPack, rng: Rng): string[] {
  const pool = [...new Set(pack.words.map((w) => w.toUpperCase()))].filter(
    (w) => w.length >= tier.minLen && w.length <= Math.min(tier.maxLen, tier.size)
  );
  const count = randInt(rng, tier.wordCount[0], tier.wordCount[1]);
  return shuffle(pool, rng).slice(0, count);
}

function tryPlace(grid: string[][], word: string, dirs: [number, number][], rng: Rng): PlacedWord | null {
  const size = grid.length;
  for (let attempt = 0; attempt < 120; attempt++) {
    const [dr, dc] = dirs[Math.floor(rng() * dirs.length)];
    const r0 = randInt(rng, 0, size - 1);
    const c0 = randInt(rng, 0, size - 1);
    const r1 = r0 + dr * (word.length - 1);
    const c1 = c0 + dc * (word.length - 1);
    if (r1 < 0 || r1 >= size || c1 < 0 || c1 >= size) continue;

    let fits = true;
    for (let i = 0; i < word.length; i++) {
      const ch = grid[r0 + dr * i][c0 + dc * i];
      if (ch !== '' && ch !== word[i]) { fits = false; break; }
    }
    if (!fits) continue;

    for (let i = 0; i < word.length; i++) grid[r0 + dr * i][c0 + dc * i] = word[i];
    return { word, start: { r: r0, c: c0 }, end: { r: r1, c: c1 } };
  }
  return null;
}

export function generatePuzzle(
  tier: Tier,
  pack: WordPack,
  seed: number = Math.floor(Math.random() * 2 ** 31)
): Puzzle {
  const { size } = tier;
  const rng = mulberry32(seed);
  const dirs = directionsFor(tier);

  for (let round = 0; round < 50; round++) {
    const grid = Array.from({ length: size }, () => Array<string>(size).fill(''));
    const target = pickWords(tier, pack, rng).sort((a, b) => b.length - a.length); // longest first
    const words: PlacedWord[] = [];
    for (const w of target) {
      const placed = tryPlace(grid, w, dirs, rng);
      if (placed) words.push(placed);
    }
    if (words.length >= Math.min(tier.wordCount[0], target.length) && words.length > 0) {
      for (let r = 0; r < size; r++)
        for (let c = 0; c < size; c++)
          if (grid[r][c] === '') grid[r][c] = ALPHABET[randInt(rng, 0, 25)];
      return { size, grid, words, packId: pack.id, theme: pack.name, seed };
    }
  }
  throw new Error(`Could not build a ${size}x${size} puzzle from pack "${pack.id}"`);
}

// ---------- Campaign: fixed seed per level ----------
export function levelPuzzle(level: number, packs: WordPack[] = WORD_PACKS): Puzzle {
  const pack = packs[(level - 1) % packs.length];
  const tier = TIERS[sizeForLevel(level)];
  return generatePuzzle(tier, pack, level * 7919);
}

// ---------- Unlimited: random pack, avoids recent ones ----------
// Keep `recentPackIds` in state and push the returned puzzle.packId onto it.
export function unlimitedPuzzle(
  size: number,
  recentPackIds: string[] = [],
  packs: WordPack[] = WORD_PACKS
): Puzzle {
  const avoid = recentPackIds.slice(-Math.min(2, packs.length - 1));
  const choices = packs.filter((p) => !avoid.includes(p.id));
  const pool = choices.length ? choices : packs;
  const pack = pool[Math.floor(Math.random() * pool.length)];
  const tier = TIERS[size];
  if (!tier) throw new Error(`No tier for grid size ${size}`);
  return generatePuzzle(tier, pack);
}

// ---------- Swipe helpers ----------
// Cells in a straight line from a to b, or null if not H/V/diagonal.
export function lineCells(a: Cell, b: Cell): Cell[] | null {
  const dr = b.r - a.r;
  const dc = b.c - a.c;
  const steps = Math.max(Math.abs(dr), Math.abs(dc));
  if (steps === 0) return [a];
  if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return null;
  const sr = Math.sign(dr);
  const sc = Math.sign(dc);
  return Array.from({ length: steps + 1 }, (_, i) => ({ r: a.r + sr * i, c: a.c + sc * i }));
}

// Returns the matched word if the swipe from a→b spells one (either direction).
export function matchSelection(p: Puzzle, a: Cell, b: Cell): PlacedWord | null {
  const cells = lineCells(a, b);
  if (!cells) return null;
  const text = cells.map(({ r, c }) => p.grid[r][c]).join('');
  const rev = [...text].reverse().join('');
  return p.words.find((w) => w.word === text || w.word === rev) ?? null;
}
