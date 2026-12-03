const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { mkdtempSync, rmSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { performance } = require('node:perf_hooks');

const root = path.resolve(__dirname, '..');
const output = mkdtempSync(path.join(os.tmpdir(), 'word-hunt-scoring-'));

try {
  execFileSync(
    process.execPath,
    [
      path.join(root, 'node_modules/typescript/bin/tsc'),
      '--ignoreConfig',
      '--strict',
      '--target',
      'ES2020',
      '--module',
      'commonjs',
      '--moduleResolution',
      'node10',
      '--ignoreDeprecations',
      '6.0',
      '--skipLibCheck',
      '--outDir',
      output,
      'src/game/scoring.ts',
      'src/game/hints.ts',
      'src/game/daily.ts',
      'src/game/dailyValidation.ts',
      'src/game/boardLayout.ts',
    ],
    { cwd: root, stdio: 'inherit' }
  );

  const {
    calculateParSeconds,
    calculateScore,
    calculateStars,
  } = require(path.join(output, 'scoring.js'));
  const { addCharges, applyHintCost, canAfford, pickHintWord } = require(path.join(output, 'hints.js'));
  const {
    DAILY_PACKS,
    EXCLUDED_DAILY_PACKS,
    dailyPuzzle,
    dailyThemeForDate,
    getDateKey,
    hashDateKey,
    normalizeDailyProgress,
    restoreDailyFoundWords,
    updateStreak,
    visibleStreak,
  } = require(path.join(output, 'daily.js'));
  const { countOccurrences, findPackWordsInGrid } = require(path.join(output, 'dailyValidation.js'));
  const { boardSizeForViewport, cellSizeForBoard } = require(path.join(output, 'boardLayout.js'));
  const { GRID_SIZES } = require(path.join(output, 'tiers.js'));
  const { NEW_WORD_PACKS } = require(path.join(output, 'wordPacks.js'));

  for (const [size, secondsPerWord] of [[5, 10], [6, 10], [7, 14], [8, 14], [9, 18], [10, 18]]) {
    assert.equal(calculateParSeconds(4, size), 4 * secondsPerWord);
  }
  assert.equal(calculateParSeconds(4, 12, 'daily'), 100);

  const parSeconds = 100;
  assert.equal(calculateStars(0, parSeconds * 1000, parSeconds), 3);
  assert.equal(calculateStars(0, parSeconds * 1000 + 1, parSeconds), 2);
  assert.equal(calculateStars(0, parSeconds * 2000, parSeconds), 2);
  assert.equal(calculateStars(0, parSeconds * 2000 + 1, parSeconds), 1);
  assert.equal(calculateStars(1, parSeconds * 1000, parSeconds), 2);
  assert.equal(calculateStars(1, parSeconds * 2000, parSeconds), 2);
  assert.equal(calculateStars(1, parSeconds * 2000 + 1, parSeconds), 1);
  for (const hints of [2, 3]) {
    assert.equal(calculateStars(hints, 0, parSeconds), 1);
  }

  const words = [{ word: 'CAT' }, { word: 'DOG' }];
  assert.equal(calculateScore(words, 10, 0, 100), 260 + 450);
  assert.equal(calculateScore(words, 1000, 100, 100), 0);
  assert.equal(calculateScore(words, 1000, 100, 100, true), 200);

  for (let balance = 0; balance <= 9; balance++) {
    for (const cost of [1, 2]) {
      const next = applyHintCost(balance, cost);
      assert.ok(next >= 0);
      assert.equal(next, balance >= cost ? balance - cost : balance);
    }
  }
  assert.equal(canAfford(1, 2), false);
  assert.equal(addCharges(8, 2), 9);
  assert.equal(addCharges(9, 3), 9);
  assert.equal(addCharges(2, 1), 3);

  const foundWords = ['OWL'];
  const unfound = ['CAT', 'DOG'];
  const picked = pickHintWord(unfound, () => 0.75);
  assert.equal(picked, 'DOG');
  assert.ok(!foundWords.includes(picked));
  assert.equal(pickHintWord([], () => 0), null);
  assert.ok(unfound.includes(pickHintWord(unfound, () => 0.25)));

  assert.equal(getDateKey(new Date(2025, 0, 2)), '2025-01-02');
  assert.equal(hashDateKey('2025-01-02'), hashDateKey('2025-01-02'));
  assert.ok(DAILY_PACKS.every((pack) => pack.words.length >= 40));
  console.log(
    `Daily packs excluded from rotation (<40 words): ${
      EXCLUDED_DAILY_PACKS.length ? EXCLUDED_DAILY_PACKS.map((pack) => pack.name).join(', ') : 'none'
    }`
  );

  const first = dailyPuzzle('2025-01-01');
  const repeated = dailyPuzzle('2025-01-01');
  assert.deepEqual(repeated.grid, first.grid);
  assert.deepEqual(repeated.words, first.words);

  let slowestMs = 0;
  let previousTheme = null;
  let reversedWords = 0;
  let placedWords = 0;
  const seenDailyPackIds = new Set();
  for (let day = 0; day < 365; day++) {
    const date = new Date(Date.UTC(2025, 0, 1 + day));
    const dateKey = date.toISOString().slice(0, 10);
    const started = performance.now();
    const puzzle = dailyPuzzle(dateKey);
    slowestMs = Math.max(slowestMs, performance.now() - started);
    const pack = DAILY_PACKS.find((item) => item.id === puzzle.packId);
    assert.ok(pack, `daily pack exists for ${dateKey}`);
    seenDailyPackIds.add(pack.id);
    assert.equal(puzzle.size, 12);
    assert.ok(puzzle.words.length >= 11 && puzzle.words.length <= 13);
    assert.equal(puzzle.theme, dailyThemeForDate(dateKey));
    assert.notEqual(puzzle.theme, previousTheme, `theme does not repeat on ${dateKey}`);
    previousTheme = puzzle.theme;
    for (const { start, end } of puzzle.words) {
      const direction = `${Math.sign(end.r - start.r)},${Math.sign(end.c - start.c)}`;
      if (!['0,1', '1,0', '1,1', '1,-1'].includes(direction)) reversedWords++;
      placedWords++;
    }
    assert.equal(puzzle.words.filter(({ word }) => word.length >= 9).length, 2);
    assert.equal(puzzle.words.filter(({ word }) => word.length >= 3 && word.length <= 5).length, 3);
    assert.equal(puzzle.words.filter(({ word }) => word.length >= 6 && word.length <= 8).length, puzzle.words.length - 5);
    for (const { word } of puzzle.words) {
      assert.match(word, /^[A-Z]{3,10}$/);
      assert.notEqual([...word].reverse().join(''), word);
      assert.equal(countOccurrences(puzzle.grid, word), 1, `${word} occurs once on ${dateKey}`);
    }
    for (let left = 0; left < puzzle.words.length; left++) {
      for (let right = left + 1; right < puzzle.words.length; right++) {
        const a = puzzle.words[left].word;
        const b = puzzle.words[right].word;
        assert.ok(!a.includes(b) && !b.includes(a), `${a} and ${b} are not substrings`);
      }
    }
    assert.deepEqual(findPackWordsInGrid(puzzle.grid, pack, puzzle.words.map((word) => word.word)), []);
  }
  const reverseRatio = reversedWords / placedWords;
  assert.ok(reverseRatio > 0.4 && reverseRatio < 0.6);
  for (const pack of NEW_WORD_PACKS) {
    assert.ok(seenDailyPackIds.has(pack.id), `Daily rotation includes ${pack.name}`);
  }
  console.log(
    `Daily generation passed for 365 dates; slowest ${slowestMs.toFixed(2)}ms; ` +
      `reversed ${Math.round(reverseRatio * 100)}%`
  );

  const initialStreak = {
    dailyStreak: 1,
    bestStreak: 4,
    lastDailyCompletedKey: '2024-01-30',
  };
  assert.deepEqual(updateStreak(initialStreak, '2024-01-31'), {
    dailyStreak: 2,
    bestStreak: 4,
    lastDailyCompletedKey: '2024-01-31',
  });
  assert.equal(updateStreak(initialStreak, '2024-02-01').dailyStreak, 1);
  assert.equal(
    updateStreak({ ...initialStreak, lastDailyCompletedKey: '2024-01-31' }, '2024-02-01')
      .dailyStreak,
    2
  );
  assert.equal(
    updateStreak({ ...initialStreak, lastDailyCompletedKey: '2024-12-31' }, '2025-01-01')
      .dailyStreak,
    2
  );
  const afterCompletion = updateStreak(initialStreak, '2024-01-31');
  assert.equal(updateStreak(afterCompletion, '2024-01-31'), afterCompletion);
  assert.equal(updateStreak(afterCompletion, '2024-01-29'), afterCompletion);
  assert.equal(visibleStreak(afterCompletion, '2024-02-01'), 2);
  assert.equal(visibleStreak(afterCompletion, '2024-02-02'), 0);

  const todayProgress = normalizeDailyProgress(
    {
      dateKey: '2025-01-01',
      foundWords: [first.words[0].word, first.words[0].word],
      elapsedMs: 1200,
      hintsUsed: 1,
    },
    '2025-01-01'
  );
  assert.deepEqual(todayProgress, {
    dateKey: '2025-01-01',
    foundWords: [first.words[0].word],
    elapsedMs: 1200,
    hintsUsed: 1,
  });
  assert.equal(
    normalizeDailyProgress({ dateKey: '2025-01-01', foundWords: [], elapsedMs: 0, hintsUsed: 0 }, '2025-01-02'),
    null
  );
  assert.equal(
    normalizeDailyProgress({ dateKey: '2025-01-01', foundWords: [], elapsedMs: 0, hintsUsed: 0 }, '2025-01-01'),
    null
  );
  assert.deepEqual(restoreDailyFoundWords(todayProgress, first), [first.words[0]]);
  const boardSize = boardSizeForViewport(390, 844);
  for (const gridSize of [5, 8, 10, 12]) {
    assert.ok(cellSizeForBoard(boardSize, gridSize) > 0);
  }
  assert.ok(cellSizeForBoard(boardSize, 12) >= 28);
  assert.ok(!GRID_SIZES.includes(12));
  console.log('Scoring, hints, Daily generation, streak, and resume tests passed');
} finally {
  rmSync(output, { recursive: true, force: true });
}
