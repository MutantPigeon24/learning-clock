// The quiz screen (12-quiz.feature): a full-screen <dialog> over the
// question's time-of-day scene, with the question at the top and a tray
// holding the heading, the three choices, and Done and Another one.
//
// What it shows comes from quizView (quiz-view.js) and where it goes from
// quizLayout (layout.js); this file puts them on the page and handles the
// taps. burstSpots and fadedColours have no DOM, so they are tested in Node.

import { newQuiz, answerQuiz, PAIRINGS } from './quiz.js';
import { quizView } from './quiz-view.js';
import { fadeColour, LOOKS, quizColours } from './colours.js';
import { clockFaceMarkup, paintFace, ringFontSize, VIEWBOX } from './clock-face.js';
import { playJingle } from './jingle.js';
import { MIN_HEADING, quizLayout, screenSizes, starSpot, QuizDoesNotFit, QuizWindowTooSmall } from './layout.js';
import { setUpPanel } from './panel.js';
import { STARS } from './prizes.js';
import { LOOK_STYLES, MOTIFS, ringArt } from './look-art.js';
import { quizSky } from './scene-art.js';

const SPARKLE = 'M12 1.5 L14.4 9.6 L22.5 12 L14.4 14.4 L12 22.5 L9.6 14.4 L1.5 12 L9.6 9.6z';
const SPARKLE_FILL = '#FFD43B';
/** How long the burst lasts, in ms. */
const BURST_MS = 1500;
/** Burst pieces keep this far from text and from the other cards. */
const CLEAR = 12;
const MOST_PIECES = 11;
/** The text and digits on the cards are never smaller than this (the heading: MIN_HEADING). */
const MIN_TEXT = 16;
/** After a fifth star, the present comes this long after the jingle: time to see the answer and hear "Hooray!". */
const PRESENT_MS = 1400;
const STAR = 'M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.4 7-6.4-3.5-6.4 3.5 1.4-7L1.8 9.2l7.1-.9z';
const LEFT_HALF = 'M12 1.8V17.6L5.6 21.1l1.4-7L1.8 9.2l7.1-.9z';
const RIGHT_HALF = 'M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.4 7L12 17.6z';

// --- No DOM: tested in Node --------------------------------------------------

/**
 * The colours of a faded choice: every hour, minute and plain colour keeps
 * its hue, lightened toward what it sits on only as far as 4.6:1 allows.
 * colours: a partColours result. card: the faded card. face/soft: the clock
 * face and the minutes ring's background.
 */
export function fadedColours(colours, { card, face, soft }) {
  const on = (bg) => (c) => (c ? fadeColour(c, bg) : c);
  const onCard = on(card);
  const onFace = on(face);
  return {
    ...colours,
    hourDigits: onCard(colours.hourDigits), minuteDigits: onCard(colours.minuteDigits),
    hourWords: onCard(colours.hourWords), minuteWords: onCard(colours.minuteWords),
    plainText: onCard(colours.plainText),
    hourHand: onFace(colours.hourHand), minuteHand: onFace(colours.minuteHand), hourNumbers: onFace(colours.hourNumbers),
    minutesRing: on(soft)(colours.minutesRing),
  };
}

const grow = (b, by) => ({ x: b.x - by, y: b.y - by, w: b.w + 2 * by, h: b.h + 2 * by });
const meets = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const within = (a, b) => a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;

/** How far a box is from a circle's edge (negative when they meet). */
function fromCircle(box, { cx, cy, r }) {
  const dx = Math.max(box.x - cx, 0, cx - (box.x + box.w));
  const dy = Math.max(box.y - cy, 0, cy - (box.y + box.h));
  return Math.hypot(dx, dy) - r;
}

/**
 * Where the burst's pieces go, as boxes { x, y, w, h, sparkle, dx, dy }:
 * just above and below the chosen card, in its own empty sides and corners,
 * and beside it where the tray has room. dx/dy point back toward the card,
 * for the pieces to spring from.
 *
 * card: the chosen card's box. content: the box of what it shows (round:
 * true for a clock, which is a circle). keepClear: boxes to stay CLEAR px
 * from (the other cards, the heading's text, the buttons). bounds: the box
 * the pieces stay inside (the tray). phone: smaller pieces.
 */
export function burstSpots({ card, content, round = false, keepClear = [], bounds, phone = false }) {
  const big = phone ? 20 : 26;
  const small = phone ? 18 : 20;
  const near = 6; // from the card's edge, over the ring's gap
  const candidates = [];
  const add = (cx, cy, s) => candidates.push({ cx, cy, s });
  for (const fx of [0.14, 0.38, 0.62, 0.86]) add(card.x + card.w * fx, card.y - near - big / 2, big);
  for (const fx of [0.2, 0.5, 0.8]) add(card.x + card.w * fx, card.y + card.h + near + small / 2, small);
  const left = (content.x - card.x) / 2;
  const right = (card.x + card.w - (content.x + content.w)) / 2;
  for (const fy of [0.28, 0.72]) add(card.x + left, card.y + card.h * fy, small);
  for (const fy of [0.5, 0.86]) add(card.x + card.w - right, card.y + card.h * fy, small);
  const corner = small / 2 + 12;
  for (const [cx, cy] of [[card.x + corner, card.y + card.h - corner], [card.x + corner, card.y + corner], [card.x + card.w - corner, card.y + card.h - corner]]) add(cx, cy, small);
  for (const fy of [0.3, 0.7]) {
    add(card.x - near - small / 2, card.y + card.h * fy, small);
    add(card.x + card.w + near + small / 2, card.y + card.h * fy, small);
  }

  const circle = { cx: content.x + content.w / 2, cy: content.y + content.h / 2, r: Math.min(content.w, content.h) / 2 };
  const clearOfContent = (box) => (round ? fromCircle(box, circle) >= CLEAR : !meets(box, grow(content, CLEAR)));
  const chosen = [];
  for (const { cx, cy, s } of candidates) {
    if (chosen.length === MOST_PIECES) break;
    const box = { x: Math.round(cx - s / 2), y: Math.round(cy - s / 2), w: s, h: s };
    if (!within(box, bounds) || !clearOfContent(box)) continue;
    if (keepClear.some((b) => meets(box, grow(b, CLEAR)))) continue;
    if (chosen.some((b) => meets(box, grow(b, 4)))) continue;
    chosen.push(box);
  }
  const middle = { x: card.x + card.w / 2, y: card.y + card.h / 2 };
  return chosen.map((b, i) => ({
    ...b,
    sparkle: i % 3 === 2,
    dx: Math.round((middle.x - (b.x + b.w / 2)) * 0.4),
    dy: Math.round((middle.y - (b.y + b.h / 2)) * 0.4),
  }));
}

/**
 * The quiz's layout, or null when this pairing doesn't fit the window, or
 * the window is too small for the quiz at all (it then shows a plain
 * message). Any other failure is a bug, so it is thrown, not hidden behind
 * the message. fit: quizLayout (a stand-in in tests).
 */
export function layoutOrTooSmall(W, H, questionForm, answerForm, fit = quizLayout) {
  try {
    return fit(W, H, questionForm, answerForm);
  } catch (error) {
    if (error instanceof QuizDoesNotFit || error instanceof QuizWindowTooSmall) return null;
    throw error;
  }
}

/**
 * The pairings quizLayout can lay out in a window this size, so a new quiz
 * asks only one of those (on narrow phones held upright, clock answers may
 * not fit; on short wide windows just over 620 px wide, a clock question or
 * clock answers may not fit). None in a window too small for the quiz.
 */
export function pairingsThatFit(W, H, fit = quizLayout) {
  return PAIRINGS.filter((p) => layoutOrTooSmall(W, H, p.question, p.answer, fit) !== null);
}

/**
 * Where focus goes after the quiz is placed, or null to leave it. tooSmall:
 * whether the window is too small now. focus: where it is ('card', the
 * too-small card; 'close', Close quiz; or 'elsewhere'). The card takes focus
 * while the window is too small; once it grows back, focus left on the
 * hidden card moves to the heading.
 */
export function focusAfterPlacing({ tooSmall, focus }) {
  if (tooSmall) return focus === 'elsewhere' ? 'card' : null;
  return focus === 'card' ? 'title' : null;
}

/**
 * The quiz's Hear it button for the reader's voice state ('checking',
 * 'ready' or 'none'): with no voice it stays in place but is named and
 * disabled like the clock screen's read-aloud button.
 */
export function hearItState(voice) {
  return voice === 'none'
    ? { name: 'Hear it. Not available: this device has no voice.', disabled: true }
    : { name: 'Hear it', disabled: false };
}

/** The stars so far, as they are read out. */
export function spokenStars(stars) {
  const full = Math.floor(stars);
  const half = stars > full;
  return `${half ? (full ? `${full} and a half` : 'half a star') : full} of ${STARS} stars`;
}

/**
 * The row of five stars, each full, half full or empty. change: 'won' pops
 * the newest full star in; 'lost' fades out the half that was just taken.
 */
export function starRow(stars, change) {
  const full = Math.floor(stars);
  const half = stars > full;
  return Array.from({ length: STARS }, (_, i) => {
    const kind = i < full ? ' is-won' : half && i === full ? ' is-half' : '';
    const popping = change === 'won' && i === full - 1 ? ' is-new' : '';
    const fill = kind === ' is-half' ? `<path class="quiz-star-half" d="${LEFT_HALF}"/>` : '';
    const lost = change === 'lost' && i === full ? `<path class="quiz-star-lost" d="${half ? RIGHT_HALF : LEFT_HALF}"/>` : '';
    return `<span class="quiz-star${kind}${popping}"><svg viewBox="0 0 24 24"><path d="${STAR}"/>${fill}${lost}</svg></span>`;
  }).join('');
}

// --- The page ----------------------------------------------------------------

const svgPicture = (path, fill, stroke, turn = 0) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}" fill="${fill}" stroke="${stroke}" stroke-width="1.2" transform="rotate(${turn} 12 12)"/></svg>`;

function setBox(el, { x, y, w, h }) {
  el.style.setProperty('--x', `${x}px`);
  el.style.setProperty('--y', `${y}px`);
  el.style.setProperty('--w', `${w}px`);
  el.style.setProperty('--h', `${h}px`);
}

/**
 * Sizes one clock's ring numbers for the size it is on screen, so they are
 * never under 16 px. A clock not on the page yet (no width) is left for the
 * next layout pass. Returns the size set, or null.
 */
export function fitRing(svg) {
  const width = svg.getBoundingClientRect().width;
  if (!(width > 0)) return null;
  const size = String(ringFontSize(width));
  svg.querySelector('[data-part="ring-numbers"]').setAttribute('font-size', size);
  return size;
}

/**
 * Puts one time on the page, in its form. colours: a partColours result (or
 * fadedColours). tint: what happens to the sentence's word colours (faded
 * choices lighten them). helpers: whether the minutes ring shows.
 */
function showTime(holder, shown, { colours, tint = (c) => c, look, helpers }) {
  if (shown.form === 'analog') {
    holder.innerHTML = clockFaceMarkup({ interactive: false });
    const svg = holder.firstElementChild;
    svg.querySelector('[data-part="ring-dress"]').innerHTML = ringArt(VIEWBOX / 2, look);
    paintFace(svg, { angles: shown.angles, colours, helpers, label: shown.label });
    fitRing(svg); // a repaint (such as on answering) keeps the numbers' size
    return;
  }
  if (shown.form === 'digital') {
    holder.innerHTML = '<p class="digits"><span class="digits-time"><span class="quiz-hour"></span>:<span class="quiz-minute"></span></span><span class="digits-period"></span></p>';
    const hour = holder.querySelector('.quiz-hour');
    const minute = holder.querySelector('.quiz-minute');
    hour.textContent = shown.hourDigits;
    hour.style.color = colours.hourDigits;
    minute.textContent = shown.minuteDigits;
    minute.style.color = colours.minuteDigits;
    holder.querySelector('.digits-period').textContent = shown.period;
    return;
  }
  const sentence = document.createElement('p');
  sentence.className = 'sentence';
  sentence.append(
    ...shown.sentence.map(({ text, colour }) => {
      if (!colour) return document.createTextNode(text);
      const span = document.createElement('span');
      span.className = 'linked';
      span.style.color = tint(colour);
      span.textContent = text;
      return span;
    }),
  );
  holder.replaceChildren(sentence);
}

/**
 * Sets up the quiz. opener: the Quiz button. getOptions(): { look, pair,
 * helpers, wording }. reader: the read-aloud reader. getRate(): the talking
 * speed. onScene(name): shows that scene behind. onPlace(room): what the scene's
 * pictures keep clear of, for placeCast in cast-spots.js, and the open sky. onClose(): puts the clock
 * screen's own scene back. prizes: { stars(), answer(right), open() }, the
 * stars so far, an answer to count, and opening the present (which the quiz
 * does once there are five). Returns { showVoice(state), next(), close() }:
 * showVoice is for the reader's changes (a reader state: { voice, speaking }).
 */
export function setUpQuiz({ opener, getOptions, reader, getRate, onScene, onPlace, onClose, prizes }) {
  const $ = (id) => document.getElementById(id);
  const dialog = $('quiz');
  const status = $('quiz-status');
  const close = $('quiz-close');
  const question = $('quiz-question');
  const hearIt = $('quiz-hear-it');
  const title = $('quiz-title');
  const choicesBox = $('quiz-choices');
  const footer = dialog.querySelector('.quiz-footer');
  const done = $('quiz-done');
  const another = $('quiz-another');
  const trayBg = dialog.querySelector('.quiz-tray-bg');
  const footBg = dialog.querySelector('.quiz-foot-bg');
  const burstLayer = dialog.querySelector('.quiz-burst');
  const tooSmall = $('quiz-too-small');
  const starStrip = $('quiz-stars');
  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');

  let quiz = null;
  let options = null;
  let view = null;
  let layout = null; // null while the window is too small for the quiz
  let hooray = null; // the timer that says "Hooray!" after the jingle
  let burstEnd = null;
  let present = null; // the timer that brings the present after a fifth star
  let choiceEls = [];
  let words = null; // the heading's words for this quiz
  let calmFits = false;

  /** Hear it follows the reader: with no voice, flat, dashed and disabled. */
  function showVoice({ voice }) {
    const { name, disabled } = hearItState(voice);
    hearIt.setAttribute('aria-label', name);
    hearIt.toggleAttribute('data-no-voice', disabled);
    if (disabled) hearIt.setAttribute('aria-disabled', 'true');
    else hearIt.removeAttribute('aria-disabled');
  }

  function stopCelebrating() {
    clearTimeout(hooray);
    hooray = null;
    clearTimeout(burstEnd);
    burstEnd = null;
    clearTimeout(present);
    present = null;
    burstLayer.replaceChildren();
    reader.stop();
  }

  // --- The stars and the present ---

  const prizeWaiting = () => prizes.stars() >= STARS;

  /** The five stars so far. change: 'won' or 'lost' shows what the answer did. */
  function showStars(change) {
    starStrip.setAttribute('aria-label', spokenStars(prizes.stars()));
    starStrip.innerHTML = starRow(prizes.stars(), change);
  }

  /** Counts the answer, and shows and says the stars if they changed. */
  function countAnswer(right) {
    const before = prizes.stars();
    prizes.answer(right);
    if (prizes.stars() === before) return;
    showStars(right ? 'won' : 'lost');
    status.textContent += ` ${spokenStars(prizes.stars())}.`;
  }

  function openPresent() {
    stopCelebrating();
    prizes.open();
  }

  // --- Drawing ---

  // The heading's words come from the view: the instruction, and the two
  // results, worked out ahead so the heading can be sized for all three.
  function headingWords() {
    const result = (index) => quizView(answerQuiz(quiz, index), options).result.message;
    return { ask: view.instruction, right: result(quiz.rightIndex), wrong: result((quiz.rightIndex + 1) % 3) };
  }

  /** The heading: 'ask', 'wrong', 'right', or 'calm' (right, with still pictures for less motion). */
  function headingMarkup(kind) {
    const text = (t) => `<span class="quiz-heading-text">${t}</span>`;
    if (kind === 'ask' || kind === 'wrong') return text(words[kind]);
    const { look } = options;
    const motif = (turn, extra = '') => `<span class="quiz-motif${extra}">${svgPicture(MOTIFS[look], LOOK_STYLES[look].deco, LOOK_STYLES[look].edge, turn)}</span>`;
    const calm = kind === 'calm' ? motif(-12, ' quiz-motif-calm') : '';
    return `${calm}${motif(0)}${text(words.right)}${motif(18)}${calm}`;
  }

  function headingKind() {
    if (!view.result) return 'ask';
    if (!view.result.right) return 'wrong';
    return dialog.hasAttribute('data-calm') && calmFits ? 'calm' : 'right';
  }

  /**
   * One text size for the heading at which the instruction and both results
   * fit its box, from the layout's size down to 16 px, so the heading never
   * changes size when the answer shows. With less motion, the extra still
   * pictures show only if they fit too.
   */
  function fitHeading() {
    const fits = () => {
      const box = title.getBoundingClientRect();
      return [...title.children].every((child) => {
        const r = child.getBoundingClientRect();
        return r.left >= box.left - 0.5 && r.right <= box.right + 0.5 && r.top >= box.top - 0.5 && r.bottom <= box.bottom + 0.5;
      });
    };
    const fitsAll = (kinds) => kinds.every((kind) => {
      title.innerHTML = headingMarkup(kind);
      return fits();
    });
    let size = layout.headingSize;
    title.style.setProperty('--hs', `${size}px`);
    while (size > MIN_HEADING && !fitsAll(['ask', 'wrong', 'right'])) {
      size -= 1;
      title.style.setProperty('--hs', `${size}px`);
    }
    calmFits = lessMotion.matches && fitsAll(['calm']);
    title.innerHTML = headingMarkup(headingKind());
  }

  /** Whether a sentence or digits fit inside the box that holds them. */
  function fitsInBox(el) {
    const box = el.parentElement;
    const cs = getComputedStyle(box);
    const w = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const h = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    return Math.max(el.offsetWidth, el.scrollWidth) <= w + 0.5 && el.offsetHeight <= h + 0.5;
  }

  /** Sets a text size on holder, then takes a pixel off at a time, down to 16 px, until every one of els() fits its box. */
  function shrinkToFit(holder, property, from, els) {
    let size = from;
    holder.style.setProperty(property, `${size}px`);
    while (size > MIN_TEXT && !els().every(fitsInBox)) {
      size -= 1;
      holder.style.setProperty(property, `${size}px`);
    }
  }

  /**
   * The question card and the choices show all they hold: quizLayout's
   * sentence lines are an estimate, so a sentence or digits too big for
   * their card shrink a pixel at a time, down to 16 px. All three choices
   * share one size, set before the answer, so nothing changes size after it.
   */
  function fitCards(z) {
    const all = (selector) => () => [...choicesBox.querySelectorAll(selector)];
    if (layout.choiceDigitSize) shrinkToFit(choicesBox, '--fd', layout.choiceDigitSize, all('.digits'));
    else if (view.choices[0].form === 'words') shrinkToFit(dialog, '--sentence', layout.sentenceSize, all('.sentence'));
    const one = (selector) => () => [question.querySelector(selector)];
    if (layout.questionDigitSize) shrinkToFit(question, '--fd', layout.questionDigitSize, one('.digits'));
    else if (view.question.form === 'words') shrinkToFit(question, '--fs', z.fs, one('.sentence'));
  }

  /**
   * The tick sits inside a digital or words card's top-right corner, as in
   * the design, unless it would meet what a card shows there; then it sits
   * on the corner, as on a clock card. Phones keep a band for it at the top.
   * Decided before the answer, from where the tick would be.
   */
  function placeTick(z) {
    dialog.removeAttribute('data-tick-out');
    if (z.phone || view.choices[0].form === 'analog') return;
    const tickInside = (card) => {
      const r = card.getBoundingClientRect();
      const b = parseFloat(getComputedStyle(card).borderTopWidth);
      return { left: r.right - b - 52, right: r.right - b - 10, top: r.top + b + 10, bottom: r.top + b + 52 };
    };
    const overlaps = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const meetsText = choiceEls.some((card) => {
      const tick = tickInside(card);
      const range = document.createRange();
      return [...card.querySelectorAll('.quiz-show .sentence, .quiz-show .digits > *')].some((el) => {
        range.selectNodeContents(el);
        return [...range.getClientRects()].some((line) => overlaps(tick, line));
      });
    });
    dialog.toggleAttribute('data-tick-out', meetsText);
  }

  function paintChoices() {
    const { look, helpers } = options;
    const L = LOOKS[look];
    const card = quizColours(look, options.pair).faded;
    const faded = fadedColours(view.colours, { card, face: L.face, soft: L.soft });
    const tint = (c) => fadeColour(c, card);
    view.choices.forEach((choice, i) => {
      const el = choiceEls[i];
      el.className = `card quiz-choice ${choice.form} is-${choice.state}`;
      if (view.result) el.setAttribute('aria-disabled', 'true');
      else el.removeAttribute('aria-disabled');
      const dim = choice.state === 'faded' || choice.state === 'picked';
      // A faded card's plain text, colon and AM/PM fade too.
      el.style.color = dim ? faded.plainText : '';
      if (dim) el.style.setProperty('--sub', tint(L.sub));
      else el.style.removeProperty('--sub');
      const show = el.querySelector('.quiz-show');
      showTime(show, choice, dim ? { colours: faded, tint, look, helpers } : { colours: view.colours, look, helpers });
      if (choice.form === 'analog') show.firstElementChild.setAttribute('aria-hidden', 'true');
    });
  }

  function render() {
    view = quizView(quiz, options);
    showStars();
    status.textContent = '';
    words = headingWords();
    title.innerHTML = headingMarkup('ask');
    dialog.dataset.question = view.question.form;
    dialog.dataset.answers = view.choices[0].form;
    dialog.removeAttribute('data-answered');

    question.className = `quiz-question ${view.question.form === 'analog' ? 'analog' : 'quiz-question-card'}`;
    showTime(question, view.question, { colours: view.colours, look: options.look, helpers: options.helpers });
    hearIt.hidden = view.question.form !== 'words';
    showVoice(reader.state());

    choiceEls = view.choices.map((choice, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', choice.label);
      button.innerHTML = `<span class="quiz-show"></span>
<span class="quiz-tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>
<span class="quiz-tag quiz-tag-answer" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 4v15"/><path d="M6 13l6 6 6-6"/></svg>This one</span>
<span class="quiz-tag quiz-tag-picked" aria-hidden="true">You picked</span>`;
      button.addEventListener('click', () => pick(i));
      return button;
    });
    choicesBox.replaceChildren(...choiceEls);
    paintChoices();
    place();
  }

  // --- Layout ---

  function place() {
    const W = dialog.clientWidth;
    const H = dialog.clientHeight;
    if (!W || !H || !view) return;
    const z = screenSizes(W, H);
    const closeSide = z.phone ? 48 : 64;
    dialog.toggleAttribute('data-small', z.phone);
    for (const [name, value] of [['kid', z.kid], ['gap', z.gap], ['cp', z.cp], ['r', z.r], ['fs', z.fs], ['close', closeSide]]) {
      dialog.style.setProperty(`--${name}`, `${value}px`);
    }
    // Where focus is now, before the too-small card shows or hides.
    const active = document.activeElement;
    const focus = tooSmall.contains(active) ? 'card' : active === close ? 'close' : 'elsewhere';
    layout = layoutOrTooSmall(W, H, view.question.form, view.choices[0].form);
    dialog.toggleAttribute('data-too-small', !layout);
    const moveTo = dialog.open ? focusAfterPlacing({ tooSmall: !layout, focus }) : null;
    if (!layout) {
      // Nothing can meet the minimum sizes here: a plain message, and Close quiz.
      setBox(close, { x: W - z.px - closeSide, y: z.pad, w: closeSide, h: closeSide });
      burstLayer.replaceChildren();
      if (moveTo === 'card') tooSmall.focus();
      return;
    }
    if (moveTo === 'title') title.focus(); // the card it was on has gone
    dialog.dataset.tray = layout.tray;
    dialog.toggleAttribute('data-compact', !z.phone && layout.headingSize < 34);
    dialog.dataset.choicesIn = layout.choicesIn;
    setBox(close, layout.close);
    setBox(question, layout.question);
    if (layout.hearIt) setBox(hearIt, layout.hearIt);
    setBox(trayBg, layout.trayBox);
    setBox(title, layout.heading);
    setBox(footer, layout.footer);
    layout.choices.forEach((box, i) => setBox(choiceEls[i], box));
    fitCards(z);
    placeTick(z);
    fitHeading();
    // The stars take whatever clear room this layout leaves.
    const spot = starSpot(layout, W, H, view.choices[0].form);
    starStrip.hidden = !spot;
    if (spot) {
      setBox(starStrip, spot);
      starStrip.dataset.direction = spot.direction;
      starStrip.style.setProperty('--star', `${spot.size}px`);
    }
    // A side tray too narrow for Done and Another one has the footer along
    // the bottom, under the question too: the tray's background reaches it.
    const footOutside = layout.footer.x < layout.trayBox.x;
    footBg.hidden = !footOutside;
    dialog.toggleAttribute('data-foot-out', footOutside);
    if (footOutside) {
      const top = layout.footer.y - z.gap;
      setBox(footBg, { x: 0, y: top, w: layout.trayBox.x + 8, h: H - top }); // over the tray's edge
    }
    fitRings();
    onPlace(room());
    if (burstLayer.childElementCount) burst(); // the pieces follow the card
  }

  /** What the scene's pictures keep clear of: the question, the tray and the buttons, on the screen. */
  function room() {
    const box = (el) => el.getBoundingClientRect();
    const clock = question.querySelector('.clock-face');
    const shown = (el) => (el.getClientRects().length ? box(el) : null);
    const [closing, tray, foot, hear, stars] = [close, trayBg, footBg, hearIt, starStrip].map(shown);
    const face = box(clock ?? question);
    const boxes = [closing, tray, foot, hear, stars, clock ? null : face].filter(Boolean);
    const sky = quizSky({ question: face, beside: hear?.right, stars, close: closing, tray, short: Math.min(dialog.clientWidth, dialog.clientHeight) });
    const circles = clock ? [{ x: (face.left + face.right) / 2, y: (face.top + face.bottom) / 2, r: face.width * 0.55 }] : [];
    return { boxes, circles, floors: [tray], sky };
  }

  // The ring numbers stay 16 px or more, whatever size each clock is.
  function fitRings() {
    for (const svg of dialog.querySelectorAll('.clock-face')) fitRing(svg);
  }

  // --- The burst ---

  function burst() {
    const origin = dialog.getBoundingClientRect();
    const rel = (r) => ({ x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height });
    const i = quiz.chosen;
    const card = layout.choices[i];
    const show = choiceEls[i].querySelector('.quiz-show');
    const range = document.createRange();
    range.selectNodeContents(show);
    const round = view.choices[i].form === 'analog';
    const content = rel(round ? show.firstElementChild.getBoundingClientRect() : range.getBoundingClientRect());
    const keepClear = [
      ...layout.choices.filter((_, k) => k !== i),
      ...[...title.children].map((el) => rel(el.getBoundingClientRect())),
      ...[done, another].map((el) => rel(el.getBoundingClientRect())),
      rel(choiceEls[i].querySelector('.quiz-tick').getBoundingClientRect()),
    ];
    const bounds = layout.tray === 'side' ? { x: layout.trayBox.x, y: layout.heading.y + layout.heading.h, w: layout.trayBox.w, h: layout.footer.y - layout.heading.y - layout.heading.h } : layout.trayBox;
    const { look } = options;
    const pieces = burstSpots({ card, content, round, keepClear, bounds, phone: dialog.hasAttribute('data-small') });
    burstLayer.replaceChildren(
      ...pieces.map((p, k) => {
        const el = document.createElement('span');
        el.className = 'quiz-piece';
        setBox(el, p);
        el.style.setProperty('--dx', `${p.dx}px`);
        el.style.setProperty('--dy', `${p.dy}px`);
        el.style.animationDelay = `${(k % 4) * 40}ms`;
        const turn = ((k * 41) % 60) - 30;
        el.innerHTML = p.sparkle
          ? svgPicture(SPARKLE, SPARKLE_FILL, LOOK_STYLES[look].edge, turn)
          : svgPicture(MOTIFS[look], LOOK_STYLES[look].deco, LOOK_STYLES[look].edge, turn);
        return el;
      }),
    );
  }

  // --- Answering ---

  function pick(index) {
    if (!quiz || quiz.chosen !== null) return; // answered: a second tap does nothing
    quiz = answerQuiz(quiz, index);
    view = quizView(quiz, options);
    const right = view.result.right;
    dialog.toggleAttribute('data-calm', right && lessMotion.matches);
    dialog.setAttribute('data-answered', '');
    title.innerHTML = headingMarkup(headingKind());
    paintChoices();
    status.textContent = view.result.status;
    done.focus();
    countAnswer(right);
    if (!right) return;
    const ms = playJingle();
    if (!lessMotion.matches && layout) {
      burst();
      burstEnd = setTimeout(() => {
        burstEnd = null;
        burstLayer.replaceChildren();
      }, BURST_MS + 200);
    }
    hooray = setTimeout(() => {
      hooray = null;
      reader.speak('Hooray!', getRate());
    }, ms);
    if (prizeWaiting()) present = setTimeout(openPresent, Math.max(ms, 600) + PRESENT_MS);
  }

  // --- Opening, Another one and closing ---

  function start() {
    stopCelebrating();
    options = getOptions();
    // Only pairings that fit the window; if none does, any (the window is
    // too small, and the quiz shows its message until it grows).
    const fits = pairingsThatFit(dialog.clientWidth, dialog.clientHeight);
    quiz = newQuiz({ previous: quiz, wording: options.wording, pairings: fits.length > 0 ? fits : PAIRINGS });
    const { look, pair } = options;
    const colours = quizColours(look, pair);
    for (const [name, value] of [['q-tray', colours.tray], ['q-win', colours.win], ['q-faded', colours.faded], ['q-edge', colours.edge ?? 'transparent']]) {
      dialog.style.setProperty(`--${name}`, value);
    }
    dialog.toggleAttribute('data-edge', colours.edge !== null);
    dialog.toggleAttribute('data-dark', Boolean(LOOKS[look].dark));
    dialog.removeAttribute('data-calm');
    // Light trays wear the look's card texture; Another one, the look's button style.
    trayBg.style.cssText = LOOKS[look].dark ? '' : LOOK_STYLES[look].cardTex;
    footBg.style.cssText = trayBg.style.cssText;
    another.style.cssText = LOOK_STYLES[look].btnFx;
    dialog.style.setProperty('--q-shadow', `${LOOK_STYLES[look].edge}55`);
    render();
    onScene(view.scene);
  }

  opener.addEventListener('click', () => {
    dialog.showModal(); // first, so the dialog has its size for start()
    start();
    place();
    (layout ? title : tooSmall).focus();
    if (prizeWaiting()) openPresent(); // left unopened last time
  });

  function next() {
    start();
    (layout ? title : tooSmall).focus();
  }
  another.addEventListener('click', () => (prizeWaiting() ? openPresent() : next()));
  // With five stars, Done goes to the present first too.
  done.addEventListener('click', () => (prizeWaiting() ? openPresent() : dialog.close()));

  hearIt.addEventListener('click', () => {
    if (hearIt.hasAttribute('aria-disabled')) return;
    if (view?.question.form === 'words') reader.speak(view.question.label, getRate());
  });

  setUpPanel(dialog, {
    opener,
    closeButtons: [close],
    onClose() {
      stopCelebrating();
      onClose();
    },
  });

  new ResizeObserver(() => {
    if (dialog.open) place();
  }).observe(dialog);

  // Never cheer from the background.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && dialog.open) stopCelebrating();
  });

  return { showVoice, next, close: () => dialog.close() };
}
