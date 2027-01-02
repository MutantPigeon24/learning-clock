// Sticker scenes (14-sticker-scenes.feature): the scenes, what a child may
// stick in a picture, how stickers move, and where things go on the screen.

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { examples } from './support/gherkin-examples.js';
import { brokenStorage, fakeStorage } from './support/fake-storage.js';
import { BADGES } from '../src/badges.js';
import { SCENE, SCENES, sceneFile } from '../src/sticker-scenes.js';
import {
  addSticker, albumFull, changeSticker, keepPicture, MOST_PICTURES, newPicture, PICTURES_KEY, readPictures,
  removeSticker, savePictures, stickersLeft, throwAway, toFront,
} from '../src/pictures.js';
import { controlSpots, freeSpot, keyStep, moveBy, pinch, SIZES, stickerAt, stickerFor, swing, USUAL } from '../src/sticker-moves.js';
import { studioLayout, trayGrid } from '../src/studio.js';

const FEATURE = '14-sticker-scenes.feature';
const root = new URL('../', import.meta.url);
const middle = { badge: 'crab', x: 600, y: 450, size: 1, turn: 0 };
const won = { crab: 3, lolly: 1 };
const start = () => newPicture([], 'beach');
const near = (a, b, slack = 0.01) => assert.ok(Math.abs(a - b) <= slack, `${a} is not ${b}`);

describe('The child picks a scene', () => {
  test('every scene in the table, and no others', () => {
    assert.deepEqual(examples(FEATURE, 'Scenes').map((r) => r.scene), SCENES.map((s) => s.name));
    assert.equal(new Set(SCENES.map((s) => s.id)).size, SCENES.length);
  });

  test('every scene has its picture, and together they stay small', () => {
    let total = 0;
    for (const scene of SCENES) {
      const url = new URL(sceneFile(scene.id), root);
      assert.ok(existsSync(url), scene.id);
      total += statSync(url).size;
    }
    assert.ok(total <= 1_000_000, `all the scenes: ${total}`);
  });
});

describe('A badge can be used as many times as it was won', () => {
  for (const row of examples(FEATURE, 'Stickers left')) {
    test(`won ${row.won}, used ${row.used}: ${row.left} left`, () => {
      const counts = Number(row.won) ? { crab: Number(row.won) } : {};
      const picture = { ...start(), stickers: Array.from({ length: Number(row.used) }, () => ({ ...middle })) };
      assert.equal(stickersLeft(picture, counts, 'crab'), Number(row.left));
      const after = addSticker(picture, counts, 'crab');
      assert.equal(after !== picture, row.can === 'can');
      assert.equal(after.stickers.length, Number(row.used) + (row.can === 'can' ? 1 : 0));
    });
  }

  test('each picture has all the stickers', () => {
    const first = addSticker(start(), { crab: 1 }, 'crab');
    assert.equal(stickersLeft(first, { crab: 1 }, 'crab'), 0);
    assert.equal(stickersLeft(start(), { crab: 1 }, 'crab'), 1);
  });

  test('frantic tapping never sticks more than were won', () => {
    let picture = start();
    for (let i = 0; i < 50; i++) picture = addSticker(picture, won, 'crab');
    assert.equal(picture.stickers.length, 3);
  });

  test('a picture with more than were won (a damaged badge book) keeps them, with none left', () => {
    assert.equal(stickersLeft({ ...start(), stickers: [middle, middle] }, { crab: 1 }, 'crab'), 0);
  });
});

describe('Stickers can be added, moved, turned, resized and taken off', () => {
  test('tapped badges land near the middle, never on top of one another', () => {
    let picture = start();
    const plenty = { crab: 20 };
    for (let i = 0; i < 9; i++) picture = addSticker(picture, plenty, 'crab');
    assert.deepEqual([picture.stickers[0].x, picture.stickers[0].y], [SCENE.w / 2, SCENE.h / 2]);
    for (const [i, a] of picture.stickers.entries()) {
      for (const b of picture.stickers.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= 100);
    }
    for (let i = 0; i < 11; i++) picture = addSticker(picture, plenty, 'crab');
    for (const s of picture.stickers) assert.ok(s.x >= 0 && s.x <= SCENE.w && s.y >= 0 && s.y <= SCENE.h);
    assert.ok(freeSpot(picture.stickers));
  });

  test('a dropped badge lands where the finger let go, on top of the others', () => {
    const picture = addSticker(addSticker(start(), won, 'crab'), won, 'lolly', { x: 90, y: 880 });
    assert.deepEqual(picture.stickers.at(-1), { badge: 'lolly', x: 90, y: 880, size: 1, turn: 0 });
  });

  for (const row of examples(FEATURE, 'Moving stays in the scene')) {
    test(`moved by ${row.right}, ${row.down}`, () => {
      const { x, y } = moveBy(middle, Number(row.right), Number(row.down));
      assert.deepEqual([x, y], [Number(row.x), Number(row.y)]);
    });
  }

  const fingers = (apart, turn) => {
    const a = (turn * Math.PI) / 180;
    return [-1, 1].map((side) => ({ x: 600 + (side * apart * Math.cos(a)) / 2, y: 450 + (side * apart * Math.sin(a)) / 2 }));
  };
  for (const row of examples(FEATURE, 'Two fingers turn and resize')) {
    test(`two fingers ${row.apart} to ${row['apart after']} apart, turned ${row.turn}`, () => {
      const s = pinch(middle, fingers(Number(row.apart), 0), fingers(Number(row['apart after']), Number(row.turn)));
      near(s.size, Number(row.size));
      near(s.turn, Number(row.turned), 0.1);
      near(s.x, 600);
      near(s.y, 450);
    });
    test(`the corner handle from ${row.apart} to ${row['apart after']}, turned ${row.turn}`, () => {
      const s = swing(middle, fingers(Number(row.apart), 0)[1], fingers(Number(row['apart after']), Number(row.turn))[1]);
      near(s.size, Number(row.size));
      near(s.turn, Number(row.turned), 0.1);
      assert.deepEqual([s.x, s.y], [600, 450]);
    });
  }

  test('two fingers moving together carry the sticker along', () => {
    const to = fingers(200, 0).map((p) => ({ x: p.x + 50, y: p.y - 30 }));
    const s = pinch(middle, fingers(200, 0), to);
    assert.deepEqual([s.x, s.y, s.size, s.turn], [650, 420, 1, 0]);
  });

  test('fingers that meet, or start on the very middle, give a real sticker', () => {
    const same = [{ x: 600, y: 450 }, { x: 600, y: 450 }];
    for (const s of [pinch(middle, same, fingers(200, 0)), pinch(middle, fingers(200, 0), same), swing(middle, same[0], { x: 700, y: 450 }), swing(middle, { x: 700, y: 450 }, same[0])]) {
      for (const key of ['x', 'y', 'size', 'turn']) assert.ok(Number.isFinite(s[key]), key);
      assert.ok(s.size >= SIZES.least && s.size <= SIZES.most);
    }
  });

  test('a finger picks up the sticker in front', () => {
    const stickers = [middle, { ...middle, x: 660 }, { ...middle, x: 100, size: 0.5 }];
    assert.equal(stickerAt(stickers, 640, 450), 1);
    assert.equal(stickerAt(stickers, 520, 450), 0);
    assert.equal(stickerAt(stickers, 600, 800), -1);
    assert.equal(stickerAt(stickers, 170, 450), -1);
    assert.equal(stickerAt(stickers, 170, 450, 80), 2, 'a small one on a small screen is still easy to hit');
  });

  test('two fingers round a small sticker mean that one, not what is behind a finger', () => {
    const stickers = [{ ...middle, x: 450 }, { ...middle, size: 0.5 }];
    assert.equal(stickerFor(stickers, [{ x: 500, y: 450 }, { x: 700, y: 450 }]), 1, 'round it');
    assert.equal(stickerFor(stickers, [{ x: 400, y: 450 }, { x: 500, y: 450 }]), 0, 'both on the one behind');
    assert.equal(stickerFor(stickers, [{ x: 400, y: 450 }, { x: 400, y: 850 }]), 0, 'nothing between: the one under a finger');
    assert.equal(stickerFor(stickers, [{ x: 1000, y: 100 }, { x: 1100, y: 100 }]), -1);
    assert.equal(stickerFor(stickers, [{ x: 600, y: 450 }]), 1);
  });

  test('the touched sticker comes to the front, and the others keep their order', () => {
    const picture = { ...start(), stickers: ['a', 'b', 'c'].map((badge) => ({ ...middle, badge })) };
    assert.deepEqual(toFront(picture, 0).stickers.map((s) => s.badge), ['b', 'c', 'a']);
    assert.equal(toFront(picture, 2), picture);
  });

  test('taking one off gives it back', () => {
    const picture = addSticker(start(), { crab: 1 }, 'crab');
    const after = removeSticker(picture, 0);
    assert.equal(after.stickers.length, 0);
    assert.equal(stickersLeft(after, { crab: 1 }, 'crab'), 1);
    assert.equal(picture.stickers.length, 1, 'the old picture is not changed, so Undo can go back to it');
  });

  for (const { key, does } of examples(FEATURE, 'With a keyboard')) {
    test(`the key ${key} ${does}`, () => {
      const s = keyStep(middle, key);
      const by = does.match(/-?\d+/g)?.map(Number);
      if (does.startsWith('moves')) assert.deepEqual([s.x - 600, s.y - 450], by);
      else if (does.startsWith('turns')) assert.equal(s.turn, (360 + by[0]) % 360);
      else if (does === 'gets bigger') assert.ok(s.size > 1);
      else if (does === 'gets smaller') assert.ok(s.size < 1);
      else assert.equal(s, null);
    });
  }
  test('other keys do nothing of their own', () => assert.equal(keyStep(middle, 'Tab'), undefined));

  test('the handle and the bin stay on the scene, apart, wherever the sticker is', () => {
    for (const [w, button] of [[1000, 64], [517, 52], [283, 48]]) {
      const h = w * 0.75;
      const k = w / SCENE.w;
      for (let x = 0; x <= 1200; x += 100) for (let y = 0; y <= 900; y += 100) for (const size of [0.5, 1, 2]) for (let turn = 0; turn < 360; turn += 30) {
        const { handle, bin } = controlSpots({ badge: 'crab', x, y, size, turn }, k, button);
        for (const p of [handle, bin]) assert.ok(p.x >= button / 2 && p.x <= w - button / 2 && p.y >= button / 2 && p.y <= h - button / 2);
        const apart = Math.hypot(handle.x - bin.x, handle.y - bin.y);
        assert.ok(apart >= button + 4, `${w}: ${x},${y} size ${size} turn ${turn}: ${apart}`);
        for (const p of [handle, bin]) assert.ok(Math.hypot(p.x - x * k, p.y - y * k) >= button * 0.9, `${w}: ${x},${y} size ${size} turn ${turn}: a button covers the sticker's middle`);
      }
    }
  });
});

describe('Pictures are kept', () => {
  const picture = () => addSticker(addSticker(start(), won, 'crab'), won, 'lolly', { x: 12.5, y: 800 });

  test('exactly as they were', () => {
    const storage = fakeStorage();
    const album = keepPicture([], picture());
    savePictures(storage, album);
    assert.deepEqual(readPictures(storage), album);
  });

  test('a picture kept again takes its own place; a new one goes at the end', () => {
    const a = picture();
    let album = keepPicture([], a);
    const b = newPicture(album, 'night-sky');
    assert.notEqual(a.id, b.id);
    album = keepPicture(album, addSticker(b, won, 'crab'));
    album = keepPicture(album, changeSticker(a, 0, { ...a.stickers[0], x: 5 }));
    assert.deepEqual(album.map((p) => p.id), [a.id, b.id]);
    assert.equal(album[0].stickers[0].x, 5);
    assert.deepEqual(throwAway(album, a.id).map((p) => p.id), [b.id]);
  });

  test('12 pictures fill the album, and a thirteenth is never kept', () => {
    let album = [];
    for (let i = 0; i < MOST_PICTURES; i++) {
      assert.ok(!albumFull(album));
      album = keepPicture(album, newPicture(album, 'beach'));
    }
    assert.equal(MOST_PICTURES, 12);
    assert.ok(albumFull(album));
    assert.equal(new Set(album.map((p) => p.id)).size, 12);
    assert.equal(keepPicture(album, newPicture(album, 'beach')), album);
    assert.equal(keepPicture(album, album[3]).length, 12);
  });

  test('a damaged store gives a safe start and keeps what makes sense', () => {
    const load = (value) => readPictures(fakeStorage({ [PICTURES_KEY]: typeof value === 'string' ? value : JSON.stringify(value) }));
    for (const text of ['{', 'null', '7', '[]', '"x"', '{"pictures":3}']) assert.deepEqual(load(text), [], text);
    const good = { id: 2, scene: 'beach', stickers: [middle] };
    const album = load({ pictures: [null, { id: 1, scene: 'nowhere', stickers: [] }, { id: 'x', scene: 'beach', stickers: [] }, { ...good, id: 9, stickers: 'x' },
      { ...good, stickers: [middle, null, { ...middle, badge: 'ghost' }, { ...middle, x: 'a' }, { ...middle, x: 9999, size: 40, turn: -90 }] }, good] });
    assert.deepEqual(album, [{ id: 9, scene: 'beach', stickers: [] }, { id: 2, scene: 'beach', stickers: [middle, { ...middle, x: 1200, size: 2, turn: 270 }] }]);
    assert.equal(load({ pictures: Array.from({ length: 20 }, (_, id) => ({ id, scene: 'beach', stickers: [] })) }).length, 12);
  });

  test('a blocked store never stops the game', () => {
    assert.deepEqual(readPictures(brokenStorage), []);
    savePictures(brokenStorage, [picture()]);
  });
});

describe('The studio fits every screen', () => {
  // Inside the padding: 24 px at the sides and 20 above and below, or 16 and 12 on phones.
  const inside = (w, h) => (w <= 560 || h <= 500 ? [w - 32, h - 24] : [w - 48, h - 40]);
  const sizes = [[1280, 800], [1440, 900], [1920, 1080], [1024, 768], [800, 1280], [768, 1024], [1000, 900], [915, 412], [412, 915], [360, 640], [640, 360], [360, 740], [470, 470], [616, 656], [740, 360]];
  for (const [W, H] of sizes) {
    test(`${W} × ${H}`, () => {
      const [w, h] = inside(W, H);
      const l = studioLayout(w, h);
      near(l.stage.w / l.stage.h, SCENE.w / SCENE.h, 0.02);
      const [across, down] = l.shape === 'side' ? [l.stage.w + l.gap + l.tray.w, Math.max(l.stage.h, l.button + l.gap + l.tray.h)] : [Math.max(l.stage.w, l.tray.w), l.button + l.gap + l.stage.h + l.gap + l.tray.h];
      assert.ok(across <= w && down <= h, `${across} × ${down} in ${w} × ${h}`);
      assert.ok(l.stage.w >= 280, `the scene is big enough: ${l.stage.w}`);
      assert.ok(l.button >= 48 && (Math.min(W, H) < 560 || l.button >= 64));
      assert.ok(l.shape !== 'side' || l.tray.w >= l.button * 2 + 12, 'Undo and Done fit above the tray');
      for (const count of [1, 5, 12, 36]) {
        const g = trayGrid(l, count);
        assert.ok(g.w >= 56 && g.h >= 56, `tiles of ${g.w} × ${g.h} for ${count}`);
        if (g.scroll === 'none') {
          assert.ok(g.columns * g.rows >= count);
          assert.ok(g.columns * (g.w + g.gap) - g.gap <= l.tray.w - 2 * g.pad && g.rows * (g.h + g.gap) - g.gap <= l.tray.h - 2 * g.pad);
        } else assert.equal(g.scroll, l.shape === 'side' ? 'down' : 'across');
      }
    });
  }

  test('the same picture however the device is held: a sticker knows nothing of the screen', () => {
    assert.deepEqual(Object.keys(addSticker(start(), won, 'crab').stickers[0]), ['badge', 'x', 'y', 'size', 'turn']);
    assert.ok(BADGES.some((b) => b.id === 'crab') && USUAL > 0);
  });
});
