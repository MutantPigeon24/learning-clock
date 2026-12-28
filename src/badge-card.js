// One badge shown big, like a collector's card: its moving picture, name,
// rarity, story and how many the child has. The rarer ones have foil that
// follows a finger. The prize (prize-screen.js) and the book (badge-book.js)
// both use it. cardText and cardShape have no DOM, so they are tested in Node.

import { badgeFiles, RARITIES, rarityOf, THEMES } from './badges.js';

/** What a badge still to find says instead of its name and story. */
export const SECRET = Object.freeze({ name: '???', story: 'Who could it be? Win prizes in the quiz to find out!' });

/**
 * What a card says: { name, rarity, stars, story, count, spoken }. stars: 1
 * for common up to 4 for legendary, so rarity is never told by colour alone.
 * count: how many the child has. isNew: just won for the first time.
 * secret: not found yet, so the name and story stay out of the page.
 */
export function cardText(badge, { count = 0, isNew = false, secret = false } = {}) {
  const rarity = rarityOf(badge);
  const shared = { rarity: rarity.name, stars: RARITIES.indexOf(rarity) + 1 };
  if (secret) return { ...shared, ...SECRET, count: '', spoken: SECRET.story };
  return {
    ...shared,
    name: badge.name,
    story: badge.story,
    count: isNew ? 'New!' : count > 1 ? `You have ${count}` : '',
    spoken: `${badge.name}. ${badge.story}`,
  };
}

/** 'beside' (words next to the picture) in a short wide space, or 'below'. */
export const cardShape = (w, h) => (h < 460 && w > h * 1.25 ? 'beside' : 'below');

const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.4 7-6.4-3.5-6.4 3.5 1.4-7L1.8 9.2l7.1-.9z"/></svg>';

/** A badge's shape, filled with one colour (styles.css), from its still picture. */
export function badgeShape(badge) {
  const shape = document.createElement('span');
  shape.className = 'badge-shape';
  shape.style.setProperty('--shape', `url("${new URL(badgeFiles(badge).still, document.baseURI)}")`);
  return shape;
}

/**
 * A card on the page. lessMotion: the still picture, and foil that stays put.
 * Returns the element, with hide() (a mystery card) and reveal().
 */
export function badgeCard(badge, { count, isNew, secret = false, lessMotion = false } = {}) {
  const rarity = rarityOf(badge);
  const card = document.createElement('article');
  card.className = 'badge-card';
  card.dataset.theme = badge.theme;
  card.dataset.effect = rarity.effect;
  card.innerHTML = `<div class="badge-art" aria-hidden="true"><span class="badge-foil"></span><span class="badge-glitter"></span></div>
<div class="badge-words"><span class="badge-theme"></span><h3 class="badge-name"></h3><p class="badge-rarity"></p><p class="badge-story"></p><p class="badge-count"></p></div>
<span class="badge-shine" aria-hidden="true"><span class="badge-sheen"></span></span>`;
  const art = card.querySelector('.badge-art');
  const files = badgeFiles(badge);
  const picture = document.createElement('img');
  picture.className = 'badge-picture';
  picture.alt = '';
  picture.draggable = false;
  picture.src = lessMotion ? files.still : files.moving;
  art.append(picture, badgeShape(badge));

  const write = (hidden) => {
    const text = cardText(badge, { count, isNew, secret: hidden });
    card.toggleAttribute('data-secret', hidden);
    card.querySelector('.badge-theme').textContent = THEMES.find((t) => t.id === badge.theme).name;
    card.querySelector('.badge-name').textContent = text.name;
    card.querySelector('.badge-rarity').innerHTML = `<span class="badge-stars">${STAR.repeat(text.stars)}</span>${text.rarity}`;
    card.querySelector('.badge-story').textContent = text.story;
    const tally = card.querySelector('.badge-count');
    tally.textContent = text.count;
    tally.hidden = !text.count;
  };
  card.hide = () => write(true);
  card.reveal = () => write(false);
  write(secret);
  if (!lessMotion) followFinger(card);
  return card;
}

/** The foil and a slight tilt follow a finger or the mouse; let go, and it shimmers by itself. */
function followFinger(card) {
  card.addEventListener('pointermove', (e) => {
    const box = card.getBoundingClientRect();
    const at = (v, from, size) => Math.min(1, Math.max(0, (v - from) / size));
    card.style.setProperty('--mx', at(e.clientX, box.left, box.width).toFixed(3));
    card.style.setProperty('--my', at(e.clientY, box.top, box.height).toFixed(3));
    card.setAttribute('data-held', '');
  });
  for (const end of ['pointerleave', 'pointercancel']) card.addEventListener(end, () => card.removeAttribute('data-held'));
}

/**
 * Sizes a card to fit a w x h space: the biggest picture at which every word
 * still fits (down to 96 px, then the card scrolls). Call it on the page.
 */
export function fitCard(card, w, h) {
  const shape = cardShape(w, h);
  card.dataset.shape = shape;
  const wide = shape === 'beside' ? Math.min(w, 720) : Math.min(w, 440);
  card.style.maxHeight = `${h}px`;
  for (let art = Math.min(400, shape === 'beside' ? Math.min(h - 24, w * 0.45) : wide - 32); ; art -= 6) {
    const size = Math.max(96, Math.round(art));
    card.style.setProperty('--art', `${size}px`);
    card.style.width = `${shape === 'beside' ? wide : Math.min(wide, Math.max(size + 32, Math.min(wide, 320)))}px`;
    if (size === 96 || card.scrollHeight <= h) return;
  }
}
