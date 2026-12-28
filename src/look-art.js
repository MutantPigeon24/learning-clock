// What each look dresses the screen in (10-looks.feature): its card, button
// and label styles, the clock's ring, its characters and its motif. The
// scene behind everything is in scene-art.js, and the colours in colours.js.
//
// The pictures are cut paper, drawn in design/looks and kept in looks/. Their
// sizes come from look-pictures.js, which the drawing scripts write.

import { LOOK_IDS, LOOKS } from './colours.js';
import { PICTURES } from './look-pictures.js';
import { sceneFiles } from './scene-art.js';

/** The address of a picture in looks/. */
export const picture = (name) => `looks/${name}.webp`;

/**
 * Each look's styles. deco: its motif's colour. edge: its darkest edge.
 * cardFx: the quiz's cards. cardTex: the quiz's tray. btnFx: main buttons.
 * dfont: the font of its name in the look picker.
 */
export const LOOK_STYLES = Object.freeze({
  sky: { deco: '#FFFFFF', edge: '#0F4A99',
    cardFx: 'border:3px solid #CFE2FB;background-image:linear-gradient(180deg,#FFFFFF 55%,#EDF5FF)', cardTex: 'background-image:linear-gradient(180deg,#FFFFFF 55%,#EDF5FF)', btnFx: 'box-shadow:0 5px 0 #0F4A99', dfont: "'Baloo 2', sans-serif" },
  blossom: { deco: '#FF8FB8', edge: '#8E1243',
    cardFx: 'border:3px solid #FFC2D9;background-image:radial-gradient(circle at 100% 0,#FFE1EE 0 22px,transparent 23px),radial-gradient(circle at 0 100%,#FFF0F6 0 30px,transparent 31px)', cardTex: 'background-image:radial-gradient(circle at 100% 0,#FFE1EE 0 22px,transparent 23px),radial-gradient(circle at 0 100%,#FFF0F6 0 30px,transparent 31px)', btnFx: 'box-shadow:0 5px 0 #8E1243', dfont: "'Grandstander', sans-serif" },
  unicorn: { deco: '#FFE066', edge: '#5B21B6',
    cardFx: 'border:4px solid transparent;background-image:linear-gradient(#FFFFFF,#FFFFFF),linear-gradient(90deg,#FF8FA3,#FFB86B,#FFE16B,#8FE3A8,#8EC5FF,#C8A2FF);background-origin:border-box;background-clip:padding-box,border-box', cardTex: 'background-image:radial-gradient(circle at 92% 14%,#FFF4C2 0 5px,transparent 6px),radial-gradient(circle at 8% 88%,#F3E8FF 0 7px,transparent 8px)', btnFx: 'background-image:linear-gradient(135deg,#7C3AED,#B62BC9);box-shadow:0 5px 0 #5B21B6', dfont: "'Sniglet', sans-serif" },
  hero: { deco: '#FFC21A', edge: '#111C3A',
    cardFx: 'border:4px solid #111C3A;box-shadow:6px 6px 0 #111C3A;background-image:radial-gradient(rgba(29,78,216,.10) 1.6px,transparent 2.1px);background-size:9px 9px', cardTex: 'background-image:radial-gradient(rgba(29,78,216,.10) 1.6px,transparent 2.1px);background-size:9px 9px', btnFx: 'border:3px solid #111C3A;box-shadow:4px 4px 0 #111C3A', dfont: "'Bangers', Impact, sans-serif" },
  dino: { deco: '#7CC46A', edge: '#1B5E20',
    cardFx: 'border:3px solid #A5D16E;background-color:#FFFDF5;background-image:radial-gradient(circle,#EEF6E2 2.2px,transparent 2.8px);background-size:18px 18px', cardTex: 'background-color:#FFFDF5;background-image:radial-gradient(circle,#EEF6E2 2.2px,transparent 2.8px);background-size:18px 18px', btnFx: 'box-shadow:0 5px 0 #1B5E20', dfont: "'Chewy', sans-serif" },
  space: { deco: '#FFC93C', edge: '#0F0C33',
    cardFx: 'border:2px solid rgba(165,180,255,.5);box-shadow:0 0 0 4px rgba(109,99,255,.22),0 12px 30px rgba(0,0,0,.35);background-image:radial-gradient(1.6px 1.6px at 18% 28%,rgba(255,255,255,.7),transparent),radial-gradient(1.2px 1.2px at 72% 64%,rgba(255,255,255,.6),transparent),radial-gradient(1.6px 1.6px at 88% 18%,rgba(255,255,255,.6),transparent),radial-gradient(1.2px 1.2px at 40% 86%,rgba(255,255,255,.5),transparent),linear-gradient(160deg,#2A2672,#1E1B4B 60%)', cardTex: 'background-image:radial-gradient(1.6px 1.6px at 18% 28%,rgba(255,255,255,.7),transparent),radial-gradient(1.2px 1.2px at 72% 64%,rgba(255,255,255,.6),transparent),linear-gradient(160deg,#2A2672,#1E1B4B 60%)', btnFx: 'box-shadow:0 0 0 3px rgba(255,201,60,.35),0 0 22px rgba(255,201,60,.45)', dfont: "'Audiowide', sans-serif" },
  candy: { deco: '#FF7DB1', edge: '#064B47',
    cardFx: 'border:4px solid #E3A464;background-image:radial-gradient(circle,#FFE3EE 2.4px,transparent 3px),radial-gradient(circle,#DDF5EE 2.4px,transparent 3px);background-size:26px 26px;background-position:0 0,13px 13px', cardTex: 'background-image:radial-gradient(circle,#FFE3EE 2.4px,transparent 3px),radial-gradient(circle,#DDF5EE 2.4px,transparent 3px);background-size:26px 26px;background-position:0 0,13px 13px', btnFx: 'box-shadow:0 5px 0 #064B47', dfont: "'Chewy', sans-serif" },
});

/** Small shapes that burst from the right answer in the quiz (24 x 24 paths). */
export const MOTIFS = Object.freeze({
  sky: 'M7 19a5 5 0 0 1-.6-10A6.5 6.5 0 0 1 19 9.6 4.7 4.7 0 0 1 18.3 19z',
  blossom: 'M12 2.5c1.6 0 2.7 1.6 2.4 3.6 1.7-1 3.6-.6 4.2.9.5 1.5-.6 3.1-2.5 3.6 1.7 1 2.2 3 1.2 4.2-1 1.2-2.9 1-4.2-.5-.4 2-1.8 3.3-3.3 3-1.5-.4-2.1-2.2-1.4-4.1-1.9.5-3.6-.4-3.8-2-.2-1.5 1.3-2.8 3.3-2.8-1.3-1.5-1.3-3.4 0-4.2 1.2-.8 2.9-.1 3.7 1.6.1-1.9.9-3.3 2.4-3.3z',
  unicorn: 'M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z',
  hero: 'M13.5 2L4 13.5h6.5L9 22l11-12.5h-6.8z',
  dino: 'M12 22c-3 0-5-2-5-4.5 0-2.3 2.2-4 5-4s5 1.7 5 4c0 2.5-2 4.5-5 4.5zM5.5 12.5c-1.3 0-2.5-1.5-2.5-3.3S4 6 5.3 6s2.4 1.5 2.4 3.3-.9 3.2-2.2 3.2zM12 10c-1.4 0-2.4-1.6-2.4-3.6S10.6 2.8 12 2.8s2.4 1.6 2.4 3.6S13.4 10 12 10zm6.5 2.5c-1.3 0-2.2-1.4-2.2-3.2S17.4 6 18.7 6 21 7.5 21 9.3s-1.2 3.2-2.5 3.2z',
  space: 'M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z',
  candy: 'M12 6.6a5.4 5.4 0 0 1 5 3.4l4.4-2.8.3 3-.9 1.8.9 1.8-.3 3L17 14a5.4 5.4 0 0 1-10 0l-4.4 2.8-.3-3 .9-1.8-.9-1.8.3-3L7 10a5.4 5.4 0 0 1 5-3.4z',
});

/**
 * Each look's characters, the most important first: where there is less room,
 * the last ones stay out. size: how big at most, as a part of the screen's
 * short side. stands: on the bottom of the screen or on top of a card or
 * button (perches: rather on a card); the others hang or fly. sleeps: shuts its eyes at night (it has a
 * second picture). when: only out by 'day' or at 'night'.
 */
export const CAST = Object.freeze({
  sky: [
    { name: 'bird', size: 0.285, stands: true, sleeps: true },
    { name: 'sleepy_cloud', size: 0.26, stands: true, sleeps: true },
    { name: 'balloon', size: 0.25, sleeps: true },
  ],
  blossom: [
    { name: 'bunny', size: 0.28, stands: true, sleeps: true },
    { name: 'tulips', size: 0.25, stands: true },
    { name: 'bee', size: 0.17, when: 'day' },
  ],
  unicorn: [
    { name: 'unicorn', size: 0.275, stands: true, sleeps: true },
    { name: 'castle', size: 0.255, stands: true, sleeps: true },
    { name: 'wishing_star', size: 0.2, stands: true, perches: true, sleeps: true },
  ],
  hero: [
    { name: 'hero_cat', size: 0.28, stands: true, sleeps: true },
    { name: 'robot', size: 0.2, stands: true, perches: true, sleeps: true },
    { name: 'pow_burst', size: 0.235 },
    { name: 'signal', size: 0.17, when: 'night' },
  ],
  dino: [
    { name: 'trex', size: 0.29, stands: true, sleeps: true },
    { name: 'egg', size: 0.255, stands: true, sleeps: true },
    { name: 'ptero', size: 0.18, when: 'day' },
  ],
  space: [
    { name: 'astronaut', size: 0.285, stands: true, sleeps: true },
    { name: 'rocket', size: 0.27, stands: true, sleeps: true },
    { name: 'ufo', size: 0.235, sleeps: true },
    { name: 'planet', size: 0.17 },
  ],
  candy: [
    { name: 'baker_mouse', size: 0.285, stands: true, sleeps: true },
    { name: 'biscuit_house', size: 0.26, stands: true, sleeps: true },
    { name: 'ice_lolly', size: 0.21, stands: true, perches: true, sleeps: true },
    { name: 'sweet_fly', size: 0.17, when: 'day' },
  ],
});

/** The picture on a look's tile in the look picker: its main character. */
export const tilePicture = (lookId) => picture(CAST[lookId][0].name);

/** Every picture a look uses, as addresses from the start page. */
export function lookFiles(lookId) {
  const cast = CAST[lookId].flatMap(({ name, sleeps }) => (sleeps ? [name, `${name}-asleep`] : [name]));
  return [`card-${lookId}`, `ring-${lookId}`, ...sceneFiles(lookId), ...cast].map(picture);
}

/**
 * A look's characters, ready to be placed (placeCast in cast-spots.js sets
 * --x, --y and --k, the pixels for each drawing unit, and takes data-out off).
 * Awake and asleep pictures lie on each other and fade with the scene.
 */
export function castMarkup(lookId) {
  return CAST[lookId].map(({ name, sleeps, when }) => {
    const { art: [x, y, w, h] } = PICTURES[name];
    const img = (file, state) => `<img class="${state}" src="${picture(file)}" alt="" draggable="false">`;
    const pictures = sleeps ? img(name, 'awake') + img(`${name}-asleep`, 'asleep') : img(name, 'always');
    return `<div class="figure" data-out data-name="${name}"${when ? ` data-when="${when}"` : ''} style="--ax:${x};--ay:${y};--aw:${w};--ah:${h}">${pictures}</div>`;
  }).join('');
}

/**
 * The clock's ring shape: a picture behind the minute numbers, filled with
 * the look's soft colour in the middle. c is the clock's centre; the picture
 * is 280 units across, so its edge reaches past the clock's 240.
 */
export function ringArt(c, lookId) {
  return `<image href="${picture(`ring-${lookId}`)}" x="${c - 140}" y="${c - 140}" width="280" height="280"></image>`;
}

/**
 * The style sheet for every look's cards. On the clock screen a card is two
 * sheets of paper, stretched from the middle (border-image). A plain fill
 * under the paper keeps the words on a solid card if the picture is missing.
 * The quiz's cards change with the answer, so they keep a plain style.
 */
export function lookStyleSheet() {
  return LOOK_IDS.map((id) => {
    const scheme = LOOKS[id].dark ? `\n:root[data-look="${id}"] { color-scheme: dark; }` : '';
    // The read-aloud button wears the look's button style, except with no voice.
    const button = `[data-look="${id}"] .speak-button:not([data-state="none"]) { ${LOOK_STYLES[id].btnFx}; }`;
    const paper = `[data-look="${id}"] .layout > .card { border-image-source: url(${picture(`card-${id}`)}); }`;
    return `[data-look="${id}"] .quiz .card { ${LOOK_STYLES[id].cardFx}; }\n${paper}\n${button}${scheme}`;
  }).join('\n');
}
