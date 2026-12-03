import { test } from 'node:test';
import assert from 'node:assert/strict';
import { examples, parseTime } from './support/gherkin-examples.js';
import { partOfDay, handAngles } from '../src/time.js';
import { LOOKS, LOOK_IDS, pairsFor, partColours, contrastRatio, quizColours, fadeColour } from '../src/colours.js';
import { quizView } from '../src/quiz-view.js';
import { quizLayout, MIN_ANSWER_CLOCK, footerMinWidth, layoutFor, screenSizes, digitCardHeight, digitCardWidth, tooSmallForTheQuiz, TAG_BAND, wordsCardHeight, headingBoxHeight, HEADING_TEXTS, MIN_HEADING, SMALLEST_SIDE, QuizDoesNotFit, QuizWindowTooSmall, tagBoxes, tagPlaces, COLUMN_TAG } from '../src/layout.js';
import {
  handsSwapped, nextOrLastHour, mirroredMinutes,
  PAIRINGS, sameShown, handsOverlap, distractors, newQuiz, answerQuiz,
} from '../src/quiz.js';
import { burstSpots, fadedColours, fitRing, layoutOrTooSmall, focusAfterPlacing, hearItState, pairingsThatFit } from '../src/quiz-screen.js';
import { VIEWBOX } from '../src/clock-face.js';

const mistakes = [
  ['Getting the hands the wrong way round', handsSwapped],
  ['Reading the hour the hand is nearest', nextOrLastHour],
  ['Reading the minutes the wrong way round', mirroredMinutes],
];

for (const [outline, fn] of mistakes) {
  const rows = examples('12-quiz.feature', outline);
  assert.ok(rows.length > 0, `no examples for ${outline}`);
  for (const row of rows) {
    test(`${outline}: ${row.time}`, () => {
      const expected = row.mistake === '-' ? null : parseTime(row.mistake);
      assert.deepEqual(fn(parseTime(row.time)), expected);
    });
  }
}

const parseList = (text) => text.split(',').map((t) => parseTime(t.trim()));

const pickingRows = examples('12-quiz.feature', 'Picking the two wrong choices');
assert.ok(pickingRows.length > 0, 'no examples for Picking the two wrong choices');
for (const row of pickingRows) {
  test(`Picking the two wrong choices: ${row.time} as ${row.answer}`, () => {
    assert.deepEqual(distractors(parseTime(row.time), row.answer), parseList(row.offered));
  });
}

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

for (const wording of ['past', 'quarter']) {
  test(`2000 seeded quizzes are fair (${wording} wording)`, () => {
    const random = mulberry32(wording === 'past' ? 1 : 2);
    const seenPairings = new Set();
    const halves = new Set();
    let previous = null;
    for (let i = 0; i < 2000; i++) {
      const quiz = newQuiz({ previous, wording, random });
      const { pairing, time, choices, rightIndex } = quiz;
      const form = pairing.answer;
      seenPairings.add(`${pairing.question}>${pairing.answer}`);
      halves.add(time.hours >= 12);
      assert.equal(choices.length, 3);
      assert.deepEqual(choices[rightIndex], time);
      for (const c of choices) assert.equal(c.minutes % 5, 0);
      for (let a = 0; a < 3; a++) {
        for (let b = a + 1; b < 3; b++) {
          assert.ok(!sameShown(choices[a], choices[b], form, wording), JSON.stringify(quiz));
        }
      }
      choices.forEach((c, k) => {
        if (k === rightIndex) return;
        assert.equal(c.hours >= 12, time.hours >= 12);
        if (form === 'words') {
          assert.equal(partOfDay(c.hours, c.minutes), partOfDay(time.hours, time.minutes));
        }
      });
      if (form === 'analog') for (const c of choices) assert.ok(!handsOverlap(c));
      if (pairing.question === 'analog' || form === 'analog') assert.ok(!handsOverlap(time));
      if (previous) {
        assert.notDeepEqual(time, previous.time);
        assert.notDeepEqual(pairing, previous.pairing);
      }
      previous = quiz;
    }
    assert.equal(seenPairings.size, PAIRINGS.length);
    assert.equal(halves.size, 2);
  });
}

for (const form of ['analog', 'digital', 'words']) {
  for (const time of [{ hours: 12, minutes: 0 }, { hours: 0, minutes: 0 }]) {
    test(`two fair choices for ${time.hours}:00 as ${form}`, () => {
      for (const seed of [1, 2, 3, 4, 5]) {
      const wrong = distractors(time, form, { random: mulberry32(seed) });
      assert.equal(wrong.length, 2);
      for (const w of wrong) {
        assert.equal(w.hours >= 12, time.hours >= 12);
        assert.ok(!sameShown(w, time, form));
        if (form === 'words') assert.equal(partOfDay(w.hours, w.minutes), partOfDay(time.hours, time.minutes));
        if (form === 'analog') assert.ok(!handsOverlap(w));
      }
      assert.ok(!sameShown(wrong[0], wrong[1], form));
      }
    });
  }
}

test('newQuiz asks only the pairings it is given, and still never the same quiz twice in a row', () => {
  const allowed = PAIRINGS.filter((p) => p.answer !== 'analog');
  const random = mulberry32(11);
  const seen = new Set();
  let previous = null;
  for (let i = 0; i < 500; i++) {
    const quiz = newQuiz({ previous, random, pairings: allowed });
    assert.ok(allowed.includes(quiz.pairing), JSON.stringify(quiz.pairing));
    if (previous) {
      assert.notDeepEqual(quiz.pairing, previous.pairing);
      assert.notDeepEqual(quiz.time, previous.time);
    }
    seen.add(quiz.pairing);
    previous = quiz;
  }
  assert.equal(seen.size, allowed.length, 'every allowed pairing comes up');
});

test('newQuiz with one allowed pairing keeps it, with a new time each time', () => {
  const only = [PAIRINGS[0]];
  const random = mulberry32(12);
  let previous = newQuiz({ random, pairings: only });
  for (let i = 0; i < 50; i++) {
    const quiz = newQuiz({ previous, random, pairings: only });
    assert.deepEqual(quiz.pairing, only[0]);
    assert.notDeepEqual(quiz.time, previous.time);
    previous = quiz;
  }
  assert.throws(() => newQuiz({ pairings: [] }), /at least one pairing/);
});

test('handsOverlap', () => {
  for (const t of ['08:45', '12:00', '01:05']) assert.equal(handsOverlap(parseTime(t)), true, t);
  for (const t of ['07:45', '03:00', '09:15']) assert.equal(handsOverlap(parseTime(t)), false, t);
});

test('answerQuiz records the pick once', () => {
  const q = newQuiz({ random: mulberry32(7) });
  const right = answerQuiz(q, q.rightIndex);
  assert.equal(right.right, true);
  const wrongIndex = (q.rightIndex + 1) % 3;
  assert.equal(answerQuiz(q, wrongIndex).right, false);
  assert.equal(answerQuiz(right, wrongIndex), right);
});

const fixed = (over = {}) => ({
  pairing: { question: 'analog', answer: 'words' },
  time: { hours: 21, minutes: 45 },
  choices: [{ hours: 21, minutes: 10 }, { hours: 21, minutes: 45 }, { hours: 22, minutes: 45 }],
  rightIndex: 1, chosen: null, right: null, ...over,
});

const instructions = examples('12-quiz.feature', 'Telling the child what to do');
assert.ok(instructions.length > 0, 'no examples for Telling the child what to do');
for (const row of instructions) {
  test(`instruction for ${row.answer} answers`, () => {
    const quiz = fixed({ pairing: { question: 'digital', answer: row.answer } });
    assert.equal(quizView(quiz).instruction, row.instruction);
  });
}

test('before answering every choice waits and there is no result', () => {
  const v = quizView(fixed());
  assert.deepEqual(v.choices.map((c) => c.state), ['waiting', 'waiting', 'waiting']);
  assert.equal(v.result, null);
});

test('a right answer', () => {
  const v = quizView(answerQuiz(fixed(), 1));
  assert.deepEqual(v.choices.map((c) => c.state), ['faded', 'won', 'faded']);
  assert.deepEqual(v.result, { right: true, message: 'Hooray! You got it!', status: 'Hooray! 9:45 PM is right.' });
});

test('a wrong answer', () => {
  const v = quizView(answerQuiz(fixed(), 2));
  assert.deepEqual(v.choices.map((c) => c.state), ['faded', 'answer', 'picked']);
  assert.deepEqual(v.result, { right: false, message: 'This is the one.', status: 'You picked 10:45 PM. This is the one: 9:45 PM.' });
});

test('the analog question', () => {
  const { question } = quizView(fixed());
  assert.equal(question.form, 'analog');
  assert.equal(question.label, 'The clock to read');
  assert.deepEqual(question.angles, handAngles(21, 45));
});

test('analog choices are named by their time', () => {
  const quiz = fixed({
    pairing: { question: 'digital', answer: 'analog' },
    time: { hours: 19, minutes: 45 },
    choices: [{ hours: 21, minutes: 35 }, { hours: 19, minutes: 45 }, { hours: 19, minutes: 15 }],
  });
  assert.deepEqual(quizView(quiz).choices.map((c) => c.label),
    ['Clock showing 9:35 PM', 'Clock showing 7:45 PM', 'Clock showing 7:15 PM']);
});

test('digital shows carry the digits and period', () => {
  const quiz = fixed({ pairing: { question: 'analog', answer: 'digital' } });
  const c = quizView(quiz).choices[0];
  assert.deepEqual([c.form, c.hourDigits, c.minuteDigits, c.period, c.label], ['digital', '9', '10', 'PM', '9:10 PM']);
});

for (const id of LOOK_IDS) {
  test(`quizColours are readable and stand out in ${id}`, () => {
    const { tray, win, edge } = quizColours(id);
    const p = partColours(id, 'theme', true);
    const look = LOOKS[id];
    for (const c of [p.hourDigits, p.minuteDigits, p.hourWords, p.minuteWords, look.ink, look.sub]) {
      assert.ok(contrastRatio(c, win) >= 4.5, `${c} on ${win}`);
    }
    assert.ok(contrastRatio(win, tray) > contrastRatio(look.soft, tray));
    assert.ok(edge === null || contrastRatio(edge, tray) >= 3);
  });
}

// Coloured text sits on the win fill and on faded cards, in whatever hour and
// minute colours the child picked.
for (const id of LOOK_IDS) {
  for (const pair of pairsFor(id)) {
    test(`hour and minute text stays readable on the quiz cards in ${id} with ${pair.id}`, () => {
      const { win, faded } = quizColours(id, pair.id);
      const p = partColours(id, pair.id, true);
      for (const c of [p.hourDigits, p.minuteDigits, p.hourWords, p.minuteWords]) {
        assert.ok(contrastRatio(c, win) >= 4.5, `${c} on win ${win}`);
        const soft = fadeColour(c, faded);
        assert.ok(contrastRatio(soft, faded) >= 4.5, `${soft} on faded ${faded}`);
      }
    });
  }
}

test('the mockups\' colours', () => {
  assert.deepEqual(quizColours('sky'), { tray: '#FFFFFF', win: '#D0E3FC', faded: '#F3F5F7', edge: '#5E93DB' });
  assert.deepEqual(quizColours('space'), { tray: '#2E2B58', win: '#413F8B', faded: '#282555', edge: '#7574B5' });
});

test('fadeColour keeps 4.6:1, and leaves a low-contrast colour alone', () => {
  const faded = fadeColour('#0B2545', '#FFFFFF');
  assert.ok(contrastRatio(faded, '#FFFFFF') >= 4.6);
  assert.notEqual(faded, '#0B2545');
  assert.equal(fadeColour('#AAAAAA', '#FFFFFF'), '#AAAAAA');
});

test('scene follows the quiz time, and the helpers switch colours off', () => {
  const v = quizView(fixed(), { helpers: false });
  assert.equal(v.scene, 'night');
  assert.equal(v.colours.minutesRing, null);
  const q = quizView(fixed({ pairing: { question: 'words', answer: 'words' } }), { helpers: false });
  for (const part of q.question.sentence) assert.equal(part.colour, null);
  const on = quizView(fixed({ pairing: { question: 'words', answer: 'words' } }));
  assert.ok(on.question.sentence.some((part) => part.colour));
});

test('quarter wording in a word choice', () => {
  const quiz = fixed({ time: { hours: 9, minutes: 15 }, choices: [{ hours: 9, minutes: 15 }, { hours: 9, minutes: 20 }, { hours: 9, minutes: 25 }], rightIndex: 0 });
  const v = quizView(quiz, { wording: 'quarter' });
  assert.equal(v.choices[0].label, 'It is quarter past 9 in the morning.');
});

// Where everything goes on the quiz screen (quizLayout in src/layout.js).
const QUIZ_SIZES = [[1280, 800], [1024, 768], [1920, 1080], [800, 1280], [768, 1024],
  [412, 915], [360, 740], [915, 412], [640, 360], [1000, 900], [470, 470],
  [480, 480], [500, 500], [600, 600], [616, 656], [1064, 1048], [375, 667], [360, 640]];

const inside = (b, x0, y0, x1, y1) => b.x >= x0 && b.y >= y0 && b.x + b.w <= x1 && b.y + b.h <= y1;
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** A digital card's digits are 16 px or more, and the card is tall and wide enough for them. */
function checkDigits(z, box, digits, what) {
  assert.ok(digits >= 16, `${what} digits ${digits} px`);
  assert.ok(box.h >= Math.ceil(digitCardHeight(z, digits)), `${what} ${JSON.stringify(box)} is tall enough for ${digits} px digits`);
  assert.ok(box.w >= digitCardWidth(z, digits), `${what} ${JSON.stringify(box)} is wide enough for ${digits} px digits`);
}

// Where some pairings may not fit (QuizDoesNotFit); the screen then asks
// only the pairings that fit. Found by a 1 px scan; kept as tight as the
// data allows:
// - narrow phones held upright, 360–465 px wide and under 673 px tall: a
//   column of three 128 px clocks beside the question may not fit with a
//   16 px heading and the tags clear of the question (clock answers only);
// - short wide windows 620–631 px wide and under 415 px tall: three 128 px
//   clocks 18 px apart, or three cards wide enough for their tags, beside
//   or under the question may not fit (a clock question or clock answers).
const mayNotFit = (W, H, qf, af) =>
  (W < H && W < 466 && H < 673 && af === 'analog')
  || (W > H && W < 632 && H < 415 && (qf === 'analog' || af === 'analog'));

/**
 * What's wrong with the "This one" and "You picked" tags as the screen
 * places them (tagPlaces). Each tag stays on its own card, or past its edge
 * only where styles.css puts it: across a text card's top edge off phones,
 * above a clock card in a row (and up to 20 px past its sides), or left of
 * a clock card in a column. Each stays inside the screen's side margins (a
 * clock's tag 8 px from the edge or more, as styles.css allows in a
 * column), and clear of every other card, its ring, and its tag. Neighbouring cards
 * are far enough apart that the ring of "This one" and the dashed frame of
 * "You picked" never touch.
 */
function tagProblems(l, z, af) {
  const problems = [];
  const tags = tagPlaces(l, z, af);
  const column = af === 'analog' && l.choicesIn === 'column';
  const ring = z.phone ? 9 : 11;
  const grow = (b, g) => ({ x: b.x - g, y: b.y - g, w: b.w + 2 * g, h: b.h + 2 * g });
  tags.forEach((t, i) => {
    const c = l.choices[i];
    const own = af !== 'analog'
      ? (z.phone ? c : { x: c.x, y: c.y - 24, w: c.w, h: c.h + 24 })
      : column ? { x: c.x - (COLUMN_TAG.width / 16) * 18, y: c.y - 12, w: c.w + (COLUMN_TAG.width / 16) * 18, h: c.h + 12 }
        : { x: c.x - 20, y: c.y - 48, w: c.w + 40, h: c.h + 48 }; // above the clock, and into the gaps beside it
    if (!inside(t, own.x, own.y, own.x + own.w, own.y + own.h)) problems.push(`tag ${i + 1} ${JSON.stringify(t)} leaves its card ${JSON.stringify(c)}`);
    const margin = af === 'analog' ? 6 : z.px; // 8 px, less the 2 px to spare
    if (t.x < margin || t.x + t.w > z.W - margin || t.y < 0) problems.push(`tag ${i + 1} ${JSON.stringify(t)} is outside the screen's margins`);
    l.choices.forEach((o, j) => {
      // A clock's tag in a row sits above the clocks, where the next clock's
      // ring is rounded off, so it is checked against the card alone.
      const keepOff = af === 'analog' && !column ? o : grow(o, ring);
      if (j !== i && overlap(t, keepOff)) problems.push(`tag ${i + 1} meets choice ${j + 1} or its ring`);
      if (j > i && overlap(t, tags[j])) problems.push(`tags ${i + 1} and ${j + 1} meet`);
    });
  });
  for (let k = 1; k < 3; k++) {
    const [a, b] = [l.choices[k - 1], l.choices[k]];
    const apart = l.choicesIn === 'row' ? b.x - (a.x + a.w) : b.y - (a.y + a.h);
    if (apart < ring + 8 + 1) problems.push(`choices ${k} and ${k + 1} are ${apart} px apart: the ring and the dashed frame would touch`);
  }
  return problems;
}

/** Whether the tags can reach the question or its Hear it button. */
const tagsMeetQuestion = (l, phone, af) => {
  const tags = tagBoxes(l, phone, af);
  return [l.question, l.hearIt].some((b) => b && tags.some((t) => overlap(b, t)));
};

for (const [W, H] of QUIZ_SIZES) {
  for (const { question: qf, answer: af } of PAIRINGS) {
    test(`quizLayout ${W} × ${H}, ${qf} question, ${af} answers: everything fits`, () => {
      let l;
      try {
        l = quizLayout(W, H, qf, af);
      } catch (e) {
        assert.ok(e instanceof QuizDoesNotFit && mayNotFit(W, H, qf, af), `${e.message} (outside the bands where some pairings may not fit)`);
        return;
      }
      const z = screenSizes(W, H);
      const { pad, px, kid, phone } = z;
      const { question, close, trayBox, heading, choices, footer, hearIt } = l;
      assert.equal(l.shape, layoutFor(W, H).shape);
      assert.equal(choices.length, 3);
      const named = { question, close, heading, footer, choice1: choices[0], choice2: choices[1], choice3: choices[2] };
      if (qf === 'words') {
        assert.ok(hearIt, 'a words question has a Hear it button');
        assert.deepEqual([hearIt.w, hearIt.h], [kid, kid]);
        named.hearIt = hearIt;
      } else {
        assert.equal(hearIt, undefined, 'only a words question has Hear it');
      }
      for (const [name, b] of Object.entries(named)) {
        assert.ok(inside(b, px, pad, W - px, H - pad), `${name} ${JSON.stringify(b)} is inside the screen`);
      }
      // A side tray too narrow for Done and Another one has its footer along the bottom of the screen.
      const inTray = l.tray === 'bottom' ? { heading, footer, ...choices } : { heading, ...choices };
      for (const [name, b] of Object.entries(inTray)) {
        assert.ok(inside(b, trayBox.x, trayBox.y, trayBox.x + trayBox.w, trayBox.y + trayBox.h), `${name} is inside the tray`);
      }
      const all = Object.entries(named);
      for (let i = 0; i < all.length; i++) {
        for (let j = i + 1; j < all.length; j++) {
          assert.ok(!overlap(all[i][1], all[j][1]), `${all[i][0]} ${JSON.stringify(all[i][1])} and ${all[j][0]} ${JSON.stringify(all[j][1])} overlap`);
        }
      }
      const closeSide = phone ? 48 : 64;
      assert.deepEqual([close.w, close.h], [closeSide, closeSide]);
      for (const c of choices) {
        assert.ok(c.w >= 64 && c.h >= 64, `choice ${JSON.stringify(c)} is 64 px or more`);
        if (af === 'analog') {
          assert.equal(c.w, c.h, 'analog choices are square');
          assert.ok(c.w >= MIN_ANSWER_CLOCK, `answer clock ${c.w}`);
        }
      }
      if (qf === 'analog') assert.ok(question.w >= MIN_ANSWER_CLOCK && question.h >= MIN_ANSWER_CLOCK, `question clock ${JSON.stringify(question)}`);
      else assert.ok(question.h >= 56, `question card ${question.h} tall`);
      if (qf === 'digital') checkDigits(z, question, l.questionDigitSize, 'the question');
      else assert.equal(l.questionDigitSize, undefined);
      if (af === 'digital') for (const c of choices) checkDigits(z, c, l.choiceDigitSize, 'a choice');
      else assert.equal(l.choiceDigitSize, undefined);
      assert.ok(['bottom', 'side'].includes(l.tray));
      assert.ok(['row', 'column'].includes(l.choicesIn));
      if (l.choicesIn === 'column') {
        for (let k = 1; k < 3; k++) assert.ok(choices[k].y - (choices[k - 1].y + choices[k - 1].h) >= 24, 'choices in a column are 24 px apart');
      }
      assert.ok(footer.h >= kid);
      assert.ok(footer.w >= footerMinWidth(z), `footer ${footer.w} wide fits Done and Another one`);
      assert.ok(l.sentenceSize >= 16, `sentence ${l.sentenceSize} px`);
      assert.ok(l.headingSize >= MIN_HEADING && l.headingSize <= 34, `heading ${l.headingSize} px`);
      if (z.phone) assert.ok(l.headingSize <= 25, 'phones use the smaller heading');
      // The heading box holds the instruction and both results at headingSize.
      assert.ok(heading.h >= headingBoxHeight(l.headingSize, heading.w), `heading ${JSON.stringify(heading)} holds every heading text at ${l.headingSize} px`);
      // The "This one" and "You picked" tags never reach the question or Hear it.
      assert.ok(!tagsMeetQuestion(l, phone, af), 'the tags keep clear of the question and Hear it');
      // ...stay on their own cards and in the margins, and the rings never touch.
      assert.deepEqual(tagProblems(l, z, af), []);
    });
  }
}

// On phones the tags sit in a band at the top of a digital or words card,
// so what the card shows keeps all the room it needs below the band.
for (const [W, H] of QUIZ_SIZES.filter(([w, h]) => screenSizes(w, h).phone)) {
  test(`quizLayout ${W} × ${H}: phone cards keep the tags' band`, () => {
    const z = screenSizes(W, H);
    for (const { question: qf, answer: af } of PAIRINGS) {
      if (af === 'analog') continue;
      const l = quizLayout(W, H, qf, af);
      for (const c of l.choices) {
        const needs = af === 'digital' ? Math.ceil(digitCardHeight(z, l.choiceDigitSize)) : wordsCardHeight(z, c.w, l.sentenceSize);
        assert.ok(c.h >= needs + TAG_BAND, `${qf}→${af} choice ${c.h} tall, needs ${needs} + ${TAG_BAND}`);
      }
    }
  });
}

// Small squarish windows can't hold the brief's minimum sizes at all: three
// 128 px clocks need a row 420 px wide (18 px apart, plus 24 px margins: a
// short side of 468 px) or a column 432 px tall, besides the question,
// heading and footer. Windows with a short side under 360 px are
// below the phones the app supports. There quizLayout may throw
// (tooSmallForTheQuiz in layout.js). Everywhere else every pairing lays out
// or throws QuizDoesNotFit, at least one fits, and QuizDoesNotFit happens
// only in the bands named by mayNotFit.

test('quizLayout fits every window from 300 to 1600 px that is not too small', () => {
  const failures = [];
  for (let W = 300; W <= 1600; W += 12) {
    for (let H = 300; H <= 1600; H += 12) {
      const z = screenSizes(W, H);
      const { pad, px } = z;
      let fits = 0;
      for (const { question: qf, answer: af } of PAIRINGS) {
        let l;
        try {
          l = quizLayout(W, H, qf, af);
        } catch (e) {
          if (tooSmallForTheQuiz(W, H)) {
            if (!(e instanceof QuizDoesNotFit || e instanceof QuizWindowTooSmall)) failures.push(`${W} × ${H} ${qf}→${af}: ${e.message}`);
          } else if (!(e instanceof QuizDoesNotFit)) failures.push(`${W} × ${H} ${qf}→${af}: not a doesn't-fit error: ${e.message}`);
          else if (!mayNotFit(W, H, qf, af)) failures.push(`${W} × ${H} ${qf}→${af}: doesn't fit outside the bands where some pairings may not fit`);
          continue;
        }
        fits += 1;
        if (Math.min(W, H) < SMALLEST_SIDE) failures.push(`${W} × ${H} ${qf}→${af}: below the smallest phone, but laid out`);
        const boxes = [l.question, l.close, l.heading, l.footer, ...l.choices, ...(l.hearIt ? [l.hearIt] : [])];
        if (!boxes.every((b) => inside(b, px, pad, W - px, H - pad))) failures.push(`${W} × ${H} ${qf}→${af}: a box is outside the screen`);
        if (!(l.headingSize >= MIN_HEADING) || l.heading.h < headingBoxHeight(l.headingSize, l.heading.w)) failures.push(`${W} × ${H} ${qf}→${af}: heading ${JSON.stringify(l.heading)} too small at ${l.headingSize} px`);
        if (tagsMeetQuestion(l, z.phone, af)) failures.push(`${W} × ${H} ${qf}→${af}: a tag reaches the question or Hear it`);
        for (const p of tagProblems(l, z, af)) failures.push(`${W} × ${H} ${qf}→${af}: ${p}`);
        if (qf === 'digital' && !(l.questionDigitSize >= 16)) failures.push(`${W} × ${H} ${qf}→${af}: question digits ${l.questionDigitSize}`);
        if (af === 'digital' && !(l.choiceDigitSize >= 16)) failures.push(`${W} × ${H} ${qf}→${af}: choice digits ${l.choiceDigitSize}`);
      }
      if (!tooSmallForTheQuiz(W, H) && fits === 0) failures.push(`${W} × ${H}: no pairing fits`);
    }
  }
  assert.deepEqual(failures.slice(0, 10), []);
});

test('the pairings that fit: all six on a tablet, the clock-answer ones may drop out on a narrow phone, none below 360 px', () => {
  assert.deepEqual(pairingsThatFit(1280, 800), PAIRINGS);
  const narrow = pairingsThatFit(360, 640);
  assert.ok(narrow.length > 0 && narrow.length < PAIRINGS.length, `360 × 640: ${narrow.length} pairings`);
  for (const p of PAIRINGS.filter((q) => !narrow.includes(q))) {
    assert.equal(p.answer, 'analog', 'only clock answers drop out');
    assert.throws(() => quizLayout(360, 640, p.question, p.answer), QuizDoesNotFit);
  }
  assert.deepEqual(pairingsThatFit(320, 640), []);
  // Any other failure is a bug and is thrown.
  assert.throws(() => pairingsThatFit(1280, 800, () => { throw new Error('a bug'); }), /a bug/);
});

for (const [W, H] of [[768, 1024], [800, 1280], [1280, 800]]) {
  test(`quizLayout ${W} × ${H}: the question is centred on the screen`, () => {
    for (const { question: qf, answer: af } of PAIRINGS) {
      const { question } = quizLayout(W, H, qf, af);
      assert.ok(Math.abs(question.x + question.w / 2 - W / 2) <= 2, `${qf}→${af}: ${JSON.stringify(question)}`);
    }
  });
}

for (const { question: qf, answer: af } of PAIRINGS) {
  test(`quizLayout matches the mockups: ${qf} question, ${af} answers`, () => {
    const l = quizLayout(1280, 800, qf, af);
    assert.equal(l.tray, 'bottom');
    assert.equal(l.choicesIn, 'row');
    const row = l.choices[0];
    if (af === 'analog') assert.ok(row.w >= 300, `answer clocks ${row.w}`);
    const top = Math.min(...l.choices.map((c) => c.y));
    const bottom = Math.max(...l.choices.map((c) => c.y + c.h));
    assert.ok(top - (l.heading.y + l.heading.h) >= 36, 'room for the burst above the row');
    assert.ok(l.footer.y - bottom >= 36, 'room for the burst below the row');
    assert.equal(quizLayout(412, 915, qf, af).choicesIn, 'column');
  });
}

// The quiz screen's own logic (src/quiz-screen.js): the faded colours and
// where the burst's pieces go.
const gap = (a, b) => Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w), b.y - (a.y + a.h), a.y - (b.y + b.h));

for (const id of LOOK_IDS) {
  test(`faded choices keep their colours readable in ${id}`, () => {
    const look = LOOKS[id];
    const card = quizColours(id).faded;
    for (const helpers of [true, false]) {
      const c = fadedColours(partColours(id, 'theme', helpers), { card, face: look.face, soft: look.soft });
      for (const k of ['hourDigits', 'minuteDigits', 'hourWords', 'minuteWords', 'plainText']) assert.ok(contrastRatio(c[k], card) >= 4.5, `${k} ${c[k]}`);
      for (const k of ['hourHand', 'minuteHand', 'hourNumbers']) assert.ok(contrastRatio(c[k], look.face) >= 4.5 || c[k] === partColours(id, 'theme', helpers)[k], `${k} ${c[k]}`);
      assert.equal(c.minutesRing === null, !helpers);
      // The plain text is lightened toward the card, so the faded card reads as quieter.
      assert.ok(contrastRatio(c.plainText, card) < contrastRatio(look.ink, card), 'plain text fades');
    }
  });
}

/** The burst for the middle choice of a quizLayout, with its text in the middle of the card. */
function burstAt(W, H, question, answer, textW, textH) {
  const l = quizLayout(W, H, question, answer);
  const card = l.choices[1];
  const round = answer === 'analog';
  const content = round
    ? { x: card.x + 8, y: card.y + 8, w: card.w - 16, h: card.h - 16 }
    : { x: card.x + (card.w - textW) / 2, y: card.y + (card.h - textH) / 2, w: textW, h: textH };
  const headingText = { x: l.heading.x + l.heading.w / 2 - 170, y: l.heading.y + (l.heading.h - 40) / 2, w: 340, h: 40 };
  const buttons = { x: l.footer.x + l.footer.w / 2 - 180, y: l.footer.y + 4, w: 360, h: l.footer.h - 8 };
  const tick = { x: card.x + card.w - 52, y: card.y + 10, w: 42, h: 42 };
  const keepClear = [l.choices[0], l.choices[2], headingText, buttons, tick];
  const phone = screenSizes(W, H).phone;
  return { l, card, content, keepClear, pieces: burstSpots({ card, content, round, keepClear, bounds: l.trayBox, phone }) };
}

for (const [W, H, q, a, tw, th] of [[1280, 800, 'analog', 'digital', 240, 72], [1280, 800, 'digital', 'analog'], [1280, 800, 'analog', 'words', 300, 130], [412, 915, 'analog', 'words', 230, 60], [412, 915, 'words', 'digital', 170, 40], [800, 1280, 'digital', 'analog']]) {
  test(`the burst at ${W} × ${H} (${q} → ${a}) stays clear of words and the other cards`, () => {
    const { l, content, keepClear, pieces } = burstAt(W, H, q, a, tw, th);
    assert.ok(pieces.length >= 4 && pieces.length <= 11, `${pieces.length} pieces`);
    for (const p of pieces) {
      assert.ok(inside(p, l.trayBox.x, l.trayBox.y, l.trayBox.x + l.trayBox.w, l.trayBox.y + l.trayBox.h), 'inside the tray');
      for (const b of keepClear) assert.ok(gap(p, b) >= 12, `piece ${JSON.stringify(p)} is 12 px from ${JSON.stringify(b)}`);
      if (a === 'analog') {
        const r = content.w / 2;
        const dx = Math.max(p.x - (content.x + r), 0, content.x + r - (p.x + p.w));
        const dy = Math.max(p.y - (content.y + r), 0, content.y + r - (p.y + p.h));
        assert.ok(Math.hypot(dx, dy) >= r + 12, 'clear of the clock');
      } else {
        assert.ok(gap(p, content) >= 12, 'clear of the text');
      }
    }
    // Pieces never overlap each other.
    for (const [i, p] of pieces.entries()) for (const o of pieces.slice(i + 1)) assert.ok(gap(p, o) > 0);
    assert.ok(pieces.every((p) => typeof p.dx === 'number' && typeof p.dy === 'number'));
    assert.ok(pieces.some((p) => p.sparkle) && pieces.some((p) => !p.sparkle));
  });
}

test('a tablet row gets about 11 pieces', () => {
  assert.equal(burstAt(1280, 800, 'analog', 'digital', 240, 72).pieces.length, 11);
});

// A stand-in clock: its width on screen and its ring numbers' font-size.
function fakeClock(width) {
  const attrs = {};
  const ring = { setAttribute: (k, v) => { attrs[k] = v; }, getAttribute: (k) => attrs[k] ?? null };
  return { ring, svg: { getBoundingClientRect: () => ({ width }), querySelector: (sel) => (sel === '[data-part="ring-numbers"]' ? ring : null) } };
}

test('a repainted clock sizes its own ring numbers, 16 px or more on screen', () => {
  for (const width of [MIN_ANSWER_CLOCK, 160, 200, 240, 320, 480]) {
    const { ring, svg } = fakeClock(width);
    const set = fitRing(svg);
    assert.equal(ring.getAttribute('font-size'), set, `${width} px clock`);
    assert.ok((Number(set) * width) / VIEWBOX >= 16 - 1e-9, `${width} px clock: ${set} units`);
  }
});

test('repainting a clock gives the same ring number size as before', () => {
  const before = fakeClock(200);
  const after = fakeClock(200); // the rebuilt face, same size on screen
  assert.equal(fitRing(after.svg), fitRing(before.svg));
  assert.equal(after.ring.getAttribute('font-size'), before.ring.getAttribute('font-size'));
});

test('a clock not on the page yet is left for the next layout pass', () => {
  const { ring, svg } = fakeClock(0);
  assert.equal(fitRing(svg), null);
  assert.equal(ring.getAttribute('font-size'), null);
});

// --- The quiz screen's choices that need no page -------------------------------

test('a window too small for the quiz gets the too-small card, not an error', () => {
  // Some pairings still fit here; the rest get null (the card), never an error.
  const results = PAIRINGS.map(({ question: qf, answer: af }) => layoutOrTooSmall(360, 400, qf, af));
  assert.ok(results.includes(null), 'some pairing is too big for 360 × 400');
  for (const l of results) assert.ok(l === null || l.choices.length === 3);
  assert.ok(tooSmallForTheQuiz(360, 600));
  assert.ok(!tooSmallForTheQuiz(1280, 800));
  assert.ok(!tooSmallForTheQuiz(412, 915));
  assert.ok(!tooSmallForTheQuiz(375, 667));
});

test('a short side under 360 px is too small for the quiz, at every pairing', () => {
  for (const [W, H] of [[320, 640], [640, 320], [359, 1000], [320, 568]]) {
    assert.ok(tooSmallForTheQuiz(W, H), `${W} × ${H}`);
    for (const { question: qf, answer: af } of PAIRINGS) {
      assert.throws(() => quizLayout(W, H, qf, af), /360 px/);
      assert.equal(layoutOrTooSmall(W, H, qf, af), null);
    }
  }
});

// The heading estimate the layout uses: each text's words wrap within the
// box, and the right result keeps room for its two pictures.
test('the heading estimate: one line where the longest text fits, more lines in a narrow box', () => {
  // Every heading the screen can show is in the estimate.
  const texts = HEADING_TEXTS.map((h) => h.text);
  let previous = null;
  for (let i = 0; i < 60; i++) {
    const quiz = newQuiz({ previous, random: mulberry32(i) });
    previous = quiz;
    const shown = [quizView(quiz).instruction, ...[0, 1, 2].map((k) => quizView(answerQuiz(quiz, k)).result.message)];
    for (const text of shown) assert.ok(texts.includes(text), `"${text}" is in HEADING_TEXTS`);
  }
  // At 25 px the longest instruction (13.28 em, measured) needs about 344 px for one line.
  assert.equal(headingBoxHeight(25, 364), 52);
  assert.equal(headingBoxHeight(25, 312), Math.ceil(2.5 * 25));
  assert.ok(headingBoxHeight(25, 104) > 100, 'a box 104 px wide needs many lines at 25 px');
  assert.equal(headingBoxHeight(16, 60), Infinity, '"Hooray!" and its pictures need more than 60 px');
});

test('a window big enough for the quiz gets its layout', () => {
  const l = layoutOrTooSmall(1280, 800, 'analog', 'digital');
  assert.equal(l.choices.length, 3);
});

test("only the layout's own doesn't-fit errors show the too-small card; any other failure is thrown", () => {
  const broken = () => {
    throw new Error('a bug');
  };
  assert.throws(() => layoutOrTooSmall(1280, 800, 'analog', 'digital', broken), /a bug/);
  assert.throws(() => layoutOrTooSmall(360, 600, 'analog', 'digital', broken), /a bug/);
  const doesNotFit = (W, H, q, a) => {
    throw new QuizDoesNotFit(W, H, q, a);
  };
  assert.equal(layoutOrTooSmall(360, 640, 'words', 'analog', doesNotFit), null);
  assert.equal(layoutOrTooSmall(320, 640, 'words', 'analog'), null, 'a short side under 360 px');
});

test('focus after the quiz is placed: the too-small card while too small, the heading once it grows back', () => {
  // Too small: focus goes to the card unless it is on the card or on Close quiz.
  assert.equal(focusAfterPlacing({ tooSmall: true, focus: 'elsewhere' }), 'card');
  assert.equal(focusAfterPlacing({ tooSmall: true, focus: 'card' }), null);
  assert.equal(focusAfterPlacing({ tooSmall: true, focus: 'close' }), null);
  // Big enough again: focus left on the (now hidden) card moves to the heading.
  assert.equal(focusAfterPlacing({ tooSmall: false, focus: 'card' }), 'title');
  assert.equal(focusAfterPlacing({ tooSmall: false, focus: 'close' }), null);
  assert.equal(focusAfterPlacing({ tooSmall: false, focus: 'elsewhere' }), null);
});

test("the quiz's Hear it with no voice is named and disabled like the clock screen's", () => {
  assert.deepEqual(hearItState('ready'), { name: 'Hear it', disabled: false });
  assert.deepEqual(hearItState('checking'), { name: 'Hear it', disabled: false });
  assert.deepEqual(hearItState('none'), { name: 'Hear it. Not available: this device has no voice.', disabled: true });
});
