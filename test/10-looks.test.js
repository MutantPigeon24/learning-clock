import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { examples, parseTime } from './support/gherkin-examples.js';
import { LOOKS, LOOK_IDS, PAIRS, contrastRatio, hiddenPairs, pairsFor, pairInUse } from '../src/colours.js';
import { scene } from '../src/time.js';
import { CAST, castMarkup, lookFiles } from '../src/look-art.js';
import { LIGHTS } from '../src/look-pictures.js';
import { LANDS, MOON, PAINT, SCENE_NAMES, sceneMarkup, sceneTiming, sceneValues } from '../src/scene-art.js';

const lookId = (name) => LOOK_IDS.find((id) => LOOKS[id].name === name);

test('there are seven looks, in picker order', () => {
  assert.deepEqual(LOOK_IDS.map((id) => LOOKS[id].name), ['Sky', 'Blossom', 'Unicorn', 'Hero', 'Dino', 'Space', 'Candyland']);
});

for (const row of examples('10-looks.feature', 'Hiding colour pairs that clash with the look')) {
  test(`${row.look} hides ${row.hidden}`, () => {
    const expected = row.hidden === 'nothing' ? [] : row.hidden.split(', ');
    const names = hiddenPairs(lookId(row.look)).map((id) => PAIRS.find((p) => p.id === id).name.toLowerCase());
    assert.deepEqual(names.sort(), expected.sort());
    // The picker never offers a hidden pair, and always offers "Match the look".
    const offered = pairsFor(lookId(row.look)).map((p) => p.id);
    assert.ok(offered.includes('theme'));
    for (const id of hiddenPairs(lookId(row.look))) assert.ok(!offered.includes(id));
  });
}

test("changing to a look that hides the picked colours uses the look's own colours", () => {
  const p = pairInUse('sky', 'red-blue');
  assert.equal(p.id, 'theme');
  assert.equal(p.hour, LOOKS.sky.hc);
  assert.equal(p.minute, LOOKS.sky.mc);
  // Going back to a look that offers the pair brings it back.
  assert.equal(pairInUse('hero', 'red-blue').id, 'red-blue');
});

// --- Each look's scenes (src/scene-art.js) ---

const lightness = (hex) => contrastRatio(hex, '#000000');
const seconds = (dur) => parseFloat(dur);

for (const row of examples('10-looks.feature', 'Each look has its own version of each scene')) {
  test(`${row.look} at ${row.time} shows its own ${row.scene} scene`, () => {
    const { hours, minutes } = parseTime(row.time);
    assert.equal(scene(hours, minutes), row.scene);
    const look = lookId(row.look);
    const paint = PAINT[look][row.scene];
    // Painted in the look's own colours: no other look has this sky.
    for (const other of LOOK_IDS.filter((id) => id !== look)) {
      assert.notDeepEqual(PAINT[other][row.scene], paint, `${row.look} and ${other} share a ${row.scene} sky`);
    }
    // The look shows its own world, and only that look's world.
    const markup = sceneMarkup(look) + castMarkup(look);
    assert.ok(markup.includes(`looks/ground-${look}.webp`));
    for (const other of LOOK_IDS.filter((id) => id !== look)) {
      for (const own of [`ground-${other}`, ...CAST[other].map((c) => c.name)]) assert.ok(!markup.includes(`/${own}.webp`), `${row.look} also shows ${own}`);
    }
  });
}

for (const row of examples('10-looks.feature', 'Every look keeps the same reading of the day')) {
  test(`${row.look}: a light sky with the sun high by day, a dark sky with the moon and stars at night`, () => {
    const look = lookId(row.look);
    assert.equal(scene(12, 0), 'day');
    assert.equal(scene(21, 0), 'night');
    const day = sceneValues(look, 'day');
    const night = sceneValues(look, 'night');
    // Even the darkest part of the day sky is clearly lighter than any of the night sky.
    const darkestDay = Math.min(lightness(day.top), lightness(day.bot));
    const lightestNight = Math.max(lightness(night.top), lightness(night.bot));
    assert.ok(darkestDay / lightestNight >= 2.5, `${row.look}: day and night skies are too alike`);
    // The sun is high by day, and low at sunrise and sunset.
    assert.deepEqual([day.sun, day.low], [1, 0]);
    for (const low of ['sunrise', 'sunset']) assert.deepEqual([sceneValues(look, low).sun, sceneValues(look, low).low], [0, 1]);
    assert.equal(day.moon, 0);
    assert.equal(day.stars, 0);
    // At night the moon and stars are out, and the moon stands out from the sky.
    assert.equal(night.moon, 1);
    assert.equal(night.stars, 1);
    assert.ok(contrastRatio(MOON, night.top) >= 3);
  });
}

for (const row of examples('10-looks.feature', 'Moving into the night')) {
  test(`${row.look} has its own change into the night`, () => {
    const look = lookId(row.look);
    const cast = CAST[look];
    // Someone falls asleep, and what the feature names lights up, comes out or goes.
    assert.ok(cast.some((c) => c.sleeps), `nobody sleeps in ${row.look}`);
    if (/lights? up one by one|come out one by one/.test(row.change)) assert.ok(LIGHTS[look].length > 1, `${row.look}'s lights don't come one by one`);
    if (/lava/.test(row.change)) assert.equal(LANDS[look].nightArt, 'lava');
    if (/smoke/.test(row.change)) assert.equal(LANDS[look].dayArt, 'smoke');
    if (/bee/.test(row.change)) assert.equal(cast.find((c) => c.name === 'bee').when, 'day');
    if (/star signal/.test(row.change)) assert.equal(cast.find((c) => c.name === 'signal').when, 'night');
    // About 2 seconds, with the lights and stars coming one by one.
    const { dur, stag } = sceneTiming();
    assert.ok(seconds(dur) >= 1.5 && seconds(dur) <= 3);
    assert.equal(stag, 1);
  });
}

test('moving into the morning: night lights go out, day things come back and everyone wakes', () => {
  for (const look of LOOK_IDS) {
    const night = sceneValues(look, 'night');
    const sunrise = sceneValues(look, 'sunrise');
    assert.ok(sunrise.glow < night.glow);
    assert.ok(sunrise.dayO > night.dayO);
    assert.deepEqual([night.sleep, sunrise.sleep], [1, 0]);
    assert.deepEqual([night.nightO, sunrise.nightO], [1, 0]);
  }
});

test('changing scene while dragging the hands keeps up with them', () => {
  const quick = sceneTiming({ dragging: true });
  assert.ok(seconds(quick.dur) <= 0.5, `takes ${quick.dur}`);
  assert.equal(quick.stag, 0, 'nothing waits its turn');
});

test('with less motion the new scene appears straight away', () => {
  assert.deepEqual(sceneTiming({ reducedMotion: true }), { dur: '0s', stag: 0 });
  assert.deepEqual(sceneTiming({ reducedMotion: true, dragging: true }), { dur: '0s', stag: 0 });
});

test('characters are awake in every scene but the night', () => {
  for (const look of LOOK_IDS) {
    for (const name of SCENE_NAMES) assert.equal(sceneValues(look, name).sleep, name === 'night' ? 1 : 0);
  }
  // Every sleeper has both pictures, on top of each other.
  for (const look of LOOK_IDS) {
    const markup = castMarkup(look);
    for (const { name, sleeps } of CAST[look]) {
      assert.ok(markup.includes(`looks/${name}.webp`));
      assert.equal(markup.includes(`looks/${name}-asleep.webp`), Boolean(sleeps), name);
    }
  }
});

test('every picture of every look is in looks/, nothing there is unused, and all of them stay small', () => {
  const folder = new URL('../looks/', import.meta.url);
  const used = new Set(LOOK_IDS.flatMap(lookFiles));
  assert.deepEqual(readdirSync(folder).filter((f) => !f.startsWith('.')).map((f) => `looks/${f}`).sort(), [...used].sort());
  const bytes = readdirSync(folder).reduce((sum, f) => sum + statSync(new URL(f, folder)).size, 0);
  assert.ok(bytes < 2.5e6, `looks/ is ${bytes} bytes`);
});
