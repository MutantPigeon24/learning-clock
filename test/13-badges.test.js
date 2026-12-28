// Badges (13-badges.feature): the prize rules, the badges themselves, and
// where the stars go on the quiz screen.

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { examples } from './support/gherkin-examples.js';
import { fakeStorage, brokenStorage } from './support/fake-storage.js';
import { BADGES, THEMES, RARITIES, badgeFiles, rarityOf } from '../src/badges.js';
import { STARS, addAnswer, prizeWaiting, openPrize, readPrizes, savePrizes, themeProgress } from '../src/prizes.js';

const KEY = 'learning-clock:badges';
const fresh = () => readPrizes(fakeStorage());
const root = new URL('../', import.meta.url);

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('Five right answers win a prize', () => {
  const rows = examples('13-badges.feature', 'Counting stars');
  assert.ok(rows.length > 0);
  for (const row of rows) {
    test(`${row.stars} stars and a ${row.answer} answer`, () => {
      const state = addAnswer({ ...fresh(), stars: Number(row.stars) }, row.answer === 'right');
      assert.equal(state.stars, Number(row.after));
      assert.equal(prizeWaiting(state), row.prize === 'waiting');
    });
  }

  test('stars, badges and a waiting prize are kept on the device', () => {
    const storage = fakeStorage();
    savePrizes(storage, { stars: STARS, counts: { [BADGES[0].id]: 2 }, repeats: 1 });
    const state = readPrizes(storage);
    assert.deepEqual(state, { stars: STARS, counts: { [BADGES[0].id]: 2 }, repeats: 1 });
    assert.ok(prizeWaiting(state));
  });

  test('opening the present adds one badge and starts the stars again', () => {
    const before = { ...fresh(), stars: STARS };
    const { state, badge, isNew, count } = openPrize(before, mulberry32(1));
    assert.equal(state.stars, 0);
    assert.deepEqual(state.counts, { [badge.id]: 1 });
    assert.equal(isNew, true);
    assert.equal(count, 1);
    assert.equal(before.stars, STARS, 'the old state is not changed');
  });

  test('no present can be opened before five stars', () => {
    assert.throws(() => openPrize({ ...fresh(), stars: 4 }));
  });

  test('a damaged store gives a safe start and keeps what makes sense', () => {
    const load = (text) => readPrizes(fakeStorage({ [KEY]: text }));
    for (const text of ['{', 'null', '7', '[]', '"x"']) assert.deepEqual(load(text), { stars: 0, counts: {}, repeats: 0 }, text);
    const id = BADGES[3].id;
    const state = load(JSON.stringify({ stars: 99, counts: { [id]: 3, [BADGES[4].id]: -2, [BADGES[5].id]: 1.5, ghost: 4, constructor: 1 }, repeats: 'x' }));
    assert.deepEqual(state, { stars: STARS, counts: { [id]: 3 }, repeats: 0 });
  });

  test('a blocked store never stops the game', () => {
    const state = readPrizes(brokenStorage);
    assert.equal(state.stars, 0);
    savePrizes(brokenStorage, state);
  });
});

describe('Some badges are rarer than others', () => {
  const rows = examples('13-badges.feature', 'Rarities');
  test('every rarity is in the table', () => {
    assert.deepEqual(rows.map((r) => r.rarity), RARITIES.map((r) => r.id));
    assert.equal(RARITIES.reduce((sum, r) => sum + r.chance, 0), 100);
  });
  for (const row of rows) {
    test(`${row.rarity}: ${row.count} in each theme, ${row.chance} in 100`, () => {
      for (const theme of THEMES) {
        assert.equal(BADGES.filter((b) => b.theme === theme.id && b.rarity === row.rarity).length, Number(row.count), theme.id);
      }
      assert.equal(RARITIES.find((r) => r.id === row.rarity).chance, Number(row.chance));
    });
  }

  test('100,000 prizes follow the chances, half from each theme', () => {
    const random = mulberry32(7);
    const all = Object.fromEntries(BADGES.map((b) => [b.id, 1]));
    const won = {};
    const themes = {};
    for (let i = 0; i < 100_000; i++) {
      const { badge } = openPrize({ stars: STARS, counts: all, repeats: 0 }, random);
      won[badge.rarity] = (won[badge.rarity] ?? 0) + 1;
      themes[badge.theme] = (themes[badge.theme] ?? 0) + 1;
    }
    for (const r of RARITIES) assert.ok(Math.abs(won[r.id] / 1000 - r.chance) < 1, `${r.id}: ${won[r.id] / 1000}`);
    for (const t of THEMES) assert.ok(Math.abs(themes[t.id] / 1000 - 100 / THEMES.length) < 1, t.id);
  });

  test('never three repeats in a row until every badge is found, then repeats go on', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const random = mulberry32(seed);
      let state = fresh();
      let repeats = 0;
      let prizes = 0;
      while (Object.keys(state.counts).length < BADGES.length) {
        const opened = openPrize({ ...state, stars: STARS }, random);
        repeats = opened.isNew ? 0 : repeats + 1;
        assert.ok(repeats <= 2, `seed ${seed}`);
        state = opened.state;
        prizes += 1;
      }
      assert.ok(prizes <= 3 * BADGES.length);
      for (let i = 0; i < 5; i++) state = openPrize({ ...state, stars: STARS }, random).state;
      assert.equal(Object.values(state.counts).reduce((a, b) => a + b), prizes + 5);
    }
  });

  test('a random number right at the top still gives a badge', () => {
    assert.ok(openPrize({ ...fresh(), stars: STARS }, () => 1 - Number.EPSILON / 2).badge);
    assert.ok(openPrize({ ...fresh(), stars: STARS }, () => 0).badge);
  });

  for (const row of examples('13-badges.feature', 'Rarer badges have more to see')) {
    test(`${row.rarity} effect: ${row.effect}`, () => {
      assert.equal(RARITIES.find((r) => r.id === row.rarity).effect, row.effect);
    });
  }
});

describe('Every badge has a name, a story and a picture', () => {
  test('names, ids and stories are all different, and stories are short', () => {
    for (const key of ['id', 'name', 'story']) assert.equal(new Set(BADGES.map((b) => b[key])).size, BADGES.length, key);
    for (const b of BADGES) {
      assert.ok(b.story.split(/\s+/).length <= 25, `${b.name}: ${b.story.split(/\s+/).length} words`);
      assert.ok(b.name.length <= 18, `${b.name} fits its tile`);
      assert.ok(rarityOf(b), b.id);
    }
  });

  test('every picture is there, and the art stays small', () => {
    let total = 0;
    for (const b of BADGES) {
      for (const file of Object.values(badgeFiles(b))) {
        const url = new URL(file, root);
        assert.ok(existsSync(url), file);
        total += statSync(url).size;
      }
      assert.ok(statSync(new URL(badgeFiles(b).still, root)).size <= 40_000, `${b.id} still`);
    }
    assert.ok(total <= 3_500_000, `all the art: ${total}`);
  });
});

describe('The badge book counts each theme', () => {
  test('found badges, not copies', () => {
    const [a, b] = BADGES.filter((x) => x.theme === THEMES[0].id);
    const state = { ...fresh(), counts: { [a.id]: 4, [b.id]: 1 } };
    assert.deepEqual(themeProgress(state, THEMES[0].id), { found: 2, total: 12 });
    assert.deepEqual(themeProgress(state, THEMES[1].id), { found: 0, total: 12 });
  });
});
