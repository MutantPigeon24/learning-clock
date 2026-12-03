// The quiz jingle (src/jingle.js): the notes it plays, and that a device with
// no Web Audio, or one whose audio throws, quietly plays nothing.

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { JINGLE, jingleSeconds, playJingle } from '../src/jingle.js';

/** A pretend AudioContext that records what is made and resumed. */
function fakeAudio() {
  const log = { oscillators: [], gains: [], resumes: 0, contexts: 0 };
  const param = () => ({
    values: [],
    setValueAtTime(v) { this.values.push(v); return this; },
    linearRampToValueAtTime(v) { this.values.push(v); return this; },
    exponentialRampToValueAtTime(v) { this.values.push(v); return this; },
  });
  class Fake {
    constructor() { log.contexts += 1; this.currentTime = 0; this.destination = {}; }
    resume() { log.resumes += 1; return Promise.resolve(); }
    createOscillator() {
      const o = { type: '', frequency: param(), connect() {}, start() {}, stop() {} };
      log.oscillators.push(o);
      return o;
    }
    createGain() {
      const g = { gain: param(), connect() {} };
      log.gains.push(g);
      return g;
    }
  }
  return { Fake, log };
}

describe('the jingle notes', () => {
  test('it is 1.5 to 2 seconds long', () => {
    assert.ok(jingleSeconds() >= 1.5 && jingleSeconds() <= 2.0, String(jingleSeconds()));
  });
  test('every note is a soft, middle pitch', () => {
    for (const n of JINGLE) assert.ok(n.frequency >= 400 && n.frequency <= 1600, String(n.frequency));
  });
  test('it rises: the last note is the highest', () => {
    const top = Math.max(...JINGLE.map((n) => n.frequency));
    assert.equal(JINGLE.at(-1).frequency, top);
  });
  test('notes start in order', () => {
    for (let i = 1; i < JINGLE.length; i += 1) assert.ok(JINGLE[i].start >= JINGLE[i - 1].start);
  });
  test('the list cannot be changed', () => {
    assert.ok(Object.isFrozen(JINGLE));
  });
});

describe('playing it', () => {
  test('with no Web Audio it plays nothing and does not throw', () => {
    assert.equal(playJingle(undefined), 0);
  });
  test('when the audio context throws it plays nothing and does not throw', () => {
    assert.equal(playJingle(class { constructor() { throw new Error('no audio'); } }), 0);
  });
  test('it returns the milliseconds until the end and makes one oscillator per note', () => {
    const { Fake, log } = fakeAudio();
    assert.equal(playJingle(Fake), Math.round(jingleSeconds() * 1000));
    assert.equal(log.oscillators.length, JINGLE.length);
    assert.equal(log.resumes, 1);
  });
  test('it stays soft: no gain goes above 0.2', () => {
    const { Fake, log } = fakeAudio();
    playJingle(Fake);
    for (const g of log.gains) for (const v of g.gain.values) assert.ok(v <= 0.2, String(v));
  });
  test('the context is shared and resumed on each play', () => {
    const { Fake, log } = fakeAudio();
    playJingle(Fake);
    playJingle(Fake);
    assert.equal(log.contexts, 1);
    assert.equal(log.resumes, 2);
  });
});
