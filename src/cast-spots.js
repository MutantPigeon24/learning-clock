// Where a look's characters go (10-looks.feature): in the open spots of the
// screen as it is laid out right now, never over a clock, a card or a button.
// The layout is measured, not guessed, so this works for every screen shape
// and for the quiz too.

import { PICTURES } from './look-pictures.js';

/** A character is never smaller than this (its longer side, in pixels): below it, it stays out. */
export const FIGURE_MIN = 52;
/** Clear space kept round the clocks, cards and buttons, in pixels. */
const GAP = 3;

/** A character takes its favourite floor if it is at least this much of its size elsewhere. */
const WORTH_IT = 0.7;

const across = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

/** How far apart two boxes are (0 when they touch). */
function between(a, b) {
  const dx = Math.max(a.left - b.right, b.left - a.right, 0);
  const dy = Math.max(a.top - b.bottom, b.top - a.bottom, 0);
  return Math.hypot(dx, dy);
}

/** How far a box is from a circle's edge; less than 0 when they overlap. */
function fromCircle(box, { x, y, r }) {
  const dx = Math.max(box.left - x, x - box.right, 0);
  const dy = Math.max(box.top - y, y - box.bottom, 0);
  return Math.hypot(dx, dy) - r;
}

// Nothing is drawn right in a figure's corners, so round a circle it is two
// crossed boxes: a tall narrow one and a wide low one.
const crossed = ({ left, top, right, bottom }) => {
  const w = (right - left) * 0.17;
  const h = (bottom - top) * 0.17;
  return [{ left: left + w, right: right - w, top, bottom }, { left, right, top: top + h, bottom: bottom - h }];
};

/**
 * Finds each character's place. cast: a look's list from look-art.js, the
 * most important first. The rest is in screen pixels:
 *   width, height: the screen.
 *   boxes: what must stay clear, as { left, top, right, bottom }.
 *   circles: round things that must stay clear, as { x, y, r }.
 *   floors: the boxes a standing character may stand on, besides the bottom
 *     of the screen.
 * Gives a list as long as cast: { left, top, scale } (scale is the pixels for
 * each drawing unit), or null for one that doesn't fit. Each gets the biggest
 * size that fits, up to its own size, in the clearest spot at that size.
 * A standing one stays on the ground (the bottom of the screen) if that costs
 * it little, and a perching one on top of a card.
 */
export function placeCast(cast, { width, height, boxes, circles = [], floors = [] }) {
  const short = Math.min(width, height);
  const taken = []; // the characters placed so far
  const ground = { left: 0, right: width, top: height };
  return cast.map((figure) => {
    const [w, h] = PICTURES[figure.name].box;
    const most = (figure.size * short) / 600; // characters are drawn on a canvas of 600
    const least = FIGURE_MIN / Math.max(w, h);
    const biggest = (on) => {
      for (let scale = Math.max(most, least); scale >= least; scale *= 0.95) {
        const box = clearest(figure, w * scale, h * scale, on);
        if (box) return { box, scale };
      }
      return null;
    };
    let spot = null;
    if (figure.stands) {
      const [first, second] = [biggest([ground]), biggest(floors)][figure.perches ? 'reverse' : 'slice']();
      spot = first && (!second || first.scale >= second.scale * WORTH_IT) ? first : second;
    } else {
      spot = biggest();
    }
    if (!spot) return null;
    taken.push(spot.box);
    return { left: spot.box.left, top: spot.box.top, scale: spot.scale };
  });

  function clearest(figure, w, h, on) {
    let best = null;
    let most = -1;
    const look = (left, top, floor) => {
      if (top < 0) return; // never a head off the top of the screen
      const box = { left, top, right: left + w, bottom: top + h };
      let room = Math.min(left, width - box.right) + short * 0.02; // a little off the edges is nicer
      for (const other of boxes) {
        if (other === floor) continue;
        if (across(box, { left: other.left - GAP, right: other.right + GAP, top: other.top - GAP, bottom: other.bottom + GAP })) return;
        room = Math.min(room, between(box, other));
      }
      for (const other of taken) {
        if (across(box, other)) return;
        room = Math.min(room, between(box, other));
      }
      for (const circle of circles) {
        for (const part of crossed(box)) {
          const far = fromCircle(part, circle);
          if (far < GAP) return;
          room = Math.min(room, far);
        }
      }
      if (room > most) {
        most = room;
        best = box;
      }
    };
    const step = Math.max(4, width / 160);
    if (figure.stands) {
      for (const floor of on) {
        // Its middle half stands on the floor, and its feet just touch it.
        const from = Math.max(0, floor.left - w / 4);
        const to = Math.min(width - w, floor.right - (w * 3) / 4);
        for (let left = from; left <= to; left += step) look(left, floor.top - h + (floor === ground ? 0 : 2), floor);
      }
    } else {
      for (let top = 2; top <= height - h; top += step) {
        for (let left = 2; left <= width - w - 2; left += step) look(left, top);
      }
    }
    return best;
  }
}
