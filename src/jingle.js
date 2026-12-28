// The quiz jingle (the quiz feature): a short, soft, rising tune played when
// the child picks the right clock. sound.js plays it.

import { playNotes, seconds } from './sound.js';

/** A rising C major arpeggio ending on a held top note. Seconds. */
export const JINGLE = Object.freeze([
  Object.freeze({ frequency: 523.25, start: 0, length: 0.3 }), // C5
  Object.freeze({ frequency: 659.25, start: 0.25, length: 0.3 }), // E5
  Object.freeze({ frequency: 783.99, start: 0.5, length: 0.3 }), // G5
  Object.freeze({ frequency: 1046.5, start: 0.75, length: 1.0 }), // C6, held
]);

/** How long the whole jingle lasts, in seconds. */
export const jingleSeconds = () => seconds(JINGLE);

/** Plays the jingle. Returns the milliseconds until it ends, or 0 when it can't play. */
export const playJingle = (AudioContextClass = globalThis.AudioContext) => playNotes(JINGLE, AudioContextClass);
