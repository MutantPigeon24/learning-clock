// Badges (13-badges.feature): the prize rules, the badges themselves, and
// where the stars go on the quiz screen.

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { examples } from './support/gherkin-examples.js';
import { fakeStorage, brokenStorage } from './support/fake-storage.js';
import { cardShape, cardText } from '../src/badge-card.js';
import { bookGrid, starsText, tileText } from '../src/badge-book.js';
import { CONFETTI, glowFor, prizeStep, TIMES } from '../src/prize-screen.js';
import { MIN_STAR, quizLayout, screenSizes, starSpot, tagPlaces } from '../src/layout.js';
import { pairingsThatFit, spokenStars, starRow } from '../src/quiz-screen.js';
import { BADGES, THEMES, RARITIES, badgeFiles, rarityOf } from '../src/badges.js';
import { STARS, addAnswer, addBadge, prizeWaiting, openPrize, readPrizes, savePrizes, themeProgress } from '../src/prizes.js';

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

describe('Five stars win a prize', () => {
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

  for (const { stars } of examples('13-badges.feature', 'Stars are kept')) {
    test(`${stars} stars are kept when the app is closed`, () => {
      const storage = fakeStorage();
      savePrizes(storage, { ...fresh(), stars: Number(stars) });
      assert.equal(readPrizes(storage).stars, Number(stars));
    });
  }

  for (const row of examples('13-badges.feature', 'Half a star can be seen and heard')) {
    test(`${row.stars} stars: ${row.full} full, ${row.half} half, "${row.spoken}"`, () => {
      const html = starRow(Number(row.stars));
      assert.equal(html.match(/class="quiz-star[ "]/g).length, STARS);
      assert.equal((html.match(/is-won/g) ?? []).length, Number(row.full));
      assert.equal((html.match(/is-half/g) ?? []).length, Number(row.half));
      assert.equal(spokenStars(Number(row.stars)), row.spoken);
      assert.equal(starsText(Number(row.stars)), row.book);
    });
  }

  test('the star that changed is the one that moves', () => {
    const moving = (stars, change, name) => starRow(stars, change).split('<span').slice(1).findIndex((star) => star.includes(name));
    // A right answer: the newest full star pops in.
    for (const [stars, star] of [[1, 0], [3.5, 2], [1.5, 0], [5, 4]]) assert.equal(moving(stars, 'won', 'is-new'), star, `won, now ${stars}`);
    // A wrong one: the star that just lost a half.
    for (const [stars, star] of [[2.5, 2], [2, 2], [0, 0], [4.5, 4]]) assert.equal(moving(stars, 'lost', 'quiz-star-lost'), star, `lost, now ${stars}`);
    assert.equal(moving(3, undefined, 'is-new'), -1);
    assert.equal(moving(3, undefined, 'quiz-star-lost'), -1);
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
    for (const stars of [-0.5, 2.25, '3', null]) assert.equal(load(JSON.stringify({ stars })).stars, 0, `${stars}`);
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

  test('every theme is in the table, with its legendary badge', () => {
    const themes = examples('13-badges.feature', 'Themes');
    assert.deepEqual(themes.map((r) => r.theme), THEMES.map((t) => t.name));
    for (const [i, row] of themes.entries()) {
      const mine = BADGES.filter((b) => b.theme === THEMES[i].id);
      assert.equal(mine.length, 12, row.theme);
      assert.equal(mine.find((b) => b.rarity === 'legendary').name, row.legendary);
    }
  });

  test('a book from before Seaside keeps its badges and stars, and can win the new ones', () => {
    const old = { stars: 4, counts: Object.fromEntries(BADGES.filter((b) => b.theme !== 'seaside').map((b) => [b.id, 2])), repeats: 2 };
    const state = readPrizes(fakeStorage({ [KEY]: JSON.stringify(old) }));
    assert.deepEqual(state, old);
    assert.equal(openPrize(addAnswer(state, true), mulberry32(3)).badge.theme, 'seaside');
  });

  test('100,000 prizes follow the chances, as many from each theme', () => {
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
    assert.ok(total <= 5_300_000, `all the art: ${total}`);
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

describe('The stars in the quiz', () => {
  const sizes = [[1280, 800], [1440, 900], [1024, 768], [800, 1280], [768, 1024], [1000, 900], [412, 915], [915, 412], [360, 640], [640, 360], [470, 470], [616, 656]];
  const meet = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  for (const [W, H] of sizes) {
    test(`${W} × ${H}: on screen and clear of everything else, before and after the answer`, () => {
      for (const { question, answer } of pairingsThatFit(W, H)) {
        const l = quizLayout(W, H, question, answer);
        const s = starSpot(l, W, H, answer);
        assert.ok(s, `${question}→${answer} has room`);
        assert.ok(s.size >= MIN_STAR && s.x >= 0 && s.y >= 0 && s.x + s.w <= W && s.y + s.h <= H);
        const others = [l.question, l.hearIt, l.close, l.heading, l.footer, ...l.choices, ...tagPlaces(l, screenSizes(W, H), answer)].filter(Boolean);
        for (const box of others) assert.ok(!meet(s, box), `${question}→${answer} ${JSON.stringify(s)} meets ${JSON.stringify(box)}`);
      }
    });
  }
});

describe('Opening the present', () => {
  test('three taps, then only time moves it on', () => {
    let s = { phase: 'wrapped', taps: 0 };
    const seen = [];
    for (const event of ['tap', 'done', 'tap', 'tap', 'tap', 'tap', 'done', 'tap', 'done', 'tap', 'done']) {
      s = prizeStep(s, event);
      seen.push(`${s.phase} ${s.taps}`);
    }
    assert.deepEqual(seen, ['wrapped 1', 'wrapped 1', 'wrapped 2', 'bursting 3', 'bursting 3', 'bursting 3', 'shadow 3', 'shadow 3', 'shown 3', 'shown 3', 'shown 3']);
  });

  test('every theme has its own confetti, or its badges could not burst out', () => {
    assert.deepEqual(Object.keys(CONFETTI), THEMES.map((t) => t.id));
    for (const colours of Object.values(CONFETTI)) assert.ok(colours.length >= 3);
  });

  test('the light climbs a rarity a tap and stops at the badge\'s own', () => {
    const glows = (rarity) => [0, 1, 2, 3].map((taps) => glowFor(rarity, taps));
    assert.deepEqual(glows('common'), [null, 'common', 'common', 'common']);
    assert.deepEqual(glows('rare'), [null, 'rare', 'rare', 'rare']);
    assert.deepEqual(glows('super rare'), [null, 'rare', 'super rare', 'super rare']);
    assert.deepEqual(glows('legendary'), [null, 'rare', 'super rare', 'legendary']);
  });

  test('a rarer badge keeps the child waiting a little longer, never over 4 seconds', () => {
    const waits = RARITIES.map((r) => TIMES[r.id].bursting + TIMES[r.id].shadow);
    for (let i = 1; i < waits.length; i++) assert.ok(waits[i] > waits[i - 1]);
    assert.ok(waits.at(-1) <= 4000);
  });
});

describe('What a card and a tile say', () => {
  const lola = BADGES[0];
  test('a found badge: its name, story, rarity and count', () => {
    assert.deepEqual(cardText(lola, { count: 3 }), { rarity: 'Common', stars: 1, name: lola.name, story: lola.story, count: 'You have 3', spoken: `${lola.name}. ${lola.story}` });
    assert.equal(cardText(lola, { count: 1, isNew: true }).count, 'New!');
    assert.equal(cardText(lola, { count: 1 }).count, 'You have 1');
  });

  test('a badge still to find keeps its name and story secret everywhere', () => {
    for (const b of BADGES) {
      const said = JSON.stringify([cardText(b, { secret: true }), tileText(b, 0, 4)]);
      assert.ok(!said.includes(b.name) && !said.includes(b.story), b.id);
      assert.ok(said.includes('???'));
    }
  });

  test('a tile shows how many', () => {
    assert.deepEqual(tileText(lola, 1, 1), { name: lola.name, count: '×1', label: `${lola.name}. You have 1.` });
    assert.equal(tileText(lola, 12, 1).count, '×12');
  });

  test('the book says how far the next prize is', () => {
    assert.equal(starsText(2), '2 of 5 stars for your next prize');
    assert.equal(starsText(5), 'Your present is waiting in the quiz!');
  });

  test('the words go beside the picture only where it is short and wide', () => {
    assert.equal(cardShape(860, 280), 'beside');
    assert.equal(cardShape(328, 420), 'below');
    assert.equal(cardShape(1200, 600), 'below');
  });
});

test('all 12 badges fit a page of the book without scrolling', () => {
  for (const [w, h] of [[328, 484], [380, 760], [608, 270], [883, 320], [1232, 600], [752, 1060], [952, 700], [438, 300]]) {
    const g = bookGrid(w, h);
    assert.ok(g.columns * g.rows >= 12);
    assert.ok(g.columns * g.w + (g.columns - 1) * 10 <= w && g.rows * g.h + (g.rows - 1) * 10 <= h, `${w} × ${h}`);
    assert.ok(g.w >= 64 && g.h >= 64 && g.picture >= 40, `${w} × ${h} ${JSON.stringify(g)}`);
  }
});

test('a badge goes into whatever the collection is by then', () => {
  const [a, b] = BADGES;
  const won = addBadge({ stars: 5, counts: { [b.id]: 2 }, repeats: 1 }, a);
  assert.deepEqual(won, { state: { stars: 0, counts: { [b.id]: 2, [a.id]: 1 }, repeats: 0 }, badge: a, isNew: true, count: 1 });
  assert.equal(addBadge(won.state, a).state.repeats, 1);
});

test('in between: the badge button and the lock lie over the bottom row, so they can be tapped', () => {
  const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css, /\.layout\[data-shape='in between'\] :is\(\.book-button, \.lock-button\) \{\s*z-index: 1;/);
});
