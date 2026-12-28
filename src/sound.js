// Short tunes made here with the Web Audio API, so there are no sound files
// to load and they work offline: the quiz jingle and the prize's sounds.
//
// No DOM. The audio context class is passed in, so this can be tested in Node
// with a pretend one. A device with no Web Audio, or one whose audio throws,
// plays nothing and raises no error; what's on screen still shows.
//
// A note: { frequency, start, length } in hertz and seconds, and optionally
// to (it slides to this frequency), type (the wave's shape) and gain.

/** The softest it may be: the loudest any note gets. */
export const PEAK_GAIN = 0.15;
const ATTACK = 0.03;

let context = null;
let contextClass = null;
let playing = []; // the oscillators started and not yet over

/** How long some notes last, in seconds. */
export const seconds = (notes) => Math.max(...notes.map((n) => n.start + n.length));

/**
 * Plays some notes. Returns the milliseconds until they end, or 0 when they
 * can't play. One audio context is made on first use and kept.
 */
export function playNotes(notes, AudioContextClass = globalThis.AudioContext) {
  try {
    if (!AudioContextClass) return 0;
    if (!context || contextClass !== AudioContextClass) {
      context = new AudioContextClass();
      contextClass = AudioContextClass;
    }
    // A context made before a tap starts suspended; resume() is harmless otherwise.
    context.resume?.()?.catch?.(() => {});
    const now = context.currentTime;
    for (const note of notes) {
      const begin = now + note.start;
      const end = begin + note.length;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = note.type ?? 'triangle';
      oscillator.frequency.setValueAtTime(note.frequency, begin);
      if (note.to) oscillator.frequency.exponentialRampToValueAtTime(note.to, end);
      gain.gain.setValueAtTime(0, begin);
      gain.gain.linearRampToValueAtTime(Math.min(note.gain ?? PEAK_GAIN, PEAK_GAIN), begin + Math.min(ATTACK, note.length / 3));
      gain.gain.linearRampToValueAtTime(0, end); // a gentle release
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(begin);
      oscillator.stop(end);
      playing.push(oscillator);
      oscillator.onended = () => { playing = playing.filter((o) => o !== oscillator); };
    }
    return Math.round(seconds(notes) * 1000);
  } catch {
    return 0;
  }
}

/** Stops everything playNotes started, notes still to come included. */
export function stopNotes() {
  for (const oscillator of playing) {
    try {
      oscillator.stop();
    } catch {
      // already over
    }
  }
  playing = [];
}
