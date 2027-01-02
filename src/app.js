// The Clock Hub clock screen: puts clockView on the page in the child's
// look, lays it out for the screen's shape, and handles dragging the hands,
// the keyboard, the AM/PM switch, "Back to now", the look picker and the
// grown-up settings. The logic lives in the modules it imports;
// this file only connects them to the page.

import { LOOKS } from './colours.js';
import { CAST, castMarkup, lookStyleSheet, ringArt } from './look-art.js';
import { bestPart, landFit, orbSpot, SCENE_NAMES, sceneMarkup, sceneTiming, sceneValues, skyBand } from './scene-art.js';
import { placeCast } from './cast-spots.js';
import { readLookChoice, saveLookChoice } from './look-choice.js';
import { setUpLookPicker } from './look-picker.js';
import { clockHubLayout } from './layout.js';
import { readSettings, saveSettings, SPEECH_RATE } from './settings.js';
import { createReader } from './read-aloud.js';
import { deviceStorage } from './storage.js';
import { setUpGrownUpPanel } from './grown-up-panel.js';
import { dragHandTo, handKeyStep, moveHandByKey, moveTime, nearestHand, realClock, shownTime, swapAmPm } from './set-clock.js';
import { clockFaceMarkup, facePoint, paintFace, ringFontSize, VIEWBOX } from './clock-face.js';
import { clockView } from './clock-view.js';
import { startOffline } from './pwa.js';
import { hearItState, setUpQuiz } from './quiz-screen.js';
import { addAnswer, addBadge, openPrize, PRIZES_KEY, readPrizes, savePrizes } from './prizes.js';
import { setUpPrize } from './prize-screen.js';
import { setUpBook } from './badge-book.js';
import { PICTURES_KEY, readPictures, savePictures } from './pictures.js';
import { setUpAlbum } from './album.js';

const CENTRE = VIEWBOX / 2;
// Settings for features that aren't built yet stay out of the settings panel.
const UNBUILT_SETTINGS = [];

const storage = deviceStorage();
let settings = readSettings(storage);

const $ = (id) => document.getElementById(id);
const screen = $('screen');
const layout = $('layout');
$('clock').innerHTML = clockFaceMarkup();
const face = document.querySelector('.clock-face');
const sceneLayer = $('scene');
// The parts of the clock that change, looked up once: parts.ring, parts['hour-turn'] ...
const parts = Object.fromEntries([...face.querySelectorAll('[data-part]')].map((el) => [el.dataset.part, el]));
const hands = { hour: face.querySelector('[data-hand="hour"]'), minute: face.querySelector('[data-hand="minute"]') };

let state = realClock();
let quizScene = null; // the quiz's scene while the quiz is open
let quizRoom = null; // and what its pictures keep clear of (placePictures)
let drag = null; // { hand, pointerId } while a hand is held
let choice = readLookChoice(storage); // { look, pair } the child picked

const options = () => ({ look: choice.look, pair: choice.pair, helpers: settings.helpers, wording: settings.wording });

// --- Colours and layout -----------------------------------------------------

const CSS_COLOURS = {
  card: 'card', ink: 'ink', sub: 'sub', accent: 'accent', onAccent: 'on-accent', ctl: 'ctl',
  soft: 'soft', softInk: 'soft-ink', face: 'face', rim: 'rim', tick: 'tick',
};

/** Dresses the whole screen in a look: colours, cards, ring shape and pictures. */
function applyLook(lookId) {
  const look = LOOKS[lookId];
  const root = document.documentElement;
  root.dataset.look = lookId;
  for (const [key, name] of Object.entries(CSS_COLOURS)) {
    root.style.setProperty(`--${name}`, look[key]);
  }
  document.querySelector('meta[name="theme-color"]').content = look.accent;
  parts['ring-dress'].innerHTML = ringArt(CENTRE, lookId);
  shownScene = null; // the new look's scene is drawn straight away, not faded in
  applyScene(quizScene ?? clockView(state, new Date(), options()).scene);
  sceneLayer.innerHTML = sceneMarkup(lookId);
  $('decor').innerHTML = castMarkup(lookId);
  if (openSky) placePictures(); // once the layout has been measured
}

// --- The time-of-day scene ----------------------------------------------------

const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
let shownScene = null; // "<look> <scene>" on screen now
let sceneName = null; // the scene on screen now
let openSky = null; // the open sky above the cards, measured with the layout

const shortSide = () => Math.min(sceneLayer.clientWidth, sceneLayer.clientHeight);

/** Where the sun or moon goes for this scene: in the open sky above the cards. */
function orbFor(name) {
  if (!openSky) return {}; // not measured yet
  const { x, y, size } = orbSpot(openSky, name, shortSide());
  return { ox: `${x}px`, oy: `${y}px`, os: size / 200 }; // the sun's picture is 200 px at scale 1
}

function setSceneValues(values) {
  const root = document.documentElement.style;
  for (const [hole, value] of Object.entries(values)) root.setProperty(`--sc-${hole}`, String(value));
}

// How far the ring's shape reaches past the clock's own edge.
const RING_REACH = 1.1;

/** What the pictures keep clear of on the clock screen, measured, and its open sky. */
function clockScreenRoom() {
  const box = (el) => el.getBoundingClientRect();
  const cards = [...layout.querySelectorAll(':scope > .card')].map(box);
  const [book, lock, ampm, tools] = [$('book-button'), $('lock-button'), $('ampm'), layout.querySelector('.tools')].map(box);
  const clock = box($('clock'));
  // Room at the right of the sky for a character, beside the lock where that is up there.
  const edge = lock.top < Math.min(...cards.map((c) => c.top)) ? lock.left : sceneLayer.clientWidth;
  return {
    boxes: [...cards, book, lock, ampm, tools],
    circles: [{ x: (clock.left + clock.right) / 2, y: (clock.top + clock.bottom) / 2, r: (clock.width / 2) * RING_REACH }],
    floors: [...cards, tools],
    sky: skyBand({ clock: box(document.querySelector('.clock-area')), cards, corner: { left: edge - shortSide() * 0.2 }, button: book }),
  };
}

/**
 * Places the land, the sun or moon and the characters for the layout as it
 * is now: the clock screen's, or the quiz's while that is open.
 */
function placePictures() {
  const width = sceneLayer.clientWidth;
  const height = sceneLayer.clientHeight;
  const { boxes, circles, floors, sky } = quizRoom ?? clockScreenRoom();
  openSky = sky;
  if (sceneName) setSceneValues(orbFor(sceneName));
  // The sun and moon move about in the open sky, so all their places are kept clear.
  const spots = SCENE_NAMES.map((name) => orbSpot(sky, name, shortSide()));
  const orbs = {
    left: Math.min(...spots.map((s) => s.x - s.size / 2)), right: Math.max(...spots.map((s) => s.x + s.size / 2)),
    top: 0, bottom: Math.max(...spots.map((s) => s.y)),
  };
  // So is the volcano's top or the blossom branch, where the clock and cards leave it in sight.
  const best = bestPart(choice.look, width, height);
  const middle = best && { x: (best.left + best.right) / 2, y: (best.top + best.bottom) / 2 };
  const hidden = !best
    || boxes.some((b) => middle.x > b.left && middle.x < b.right && middle.y > b.top && middle.y < b.bottom)
    || circles.some((c) => Math.hypot(middle.x - c.x, middle.y - c.y) < c.r);

  const land = landFit(choice.look, width, height);
  setSceneValues({ 'land-w': `${Math.ceil(1280 * land.scale)}px`, 'land-x': `${land.left}px`, unit: `${shortSide() / 800}px` });

  const cast = CAST[choice.look];
  const places = placeCast(cast, { width, height, boxes: [...boxes, orbs, ...(hidden ? [] : [best])], circles, floors });
  [...$('decor').children].forEach((figure, i) => {
    const spot = places[i];
    figure.toggleAttribute('data-out', !spot);
    if (!spot) return;
    figure.style.setProperty('--x', `${Math.round(spot.left)}px`);
    figure.style.setProperty('--y', `${Math.round(spot.top)}px`);
    figure.style.setProperty('--k', String(Math.round(spot.scale * 1000) / 1000));
  });
}

/**
 * Sets the scene's CSS variables for the look and scene. The markup's
 * transitions do the fading: about 2 seconds, quicker while a hand is
 * dragged, and straight away with less motion or when nothing is shown yet.
 */
function applyScene(name) {
  const key = `${choice.look} ${name}`;
  if (key === shownScene) return;
  const timing = sceneTiming({ dragging: drag !== null, reducedMotion: lessMotion.matches || shownScene === null });
  shownScene = key;
  sceneName = name;
  setSceneValues({ ...sceneValues(choice.look, name), ...orbFor(name), ...timing });
}

const SIZE_VARS = {
  pad: 'pad', px: 'px', gap: 'gap', btn: 'btn', small: 'small-btn', kid: 'kid', fs: 'fs', fl: 'fl', r: 'r',
  ampH: 'amp-h', cp: 'cp', clock: 'clock', digits: 'fd',
};

/** Picks the layout and sizes from the space inside the safe area. */
function applyLayout() {
  const pad = getComputedStyle(screen);
  const width = screen.clientWidth - parseFloat(pad.paddingLeft) - parseFloat(pad.paddingRight);
  const height = screen.clientHeight - parseFloat(pad.paddingTop) - parseFloat(pad.paddingBottom);
  const sizes = clockHubLayout(width, height);
  layout.dataset.shape = sizes.shape;
  layout.toggleAttribute('data-small', sizes.phone);
  for (const [key, name] of Object.entries(SIZE_VARS)) {
    layout.style.setProperty(`--${name}`, `${sizes[key]}px`);
  }
  layout.style.setProperty('--s', String(sizes.S));
  placePictures();
  fitSpeakLabel();
}

// The ring numbers stay 16 px or more on screen, whatever size the clock is.
function fitRingNumbers() {
  const width = face.getBoundingClientRect().width;
  if (width > 0) parts['ring-numbers'].setAttribute('font-size', String(ringFontSize(width)));
}

// --- Showing the time -------------------------------------------------------

function setDigits(hourId, minuteId, hourText, minuteText, colours) {
  const hour = $(hourId);
  const minute = $(minuteId);
  hour.textContent = hourText;
  hour.style.color = colours.hourDigits;
  minute.textContent = minuteText;
  minute.style.color = colours.minuteDigits;
}

function render() {
  const view = clockView(state, new Date(), options());
  const { colours } = view;

  // Analog clock
  paintFace(face, { angles: view.angles, colours, helpers: view.helpers, label: view.clockLabel });
  hands.hour.setAttribute('aria-valuenow', String(view.hourHandValue));
  hands.minute.setAttribute('aria-valuenow', String(view.minuteHandValue));
  for (const hand of Object.values(hands)) hand.setAttribute('aria-valuetext', view.time12);

  // AM/PM switch
  $('ampm').setAttribute('aria-label', `AM or PM switch. Showing ${view.twelve.period}`);
  for (const option of document.querySelectorAll('.ampm-option')) {
    option.classList.toggle('on', option.dataset.period === view.twelve.period);
  }

  // Digital clocks
  setDigits('h12', 'm12', view.twelve.hourDigits, view.twelve.minuteDigits, colours);
  $('period').textContent = view.twelve.period;
  setDigits('h24', 'm24', view.twentyFour.hourDigits, view.twentyFour.minuteDigits, colours);

  // Words
  $('sentence').replaceChildren(
    ...view.sentence.map(({ text, colour }) => {
      if (!colour) return document.createTextNode(text);
      const span = document.createElement('span');
      span.className = 'linked';
      span.style.color = colour;
      span.textContent = text;
      return span;
    }),
  );

  // Now sign or "Back to now". "Back to now" is wider, so the read-aloud word may no longer fit.
  if ($('back-to-now').hidden === view.setByHand) {
    $('now-sign').hidden = view.setByHand;
    $('back-to-now').hidden = !view.setByHand;
    fitSpeakLabel();
  }

  // The scene behind everything: the quiz's own while it is open.
  applyScene(quizScene ?? view.scene);
}

/** Changes the time shown. A change that gives the same time does nothing. */
function change(fn) {
  const next = moveTime(state, new Date(), fn);
  if (next === state) return;
  state = next;
  render();
}

// --- Dragging the hands ------------------------------------------------------

const pointOf = (e) => facePoint(e.clientX, e.clientY, face.getBoundingClientRect(), settings.helpers);

face.addEventListener('pointerdown', (e) => {
  if (drag || (e.pointerType === 'mouse' && e.button !== 0)) return;
  try {
    face.setPointerCapture(e.pointerId);
  } catch {
    return; // the pointer has already gone
  }
  e.preventDefault();
  drag = { hand: nearestHand(shownTime(state, new Date()), pointOf(e)), pointerId: e.pointerId };
  face.classList.add('dragging');
});

face.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.pointerId) return;
  const point = pointOf(e);
  change((wall) => dragHandTo(wall, drag.hand, point));
});

// The capture ends on pointerup and pointercancel, and also whenever the
// browser takes it away, so the hands can never be left stuck.
face.addEventListener('lostpointercapture', (e) => {
  if (!drag || e.pointerId !== drag.pointerId) return;
  drag = null;
  face.classList.remove('dragging');
});

// --- Keyboard on the hands ---------------------------------------------------

face.addEventListener('keydown', (e) => {
  const hand = e.target.closest?.('[data-hand]')?.dataset.hand;
  if (!hand || handKeyStep(hand, e.key) === 0) return; // Tab and other keys work as normal
  e.preventDefault();
  change((wall) => moveHandByKey(wall, hand, e.key));
});

// --- Buttons -----------------------------------------------------------------

$('ampm').addEventListener('click', () => change(swapAmPm));

$('back-to-now').addEventListener('click', () => {
  state = realClock();
  render();
  $('now-sign').focus(); // the button has gone, so keep the focus in the same place
});

// --- Reading the time aloud ---------------------------------------------------

const speakButton = $('speak-button');
const quizButton = $('quiz-button');
let quizScreen = null; // set up further down; Hear it there follows the reader too
const SPEAK_LABELS = {
  ready: ['Hear it', 'Hear the time'],
  speaking: ['Speaking', 'Hear the time again'],
  none: ['No voice', 'Hear the time. Not available: this device has no voice.'],
};

/** Shows what the reader is doing on the button: ready, speaking or no voice. */
function showSpeech({ voice, speaking }) {
  const state = voice === 'none' ? 'none' : speaking ? 'speaking' : 'ready';
  const [label, name] = SPEAK_LABELS[state];
  speakButton.dataset.state = state;
  $('speak-label').textContent = label;
  fitSpeakLabel();
  speakButton.setAttribute('aria-label', name);
  if (state === 'none') speakButton.setAttribute('aria-disabled', 'true');
  else speakButton.removeAttribute('aria-disabled');
  quizScreen?.showVoice({ voice, speaking });
  // Every other Hear it (the prize's and the book's) is off with no voice too.
  for (const button of document.querySelectorAll('[data-hear]')) {
    button.toggleAttribute('data-no-voice', voice === 'none');
    const { name, disabled } = hearItState(voice);
    button.setAttribute('aria-label', name);
    if (disabled) button.setAttribute('aria-disabled', 'true');
    else button.removeAttribute('aria-disabled');
  }
}

/**
 * Shows the buttons' words only when they fit whole, so a child never sees a
 * cut-off word: otherwise the picture alone. "Hear it" gives up its word
 * last. While its word doesn't fit: the quiz button gives up its word,
 * then the read-aloud button sits snugger (less padding at its sides), then
 * the gaps between the buttons narrow, then the "Now" sign puts its word
 * under the dot and "Back to now" shows its picture alone (as on a small
 * in-between screen), and only then does "Hear it" show its picture alone.
 * Both buttons keep their full names for screen readers. If the row still
 * overflows (such as with one more button in it), the gaps narrow and the
 * sign shrinks anyway, and "Hear it" gets its word back if that made room.
 */
function fitSpeakLabel() {
  const label = $('speak-label');
  const tools = speakButton.parentElement;
  const speakCut = () => label.scrollWidth > label.clientWidth + 1;
  speakButton.removeAttribute('data-picture-only');
  speakButton.removeAttribute('data-snug');
  quizButton.removeAttribute('data-picture-only');
  tools.removeAttribute('data-tight');
  tools.removeAttribute('data-squeezed');
  fitWords();
  const rowOver = () => tools.scrollWidth > tools.clientWidth; // even 1 px over
  if (rowOver()) tools.setAttribute('data-tight', '');
  if (rowOver()) tools.setAttribute('data-squeezed', '');
  // Any room that frees goes back to "Hear it", which keeps its word last.
  if (tools.hasAttribute('data-tight') && speakButton.hasAttribute('data-picture-only')) {
    speakButton.removeAttribute('data-picture-only');
    speakButton.setAttribute('data-snug', '');
    if (speakCut() || rowOver()) {
      speakButton.removeAttribute('data-snug');
      speakButton.setAttribute('data-picture-only', '');
    }
  }

  function fitWords() {
    if (!speakCut()) return;
    quizButton.setAttribute('data-picture-only', '');
    if (!speakCut()) return;
    speakButton.setAttribute('data-snug', '');
    if (!speakCut()) return;
    tools.setAttribute('data-tight', '');
    if (!speakCut()) return;
    tools.setAttribute('data-squeezed', '');
    if (!speakCut()) return;
    // Nothing saved the word: the picture alone, and the row as it was.
    tools.removeAttribute('data-tight');
    tools.removeAttribute('data-squeezed');
    speakButton.removeAttribute('data-snug');
    speakButton.setAttribute('data-picture-only', '');
  }
}

const reader = createReader({
  synth: window.speechSynthesis,
  Utterance: window.SpeechSynthesisUtterance,
  language: navigator.language,
  onChange: showSpeech,
});
showSpeech(reader.state());
// The fonts arrive a moment after the page; the word's width changes with them.
document.fonts?.addEventListener('loadingdone', fitSpeakLabel);

let toastTimer;
function showToast(message) {
  const toast = $('toast');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 4000);
}

// It says exactly the sentence shown, for the time shown. Pressing again
// starts again from the beginning. Nothing is ever spoken by itself.
speakButton.addEventListener('click', () => {
  const { words } = clockView(state, new Date(), options());
  if (!reader.speak(words, SPEECH_RATE[settings.talkingSpeed])) {
    showToast('No voice on this device yet. A grown-up can add one in the device settings.');
  }
});

// --- Keeping the time current -----------------------------------------------

let timer;
// Re-render just after each minute starts. A set time doesn't change.
function scheduleNextMinute() {
  clearTimeout(timer);
  const now = new Date();
  const wait = (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 50;
  timer = setTimeout(() => {
    render();
    scheduleNextMinute();
  }, wait);
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') reader.stop(); // never talk from the background
  if (document.visibilityState === 'visible') {
    render();
    scheduleNextMinute();
  }
});
// Turning the tablet, resizing a window or a change in the safe area.
new ResizeObserver(applyLayout).observe(screen);
new ResizeObserver(fitRingNumbers).observe(face);
// The sentence wraps differently as the time changes and once its font has
// loaded, which moves the cards the characters stand on.
const cardWatch = new ResizeObserver(() => placePictures());
for (const el of [layout.querySelector('.words'), $('clock')]) cardWatch.observe(el);

// --- The look picker ---------------------------------------------------------

const picker = setUpLookPicker({
  getChoice: () => choice,
  getHelpers: () => settings.helpers,
  onPick(next) {
    choice = next;
    saveLookChoice(storage, choice);
    applyLook(choice.look);
    render();
    picker.refresh();
  },
});

// --- The grown-up settings ---------------------------------------------------

function applySettings() {
  $('look-button').hidden = !settings.childrenCanChangeLook;
  render();
}

setUpGrownUpPanel({
  getSettings: () => settings,
  hidden: UNBUILT_SETTINGS,
  onChange(next) {
    settings = next;
    saveSettings(storage, settings);
    applySettings(); // the clock behind the panel changes straight away
  },
});

// --- The quiz ------------------------------------------------------------------

quizScreen = setUpQuiz({
  opener: quizButton,
  getOptions: options,
  reader,
  getRate: () => SPEECH_RATE[settings.talkingSpeed],
  onScene(name) {
    quizScene = name;
    applyScene(name);
  },
  onPlace(room) {
    quizRoom = room;
    placePictures();
  },
  onClose() {
    quizScene = null;
    quizRoom = null;
    render(); // the clock's own scene comes back
    placePictures();
  },
  prizes: {
    stars: () => prizes.stars,
    answer: (right) => keepPrizes(addAnswer(prizes, right)),
    open: () => prizeScreen.open(),
  },
});

// --- Prizes and the badge book ---------------------------------------------------

let prizes = readPrizes(storage);
let waiting = null; // the prize in the present, worked out but not yet opened

function keepPrizes(next) {
  prizes = next;
  savePrizes(storage, prizes);
}

// Another window of the app (the installed one and a browser tab, say) changed
// them: carry on from there, so neither window's badges are lost.
window.addEventListener('storage', (e) => {
  if (e.key === PRIZES_KEY) prizes = readPrizes(storage);
  if (e.key === PICTURES_KEY) {
    pictures = readPictures(storage);
    album.refresh();
  }
});

const prizeScreen = setUpPrize({
  // The same badge stays in the present until it is opened.
  getPrize: () => (waiting ??= openPrize(prizes)),
  keepPrize() {
    keepPrizes(addBadge(prizes, waiting.badge).state);
    waiting = null;
  },
  reader,
  getRate: () => SPEECH_RATE[settings.talkingSpeed],
  onClose(how, badge) {
    if (how === 'play') {
      quizScreen.next();
      return;
    }
    quizScreen.close();
    if (how === 'book') book.open(badge.theme);
  },
});

const book = setUpBook({
  opener: $('book-button'),
  getState: () => prizes,
  reader,
  getRate: () => SPEECH_RATE[settings.talkingSpeed],
});
showSpeech(reader.state());

// --- Sticker scenes ------------------------------------------------------------

let pictures = readPictures(storage);

const album = setUpAlbum({
  opener: $('book-scenes'),
  getCounts: () => prizes.counts,
  getAlbum: () => pictures,
  keepAlbum(next) {
    pictures = next;
    savePictures(storage, pictures);
  },
});

// --- Start -------------------------------------------------------------------

const lookStyles = document.createElement('style');
lookStyles.textContent = lookStyleSheet();
document.head.append(lookStyles);

applyLook(choice.look);
applyLayout();
fitRingNumbers();
applySettings();
scheduleNextMinute();
startOffline();
