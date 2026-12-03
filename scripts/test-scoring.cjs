const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { mkdtempSync, rmSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');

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
    ],
    { cwd: root, stdio: 'inherit' }
  );

  const {
    calculateParSeconds,
    calculateScore,
    calculateStars,
  } = require(path.join(output, 'scoring.js'));
  const { addCharges, applyHintCost, canAfford, pickHintWord } = require(path.join(output, 'hints.js'));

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
  console.log('Scoring and hint tests passed');
} finally {
  rmSync(output, { recursive: true, force: true });
}
