// The "real mistakes" the quiz offers as wrong choices. Plain functions of a
// time ({ hours: 0-23, minutes }), with no DOM, so they are easy to test.
// Each returns null when the mistake gives the right time again.
// Requirements: features/12-quiz.feature.

import { partOfDay, timeInWords, twelveHourClock, handAngles } from './time.js';

const dial = (h) => h % 12 || 12;
const toHours = (d, h) => (d % 12) + (h >= 12 ? 12 : 0);
const same = (a, b) => a.hours === b.hours && a.minutes === b.minutes;
const orNull = (time, mistake) => (same(time, mistake) ? null : mistake);

/** Reading the hour hand as the minutes and the minute hand as the hour. */
export function handsSwapped({ hours, minutes }) {
  const mistake = {
    hours: toHours(minutes / 5 || 12, hours),
    minutes: 5 * (dial(hours) % 12),
  };
  return orNull({ hours, minutes }, mistake);
}

/** Reading the hour as the next one from 30 minutes on, otherwise the last. Never returns null. */
export function nextOrLastHour({ hours, minutes }) {
  const d = dial(hours);
  const other = minutes >= 30 ? (d % 12) + 1 : (d + 10) % 12 + 1;
  return { hours: toHours(other, hours), minutes };
}

/** Counting the minutes from the wrong side of the clock. */
export function mirroredMinutes({ hours, minutes }) {
  return orNull({ hours, minutes }, { hours, minutes: (60 - minutes) % 60 });
}

export const FORMS = ['analog', 'digital', 'words'];

export const PAIRINGS = FORMS.flatMap((question) =>
  FORMS.filter((answer) => answer !== question).map((answer) => ({ question, answer })),
);

/** Whether two times look the same when shown in the given form. */
export function sameShown(a, b, form, wording = 'past') {
  if (form === 'analog') return a.hours % 12 === b.hours % 12 && a.minutes === b.minutes;
  if (form === 'digital') {
    const x = twelveHourClock(a.hours, a.minutes);
    const y = twelveHourClock(b.hours, b.minutes);
    return x.display === y.display && x.period === y.period;
  }
  return (
    timeInWords(a.hours, a.minutes, { style: wording }) ===
    timeInWords(b.hours, b.minutes, { style: wording })
  );
}

/** True when the hour and minute hands are within 15 degrees of each other. */
export function handsOverlap({ hours, minutes }) {
  const { hour, minute } = handAngles(hours, minutes);
  const apart = Math.abs(hour - minute) % 360;
  return Math.min(apart, 360 - apart) <= 15;
}

const MISTAKES = [handsSwapped, nextOrLastHour, mirroredMinutes];

const pick = (list, random) => list[Math.floor(random() * list.length)];

function randomTimeInHalf(hours, random) {
  const half = hours >= 12 ? 12 : 0;
  return { hours: half + Math.floor(random() * 12), minutes: 5 * Math.floor(random() * 12) };
}

/** The two wrong choices: real mistakes first, then random fair times. */
export function distractors(time, answerForm, { wording = 'past', random = Math.random } = {}) {
  const part = (t) => partOfDay(t.hours, t.minutes);
  const kept = [];
  const fair = (t) =>
    t !== null &&
    t.minutes % 5 === 0 &&
    t.hours >= 12 === time.hours >= 12 &&
    (answerForm !== 'words' || part(t) === part(time)) &&
    (answerForm !== 'analog' || !handsOverlap(t)) &&
    [time, ...kept].every((other) => !sameShown(t, other, answerForm, wording));
  for (const mistake of MISTAKES) {
    const t = mistake(time);
    if (kept.length < 2 && fair(t)) kept.push(t);
  }
  while (kept.length < 2) {
    const t = randomTimeInHalf(time.hours, random);
    if (fair(t)) kept.push(t);
  }
  return kept;
}

/**
 * A new question: a pairing and time that differ from the previous quiz's.
 * pairings: the pairings allowed (all of them by default; the screen passes
 * only those that fit the window). With one allowed pairing, only the time
 * differs from the previous quiz.
 */
export function newQuiz({ previous = null, wording = 'past', random = Math.random, pairings = PAIRINGS } = {}) {
  if (pairings.length === 0) throw new Error('newQuiz needs at least one pairing');
  const sameAs = (p, q) => p.question === q.question && p.answer === q.answer;
  const others = previous ? pairings.filter((p) => !sameAs(p, previous.pairing)) : pairings;
  const pairing = pick(others.length > 0 ? others : pairings, random);
  const clocks = pairing.question === 'analog' || pairing.answer === 'analog';
  let time;
  do time = { hours: Math.floor(random() * 24), minutes: 5 * Math.floor(random() * 12) };
  while ((previous && same(time, previous.time)) || (clocks && handsOverlap(time)));
  const wrong = distractors(time, pairing.answer, { wording, random });
  const rightIndex = Math.floor(random() * 3);
  const choices = [...wrong];
  choices.splice(rightIndex, 0, time);
  return { pairing, time, choices, rightIndex, chosen: null, right: null };
}

/** Records the child's pick. An answered quiz is returned unchanged. */
export function answerQuiz(quiz, index) {
  if (quiz.chosen !== null) return quiz;
  return { ...quiz, chosen: index, right: index === quiz.rightIndex };
}
