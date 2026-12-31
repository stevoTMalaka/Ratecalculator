// ABOUTME: Tests the DOM-free game logic embedded in ratecalculator.html.
// ABOUTME: Reads the logic script out of the HTML file, so the delivered code itself is tested.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'ratecalculator.html'), 'utf8');
const source = html.match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const L = new Function(`${source}\nreturn RateLogic;`)();

function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const lowest = () => 0;
const highest = () => 1 - Number.EPSILON;
const sequence = (...values) => () => values.shift();

const solve = (actualLevel, exitLevel, secondsToXpt) => L.calculateSolution({ actualLevel, exitLevel, secondsToXpt });

test('calculates the documented example', () => {
  assert.deepEqual(solve(168, 130, 402), { levels: 4, minutes: 5, exactRate: 0.8, rate: 8 });
});

test('calculates the second stored Excel example', () => {
  assert.deepEqual(solve(200, 260, 402), { levels: 6, minutes: 5, exactRate: 1.2, rate: 12 });
});

test('keeps exact multiples of 10 levels', () => {
  assert.equal(solve(160, 130, 402).levels, 3);
});

test('rounds the level change up', () => {
  assert.equal(solve(161, 130, 402).levels, 4);
});

test('rounds just above an available rate up', () => {
  assert.equal(solve(200, 261, 402).rate, 15);
});

test('counts 07:59 as 7 minutes before the buffer', () => {
  assert.equal(solve(200, 260, 479).minutes, 6);
});

test('counts 08:00 as 8 minutes before the buffer', () => {
  assert.equal(solve(200, 260, 480).minutes, 7);
});

test('gives the lowest rate at its boundary', () => {
  assert.equal(solve(200, 250, 660).rate, 5);
  assert.equal(solve(200, 251, 660).rate, 8);
});

test('reaches the highest rates', () => {
  assert.equal(solve(155, 330, 479).rate, 30);
  assert.equal(solve(170, 330, 402).rate, 35);
});

test('rounds the cleared level to the nearest 10', () => {
  assert.equal(L.clearedLevelFor(155, -30), 130);
  assert.equal(L.clearedLevelFor(169, -25), 140);
  assert.equal(L.clearedLevelFor(245, 30), 280);
  assert.equal(L.clearedLevelFor(229, 30), 260);
});

test('uses the five offsets', () => {
  assert.deepEqual(L.CLEARED_LEVEL_OFFSETS, [-25, -30, -30, 25, 30]);
});

test('generates the lowest figures', () => {
  assert.deepEqual(L.generateRound(lowest), {
    callsign: 'KLM100', actualLevel: 155, clearedLevel: 130, verticalSpeed: 11, exitLevel: 120, secondsToXpt: 402,
  });
});

test('generates the highest figures', () => {
  assert.deepEqual(L.generateRound(highest), {
    callsign: 'UAL999', actualLevel: 245, clearedLevel: 280, verticalSpeed: 17, exitLevel: 330, secondsToXpt: 660,
  });
});

test('replaces a time below 06:42', () => {
  assert.equal(L.drawSecondsToXpt(sequence(0, 0), 168, 130), 402);
  assert.equal(L.drawSecondsToXpt(sequence(0, highest()), 168, 130), 660);
});

test('caps a time above 11:00', () => {
  assert.equal(L.drawSecondsToXpt(sequence(0), 168, 330), 660);
});

test('keeps a time in range', () => {
  assert.equal(L.drawSecondsToXpt(sequence(highest()), 160, 330), 425);
});

test('points the arrow', () => {
  assert.equal(L.arrowFor({ actualLevel: 229, clearedLevel: 260 }), '↑');
  assert.equal(L.arrowFor({ actualLevel: 168, clearedLevel: 140 }), '↓');
});

test('calculates the distance', () => {
  assert.deepEqual([402, 495, 660].map(L.distanceFor), [49, 60, 80]);
});

test('formats rate and time', () => {
  assert.equal(L.formatRate(5), '05');
  assert.equal(L.formatRate(35), '35');
  assert.equal(L.formatTime(402), '06:42');
  assert.equal(L.formatTime(660), '11:00');
});

test('simulation keeps every range', () => {
  const rounds = 200000;
  const random = seededRandom(1);
  let shortest = 0;
  for (let i = 0; i < rounds; i += 1) {
    const round = L.generateRound(random);
    const { callsign, actualLevel, clearedLevel, verticalSpeed, exitLevel, secondsToXpt } = round;
    const context = JSON.stringify(round);
    const within = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
    assert.ok(within(actualLevel, 155, 245), context);
    assert.ok(within(verticalSpeed, 11, 17), context);
    assert.ok(within(secondsToXpt, 402, 660), context);
    assert.notEqual(clearedLevel, actualLevel, context);
    assert.equal(clearedLevel % 10, 0, context);
    assert.equal(exitLevel % 10, 0, context);
    assert.ok(clearedLevel < actualLevel
      ? within(exitLevel, 120, clearedLevel - 10)
      : within(exitLevel, clearedLevel + 10, 330), context);
    assert.match(callsign, /^(KLM|AFR|BAW|SWR|EDW|OAW|UAE|UAL)\d{3}$/);
    assert.ok([5, 8, 10, 12, 15, 20, 25, 30, 35].includes(L.calculateSolution(round).rate), context);
    if (secondsToXpt === 402) shortest += 1;
  }
  assert.ok(shortest / rounds < 0.02, `06:42 in ${shortest} of ${rounds} rounds`);
});

test('provides the example figures', () => {
  assert.deepEqual(L.EXAMPLE_ROUND, {
    callsign: 'AFR123', actualLevel: 229, clearedLevel: 260, verticalSpeed: 11, exitLevel: 300, secondsToXpt: 402,
  });
});

test('example shows arrow, distance and time of the slide', () => {
  assert.equal(L.arrowFor(L.EXAMPLE_ROUND), '↑');
  assert.equal(L.distanceFor(L.EXAMPLE_ROUND.secondsToXpt), 49);
  assert.equal(L.formatTime(L.EXAMPLE_ROUND.secondsToXpt), '06:42');
});

const startedGame = () => L.startSession(seededRandom(3), 1000);
const wrongRate = (game) => L.RATES.find((rate) => rate !== game.solution.rate);

test('shows the example before a session', () => {
  assert.deepEqual(L.createGame(), { phase: 'idle', round: L.EXAMPLE_ROUND, answers: [] });
});

test('starts a session', () => {
  const game = startedGame();
  assert.equal(game.phase, 'running');
  assert.equal(game.startedAt, 1000);
  assert.deepEqual(game.answers, []);
  assert.deepEqual(game.round, L.generateRound(seededRandom(3)));
  assert.deepEqual(game.solution, L.calculateSolution(game.round));
});

test('ignores a rate before the start', () => {
  const game = L.createGame();
  assert.equal(L.answerRound(game, 8, 5), game);
});

test('records a correct answer', () => {
  const game = startedGame();
  const answered = L.answerRound(game, game.solution.rate, 8500);
  assert.equal(answered.phase, 'answered');
  assert.deepEqual(answered.answers, [{ rate: game.solution.rate, correct: true, timeMs: 7500 }]);
});

test('records an incorrect answer', () => {
  const game = startedGame();
  const rate = wrongRate(game);
  const answered = L.answerRound(game, rate, 8500);
  assert.equal(answered.phase, 'answered');
  assert.deepEqual(answered.answers, [{ rate, correct: false, timeMs: 7500 }]);
});

test('ignores a second rate click', () => {
  const game = startedGame();
  const answered = L.answerRound(game, wrongRate(game), 8500);
  assert.equal(L.answerRound(answered, game.solution.rate, 9000), answered);
});

test('formats the time used', () => {
  assert.deepEqual([7499, 7500, 59600, 6000000].map(L.formatDuration), ['00:07', '00:08', '01:00', '100:00']);
});

test('shows the exact rate without trailing zeros', () => {
  assert.equal(L.formatExactRate(4 / 5), '0.8');
  assert.equal(L.formatExactRate(14 / 7), '2');
});

test('limits the exact rate to two decimals', () => {
  assert.equal(L.formatExactRate(4 / 7), '0.57');
});
