import { TIERS, tierForLevel, type Dir, type Tier } from './tiers';
import { UNLIMITED_WORD_PACKS, WORD_PACKS, type WordPack } from './wordPacks';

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

type Vec = [number, number];
interface Pattern { vec: Vec; flip: boolean }

const VEC: Record<Dir, Vec> = {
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

// ---------- Word selection: a spread of lengths ----------
// Pass 1 takes one word of every available length (3, 4, 5, …) so lengths always vary.
// Pass 2 fills the rest at random, leaning towards shorter words so the grid stays solvable.
function pickWords(tier: Tier, pack: WordPack, rng: Rng): { picked: string[]; spares: string[] } {
  const maxLen = Math.min(tier.maxLen, tier.size);
  const pool = [...new Set(pack.words.map((w) => w.toUpperCase()))].filter(
    (w) => w.length >= tier.minLen && w.length <= maxLen
  );
  const count = randInt(rng, tier.wordCount[0], tier.wordCount[1]);

  const byLen = new Map<number, string[]>();
  for (const w of shuffle(pool, rng)) {
    const list = byLen.get(w.length) ?? [];
    list.push(w);
    byLen.set(w.length, list);
  }

  const picked: string[] = [];
  for (const len of shuffle([...byLen.keys()], rng)) {
    if (picked.length >= count) break;
    picked.push(byLen.get(len)!.pop()!);
  }

  const rest = [...byLen.values()].flat();
  while (picked.length < count && rest.length > 0) {
    const weights = rest.map((w) => 1 / w.length ** 1.6);
    let roll = rng() * weights.reduce((a, b) => a + b, 0);
    let idx = 0;
    while (idx < rest.length - 1 && roll > weights[idx]) { roll -= weights[idx]; idx++; }
    picked.push(rest.splice(idx, 1)[0]);
  }
  return { picked, spares: rest }; // spares replace a word that cannot be placed
}

// ---------- Direction balance ----------
// Gives every word its own direction so all directions are used equally (each block of
// words cycles through a shuffled list of the allowed directions), then marks about
// `reverseChance` of the words in each direction as backwards.
function assignPatterns(count: number, dirs: Vec[], reverseChance: number, rng: Rng): Pattern[] {
  const out: Pattern[] = [];
  let order: Vec[] = [];
  for (let i = 0; i < count; i++) {
    if (i % dirs.length === 0) order = shuffle(dirs, rng);
    out.push({ vec: order[i % dirs.length], flip: false });
  }
  const groups = new Map<string, number[]>();
  out.forEach((p, i) => {
    const key = p.vec.join(',');
    const list = groups.get(key) ?? [];
    list.push(i);
    groups.set(key, list);
  });
  for (const idxs of groups.values()) {
    const flips = Math.floor(idxs.length * reverseChance + rng());
    shuffle(idxs, rng).slice(0, flips).forEach((i) => { out[i].flip = true; });
  }
  return out;
}

// ---------- Placement ----------
// Tries one direction: picks a random start cell that fits inside the grid.
function tryDirection(
  grid: string[][],
  word: string,
  vec: Vec,
  flip: boolean,
  rng: Rng,
  attempts: number
): PlacedWord | null {
  const size = grid.length;
  const span = word.length - 1;
  const [dr, dc] = flip ? [-vec[0], -vec[1]] : vec;

  const rMin = dr < 0 ? span : 0;
  const rMax = dr > 0 ? size - 1 - span : size - 1;
  const cMin = dc < 0 ? span : 0;
  const cMax = dc > 0 ? size - 1 - span : size - 1;
  if (rMin > rMax || cMin > cMax) return null;

  for (let attempt = 0; attempt < attempts; attempt++) {
    const r0 = randInt(rng, rMin, rMax);
    const c0 = randInt(rng, cMin, cMax);

    let fits = true;
    for (let i = 0; i < word.length; i++) {
      const ch = grid[r0 + dr * i][c0 + dc * i];
      if (ch !== '' && ch !== word[i]) { fits = false; break; }
    }
    if (!fits) continue;

    for (let i = 0; i < word.length; i++) grid[r0 + dr * i][c0 + dc * i] = word[i];
    return { word, start: { r: r0, c: c0 }, end: { r: r0 + dr * span, c: c0 + dc * span } };
  }
  return null;
}

// Tries the word's assigned direction first. If that is blocked, falls back to the
// directions used least so far, so the overall mix stays even.
function placeWord(
  grid: string[][],
  word: string,
  pattern: Pattern,
  dirs: Vec[],
  usage: Map<string, number>,
  reverseChance: number,
  rng: Rng
): PlacedWord | null {
  const key = (v: Vec) => v.join(',');
  const first = tryDirection(grid, word, pattern.vec, pattern.flip, rng, 150);
  if (first) { usage.set(key(pattern.vec), (usage.get(key(pattern.vec)) ?? 0) + 1); return first; }

  const others = shuffle(dirs.filter((d) => key(d) !== key(pattern.vec)), rng).sort(
    (a, b) => (usage.get(key(a)) ?? 0) - (usage.get(key(b)) ?? 0)
  );
  for (const vec of others) {
    const placed = tryDirection(grid, word, vec, rng() < reverseChance, rng, 40);
    if (placed) { usage.set(key(vec), (usage.get(key(vec)) ?? 0) + 1); return placed; }
  }
  return null;
}

export function generatePuzzle(
  tier: Tier,
  pack: WordPack,
  seed: number = Math.floor(Math.random() * 2 ** 31)
): Puzzle {
  const size = tier.size;
  const rng = mulberry32(seed);
  const dirs = tier.dirs.map((d) => VEC[d]);

  for (let round = 0; round < 120; round++) {
    const grid = Array.from({ length: size }, () => Array<string>(size).fill(''));
    const { picked, spares } = pickWords(tier, pack, rng);
    const target = picked.sort((a, b) => b.length - a.length); // longest first
    const patterns = assignPatterns(target.length, dirs, tier.reverseChance, rng);
    const usage = new Map<string, number>();

    const isDiag = (pt: Pattern) => pt.vec[0] !== 0 && pt.vec[1] !== 0;
    const order = target
      .map((w, i) => i)
      .sort((a, b) => target[b].length - target[a].length || Number(isDiag(patterns[b])) - Number(isDiag(patterns[a])));

    const words: PlacedWord[] = [];
    order.forEach((i) => {
      const w = target[i];
      let placed = placeWord(grid, w, patterns[i], dirs, usage, tier.reverseChance, rng);
      if (!placed) {
        // Swap in up to 3 spare words of the same length.
        const swaps = spares.filter((x) => x.length === w.length).slice(0, 3);
        for (const alt of swaps) {
          placed = placeWord(grid, alt, patterns[i], dirs, usage, tier.reverseChance, rng);
          if (placed) { spares.splice(spares.indexOf(alt), 1); break; }
        }
      }
      if (placed) words.push(placed);
    });

    // Early rounds insist on every word; later rounds accept slightly fewer.
    const minWords = Math.min(tier.wordCount[0], target.length);
    const needed = round < 25 ? target.length : Math.max(1, minWords - (round >= 70 ? 1 : 0) - (round >= 100 ? 1 : 0));
    if (words.length >= needed) {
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
  return generatePuzzle(tierForLevel(level), pack, level * 7919);
}

// ---------- Unlimited: random pack, avoids recent ones ----------
// Keep `recentPackIds` in state and push the returned puzzle.packId onto it.
export function unlimitedPuzzle(
  size: number,
  recentPackIds: string[] = [],
  packs: WordPack[] = UNLIMITED_WORD_PACKS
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
