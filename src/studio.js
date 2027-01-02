// The studio (14-sticker-scenes.feature): a full-screen <dialog> with one
// picture, large, and a tray of the badges the child has won. One finger
// moves a sticker, two turn and resize it, and the chosen one has a corner
// handle and a bin. studioLayout and trayGrid have no DOM, so they are tested
// in Node; what may be stuck on is in pictures.js, and how a sticker moves in
// sticker-moves.js.

import { BADGES } from './badges.js';
import { addSticker, changeSticker, removeSticker, stickersLeft, toFront } from './pictures.js';
import { badgeName, badgeStill, placeSticker, sceneName, sceneView, stickerView } from './picture-view.js';
import { controlSpots, keyStep, moveBy, pinch, stickerFor, swing, USUAL } from './sticker-moves.js';
import { SCENE } from './sticker-scenes.js';

// --- The layout ----------------------------------------------------------------

/**
 * Where everything goes in a w x h space: the tray beside the scene (under
 * the buttons) or below it, whichever leaves the scene bigger.
 * { shape: 'side' or 'below', gap, button, stage: {w, h}, tray: {w, h}, tile }
 * tile: the smallest a badge in the tray may be.
 */
export function studioLayout(w, h) {
  const phone = w < 530 || h < 476;
  const gap = phone ? 12 : 16;
  const button = phone ? 52 : 64;
  const tile = phone ? 60 : 88;
  const fit = (width) => ({ w: Math.floor(width), h: Math.floor((width * SCENE.h) / SCENE.w) });
  const side = fit(Math.min(w - gap - (phone ? 148 : 224), (h * SCENE.w) / SCENE.h));
  const below = fit(Math.min(w, ((h - button - 2 * gap - (phone ? 84 : 120)) * SCENE.w) / SCENE.h));
  const shared = { gap, button, tile };
  return side.w >= below.w
    ? { shape: 'side', ...shared, stage: side, tray: { w: w - gap - side.w, h: h - button - gap } }
    : { shape: 'below', ...shared, stage: below, tray: { w, h: h - button - 2 * gap - below.h } };
}

const MOST_TILE = 128;

/**
 * How count badges sit in the tray: { columns, rows, w, h, gap, pad, scroll }.
 * As big as they can be with all of them in sight; otherwise the tray scrolls
 * 'down' (beside the scene) or 'across' (below it), with half a badge showing
 * at the end so it's clear there are more. It never scrolls towards the scene, so
 * a badge can be dragged straight in.
 */
export function trayGrid({ shape, tray, tile }, count) {
  const gap = 8;
  const pad = 10;
  const w = tray.w - 2 * pad;
  const h = tray.h - 2 * pad;
  const many = (room, size) => Math.floor((room + gap) / (size + gap));
  for (let size = MOST_TILE; size >= tile; size -= 2) {
    const columns = many(w, size);
    const rows = many(h, size);
    if (columns * rows >= count) return { columns, rows, w: size, h: size, gap, pad, scroll: 'none' };
  }
  const [across, along] = shape === 'side' ? [w, h] : [h, w];
  const lanes = Math.max(1, many(across, tile));
  const wide = Math.min(MOST_TILE, Math.floor((across - gap * (lanes - 1)) / lanes));
  const whole = Math.max(1, Math.floor(along / (wide + gap) - 0.4));
  const long = Math.min(Math.floor((along - whole * gap) / (whole + 0.5)), Math.round(wide * 1.3));
  return shape === 'side'
    ? { columns: lanes, rows: whole, w: wide, h: long, gap, pad, scroll: 'down' }
    : { columns: whole, rows: lanes, w: long, h: wide, gap, pad, scroll: 'across' };
}

// --- On the page -----------------------------------------------------------------

/** A finger that moved less than this (px) has only tapped. */
const TAP = 8;
const NOTE_MS = 3500;

/**
 * getCounts(): how many of each badge the child has won. onChange(picture):
 * keep it. onClose(): back to the album. Returns { open(picture) }.
 */
export function setUpStudio({ getCounts, onChange, onClose }) {
  const $ = (id) => document.getElementById(id);
  const dialog = $('studio');
  const stage = $('studio-stage');
  const tray = $('studio-tray');
  const handle = $('studio-handle');
  const bin = $('studio-bin');
  const ghost = $('studio-ghost');
  const undo = $('studio-undo');

  let picture = null;
  let past = []; // pictures Undo goes back to
  let chosen = -1; // which sticker has the handle and the bin
  let layout = null;
  let layer = null; // the stickers' box
  let noteTimer;

  // What the fingers are doing. hold: the sticker being moved, if any:
  //   { before: the picture to go back to, from: points, start: the sticker then, moved, away: over the tray }
  const fingers = new Map(); // pointerId -> point in the scene, for the one or two that count
  let hold = null;
  let turning = null; // { id } while the corner handle is held
  let fitted = {}; // the window's size when the scene was last fitted to it
  let carry = null; // { id, badge, tile, x, y, dragging } for a badge from the tray

  const scale = () => layout.stage.w / SCENE.w;
  const pointOf = (e) => {
    const box = stage.getBoundingClientRect();
    return { x: (e.clientX - box.left) / scale(), y: (e.clientY - box.top) / scale() };
  };
  const inside = (el, e) => {
    const box = el.getBoundingClientRect();
    return e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
  };
  const busy = () => fingers.size > 0 || turning !== null || carry?.dragging;

  // --- Showing it ---

  /** Puts the stickers on the page, keeping the elements already there, so nothing flickers. */
  function drawStickers() {
    const spare = [...layer.children];
    const many = picture.stickers.length;
    picture.stickers.forEach((sticker, i) => {
      const at = spare.findIndex((el) => el.dataset.badge === sticker.badge);
      const el = at === -1 ? stickerView(sticker) : spare.splice(at, 1)[0];
      if (at === -1) {
        el.dataset.badge = sticker.badge;
        el.tabIndex = 0;
        el.setAttribute('role', 'button');
        el.setAttribute('aria-describedby', 'studio-keys');
      }
      el.setAttribute('aria-label', `${badgeName(sticker.badge)}, sticker ${i + 1} of ${many}`);
      el.toggleAttribute('data-chosen', i === chosen);
      placeSticker(el, sticker);
      if (layer.children[i] !== el) layer.insertBefore(el, layer.children[i] ?? null);
    });
    for (const el of spare) el.remove();
    $('studio-hint').hidden = many > 0;
  }

  function drawControls() {
    const show = chosen !== -1 && !busy();
    handle.hidden = !show && !turning;
    bin.hidden = !show;
    if (!show) return;
    const spots = controlSpots(picture.stickers[chosen], scale(), 52);
    for (const [el, { x, y }] of [[handle, spots.handle], [bin, spots.bin]]) el.style.translate = `${x}px ${y}px`;
    bin.setAttribute('aria-label', `Take ${badgeName(picture.stickers[chosen].badge)} off`);
  }

  function drawTray() {
    for (const tile of tray.querySelectorAll('.studio-tile')) {
      const left = stickersLeft(picture, getCounts(), tile.dataset.badge);
      tile.querySelector('.studio-count').textContent = `×${left}`;
      tile.toggleAttribute('data-none', left === 0);
      tile.setAttribute('aria-label', `${badgeName(tile.dataset.badge)}. ${left} left.`);
    }
    if (past.length) undo.removeAttribute('aria-disabled');
    else undo.setAttribute('aria-disabled', 'true');
  }

  function draw() {
    drawStickers();
    drawControls();
    drawTray();
  }

  function choose(i) {
    chosen = i;
    [...layer.children].forEach((el, k) => el.toggleAttribute('data-chosen', k === i));
    drawControls();
  }

  /** Shows a picture and keeps it. before: what Undo goes back to, if this is a step of its own. */
  function keep(next, before) {
    if (before) past.push(before);
    picture = next;
    chosen = Math.min(chosen, picture.stickers.length - 1);
    draw();
    onChange(picture);
  }

  const say = (text) => { $('studio-status').textContent = text; };
  function note(text) {
    const el = $('studio-note');
    el.textContent = text;
    el.hidden = false;
    say(text);
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => { el.hidden = true; }, NOTE_MS);
  }

  function takeOff(before = picture) {
    const { badge } = picture.stickers[chosen];
    const next = removeSticker(picture, chosen);
    chosen = -1;
    keep(next, before);
    say(`${badgeName(badge)} taken off.`);
  }

  function stick(badge, spot) {
    const next = addSticker(picture, getCounts(), badge, spot);
    if (next === picture) return;
    const before = picture;
    chosen = next.stickers.length - 1;
    keep(next, before);
    layer.lastChild.setAttribute('data-new', '');
    say(`${badgeName(badge)} added.`);
  }

  // --- The picture that follows a finger over the tray ---

  function showGhost(badge, e, { size = 1, turn = 0 } = {}) {
    if (ghost.dataset.badge !== badge) {
      ghost.replaceChildren(badgeStill(badge));
      ghost.dataset.badge = badge;
    }
    ghost.style.setProperty('--wide', `${USUAL * scale() * size}px`);
    ghost.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%) rotate(${turn}deg)`;
    ghost.hidden = false;
  }

  // --- Fingers on the scene ---

  function pickUp(i) {
    const before = hold?.before ?? picture;
    if (i !== picture.stickers.length - 1) picture = toFront(picture, i);
    chosen = picture.stickers.length - 1;
    hold = { before, moved: false, away: false };
    drawStickers();
    layer.lastChild.focus({ preventScroll: true });
  }

  /** From here on: after a finger joins or leaves, the sticker carries on from where it is. */
  function restart() {
    hold.from = [...fingers.values()];
    hold.start = picture.stickers[chosen];
  }

  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, .studio-handle') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    if (turning || carry?.dragging || fingers.size === 2) return; // a third finger, or a palm
    try {
      stage.setPointerCapture(e.pointerId);
    } catch {
      return; // the pointer has already gone
    }
    fingers.set(e.pointerId, pointOf(e));
    // A second finger can show that another sticker was meant, until the first has moved one.
    if (!hold?.moved) {
      let i = stickerFor(picture.stickers, [...fingers.values()], 26 / scale());
      if (i === -1 && fingers.size === 2) i = chosen; // two fingers anywhere: the chosen one
      if (i !== -1 && !(hold && i === chosen)) pickUp(i);
    }
    if (hold) restart();
    drawControls();
  });

  stage.addEventListener('pointermove', (e) => {
    if (!fingers.has(e.pointerId)) return;
    fingers.set(e.pointerId, pointOf(e));
    if (!hold) return;
    const now = [...fingers.values()];
    const { from, start } = hold;
    if (!hold.moved && now.every((p, k) => Math.hypot(p.x - from[k].x, p.y - from[k].y) * scale() < TAP)) return;
    hold.moved = true;
    const sticker = now.length === 2 ? pinch(start, from, now) : moveBy(start, now[0].x - from[0].x, now[0].y - from[0].y);
    picture = changeSticker(picture, chosen, sticker);
    placeSticker(layer.children[chosen], sticker);
    hold.away = now.length === 1 && inside(tray, e);
    layer.children[chosen].toggleAttribute('data-away', hold.away);
    tray.toggleAttribute('data-bin', hold.away);
    if (hold.away) showGhost(sticker.badge, e, sticker);
    else ghost.hidden = true;
  });

  function letGo(e) {
    if (!fingers.delete(e.pointerId)) return;
    if (!hold) {
      if (fingers.size === 0) choose(-1); // a tap beside the stickers
      return;
    }
    if (fingers.size > 0) restart();
    else settleDown(e.type === 'pointerup');
  }
  stage.addEventListener('pointerup', letGo);
  stage.addEventListener('pointercancel', letGo);
  stage.addEventListener('lostpointercapture', letGo);

  /**
   * Ends whatever the fingers are doing and keeps it: they have let go, the
   * device turned, or the studio is closing. dropped: really let go, so over
   * the tray means taken off.
   */
  function settleDown(dropped = false) {
    const was = hold;
    fingers.clear();
    hold = null;
    turning = null;
    if (carry?.dragging) carry.tile.removeAttribute('data-held');
    carry = null;
    ghost.hidden = true;
    tray.removeAttribute('data-bin');
    if (!was) return;
    for (const el of layer.children) el.removeAttribute('data-away');
    if (dropped && was.away) takeOff(was.before);
    // Coming to the front is kept, but isn't an Undo step by itself.
    else if (was.moved || picture !== was.before) keep(picture, was.moved ? was.before : null);
    else drawControls();
  }

  // --- The corner handle ---

  handle.addEventListener('pointerdown', (e) => {
    if (busy() || chosen === -1 || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    try {
      handle.setPointerCapture(e.pointerId);
    } catch {
      return;
    }
    turning = { id: e.pointerId };
    hold = { before: picture, from: pointOf(e), start: picture.stickers[chosen], moved: false, away: false };
    drawControls();
  });
  handle.addEventListener('pointermove', (e) => {
    if (turning?.id !== e.pointerId) return;
    const to = pointOf(e);
    if (!hold.moved && Math.hypot(to.x - hold.from.x, to.y - hold.from.y) * scale() < 3) return;
    hold.moved = true;
    const sticker = swing(hold.start, hold.from, to);
    picture = changeSticker(picture, chosen, sticker);
    placeSticker(layer.children[chosen], sticker);
    const half = 26;
    const keepIn = (v, most) => Math.min(most - half, Math.max(half, v * scale()));
    handle.style.translate = `${keepIn(to.x, layout.stage.w)}px ${keepIn(to.y, layout.stage.h)}px`;
  });
  for (const end of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    handle.addEventListener(end, (e) => { if (turning?.id === e.pointerId) settleDown(); });
  }

  bin.addEventListener('click', () => {
    if (chosen === -1 || busy()) return;
    takeOff();
    $('studio-title').focus();
  });

  // --- The tray ---

  function fillTray() {
    const counts = getCounts();
    const mine = BADGES.filter((b) => counts[b.id]);
    tray.firstElementChild.replaceChildren(...mine.map((badge) => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'studio-tile';
      tile.dataset.badge = badge.id;
      const count = document.createElement('span');
      count.className = 'studio-count';
      tile.append(badgeStill(badge.id), count);
      return tile;
    }));
  }

  const tileOf = (e) => e.target.closest('.studio-tile');
  let justDragged = false; // the click that follows a drag isn't a tap

  tray.addEventListener('pointerdown', (e) => {
    const tile = tileOf(e);
    if (!tile || busy() || carry || (e.pointerType === 'mouse' && e.button !== 0)) return;
    carry = { id: e.pointerId, badge: tile.dataset.badge, tile, x: e.clientX, y: e.clientY, dragging: false };
  });
  // On the window: a finger stays with the badge it started on, but a quick mouse
  // can be out of the tray before its first move, and can let go anywhere.
  window.addEventListener('pointermove', (e) => {
    if (carry?.id !== e.pointerId) return;
    if (!carry.dragging) {
      if (Math.hypot(e.clientX - carry.x, e.clientY - carry.y) < TAP || stickersLeft(picture, getCounts(), carry.badge) === 0) return;
      try {
        carry.tile.setPointerCapture(e.pointerId);
      } catch {
        carry = null;
        return;
      }
      carry.dragging = true;
      carry.tile.setAttribute('data-held', '');
      drawControls();
    }
    showGhost(carry.badge, e);
  });
  function putDown(e) {
    if (carry?.id !== e.pointerId) return;
    const { badge, dragging } = carry;
    if (!dragging) {
      carry = null;
      return;
    }
    settleDown();
    justDragged = true;
    setTimeout(() => { justDragged = false; }, 0);
    if (e.type === 'pointerup' && inside(stage, e)) stick(badge, pointOf(e));
    else drawControls();
  }
  for (const end of ['pointerup', 'pointercancel']) window.addEventListener(end, putDown);

  tray.addEventListener('click', (e) => {
    const tile = tileOf(e);
    if (!tile || justDragged || busy()) return;
    const { badge } = tile.dataset;
    if (stickersLeft(picture, getCounts(), badge) > 0) stick(badge);
    else note(`All your ${badgeName(badge)} stickers are in the picture. Win more in the quiz!`);
  });

  // --- Keyboard and buttons ---

  stage.addEventListener('focusin', (e) => {
    const i = [...layer.children].indexOf(e.target);
    if (i !== -1 && !busy()) choose(i);
  });
  stage.addEventListener('keydown', (e) => {
    const i = [...layer.children].indexOf(e.target);
    if (i === -1 || busy() || e.ctrlKey || e.metaKey || e.altKey) return;
    const next = keyStep(picture.stickers[i], e.key);
    if (next === undefined) return;
    e.preventDefault();
    chosen = i;
    if (next) keep(changeSticker(picture, i, next), picture);
    else {
      takeOff();
      (layer.children[Math.min(i, layer.children.length - 1)] ?? $('studio-title')).focus();
    }
  });

  undo.addEventListener('click', () => {
    if (!past.length || busy()) return;
    chosen = -1;
    keep(past.pop());
  });
  $('studio-done').addEventListener('click', () => dialog.close());

  // --- Opening, closing and fitting ---

  function fit() {
    if (!dialog.open || !picture) return;
    settleDown(); // the device turned with a finger down
    const pad = getComputedStyle(dialog);
    const w = dialog.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight);
    const h = dialog.clientHeight - parseFloat(pad.paddingTop) - parseFloat(pad.paddingBottom);
    if (w <= 0 || h <= 0) return;
    fitted = { w: innerWidth, h: innerHeight };
    layout = studioLayout(w, h);
    const grid = trayGrid(layout, tray.querySelectorAll('.studio-tile').length);
    dialog.dataset.shape = layout.shape;
    dialog.toggleAttribute('data-words', layout.shape === 'below' || layout.tray.w >= 300);
    tray.dataset.scroll = grid.scroll;
    const sizes = {
      gap: layout.gap, kid: layout.button, 'stage-w': layout.stage.w, 'stage-h': layout.stage.h, 'tray-w': layout.tray.w, 'tray-h': layout.tray.h,
      'tile-w': grid.w, 'tile-h': grid.h, 'tile-gap': grid.gap, 'tray-pad': grid.pad,
    };
    for (const [name, px] of Object.entries(sizes)) dialog.style.setProperty(`--${name}`, `${px}px`);
    dialog.style.setProperty('--columns', grid.columns);
    dialog.style.setProperty('--rows', grid.rows);
    drawControls();
  }
  new ResizeObserver(fit).observe(dialog);
  // A finger can move after the device turned but before the scene is fitted
  // again. That spot means nothing, so the sticker stays where it was.
  for (const type of ['pointermove', 'pointerup']) {
    window.addEventListener(type, () => {
      if (busy() && (innerWidth !== fitted.w || innerHeight !== fitted.h)) settleDown();
    }, true);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && picture) settleDown();
  });

  dialog.addEventListener('close', () => {
    if (dialog.open) return; // opened again already
    settleDown();
    clearTimeout(noteTimer);
    picture = null;
    onClose();
  });

  return {
    open(next) {
      picture = next;
      past = [];
      chosen = -1;
      $('studio-title').textContent = `${sceneName(next.scene)} picture`;
      $('studio-note').hidden = true;
      say('');
      const view = sceneView(next.scene);
      layer = view.lastChild;
      $('studio-picture').replaceChildren(view);
      fillTray();
      dialog.showModal();
      fit();
      draw();
      tray.scrollTo(0, 0);
      $('studio-title').focus();
    },
  };
}
