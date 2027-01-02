// The pictures children make from their badges (14-sticker-scenes.feature):
// what may be stuck on, and keeping them on the device. Plain functions with
// no DOM, and nothing changes what it is given, so Undo can go back to it.
//   album:   [picture], oldest first
//   picture: { id, scene, stickers: [sticker] }, the last sticker in front
//   sticker: { badge, x, y, size, turn } (sticker-moves.js)

import { BADGES } from './badges.js';
import { readStored, writeStored } from './storage.js';
import { freeSpot, settle } from './sticker-moves.js';
import { SCENES } from './sticker-scenes.js';

/** Where the pictures are kept on the device. */
export const PICTURES_KEY = 'learning-clock:pictures';
export const MOST_PICTURES = 12;

const NUMBERS = ['x', 'y', 'size', 'turn'];

/** A stored sticker made safe, or null if it makes no sense. */
function readSticker(stored) {
  if (!stored || !BADGES.some((b) => b.id === stored.badge) || !NUMBERS.every((key) => Number.isFinite(stored[key]))) return null;
  const { badge, x, y, size, turn } = stored;
  return settle({ badge, x, y, size, turn });
}

/** The album kept on the device. Anything missing or damaged is left out. */
export function readPictures(storage) {
  const pictures = readStored(storage, PICTURES_KEY)?.pictures;
  if (!Array.isArray(pictures)) return [];
  const album = [];
  for (const stored of pictures) {
    if (!Number.isInteger(stored?.id) || album.some((p) => p.id === stored.id) || !SCENES.some((s) => s.id === stored.scene)) continue;
    const stickers = Array.isArray(stored.stickers) ? stored.stickers.map(readSticker).filter(Boolean) : [];
    album.push({ id: stored.id, scene: stored.scene, stickers });
  }
  return album.slice(0, MOST_PICTURES);
}

export const savePictures = (storage, album) => writeStored(storage, PICTURES_KEY, { pictures: album });

export const albumFull = (album) => album.length >= MOST_PICTURES;

/** An empty picture, not in the album yet. Its id is the time, so two windows of the app never make the same one. */
export const newPicture = (album, scene, now = Date.now()) => ({ id: Math.max(now, ...album.map((p) => p.id + 1)), scene, stickers: [] });

/** The album with this picture in it: in its own place, or at the end if it is new and there is room. */
export function keepPicture(album, picture) {
  if (album.some((p) => p.id === picture.id)) return album.map((p) => (p.id === picture.id ? picture : p));
  return albumFull(album) ? album : [...album, picture];
}

export const throwAway = (album, id) => album.filter((p) => p.id !== id);

/** How many more of a badge can go in this picture. counts: how many of each badge the child has won (prizes.js). */
export const stickersLeft = (picture, counts, badge) => Math.max(0, (counts[badge] ?? 0) - picture.stickers.filter((s) => s.badge === badge).length);

/** Sticks a badge on, in front: at a spot, or where there is room near the middle. With none left, nothing changes. */
export function addSticker(picture, counts, badge, spot = freeSpot(picture.stickers)) {
  if (stickersLeft(picture, counts, badge) === 0) return picture;
  return { ...picture, stickers: [...picture.stickers, settle({ badge, x: spot.x, y: spot.y, size: 1, turn: 0 })] };
}

export const changeSticker = (picture, i, sticker) => ({ ...picture, stickers: picture.stickers.with(i, sticker) });

export const removeSticker = (picture, i) => ({ ...picture, stickers: picture.stickers.toSpliced(i, 1) });

export function toFront(picture, i) {
  if (i === picture.stickers.length - 1) return picture;
  return { ...picture, stickers: [...picture.stickers.toSpliced(i, 1), picture.stickers[i]] };
}
