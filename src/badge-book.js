// The badge book (13-badges.feature): a full-screen <dialog> with a page for
// each theme. A found badge shows its picture, name and how many the child
// has; one still to find shows its shape and "???". A tap shows it big.
// bookGrid and tileText have no DOM, so they are tested in Node.

import { BADGES, badgeFiles, THEMES } from './badges.js';
import { badgeCard, badgeShape, cardText, fitCard, SECRET } from './badge-card.js';
import { STARS, themeProgress } from './prizes.js';

/** Room a tile keeps for its name, in px: one line in a wide tile, two in a narrow one. */
export const nameRoom = (tileWidth) => (tileWidth >= 160 ? 26 : 38);
const GAP = 10;

/**
 * How 12 badges sit in a w x h space with nothing to scroll: { columns,
 * rows, w, h, name, picture }, whichever way gives the biggest pictures.
 * name: the height kept for a name.
 */
export function bookGrid(w, h, count = 12) {
  let best = null;
  for (let columns = 2; columns <= count; columns++) {
    const rows = Math.ceil(count / columns);
    const tile = { w: Math.floor((w - GAP * (columns - 1)) / columns), h: Math.floor((h - GAP * (rows - 1)) / rows) };
    const name = nameRoom(tile.w);
    const picture = Math.min(tile.w - 12, tile.h - name - 10, 220);
    // The longest word in a name ("Sweetheart") needs 90 px.
    const score = picture - Math.max(0, 90 - tile.w) * 4;
    if (!best || score > best.score) best = { columns, rows, ...tile, name, picture, score };
  }
  const { score, ...grid } = best;
  return grid;
}

/** What a tile says: { name, count, label }. label (for screen readers) keeps a secret too. */
export function tileText(badge, count, place, total = 12) {
  if (!count) return { name: SECRET.name, count: '', label: `Badge ${place} of ${total}. Not found yet.` };
  return { name: badge.name, count: `×${count}`, label: `${badge.name}. You have ${count}.` };
}

/** Under the title: how far the next prize is. */
const withHalf = (stars) => (Number.isInteger(stars) ? `${stars}` : `${Math.floor(stars) || ''}½`);
export const starsText = (stars) => (stars >= STARS ? 'Your present is waiting in the quiz!' : `${withHalf(stars)} of ${STARS} stars for your next prize`);

/** opener: the book button. getState(): the prize state (prizes.js). Returns { open(themeId) }. */
export function setUpBook({ opener, getState, reader, getRate }) {
  const $ = (id) => document.getElementById(id);
  const dialog = $('book');
  const tabs = $('book-tabs');
  const page = $('book-page');
  const look = $('badge-look');
  const lookStage = $('badge-look-stage');
  const hearIt = $('badge-look-hear');
  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let theme = THEMES[0].id;
  let shown = null; // { badge, count, card, tile } while one is shown big

  const badgesOf = (id) => BADGES.filter((b) => b.theme === id);

  function stillOf(badge) {
    const img = document.createElement('img');
    img.alt = '';
    img.draggable = false;
    img.src = badgeFiles(badge).still;
    return img;
  }

  const tabEls = THEMES.map((t, i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'book-tab';
    tab.id = `book-tab-${t.id}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', 'book-page');
    tab.innerHTML = `<span class="book-tab-picture"></span><span class="book-tab-words"><span class="book-tab-name">${t.name}</span><span class="book-tab-found"><span class="book-tab-count"></span><span class="book-tab-word"> found</span></span></span>`;
    tab.addEventListener('click', () => turnTo(t.id));
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const next = (i + (e.key === 'ArrowRight' ? 1 : THEMES.length - 1)) % THEMES.length;
      turnTo(THEMES[next].id);
      tabEls[next].focus();
    });
    return tab;
  });
  tabs.replaceChildren(...tabEls);

  function turnTo(id) {
    theme = id;
    const state = getState();
    dialog.dataset.theme = theme;
    THEMES.forEach((t, i) => {
      const { found, total } = themeProgress(state, t.id);
      // A badge the child has, or a shape until there is one.
      const mine = badgesOf(t.id).find((b) => state.counts[b.id]);
      tabEls[i].querySelector('.book-tab-picture').replaceChildren(mine ? stillOf(mine) : badgeShape(badgesOf(t.id)[0]));
      tabEls[i].setAttribute('aria-selected', String(t.id === theme));
      tabEls[i].tabIndex = t.id === theme ? 0 : -1;
      tabEls[i].querySelector('.book-tab-count').textContent = `${found} of ${total}`;
    });
    $('book-stars').textContent = starsText(state.stars);
    page.setAttribute('aria-labelledby', `book-tab-${theme}`);
    page.replaceChildren(...badgesOf(theme).map((badge, i) => tile(badge, state.counts[badge.id] ?? 0, i + 1)));
    place();
  }

  function tile(badge, count, at) {
    const text = tileText(badge, count, at);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'book-tile';
    button.setAttribute('aria-label', text.label);
    const picture = document.createElement('span');
    picture.className = 'book-picture';
    if (count) {
      picture.append(stillOf(badge));
      button.dataset.rarity = badge.rarity;
    } else {
      picture.append(badgeShape(badge));
      button.setAttribute('data-secret', '');
    }
    const name = document.createElement('span');
    name.className = 'book-name';
    name.textContent = text.name;
    button.append(picture, name);
    if (text.count) {
      const tally = document.createElement('span');
      tally.className = 'book-count';
      tally.textContent = text.count;
      button.append(tally);
    }
    button.addEventListener('click', () => lookAt(badge, count, button));
    return button;
  }

  function place() {
    if (!dialog.open || !page.clientWidth || !page.clientHeight) return;
    const grid = bookGrid(page.clientWidth, page.clientHeight);
    page.style.setProperty('--columns', grid.columns);
    page.style.setProperty('--tile-h', `${grid.h}px`);
    page.style.setProperty('--picture', `${grid.picture}px`);
    page.style.setProperty('--name-h', `${grid.name}px`);
  }

  // --- One badge, big ---

  function lookAt(badge, count, from) {
    const card = badgeCard(badge, { count, secret: !count, lessMotion: lessMotion.matches });
    shown = { badge, count, card, from };
    lookStage.replaceChildren(card);
    look.setAttribute('aria-label', cardText(badge, { count, secret: !count }).name === SECRET.name ? 'A badge still to find' : badge.name);
    look.showModal();
    fitCard(card, lookStage.clientWidth, lookStage.clientHeight);
    hearIt.focus();
  }

  hearIt.addEventListener('click', () => {
    if (shown && !hearIt.hasAttribute('aria-disabled')) reader.speak(cardText(shown.badge, { count: shown.count, secret: !shown.count }).spoken, getRate());
  });
  $('badge-look-close').addEventListener('click', () => look.close());
  look.addEventListener('click', (e) => {
    if (e.target === look || e.target === lookStage) look.close(); // a tap beside the card
  });
  look.addEventListener('close', () => {
    if (look.open) return; // already showing the next one
    reader.stop();
    lookStage.replaceChildren();
    shown?.from.focus();
    shown = null;
  });

  // --- Opening and closing ---

  function open(id = theme) {
    reader.stop(); // the clock's own Hear it
    dialog.showModal();
    turnTo(id);
    $('book-title').focus();
  }
  opener.addEventListener('click', () => open());
  $('book-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (dialog.open) return; // opened again already
    page.replaceChildren();
    opener.focus();
  });
  const refit = () => {
    place();
    if (shown) fitCard(shown.card, lookStage.clientWidth, lookStage.clientHeight);
  };
  new ResizeObserver(refit).observe(dialog);
  document.fonts?.addEventListener('loadingdone', refit); // the story's font may load with the first card

  return { open };
}
