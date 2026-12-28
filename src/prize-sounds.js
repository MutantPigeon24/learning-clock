// The sounds of opening a prize (13-badges.feature): a boing for each tap on
// the present, each higher than the last; a drum roll that climbs while the
// silhouette is up; and a fanfare for the reveal, longer and fuller for a
// rarer badge. sound.js plays them.

const NOTE = { C4: 261.63, G4: 392, A4: 440, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98, C7: 2093 };
const note = (name, start, length, more = {}) => Object.freeze({ frequency: NOTE[name], start, length, ...more });
const tune = (...notes) => Object.freeze(notes);

/** A springy boing, then a sparkle or two. */
const boing = (low, sparkles) => tune(
  Object.freeze({ frequency: low, to: low * 2.2, start: 0, length: 0.22, type: 'sine' }),
  Object.freeze({ frequency: low * 2, to: low * 1.4, start: 0.18, length: 0.16, type: 'sine', gain: 0.08 }),
  ...sparkles.map((name, k) => note(name, 0.12 + 0.08 * k, 0.16, { gain: 0.06 })),
);
export const TAPS = Object.freeze([
  boing(196, ['C5', 'E5']),
  boing(262, ['E5', 'G5', 'C6']),
  boing(349, ['G5', 'C6', 'E6', 'G6']),
]);

/** Quick soft drum beats that climb and get closer together, for this many seconds. */
export function drumRoll(length) {
  const notes = [];
  for (let t = 0; t < length - 0.1;) {
    const far = t / length;
    notes.push(Object.freeze({ frequency: 130 + 190 * far, to: 90 + 130 * far, start: t, length: 0.1, type: 'triangle', gain: 0.06 + 0.07 * far }));
    t += 0.16 - 0.1 * far;
  }
  notes.push(Object.freeze({ frequency: 220, to: 880, start: 0, length, type: 'sine', gain: 0.05 }));
  return Object.freeze(notes);
}

const chord = (names, start, length, gain = 0.07) => names.map((name) => note(name, start, length, { gain }));
const twinkle = (names, start, step = 0.09) => names.map((name, k) => note(name, start + k * step, 0.22, { type: 'sine', gain: 0.07 }));

/** Ta-da! One for each rarity. */
export const FANFARES = Object.freeze({
  common: tune(note('G5', 0, 0.16), note('C6', 0.15, 0.6), ...chord(['C5', 'E5', 'G5'], 0.15, 0.7, 0.05)),
  rare: tune(note('G5', 0, 0.14), note('G5', 0.15, 0.14), note('C6', 0.3, 0.8), ...chord(['C5', 'E5', 'G5'], 0.3, 0.9, 0.05), ...twinkle(['C6', 'E6', 'G6'], 0.6)),
  'super rare': tune(note('C5', 0, 0.14), note('E5', 0.14, 0.14), note('G5', 0.28, 0.14), note('C6', 0.42, 0.3), note('A5', 0.72, 0.2), note('C6', 0.92, 0.9),
    ...chord(['C4', 'E5', 'G5'], 0.42, 0.3, 0.05), ...chord(['A4', 'C5', 'F5'], 0.72, 0.2, 0.05), ...chord(['C4', 'E5', 'G5'], 0.92, 1, 0.05), ...twinkle(['C6', 'E6', 'G6', 'C7'], 1.1)),
  legendary: tune(note('G4', 0, 0.14), note('C5', 0.14, 0.14), note('E5', 0.28, 0.14), note('G5', 0.42, 0.3), note('E5', 0.72, 0.14), note('G5', 0.86, 0.5),
    note('A5', 1.36, 0.2), note('B5', 1.56, 0.2), note('C6', 1.76, 1.2),
    ...chord(['C4', 'E5', 'C5'], 0.42, 0.9, 0.05), ...chord(['F5', 'C5', 'A4'], 1.36, 0.2, 0.05), ...chord(['G4', 'D5', 'G5'], 1.56, 0.2, 0.05), ...chord(['C4', 'E5', 'G5'], 1.76, 1.3, 0.05),
    ...twinkle(['C6', 'E6', 'G6', 'C7', 'G6', 'E6', 'G6', 'C7'], 1.9)),
});
