// Opening a prize (13-badges.feature): a full-screen <dialog> with a wrapped
// present. Three taps shake it harder and harder while light in the colour of
// what's inside leaks out; then it bursts open, a mystery card rises out of
// it, and the badge fills with colour. prizeStep, glowFor and TIMES have no
// DOM, so they are tested in Node.

import { badgeFiles, RARITIES } from './badges.js';
import { badgeCard, cardText, fitCard } from './badge-card.js';
import { playNotes, stopNotes } from './sound.js';
import { drumRoll, FANFARES, TAPS } from './prize-sounds.js';

export const TAPS_TO_OPEN = TAPS.length;

/**
 * The next step: { phase, taps }. 'wrapped' counts taps; the last one makes
 * it 'bursting'. From there only time moves it on ('done'): the mystery card
 * ('shadow'), then the badge ('shown'). Anything else changes nothing, so
 * quick taps can never open two prizes.
 */
export function prizeStep(state, event) {
  const { phase, taps } = state;
  if (phase === 'wrapped' && event === 'tap') return taps + 1 >= TAPS_TO_OPEN ? { phase: 'bursting', taps: taps + 1 } : { phase, taps: taps + 1 };
  if (phase === 'bursting' && event === 'done') return { phase: 'shadow', taps };
  if (phase === 'shadow' && event === 'done') return { phase: 'shown', taps };
  return state;
}

/**
 * The light leaking out after some taps, as a rarity id: it climbs one
 * rarity a tap and stops at the badge's own, so each tap may bring a better
 * colour. null before the first tap.
 */
export function glowFor(rarityId, taps) {
  if (taps === 0) return null;
  return RARITIES[Math.min(taps, RARITIES.findIndex((r) => r.id === rarityId))].id;
}

/** How long the present bursts and the mystery card waits, in ms: longer for a rarer badge. */
export const TIMES = Object.freeze({
  common: Object.freeze({ bursting: 1100, shadow: 1300 }),
  rare: Object.freeze({ bursting: 1200, shadow: 1600 }),
  'super rare': Object.freeze({ bursting: 1300, shadow: 1900 }),
  legendary: Object.freeze({ bursting: 1500, shadow: 2400 }),
});

/** The colours that burst out of the present, for each theme. */
export const CONFETTI = {
  candy: ['#ff6fa8', '#ffd23d', '#6fd6f5', '#8fe0a0', '#ffffff'],
  unicorns: ['#c69bff', '#ff9fd0', '#8fd3ff', '#ffe27a', '#ffffff'],
  seaside: ['#4fd0e0', '#ff8a6b', '#ffd23d', '#7fb4f5', '#ffffff'],
};
const PIECES = { common: 26, rare: 36, 'super rare': 46, legendary: 64 };

/**
 * getPrize(): the prize to open, worked out but not yet kept: { badge, isNew,
 * count }. keepPrize(): keeps it; called once, the moment the present bursts.
 * onClose(how, badge): 'play', 'book', or 'close' when closed any other way.
 * Returns { open() }.
 */
export function setUpPrize({ getPrize, keepPrize, reader, getRate, onClose }) {
  const $ = (id) => document.getElementById(id);
  const dialog = $('prize');
  const title = $('prize-title');
  const status = $('prize-status');
  const hint = $('prize-hint');
  const present = $('present');
  const stage = $('prize-stage');
  const holder = $('prize-card');
  const confetti = $('prize-confetti');
  const hearIt = $('prize-hear-it');
  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');

  let step = { phase: 'wrapped', taps: 0 };
  let prize = null;
  let card = null;
  let how = 'close';
  let timers = [];
  let naming = null; // the timer that says "You found ...!" after the fanfare

  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  // Never a sound from the background.
  const play = (notes) => (document.hidden ? 0 : playNotes(notes));
  function hush() {
    clearTimeout(naming);
    stopNotes();
    reader.stop();
  }
  const HINTS = ['Tap the present!', 'Tap it again!', 'One more tap!'];

  function show() {
    dialog.dataset.phase = step.phase;
    dialog.dataset.taps = String(step.taps);
    dialog.dataset.glow = glowFor(prize.badge.rarity, step.taps) ?? 'none';
    hint.textContent = step.phase === 'wrapped' ? HINTS[step.taps] : '';
    present.disabled = step.phase !== 'wrapped';
  }

  /** Sizes the card with its real words, even while it is a mystery, so the reveal never changes its size. */
  function place() {
    if (!card) return;
    card.reveal();
    fitCard(card, stage.clientWidth, stage.clientHeight);
    if (step.phase === 'shadow') card.hide();
  }

  function open() {
    prize = getPrize();
    step = { phase: 'wrapped', taps: 0 };
    how = 'close';
    card = null;
    holder.replaceChildren();
    confetti.replaceChildren();
    title.textContent = 'You won a prize!';
    status.textContent = '';
    dialog.toggleAttribute('data-calm', lessMotion.matches);
    show();
    dialog.showModal();
    present.focus();
    // The pictures start loading now, so they are ready when the card rises.
    new Image().src = badgeFiles(prize.badge).moving;
  }

  function shake() {
    present.classList.remove('is-shaking');
    void present.offsetWidth; // starts the shake again from the beginning
    present.classList.add('is-shaking');
  }

  function tap() {
    const next = prizeStep(step, 'tap');
    if (next === step) return;
    step = next;
    show();
    shake();
    play(TAPS[step.taps - 1]);
    if (step.phase !== 'bursting') return;
    keepPrize(); // before anything plays: closing the app now can't lose it
    const times = TIMES[prize.badge.rarity];
    title.focus(); // the present is no longer a button
    later(() => play(drumRoll((times.bursting + times.shadow) / 1000 - 0.5)), 350);
    later(rise, times.bursting);
  }

  /** The mystery card comes up out of the box. */
  function rise() {
    step = prizeStep(step, 'done');
    title.textContent = 'Who is it?';
    card = badgeCard(prize.badge, { count: prize.count, isNew: prize.isNew, lessMotion: lessMotion.matches });
    holder.replaceChildren(card);
    show();
    place();
    throwConfetti(14);
    later(reveal, TIMES[prize.badge.rarity].shadow);
  }

  function reveal() {
    step = prizeStep(step, 'done');
    card.reveal();
    show();
    title.textContent = `You found ${prize.badge.name}!`;
    status.textContent = `${title.textContent} ${prize.isNew ? 'It is new.' : `You have ${prize.count} now.`}`;
    throwConfetti(PIECES[prize.badge.rarity]);
    const ms = play(FANFARES[prize.badge.rarity]);
    naming = setTimeout(() => {
      if (!document.hidden) reader.speak(title.textContent, getRate());
    }, Math.max(ms, 300));
  }

  function throwConfetti(count) {
    if (lessMotion.matches) return;
    const colours = CONFETTI[prize.badge.theme];
    confetti.append(
      ...Array.from({ length: count }, (_, i) => {
        const piece = document.createElement('i');
        const angle = (i / count) * 2 * Math.PI + Math.random() * 0.4;
        const far = 30 + Math.random() * 45;
        piece.style.cssText = `--dx:${(Math.cos(angle) * far).toFixed(1)}vmax;--dy:${(Math.sin(angle) * far * 0.8 - 12).toFixed(1)}vmax;--turn:${Math.round(Math.random() * 900 - 450)}deg;background:${colours[i % colours.length]};animation-delay:${Math.round(Math.random() * 180)}ms`;
        piece.className = i % 3 === 0 ? 'is-star' : i % 3 === 1 ? 'is-dot' : '';
        piece.addEventListener('animationend', () => piece.remove());
        return piece;
      }),
    );
  }

  present.addEventListener('click', tap);
  hearIt.addEventListener('click', () => {
    if (hearIt.hasAttribute('aria-disabled')) return;
    hush(); // the story, not the fanfare or the name still to come
    reader.speak(cardText(prize.badge).spoken, getRate());
  });
  const leave = (where) => () => {
    how = where;
    dialog.close();
  };
  $('prize-play').addEventListener('click', leave('play'));
  $('prize-book').addEventListener('click', leave('book'));
  $('prize-close').addEventListener('click', leave('close'));
  dialog.addEventListener('close', () => {
    timers.forEach(clearTimeout);
    timers = [];
    hush();
    confetti.replaceChildren();
    holder.replaceChildren();
    card = null;
    onClose(how, prize.badge);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && dialog.open) hush();
  });
  new ResizeObserver(place).observe(stage);
  // The story's font may first load with the first card; its words then take other room.
  document.fonts?.addEventListener('loadingdone', place);

  return { open };
}
