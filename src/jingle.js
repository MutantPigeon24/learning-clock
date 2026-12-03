// The quiz jingle (the quiz feature): a short, soft, rising tune played when
// the child picks the right clock. It is made here with the Web Audio API, so
// there is no sound file to load and it works offline.
//
// No DOM. The audio context class is passed in, so this can be tested in Node
// with a pretend one. A device with no Web Audio, or one whose audio throws,
// plays nothing and raises no error; the celebration still shows.

/** A rising C major arpeggio ending on a held top note. Seconds. */
export const JINGLE = Object.freeze([
  Object.freeze({ frequency: 523.25, start: 0, length: 0.3 }), // C5
  Object.freeze({ frequency: 659.25, start: 0.25, length: 0.3 }), // E5
  Object.freeze({ frequency: 783.99, start: 0.5, length: 0.3 }), // G5
  Object.freeze({ frequency: 1046.5, start: 0.75, length: 1.0 }), // C6, held
]);

/** The softest it may be: the loudest any note gets. */
const PEAK_GAIN = 0.15;
const ATTACK = 0.03;

/** How long the whole jingle lasts, in seconds. */
export function jingleSeconds() {
  return Math.max(...JINGLE.map((n) => n.start + n.length));
}

let context = null;
let contextClass = null;

/**
 * Plays the jingle. Returns the milliseconds until it ends, or 0 when it
 * can't play. One audio context is made on first use and kept.
 */
export function playJingle(AudioContextClass = globalThis.AudioContext) {
  try {
    if (!AudioContextClass) return 0;
    if (!context || contextClass !== AudioContextClass) {
      context = new AudioContextClass();
      contextClass = AudioContextClass;
    }
    // A context made before a tap starts suspended; resume() is harmless otherwise.
    context.resume?.()?.catch?.(() => {});
    const now = context.currentTime;
    for (const note of JINGLE) {
      const begin = now + note.start;
      const end = begin + note.length;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(note.frequency, begin);
      gain.gain.setValueAtTime(0, begin);
      gain.gain.linearRampToValueAtTime(PEAK_GAIN, begin + ATTACK);
      gain.gain.linearRampToValueAtTime(0, end); // a gentle release
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(begin);
      oscillator.stop(end);
    }
    return Math.round(jingleSeconds() * 1000);
  } catch {
    return 0;
  }
}
