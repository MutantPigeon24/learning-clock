// A picture on the page: its scene with the stickers on it, the same whatever
// size its box is. The studio and the album both use it. styles.css sizes it
// (.picture is 4 : 3, and stickers are placed in parts of its width).

import { BADGES, badgeFiles } from './badges.js';
import { SCENE, SCENES, sceneFile } from './sticker-scenes.js';

export const badgeName = (id) => BADGES.find((b) => b.id === id).name;
export const sceneName = (id) => SCENES.find((s) => s.id === id).name;

function still(src, className) {
  const img = document.createElement('img');
  img.className = className;
  img.alt = '';
  img.draggable = false;
  img.src = src;
  return img;
}

export const badgeStill = (id) => still(badgeFiles(BADGES.find((b) => b.id === id)).still, 'sticker-picture');

/** A scene with nothing on it. Stickers go in its .picture-stickers. */
export function sceneView(scene) {
  const view = document.createElement('div');
  view.className = 'picture';
  const stickers = document.createElement('div');
  stickers.className = 'picture-stickers';
  view.append(still(sceneFile(scene), 'picture-scene'), stickers);
  return view;
}

export function stickerView(sticker) {
  const el = document.createElement('div');
  el.className = 'sticker';
  el.append(badgeStill(sticker.badge));
  placeSticker(el, sticker);
  return el;
}

/** Only CSS variables, which only move a transform, so dragging stays smooth. */
export function placeSticker(el, { x, y, size, turn }) {
  el.style.setProperty('--x', ((x / SCENE.w) * 100).toFixed(3));
  el.style.setProperty('--y', ((y / SCENE.w) * 100).toFixed(3)); // both in parts of the width
  el.style.setProperty('--size', size);
  el.style.setProperty('--turn', `${turn}deg`);
}

/** A whole picture, to look at only. */
export function pictureView(picture) {
  const view = sceneView(picture.scene);
  view.lastChild.append(...picture.stickers.map(stickerView));
  return view;
}
