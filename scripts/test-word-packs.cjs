const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { mkdtempSync, rmSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { performance } = require('node:perf_hooks');

const root = path.resolve(__dirname, '..');
const output = mkdtempSync(path.join(os.tmpdir(), 'word-hunt-packs-'));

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
      'src/game/daily.ts',
      'src/game/dailyValidation.ts',
      'src/game/generatePuzzle.ts',
      'src/game/tiers.ts',
      'src/game/wordPacks.ts',
    ],
    { cwd: root, stdio: 'inherit' }
  );

  const { dailyPuzzle, DAILY_PACKS } = require(path.join(output, 'daily.js'));
  const { findPackWordsInGrid, countOccurrences } = require(path.join(output, 'dailyValidation.js'));
  const { generatePuzzle, levelPuzzle, mulberry32 } = require(path.join(output, 'generatePuzzle.js'));
  const { TIERS } = require(path.join(output, 'tiers.js'));
  const { ALL_WORD_PACKS, NEW_WORD_PACKS, UNLIMITED_WORD_PACKS, WORD_PACKS } =
    require(path.join(output, 'wordPacks.js'));

  const violations = [];
  for (const pack of ALL_WORD_PACKS) {
    if (pack.words.length < 40) violations.push(`${pack.id}: has ${pack.words.length} words; needs at least 40`);
    const seen = new Set();
    for (const word of pack.words) {
      if (!/^[A-Z]{3,10}$/.test(word)) violations.push(`${pack.id}: invalid word "${word}"`);
      if (seen.has(word)) violations.push(`${pack.id}: duplicate word "${word}"`);
      seen.add(word);
    }
    const shortWords = pack.words.filter((word) => word.length <= 5).length;
    const middleWords = pack.words.filter((word) => word.length >= 6 && word.length <= 8).length;
    const longWords = pack.words.filter((word) => word.length >= 9).length;
    if (shortWords < 4 || middleWords === 0 || longWords === 0) {
      violations.push(
        `${pack.id}: needs at least four 3-5-letter words and words in the 6-8 and 9-10 ranges`
      );
    }
    for (let left = 0; left < pack.words.length; left++) {
      for (let right = 0; right < pack.words.length; right++) {
        if (left !== right && pack.words[right].includes(pack.words[left])) {
          violations.push(`${pack.id}: "${pack.words[left]}" is contained in "${pack.words[right]}"`);
        }
      }
    }
  }

  const newPackViolations = violations.filter((violation) =>
    NEW_WORD_PACKS.some((pack) => violation.startsWith(`${pack.id}:`))
  );
  assert.deepEqual(newPackViolations, [], 'New word packs must satisfy every pack rule');
  assert.deepEqual(UNLIMITED_WORD_PACKS.map((pack) => pack.id), ALL_WORD_PACKS.map((pack) => pack.id));
  assert.deepEqual(WORD_PACKS.map((pack) => pack.id), ['animals', 'food', 'space', 'nature', 'sports', 'home']);
  assert.ok(DAILY_PACKS.every((pack) => pack.words.length >= 40));

  const campaignHashes = [
    '41c21ec4c661faa6a3de2fba77371fb27aaeb74eebcaf8493742be9a7eff71af',
    '0d9b77f635d24eac880d9388b951ae8826774843dc37af554934340b23cf6134',
    'd59493f171c13de2038604fba2aaeaf31e4715e0986a25f4ba7a00bd94ac79c6',
    '46526b966b89354e2e81540f6577f2a6fcde4ee1c5a8ff6a9219f25fb5ca1589',
    'e1572f2b763fc71d74b86644b61c958aab12b9442c2b3880c273e9edb3b9134b',
    'c831a1e228166ba0ce584739c54d99ea04a23f233ce90fcfa2fcf875b8b05c3a',
    'bcaaafc93e011a1a6e2269643f77af8b1bf781574661fdd0ce336b3a2d2669cf',
    '3cbef1eccc25995819a5a3c53a24a5cbed24a87db1ef9aa56b68fd843d39537d',
    'e28bdc27afaffd650e05bdc7f1040b0cff1f29bb62d8f922e4ec149a3a8697b0',
    '8e0145ee8b67d214e52806214b71e43babf5f112dc7a6fd4f7098f8c28af2989',
    '95850c11161e648bf84c4138555d73d5d2b4b230eec5228d717538d6252c48a4',
    'a7942b9762f62e72ab28f4e61b1948bb8e77c53f6d1ef0946cb1f540429a16cb',
    'f98b8932660b865e8146691b8f7a9282fbf64a56420b390bc7afd98e4c92f2b3',
    'c6a4df4237ec73a04407f9212428e40c211967cecef6865fa544619258604d2e',
    '73c1fccc65f30aea51027c191ee9ce210fcc5cc6c4d1e875d99fbe0ed7f0b46f',
    'e64775d22c7bb0428f3d6f8944c7ceedade09cae1314f6aaabb0bebbaf042863',
    'e008a5b75888bb6e371016930388dc1f072887e2801c64bb0cd473a85370fdea',
    '9ca726f9c3a836aeb1caffcad9254e105e33e7f4be8e3ee13e09d04d2a0a03ca',
    'cddeebe665481cbfed961cfae751cfcd4c25078d947d6c4488f79d280c99f92a',
    '5cf8c8493561104339981909192537ac66583babb895b480eebc5549a2fa3f60',
  ];
  for (let level = 1; level <= campaignHashes.length; level++) {
    const hash = createHash('sha256').update(JSON.stringify(levelPuzzle(level))).digest('hex');
    assert.equal(hash, campaignHashes[level - 1], `Campaign level ${level} remains unchanged`);
  }

  const seed = mulberry32(0x5eed1234);
  const generationFailures = [];
  for (const pack of NEW_WORD_PACKS) {
    for (const size of [5, 10]) {
      const baseTier = TIERS[size];
      const maximumWordCount = baseTier.wordCount[1];
      const tier = { ...baseTier, wordCount: [maximumWordCount, maximumWordCount] };
      const failuresBefore = generationFailures.length;
      for (let sample = 0; sample < 200; sample++) {
        const randomSeed = Math.floor(seed() * 0x7fffffff);
        try {
          const puzzle = generatePuzzle(tier, pack, randomSeed);
          if (puzzle.packId !== pack.id || puzzle.words.length !== maximumWordCount) {
            generationFailures.push(
              `${pack.id} ${size}x${size}: expected ${maximumWordCount}, got ${puzzle.words.length} (seed ${randomSeed})`
            );
          }
        } catch (error) {
          generationFailures.push(
            `${pack.id} ${size}x${size}: generation threw for seed ${randomSeed}: ${error.message}`
          );
        }
      }
      const failures = generationFailures.length - failuresBefore;
      console.log(
        `${pack.id}: ${size}x${size} maximum ${maximumWordCount} words; ` +
          `${failures ? `${failures} failures` : '200 seeds passed'}`
      );
    }
  }

  const newPackIds = new Set(NEW_WORD_PACKS.map((pack) => pack.id));
  const seenDailyPackIds = new Set();
  let slowestDailyMs = 0;
  for (let day = 0; day < 365; day++) {
    const dateKey = new Date(Date.UTC(2025, 0, 1 + day)).toISOString().slice(0, 10);
    const started = performance.now();
    const puzzle = dailyPuzzle(dateKey);
    slowestDailyMs = Math.max(slowestDailyMs, performance.now() - started);
    const pack = DAILY_PACKS.find((item) => item.id === puzzle.packId);
    assert.ok(pack, `Daily pack exists for ${dateKey}`);
    assert.ok(ALL_WORD_PACKS.some((item) => item.id === pack.id));
    assert.ok(puzzle.words.every(({ word }) => countOccurrences(puzzle.grid, word) === 1));
    assert.deepEqual(
      findPackWordsInGrid(puzzle.grid, pack, puzzle.words.map(({ word }) => word)),
      [],
      `No non-target ${pack.name} words appear on ${dateKey}`
    );
    seenDailyPackIds.add(pack.id);
  }
  for (const pack of NEW_WORD_PACKS) {
    assert.ok(seenDailyPackIds.has(pack.id), `Daily rotation includes ${pack.name}`);
  }
  console.log(`Daily generation passed 365 dates; slowest ${slowestDailyMs.toFixed(2)}ms`);

  if (generationFailures.length > 0) {
    console.error('Maximum-word generation failures:');
    for (const failure of generationFailures) console.error(`- ${failure}`);
    process.exitCode = 1;
  }

  if (violations.length > 0) {
    console.error('Word-pack validation failed:');
    for (const violation of violations) console.error(`- ${violation}`);
    process.exitCode = 1;
  } else {
    console.log('All word packs satisfy the validation rules');
  }
} finally {
  rmSync(output, { recursive: true, force: true });
}
