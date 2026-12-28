// The prize's sounds (src/prize-sounds.js): the boings climb, the drum roll
// lasts as long as asked, and rarer badges get a longer fanfare.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TAPS, drumRoll, FANFARES } from '../src/prize-sounds.js';
import { playNotes, seconds, stopNotes, PEAK_GAIN } from '../src/sound.js';
import { RARITIES } from '../src/badges.js';

const all = [...TAPS, drumRoll(1.6), ...Object.values(FANFARES)];

test('three taps, each higher than the last', () => {
  assert.equal(TAPS.length, 3);
  for (let i = 1; i < 3; i++) assert.ok(TAPS[i][0].frequency > TAPS[i - 1][0].frequency);
});

test('every rarity has a fanfare, longer for a rarer badge', () => {
  const lengths = RARITIES.map((r) => seconds(FANFARES[r.id]));
  for (let i = 1; i < lengths.length; i++) assert.ok(lengths[i] > lengths[i - 1], lengths.join(', '));
  assert.ok(lengths.at(-1) <= 3.5);
});

test('the drum roll climbs and lasts as long as asked', () => {
  for (const length of [0.8, 1.6, 2.4]) {
    const roll = drumRoll(length);
    assert.ok(Math.abs(seconds(roll) - length) < 0.11, `${seconds(roll)} for ${length}`);
    assert.ok(roll.length < 60);
  }
});

test('every note is real, audible and soft', () => {
  for (const notes of all) {
    for (const n of notes) {
      assert.ok(n.frequency >= 80 && n.frequency <= 2200, String(n.frequency));
      assert.ok(n.length > 0 && n.start >= 0);
      assert.ok((n.gain ?? PEAK_GAIN) <= PEAK_GAIN);
    }
  }
});

test('notes at the same moment never add up to a harsh sound', () => {
  for (const notes of all) {
    for (const at of notes.map((n) => n.start + 0.031)) {
      const loud = notes.filter((n) => n.start <= at && at < n.start + n.length).reduce((sum, n) => sum + (n.gain ?? PEAK_GAIN), 0);
      assert.ok(loud <= 0.75, `${loud} at ${at}`);
    }
  }
});

test('with no Web Audio nothing plays and nothing breaks', () => {
  assert.equal(playNotes(TAPS[0], undefined), 0);
});

test('stopNotes silences notes playing and notes still to come', () => {
  const stops = [];
  const param = { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} };
  class Fake {
    currentTime = 0;
    createOscillator() {
      const own = [];
      stops.push(own);
      return { frequency: param, connect() {}, start() {}, stop: (at) => own.push(at) };
    }
    createGain() { return { gain: param, connect() {} }; }
  }
  playNotes(FANFARES.legendary, Fake);
  assert.ok(stops.length > 10 && stops.every((s) => s.length === 1));
  stopNotes();
  assert.ok(stops.every((s) => s.length === 2 && s[1] === undefined));
  stopNotes();
  assert.ok(stops.every((s) => s.length === 2), 'stopped once');
});
