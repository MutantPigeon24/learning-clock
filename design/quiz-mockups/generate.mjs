// Draws the quiz screen mockups for review (docs/superpowers/specs/2026-12-03-quiz-design.md),
// each asking, after a right answer and after a wrong one, on a tablet and a phone:
// round 1, layouts A, B and C; round 2, blends D and E; round 3, D3 (D refined),
// the screen the owner chose. Everything is drawn from the app's own colours,
// looks, scenes and sizes, so the mockups match the app.
//
//   OUT=<folder> node design/quiz-mockups/generate.mjs
//
// writes <folder>/project/ (the claude.ai design canvas: canvas.json and one
// .dc.html per artboard) and <folder>/preview/ (plain pages, one per artboard,
// for screenshots). Design tooling only; the app and npm test don't use it.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOOKS, contrastRatio, partColours } from '../../src/colours.js';
import { LOOK_STYLES, MOTIFS, MOTIF_SPOTS, cornerArt, ringArt } from '../../src/look-art.js';
import { cornerDayStyle, sceneMarkup, sceneValues } from '../../src/scene-art.js';
import { handAngles, scene as sceneOf, sentenceParts, twelveHourClock } from '../../src/time.js';
import { screenSizes } from '../../src/layout.js';
import { ringFontSize } from '../../src/clock-face.js';

const OUT = process.env.OUT;
if (!OUT) throw new Error('Set OUT to the output folder');
const REPO = fileURLToPath(new URL('../../', import.meta.url));
const R = Math.round;

// ---------- times ----------
const T = (hours, minutes) => ({ hours, minutes });
const label12 = (t) => { const c = twelveHourClock(t.hours, t.minutes); return `${c.display} ${c.period}`; };
const words = (t) => sentenceParts(t.hours, t.minutes).map((p) => p.text).join('');

// The three example quizzes (wrong choices from the design's mistake rules).
const QUIZZES = {
  // 3:20 PM. Hands swapped: 4:15 PM. Last hour: 2:20 PM.
  q1: { question: 'analog', answer: 'digital', time: T(15, 20), choices: [T(16, 15), T(15, 20), T(14, 20)], rightIndex: 1, wrongPick: 0 },
  // 7:45 PM. Next hour: 8:45 PM. Hands swapped: 9:35 PM.
  q2: { question: 'digital', answer: 'analog', time: T(19, 45), choices: [T(20, 45), T(19, 45), T(21, 35)], rightIndex: 1, wrongPick: 2 },
  // 6:10 PM. Last hour: 5:10 PM. Mirrored: 6:50 PM (all "in the evening").
  q3: { question: 'analog', answer: 'words', time: T(18, 10), choices: [T(17, 10), T(18, 10), T(18, 50)], rightIndex: 1, wrongPick: 2 },
};

const INSTRUCTION = {
  analog: 'Which clock shows this time?',
  digital: 'Which digital clock shows this time?',
  words: 'Which words say this time?',
};

// ---------- icons ----------
const ICONS = {
  close: '<path d="M6 6l12 12M18 6L6 18"></path>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"></path>',
  again: '<path d="M20 12a8 8 0 1 1-2.4-5.7"></path><path d="M20 4v5h-5"></path>',
  done: '<path d="M4 11.5l8-7 8 7"></path><path d="M6.5 10v9.5h11V10"></path>',
  speaker: '<path d="M4 9.5v5h4l5 4v-13l-5 4z"></path><path d="M16.5 9.5a3.5 3.5 0 0 1 0 5"></path>',
  palette: '<path d="M12 3a9 9 0 0 0 0 18c1.1 0 1.7-.8 1.7-1.6 0-1.2-1-1.6-1-2.6 0-.9.7-1.6 1.6-1.6H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"></path><circle cx="7.5" cy="11.5" r="1.3"></circle><circle cx="10" cy="7.3" r="1.3"></circle><circle cx="14.8" cy="7.3" r="1.3"></circle>',
  // The quiz: a clock with a question mark beside it.
  quiz: '<circle cx="10" cy="13" r="7.5"></circle><path d="M10 9v4l2.6 1.6"></path><path d="M16.6 3.6a2.4 2.4 0 1 1 3 2.3c-.5.2-.8.6-.8 1.1v.4"></path><circle cx="18.8" cy="10.2" r=".4"></circle>',
};
const icon = (name, size, sw = 2.4) => `<svg aria-hidden="true" width="${R(size)}" height="${R(size)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" style="flex:none;display:block">${ICONS[name]}</svg>`;

// ---------- the clock (read-only: no grips, nothing to drag) ----------
const C = 120, FACE = 96;
const RINGS = ringArt(C, '__SOFT__');
function clockSvg(size, t, look, helpers = true) {
  const L = LOOKS[look];
  const col = partColours(look, 'theme', helpers);
  const ang = handAngles(t.hours, t.minutes);
  const at = (i, n, r) => { const a = (i * (360 / n) * Math.PI) / 180; return [(C + r * Math.sin(a)).toFixed(1), (C - r * Math.cos(a)).toFixed(1)]; };
  let ticks = '';
  for (let i = 0; i < 60; i++) {
    const bold = i % 5 === 0;
    ticks += `<line x1="${C}" y1="${C - FACE + 4}" x2="${C}" y2="${C - FACE + (bold ? 15 : 9)}" stroke-width="${bold ? 3.4 : 1.5}" transform="rotate(${i * 6} ${C} ${C})"></line>`;
  }
  let hourNums = '', ringNums = '';
  for (let k = 0; k < 12; k++) {
    const [x, y] = at(k, 12, FACE - 31);
    hourNums += `<text x="${x}" y="${y}">${k || 12}</text>`;
    const [rx, ry] = at(k, 12, FACE + 13);
    ringNums += `<text x="${rx}" y="${ry}">${k * 5}</text>`;
  }
  const hand = (deg, back, tip, w, colour) => `<g transform="rotate(${deg} ${C} ${C})"><line x1="${C}" y1="${C + back}" x2="${C}" y2="${C - tip}" stroke="#FFFFFF" stroke-width="${w + 4}" stroke-linecap="round"></line><line x1="${C}" y1="${C + back}" x2="${C}" y2="${C - tip}" stroke="${colour}" stroke-width="${w}" stroke-linecap="round"></line></g>`;
  const faceTf = helpers ? '' : ` transform="translate(${C} ${C}) scale(1.2) translate(${-C} ${-C})"`;
  const ring = helpers
    ? `${RINGS[look].replaceAll('__SOFT__', L.soft)}<g fill="${col.minutesRing}" font-size="${ringFontSize(size)}" font-weight="800" text-anchor="middle" dominant-baseline="central">${ringNums}</g>`
    : RINGS[look].replaceAll('__SOFT__', L.soft);
  return `<svg role="img" aria-label="Clock showing ${twelveHourClock(t.hours, t.minutes).display}" width="${R(size)}" height="${R(size)}" viewBox="0 0 240 240" style="display:block;flex:none;overflow:visible;font-family:'Baloo 2', sans-serif">
${ring}
<g${faceTf}>
<circle cx="${C}" cy="${C + 4}" r="${FACE}" fill="rgba(0,0,0,.18)"></circle>
<circle cx="${C}" cy="${C}" r="${FACE - 4}" fill="${L.face}" stroke="${L.rim}" stroke-width="8"></circle>
<g stroke="${L.tick}" stroke-linecap="round">${ticks}</g>
<g fill="${col.hourNumbers}" font-size="19" font-weight="800" text-anchor="middle" dominant-baseline="central">${hourNums}</g>
${hand(ang.hour, 10, 50, 11, col.hourHand)}
${hand(ang.minute, 14, 80, 6.5, col.minuteHand)}
<circle cx="${C}" cy="${C}" r="8" fill="${col.hourHand}"></circle><circle cx="${C}" cy="${C}" r="3" fill="#FFFFFF"></circle>
</g>
</svg>`;
}

// ---------- digits and words ----------
function digitsHtml(t, look, fd) {
  const L = LOOKS[look];
  const col = partColours(look, 'theme', true);
  const c = twelveHourClock(t.hours, t.minutes);
  return `<span style="display:flex;align-items:baseline;gap:${R(fd * 0.14)}px;white-space:nowrap;line-height:1">
<span style="font-size:${R(fd)}px;font-weight:800;font-variant-numeric:tabular-nums"><span style="color:${col.hourDigits}">${c.hourDigits}</span><span style="color:${L.ink}">:</span><span style="color:${col.minuteDigits}">${c.minuteDigits}</span></span>
<span style="font-size:${R(Math.max(16, fd * 0.42))}px;font-weight:800;color:${L.sub}">${c.period}</span></span>`;
}
function wordsHtml(t, look, fs) {
  const L = LOOKS[look];
  const col = partColours(look, 'theme', true);
  const colour = { hour: col.hourWords, minute: col.minuteWords, plain: L.ink };
  const spans = sentenceParts(t.hours, t.minutes).map((p) => `<span style="color:${colour[p.kind]}${p.kind === 'plain' ? '' : ';font-weight:700'}">${p.text}</span>`).join('');
  return `<span style="font-family:Andika, sans-serif;font-size:${R(fs)}px;line-height:1.3;text-align:center;text-wrap:balance">${spans}</span>`;
}

/** A time in one form, fitted inside w × h. */
function shown(form, t, look, w, h, z, big) {
  if (form === 'analog') return clockSvg(Math.min(w, h), t, look);
  if (form === 'digital') return digitsHtml(t, look, Math.min(h * (big ? 0.5 : 0.55), w / 3.9, big ? z.fd * 1.9 : z.fd * 1.35));
  const fs = big ? (z.phone ? 26 : 40) : z.phone ? 21 : Math.min(32, Math.max(26, w / 13));
  return wordsHtml(t, look, fs);
}
const labelOf = (form, t) => (form === 'analog' ? `Clock showing ${twelveHourClock(t.hours, t.minutes).display}` : form === 'digital' ? label12(t) : words(t));

// ---------- the look's surfaces ----------
const cardStyle = (look, z, extra = '') => `box-sizing:border-box;border-radius:${z.r}px;background-color:${LOOKS[look].card};color:${LOOKS[look].ink};border:3px solid ${LOOKS[look].soft};${LOOK_STYLES[look].cardFx};${extra}`;
const shadowOf = (look) => `0 6px 0 ${LOOK_STYLES[look].edge}55`;

function background(look, sceneName, W, H, z, uid) {
  const vals = { ...sceneValues(look, sceneName), dur: '0s', stag: 0 };
  const v = (k, unit = '') => { if (!(k in vals)) throw new Error(`no scene value ${k}`); return unit ? `${vals[k]}${unit}` : String(vals[k]); };
  const corners = cornerArt(cornerDayStyle(v))[look];
  const short = Math.min(W, H);
  const cs = R(short * (z.phone ? 0.26 : 0.22));
  const motifs = MOTIF_SPOTS.map(([left, top, size, turn]) => {
    const px = R(size * Math.max(0.6, z.S));
    return `<svg aria-hidden="true" viewBox="0 0 24 24" width="${px}" height="${px}" style="position:absolute;left:${left}%;top:${top}%;transform:rotate(${turn}deg);opacity:.9"><path d="${MOTIFS[look]}" fill="${LOOK_STYLES[look].deco}"></path></svg>`;
  }).join('');
  return `<div aria-hidden="true" style="position:absolute;inset:0;overflow:hidden">${sceneMarkup(uid, v, [look])}
<svg viewBox="0 0 200 200" width="${cs}" height="${cs}" style="position:absolute;right:${R(cs * 0.02)}px;top:${R(cs * 0.02)}px;overflow:visible;filter:brightness(${vals.lumP})">${corners.tr}</svg>
<svg viewBox="0 0 200 200" width="${cs}" height="${cs}" style="position:absolute;left:0;bottom:0;overflow:visible;filter:brightness(${vals.lumP})">${corners.bl}</svg>${motifs}</div>`;
}

// ---------- controls ----------
function closeBtn(look, z) {
  const s = z.phone ? 48 : 56;
  return `<button type="button" aria-label="Close" style="width:${s}px;height:${s}px;flex:none;display:flex;align-items:center;justify-content:center;padding:0;border:none;border-radius:50%;background:${LOOKS[look].card};color:${LOOKS[look].sub};box-shadow:0 0 0 2px rgba(11,37,69,.12),0 3px 0 rgba(11,37,69,.18);cursor:pointer">${icon('close', s * 0.46, 2.8)}</button>`;
}
function primaryBtn(look, z, text, iconName) {
  const L = LOOKS[look];
  const h = z.kid, fs = R(Math.max(18, h * 0.34));
  return `<button type="button" style="height:${h}px;flex:none;display:flex;align-items:center;gap:${R(h * 0.14)}px;padding:0 ${R(h * 0.36)}px;border:none;border-radius:${R(h / 2)}px;background:${L.accent};color:${L.onAccent};font-family:inherit;font-size:${fs}px;font-weight:800;white-space:nowrap;cursor:pointer;${LOOK_STYLES[look].btnFx}">${icon(iconName, h * 0.46, 2.8)}<span>${text}</span></button>`;
}
function secondaryBtn(look, z, text, iconName) {
  const L = LOOKS[look];
  const h = z.kid, fs = R(Math.max(18, h * 0.34));
  return `<button type="button" style="height:${h}px;flex:none;box-sizing:border-box;display:flex;align-items:center;gap:${R(h * 0.14)}px;padding:0 ${R(h * 0.32)}px;border:3px solid ${L.ctl};border-radius:${R(h / 2)}px;background:${L.card};color:${L.ink};font-family:inherit;font-size:${fs}px;font-weight:800;white-space:nowrap;box-shadow:0 4px 0 rgba(11,37,69,.22);cursor:pointer">${icon(iconName, h * 0.44, 2.8)}<span>${text}</span></button>`;
}
function pill(look, z, text, fs, extra = '') {
  return `<p style="margin:0;${cardStyle(look, z, `padding:${R(fs * 0.45)}px ${R(fs * 0.8)}px;border-radius:${R(fs * 1.2)}px;font-size:${R(fs)}px;font-weight:800;line-height:1.2;${extra}`)}">${text}</p>`;
}
// Where the won sticker will go once stickers are built: room kept, nothing shown yet.
function stickerSpot(look, z, size) {
  return `<div aria-hidden="true" title="Kept for the sticker" style="width:${size}px;height:${size}px;flex:none;box-sizing:border-box;border-radius:50%;border:3px dashed ${LOOKS[look].sub};opacity:.55;background:${LOOKS[look].card}88"></div>`;
}

/** The result: the message, the sticker spot, Done and Another one. Empty while asking. */
function resultRow(look, z, state, { stack = false } = {}) {
  if (state === 'ask') return '';
  const fs = z.phone ? 21 : 28;
  const msg = state === 'right'
    ? pill(look, z, `<span style="display:inline-flex;align-items:center;gap:10px"><svg aria-hidden="true" viewBox="0 0 24 24" width="${R(fs * 1.2)}" height="${R(fs * 1.2)}"><path d="${MOTIFS[look]}" fill="${LOOK_STYLES[look].deco}" stroke="${LOOK_STYLES[look].edge}" stroke-width="1.2"></path></svg>Hooray! You got it!</span>`, fs)
    : pill(look, z, 'This is the one.', fs);
  const spot = state === 'right' ? stickerSpot(look, z, z.kid + 8) : '';
  const buttons = `${secondaryBtn(look, z, 'Done', 'done')}${primaryBtn(look, z, 'Another one', 'again')}`;
  if (stack) {
    return `<div role="status" style="display:flex;align-items:center;gap:${z.gap}px">${msg}${spot}</div>
<div style="display:flex;justify-content:space-between;gap:${z.gap}px">${buttons}</div>`;
  }
  return `<div role="status" style="display:flex;align-items:center;gap:${z.gap}px">${msg}${spot}</div><div style="display:flex;gap:${z.gap}px">${buttons}</div>`;
}

// ---------- the choices ----------
function burst(look, w, h, z) {
  const st = LOOK_STYLES[look];
  // The look's picture colour, its button colour and its body colour in turn, so
  // the burst shows on white cards too (Sky's clouds alone are white).
  const fills = [st.deco, LOOKS[look].accent, st.body];
  let out = '';
  for (let i = 0; i < 10; i++) {
    const a = ((i * 36 + 14) * Math.PI) / 180;
    const rx = w / 2 + 24 + (i % 2) * 30, ry = h / 2 + 22 + (i % 3) * 16;
    const s = R((26 + (i % 3) * 12) * (z.phone ? 0.75 : 1));
    const x = R(w / 2 + Math.cos(a) * rx - s / 2), y = R(h / 2 + Math.sin(a) * ry - s / 2);
    out += `<svg aria-hidden="true" viewBox="0 0 24 24" width="${s}" height="${s}" style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${i * 37}deg);pointer-events:none"><path d="${MOTIFS[look]}" fill="${fills[i % 3]}" stroke="${st.edge}" stroke-width="1.1"></path></svg>`;
  }
  return out;
}

/** One answer button, w × h, in its state: ask (waiting), right, faded or picked-wrong (faded). */
function choice(look, z, quiz, i, state, w, h) {
  const L = LOOKS[look];
  const t = quiz.choices[i];
  const isRight = i === quiz.rightIndex;
  const done = state !== 'ask';
  const pad = quiz.answer === 'analog' ? R(z.cp * 0.5) : z.cp;
  const inner = shown(quiz.answer, t, look, w - 2 * pad - 6, h - 2 * pad - 6, z, false);
  let fx = `box-shadow:${shadowOf(look)};`;
  // Faded: the card stays solid (no scene showing through), only what's on it greys out.
  const faded = done && !isRight;
  if (faded) fx = `box-shadow:none;transform:scale(.96);`;
  if (done && isRight) fx += `outline:${z.phone ? 4 : 6}px solid ${L.accent};outline-offset:${z.phone ? 3 : 5}px;transform:translateY(-6px);`;
  const badgeS = z.phone ? 34 : 44;
  const badge = done && isRight ? `<span aria-hidden="true" style="position:absolute;top:${-R(badgeS * 0.4)}px;right:${-R(badgeS * 0.4)}px;width:${badgeS}px;height:${badgeS}px;border-radius:50%;background:${L.accent};color:${L.onAccent};display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 3px ${L.card}">${icon('check', badgeS * 0.6, 3.2)}</span>` : '';
  const fly = state === 'right' && isRight ? burst(look, w, h, z) : '';
  return `<div style="position:relative;width:${w}px;height:${h}px;flex:none">
<button type="button" aria-label="${labelOf(quiz.answer, t)}" style="${cardStyle(look, z, `width:${w}px;height:${h}px;padding:${pad}px;display:flex;align-items:center;justify-content:center;font-family:inherit;cursor:pointer;${fx}`)}">${faded ? `<span style="display:flex;opacity:.3;filter:grayscale(.8)">${inner}</span>` : inner}</button>${badge}${fly}</div>`;
}

function question(look, z, quiz, w, h, { bare = false } = {}) {
  const inner = shown(quiz.question, quiz.time, look, w - 2 * z.cp, h - 2 * z.cp, z, true);
  if (bare && quiz.question === 'analog') return `<div style="width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center">${clockSvg(Math.min(w, h), quiz.time, look)}</div>`;
  return `<div style="${cardStyle(look, z, `width:${w}px;height:${h}px;padding:${z.cp}px;display:flex;align-items:center;justify-content:center;flex:none`)}">${inner}</div>`;
}

// ---------- the three layouts ----------
// Each returns the screen's content for a frame (W × H) and a state.

// A · Side by side: question card on one side, choices on the other, the result along the bottom.
function layoutA(f, z, look, quiz, state) {
  const { W, H } = f;
  const inW = W - 2 * z.px, inH = H - 2 * z.pad;
  const top = `<div style="display:flex;align-items:center;gap:${z.gap}px;height:${z.kid}px">${pill(look, z, INSTRUCTION[quiz.answer], z.phone ? 20 : 30, 'flex:1 1 auto')}${closeBtn(look, z)}</div>`;
  if (!z.phone) {
    const resH = z.kid + 8;
    const mainH = inH - z.kid - resH - 2 * z.gap;
    const qW = quiz.question === 'analog' ? mainH : R(inW * 0.42);
    const cW = inW - qW - z.gap;
    let choices;
    if (quiz.answer === 'analog') {
      const s = Math.min(R((cW - z.gap) / 2), R((mainH - z.gap) / 2));
      choices = `<div style="display:flex;flex-direction:column;align-items:center;gap:${z.gap}px"><div style="display:flex;gap:${z.gap}px">${choice(look, z, quiz, 0, state, s, s)}${choice(look, z, quiz, 1, state, s, s)}</div>${choice(look, z, quiz, 2, state, s, s)}</div>`;
    } else {
      const ch = R((mainH - 2 * z.gap) / 3);
      choices = `<div style="display:flex;flex-direction:column;gap:${z.gap}px">${[0, 1, 2].map((i) => choice(look, z, quiz, i, state, cW, ch)).join('')}</div>`;
    }
    return `${top}
<div style="display:flex;gap:${z.gap}px;height:${mainH}px;align-items:center">${question(look, z, quiz, qW, mainH)}<div style="flex:1;display:flex;justify-content:center">${choices}</div></div>
<div style="display:flex;align-items:center;justify-content:space-between;gap:${z.gap}px;height:${resH}px">${resultRow(look, z, state)}</div>`;
  }
  // Phone, tall: instruction, question, choices, result.
  const resH = 2 * z.kid + z.gap;
  const qH = 290;
  const chH = R((inH - z.kid - qH - resH - 3 * z.gap - 2 * z.gap) / 3);
  return `${top}
<div style="display:flex;justify-content:center">${question(look, z, quiz, inW, qH)}</div>
<div style="display:flex;flex-direction:column;gap:${z.gap}px">${[0, 1, 2].map((i) => choice(look, z, quiz, i, state, inW, chH)).join('')}</div>
<div style="display:flex;flex-direction:column;justify-content:flex-end;gap:${z.gap}px;height:${resH}px">${resultRow(look, z, state, { stack: true })}</div>`;
}

// B · Question on top, choices in a row underneath, like cards on a table.
function layoutB(f, z, look, quiz, state) {
  const { W, H } = f;
  const inW = W - 2 * z.px, inH = H - 2 * z.pad;
  // Centred on a tablet; on a phone there's no room to centre it beside the close button.
  const top = z.phone
    ? `<div style="display:flex;align-items:center;gap:${z.gap}px;height:${z.kid}px">${pill(look, z, INSTRUCTION[quiz.answer], 20, 'flex:1 1 auto')}${closeBtn(look, z)}</div>`
    : `<div style="display:flex;align-items:center;justify-content:center;gap:${z.gap}px;height:${z.kid}px;position:relative">${pill(look, z, INSTRUCTION[quiz.answer], 30)}<div style="position:absolute;right:0;top:${R((z.kid - 56) / 2)}px">${closeBtn(look, z)}</div></div>`;
  if (!z.phone) {
    const resH = z.kid + 8;
    const rest = inH - z.kid - resH - 3 * z.gap;
    const qH = { analog: R(rest * 0.5), digital: R(rest * 0.34), words: R(rest * 0.34) }[quiz.question];
    const chH = rest - qH;
    const qW = quiz.question === 'analog' ? qH : R(inW * 0.5);
    const chW = R((inW - 2 * z.gap) / 3);
    const cw = quiz.answer === 'analog' ? Math.min(chW, chH) : chW;
    return `${top}
<div style="display:flex;justify-content:center">${question(look, z, quiz, qW, qH)}</div>
<div style="display:flex;justify-content:center;gap:${z.gap}px">${[0, 1, 2].map((i) => choice(look, z, quiz, i, state, cw, chH)).join('')}</div>
<div style="display:flex;align-items:center;justify-content:space-between;gap:${z.gap}px;height:${resH}px">${resultRow(look, z, state)}</div>`;
  }
  // Phone: a smaller question so the choices get the room, result on two lines.
  const resH = 2 * z.kid + z.gap;
  const qH = 240;
  const chH = R((inH - z.kid - qH - resH - 3 * z.gap - 2 * z.gap) / 3);
  return `${top}
<div style="display:flex;justify-content:center">${question(look, z, quiz, quiz.question === 'analog' ? qH : inW, qH)}</div>
<div style="display:flex;flex-direction:column;gap:${z.gap}px">${[0, 1, 2].map((i) => choice(look, z, quiz, i, state, inW, chH)).join('')}</div>
<div style="display:flex;flex-direction:column;justify-content:flex-end;gap:${z.gap}px;height:${resH}px">${resultRow(look, z, state, { stack: true })}</div>`;
}

// C · The question stays in the world (an analog clock sits on the scene, as
// on the clock screen), and the choices come up in a sheet from the bottom.
function layoutC(f, z, look, quiz, state) {
  const { W, H } = f;
  const L = LOOKS[look];
  const sheetH = z.phone ? R(H * 0.6) : R(H * 0.47);
  const sheetPad = z.phone ? 16 : 28;
  const sheetInW = W - 2 * sheetPad;
  const headH = state === 'ask' ? (z.phone ? 52 : 64) : z.phone ? 2 * z.kid + z.gap : z.kid + 8;
  const qAreaH = H - sheetH - z.pad - 12;
  const qSize = quiz.question === 'analog' ? qAreaH : null;
  const qW = quiz.question === 'analog' ? qSize : z.phone ? W - 2 * z.px : R(W * 0.42);
  const qH = quiz.question === 'analog' ? qSize : Math.min(qAreaH, z.phone ? 200 : 240);
  const head = state === 'ask'
    ? `<p style="margin:0;font-size:${z.phone ? 21 : 30}px;font-weight:800;line-height:1.2;color:${L.ink}">${INSTRUCTION[quiz.answer]}</p>`
    : z.phone ? resultRow(look, z, state, { stack: true }) : resultRow(look, z, state);
  const chAreaH = sheetH - 2 * sheetPad - headH - z.gap;
  let choices;
  if (z.phone) {
    const chH = R((chAreaH - 2 * z.gap) / 3);
    choices = `<div style="display:flex;flex-direction:column;gap:${z.gap}px">${[0, 1, 2].map((i) => choice(look, z, quiz, i, state, sheetInW, chH)).join('')}</div>`;
  } else {
    const chW = R((sheetInW - 2 * z.gap) / 3);
    const cw = quiz.answer === 'analog' ? Math.min(chW, chAreaH) : chW;
    choices = `<div style="display:flex;justify-content:center;gap:${z.gap}px">${[0, 1, 2].map((i) => choice(look, z, quiz, i, state, cw, chAreaH)).join('')}</div>`;
  }
  return `<div style="position:absolute;left:0;right:0;top:${z.pad}px;height:${qAreaH}px;display:flex;align-items:center;justify-content:center">${question(look, z, quiz, qW, qH, { bare: true })}</div>
<div style="position:absolute;right:${z.px}px;top:${z.pad}px">${closeBtn(look, z)}</div>
<div style="position:absolute;left:0;right:0;bottom:0;height:${sheetH}px;box-sizing:border-box;padding:${sheetPad}px;display:flex;flex-direction:column;gap:${z.gap}px;${cardStyle(look, z, `border-radius:${R(z.r * 1.4)}px ${R(z.r * 1.4)}px 0 0;border-bottom:none;box-shadow:0 -8px 30px rgba(11,37,69,.22)`)}">
<div style="height:${headH}px;display:flex;${z.phone && state !== 'ask' ? 'flex-direction:column;justify-content:center' : 'align-items:center;justify-content:space-between'};gap:${z.gap}px">${head}</div>
${choices}
</div>`;
}

const LAYOUTS = {
  A: { name: 'Side by side', fn: layoutA, phoneLook: 'space', flow: true },
  B: { name: 'Question on top, choices in a row', fn: layoutB, phoneLook: 'hero', flow: true },
  C: { name: 'Question in the world, choices in a sheet', fn: layoutC, phoneLook: 'blossom', flow: false },
};

// ---------- artboards ----------
const TABLET = { W: 1280, H: 800 };
const PHONE = { W: 412, H: 915 };
const STATE_NAME = { ask: 'asking', right: 'right answer', wrong: 'wrong answer', calm: 'right answer, less motion' };

function screenBody(f, layout, look, quizId, state, uid) {
  const z = screenSizes(f.W, f.H);
  const quiz = QUIZZES[quizId];
  // After a wrong answer the child's pick is faded like the other wrong one.
  const content = layout.fn(f, z, look, quiz, state);
  const wrap = layout.flow
    ? `<div style="position:absolute;inset:0;padding:${z.pad}px ${z.px}px;box-sizing:border-box;display:flex;flex-direction:column;gap:${z.gap}px">${content}</div>`
    : content;
  return `<div style="position:relative;width:${f.W}px;height:${f.H}px;overflow:hidden;font-family:'Baloo 2', sans-serif;color:${LOOKS[look].ink}">
${background(look, sceneOf(quiz.time.hours, quiz.time.minutes), f.W, f.H, z, uid)}
${wrap}
</div>`;
}

// The clock screen's bottom row with the quiz button, and room kept for the sticker book.
function toolsBody(f) {
  const look = 'sky';
  const z = screenSizes(f.W, f.H < 300 ? (f.W > 600 ? 800 : 915) : f.H);
  const L = LOOKS[look];
  const h = z.btn;
  const phone = f.W < 600;
  const speak = `<button type="button" aria-label="Hear the time" style="height:${h}px;${phone ? `width:${h}px` : 'flex:1 1 auto'};display:flex;align-items:center;justify-content:center;gap:12px;border:none;border-radius:${R(h / 2)}px;background:${L.accent};color:${L.onAccent};font-family:inherit;font-size:${R(Math.max(17, h * 0.3))}px;font-weight:800;${LOOK_STYLES[look].btnFx}">${icon('speaker', h * 0.52)}${phone ? '' : '<span>Hear it</span>'}</button>`;
  const now = `<div role="status" style="height:${h}px;box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:0 ${R(h * 0.24)}px;border-radius:${R(h / 2)}px;background:${L.card};color:${L.ink};font-size:${R(Math.max(16, h * 0.27))}px;font-weight:800;flex:none"><span aria-hidden="true" style="width:${R(h * 0.2)}px;height:${R(h * 0.2)}px;border-radius:50%;background:#1F9D55;box-shadow:0 0 0 ${R(h * 0.06)}px rgba(31,157,85,.22)"></span><span>Now</span></div>`;
  const quiz = `<button type="button" aria-label="Quiz" aria-haspopup="dialog" style="height:${h}px;${phone ? `width:${h}px;padding:0` : `padding:0 ${R(h * 0.3)}px`};box-sizing:border-box;flex:none;display:flex;align-items:center;justify-content:center;gap:10px;border:3px solid ${L.ctl};border-radius:${R(h / 2)}px;background:${L.card};color:${L.accent};font-family:inherit;font-size:${R(Math.max(17, h * 0.3))}px;font-weight:800;box-shadow:0 4px 0 rgba(11,37,69,.22)">${icon('quiz', h * 0.56, 2.2)}${phone ? '' : `<span style="color:${L.ink}">Quiz</span>`}</button>`;
  const slot = `<div aria-hidden="true" title="Kept for the sticker book button" style="width:${h}px;height:${h}px;flex:none;box-sizing:border-box;border-radius:50%;border:3px dashed ${L.sub};opacity:.6;background:${L.card}88"></div>`;
  const palette = `<button type="button" aria-label="Change the look" style="width:${h}px;height:${h}px;flex:none;display:flex;align-items:center;justify-content:center;padding:0;border:none;border-radius:50%;background:${L.card};color:${L.accent};box-shadow:0 0 0 2px rgba(11,37,69,.12),0 3px 0 rgba(11,37,69,.18)">${icon('palette', h * 0.5)}</button>`;
  return `<div style="position:relative;width:${f.W}px;height:${f.H}px;overflow:hidden;font-family:'Baloo 2', sans-serif">
${background(look, 'day', f.W, Math.max(f.H, 500), z, `tools${f.W}`).replace('position:absolute;inset:0', `position:absolute;left:0;right:0;bottom:0;height:${Math.max(f.H, 500)}px`)}
<div style="position:absolute;left:${z.px}px;right:${z.px}px;bottom:${z.pad}px;display:flex;align-items:center;gap:${z.gap}px">${speak}${now}${quiz}${slot}${palette}</div>
</div>`;
}

// ---------- the overview board ----------
const MAIN = { W: 1800, H: 1240 };
function mainBody() {
  const ink = '#141826', sub = '#4A5063';
  const card = (title, body) => `<div style="background:#FFFFFF;border-radius:28px;padding:32px;display:flex;flex-direction:column;gap:12px"><h3 style="margin:0;font-family:'Baloo 2', sans-serif;font-size:34px;line-height:1.1;font-weight:800;color:${ink}">${title}</h3>${body}</div>`;
  const ul = (items) => `<ul style="margin:0;padding-left:24px;display:flex;flex-direction:column;gap:6px;font-size:19px;line-height:1.45;color:#222736">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  const p = (t) => `<p style="margin:0;font-size:19px;line-height:1.45;color:#222736">${t}</p>`;
  return `<div style="width:${MAIN.W}px;height:${MAIN.H}px;box-sizing:border-box;padding:72px;display:flex;flex-direction:column;gap:40px;background:#F4F5F8;font-family:Inter, system-ui, sans-serif;color:${ink}">
<div style="display:flex;flex-direction:column;gap:14px;max-width:1500px">
<h1 style="margin:0;font-family:'Baloo 2', sans-serif;font-size:80px;line-height:1;font-weight:800">Learning Clock · quiz screen, three layouts</h1>
<p style="margin:0;font-size:26px;line-height:1.45;color:#3A3F4B">Mockups to review before any code. One quiz is one question: a time shown one way (analog clock, digital clock or words) and three choices shown another way. A wrong answer fades the choices and shows the right one. A right answer gets a jingle and a burst of the look’s own pictures. Then Done or Another one.</p>
</div>
<div style="display:grid;grid-template-columns:repeat(3, minmax(0, 1fr));gap:24px">
${card('A · Side by side', p('The question card on the left, the three choices stacked on the right (clocks go two and one), and the result along the bottom. Close to the clock screen’s wide layout. Phone: top to bottom, in Space.'))}
${card('B · Question on top, choices in a row', p('A smaller question card on top and three big choices side by side, like cards on a table. Clocks get the most room here. Phone: a smaller question so the choices are bigger, in Hero.'))}
${card('C · Question in the world, choices in a sheet', p('An analog question sits straight on the scene with no card, like the clock screen. The choices come up in a sheet from the bottom, and the instruction or the result is the sheet’s heading. Phone: in Blossom.'))}
</div>
<div style="display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:24px">
${card('In every row', ul([
    'Asking, a right answer and a wrong answer for <b>3:20 PM, analog → digital</b> on a tablet (1280 × 800, Sky, day).',
    'Then <b>7:45 PM, digital → analog</b>: three answer clocks (Sky, sunset).',
    'Then a phone (412 × 915) with <b>6:10 PM, analog → words</b>, asking and right, in another look (sunset).',
    'Wrong choices copy real mistakes: hands swapped (4:15), last hour (2:20, 5:10), next hour (8:45), minutes the wrong way round (6:50).',
    'The dashed circle is the room kept for the sticker a right answer will give later. It is empty for now.',
  ]))}
${card('What we want from the review', ul([
    'Which layout reads best for a 7-year-old, and why. Anything confusing about what to tap.',
    'Is the right answer obvious enough after a wrong tap, without red or crosses?',
    'Do the celebration, the faded choices and the highlight work in every look, light and dark?',
    'Touch targets, contrast, text sizes, spacing, and the phone layouts.',
    'The quiz button on the clock screen (bottom strip), and its picture.',
  ]))}
</div>
<p style="margin:0;font-size:19px;color:${sub}">Drawn from the app’s own colours, looks, scenes and sizes (design/quiz-mockups/generate.mjs). The design: docs/superpowers/specs/2026-12-03-quiz-design.md.</p>
</div>`;
}

// ======================================================================
// Round 2: two blended layouts (D and E) with the reviewers' fixes.
// A, B and C above stay exactly as first drawn, for comparison.
// ======================================================================

// 7:45 PM again, but its "next hour" mistake (8:45) is skipped: its hands are
// 7.5° apart, so the hour hand hides under the minute hand. Mirrored is used.
QUIZZES.q2b = { question: 'digital', answer: 'analog', time: T(19, 45), choices: [T(21, 35), T(19, 45), T(19, 15)], rightIndex: 1, wrongPick: 0 };
QUIZZES.q3.wrongPick = 2;

const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixHex = (a, b, t) => `#${hexRgb(a).map((v, i) => R(v + (hexRgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
/** A faded choice keeps its hour and minute colours, softened, and still readable (4.5:1 or better on the card). */
function muted(colour, look) {
  const L = LOOKS[look];
  const soft = mixHex(colour, L.sub, 0.5);
  return contrastRatio(soft, L.card) >= 4.5 ? soft : L.sub;
}
const SR = (text) => `<span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">${text}</span>`;

// The clock, round 2: the hour hand on top of the minute hand, and the hour
// numbers drawn above both hands with a face-coloured halo, so a hand never
// hides the number it points at. fade softens the colours for a faded choice.
function clockSvg2(size, t, look, fade = false) {
  const L = LOOKS[look];
  const col = partColours(look, 'theme', true);
  const ang = handAngles(t.hours, t.minutes);
  const at = (i, r) => { const a = (i * 30 * Math.PI) / 180; return [(C + r * Math.sin(a)).toFixed(1), (C - r * Math.cos(a)).toFixed(1)]; };
  let ticks = '';
  for (let i = 0; i < 60; i++) {
    const bold = i % 5 === 0;
    ticks += `<line x1="${C}" y1="${C - FACE + 4}" x2="${C}" y2="${C - FACE + (bold ? 15 : 9)}" stroke-width="${bold ? 3.4 : 1.5}" transform="rotate(${i * 6} ${C} ${C})"></line>`;
  }
  let hourNums = '', ringNums = '';
  for (let k = 0; k < 12; k++) {
    const [x, y] = at(k, FACE - 31);
    hourNums += `<text x="${x}" y="${y}">${k || 12}</text>`;
    const [rx, ry] = at(k, FACE + 13);
    ringNums += `<text x="${rx}" y="${ry}">${k * 5}</text>`;
  }
  const hour = fade ? mixHex(col.hourHand, L.sub, 0.5) : col.hourHand;
  const minute = fade ? mixHex(col.minuteHand, L.sub, 0.5) : col.minuteHand;
  const hand = (deg, back, tip, w, colour) => `<g transform="rotate(${deg} ${C} ${C})"><line x1="${C}" y1="${C + back}" x2="${C}" y2="${C - tip}" stroke="#FFFFFF" stroke-width="${w + 4}" stroke-linecap="round"></line><line x1="${C}" y1="${C + back}" x2="${C}" y2="${C - tip}" stroke="${colour}" stroke-width="${w}" stroke-linecap="round"></line></g>`;
  return `<svg aria-hidden="true" width="${R(size)}" height="${R(size)}" viewBox="0 0 240 240" style="display:block;flex:none;overflow:visible;font-family:'Baloo 2', sans-serif">
${RINGS[look].replaceAll('__SOFT__', L.soft)}<g fill="${fade ? muted(col.minutesRing, look) : col.minutesRing}" font-size="${ringFontSize(size)}" font-weight="800" text-anchor="middle" dominant-baseline="central">${ringNums}</g>
<circle cx="${C}" cy="${C + 4}" r="${FACE}" fill="rgba(0,0,0,.18)"></circle>
<circle cx="${C}" cy="${C}" r="${FACE - 4}" fill="${L.face}" stroke="${L.rim}" stroke-width="8"></circle>
<g stroke="${L.tick}" stroke-linecap="round">${ticks}</g>
${hand(ang.minute, 14, 80, 6.5, minute)}
${hand(ang.hour, 10, 50, 12, hour)}
<circle cx="${C}" cy="${C}" r="8" fill="${hour}"></circle><circle cx="${C}" cy="${C}" r="3" fill="#FFFFFF"></circle>
<g fill="${fade ? muted(col.hourNumbers, look) : col.hourNumbers}" stroke="${L.face}" stroke-width="5" stroke-linejoin="round" paint-order="stroke" font-size="19" font-weight="800" text-anchor="middle" dominant-baseline="central">${hourNums}</g>
</svg>`;
}

function digitsHtml2(t, look, fd, fade = false) {
  const L = LOOKS[look];
  const col = partColours(look, 'theme', true);
  const c = twelveHourClock(t.hours, t.minutes);
  const m = (x) => (fade ? muted(x, look) : x);
  return `<span style="display:flex;align-items:baseline;gap:${R(fd * 0.14)}px;white-space:nowrap;line-height:1">
<span style="font-size:${R(fd)}px;font-weight:800;font-variant-numeric:tabular-nums"><span style="color:${m(col.hourDigits)}">${c.hourDigits}</span><span style="color:${m(L.ink)}">:</span><span style="color:${m(col.minuteDigits)}">${c.minuteDigits}</span></span>
<span style="font-size:${R(Math.max(16, fd * 0.42))}px;font-weight:800;color:${L.sub}">${c.period}</span></span>`;
}
function wordsHtml2(t, look, fs, fade = false) {
  const L = LOOKS[look];
  const col = partColours(look, 'theme', true);
  const m = (x) => (fade ? muted(x, look) : x);
  const colour = { hour: m(col.hourWords), minute: m(col.minuteWords), plain: m(L.ink) };
  const spans = sentenceParts(t.hours, t.minutes).map((p) => `<span style="color:${colour[p.kind]}${p.kind === 'plain' ? '' : ';font-weight:700'}">${p.text}</span>`).join('');
  return `<span style="font-family:Andika, sans-serif;font-size:${R(fs)}px;line-height:1.3;text-align:center;text-wrap:balance">${spans}</span>`;
}
function shown2(form, t, look, w, h, z, big, fade = false) {
  if (form === 'analog') return clockSvg2(Math.min(w, h), t, look, fade);
  if (form === 'digital') return digitsHtml2(t, look, Math.min(h * (big ? 0.62 : 0.55), w / 3.9, big ? z.fd * 1.4 : z.fd * 1.35), fade);
  return wordsHtml2(t, look, big ? (z.phone ? 26 : 40) : z.phone ? 22 : 32, fade);
}

// Things you read are flat; things you tap are raised (border, shadow, the look's card style).
const flatCard = (look, z, extra = '') => `box-sizing:border-box;border-radius:${z.r}px;background:${LOOKS[look].card};color:${LOOKS[look].ink};${extra}`;
// The quiz icon: a clock with a filled "?" badge, so it reads as a game, not a clock.
function quizIcon(look, size) {
  const L = LOOKS[look];
  return `<svg aria-hidden="true" width="${R(size)}" height="${R(size)}" viewBox="0 0 24 24" style="flex:none;display:block;overflow:visible"><circle cx="10.5" cy="13.5" r="8" fill="none" stroke="currentColor" stroke-width="2.3"></circle><path d="M10.5 9.3v4.2l2.8 1.7" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"></path><circle cx="18.6" cy="5.6" r="5.6" fill="${L.accent}" stroke="${L.card}" stroke-width="1.4"></circle><text x="18.6" y="6" text-anchor="middle" dominant-baseline="central" font-family="'Baloo 2', sans-serif" font-size="9" font-weight="800" fill="${L.onAccent}">?</text></svg>`;
}
function primaryBtn2(look, z, text) {
  const L = LOOKS[look];
  const h = z.kid, fs = R(Math.max(18, h * 0.34));
  return `<button type="button" style="height:${h}px;flex:none;display:flex;align-items:center;gap:${R(h * 0.14)}px;padding:0 ${R(h * 0.36)}px;border:none;border-radius:${R(h / 2)}px;background:${L.accent};color:${L.onAccent};font-family:inherit;font-size:${fs}px;font-weight:800;white-space:nowrap;cursor:pointer;${LOOK_STYLES[look].btnFx}"><span style="display:flex;color:${L.onAccent}">${quizIcon(look, h * 0.5).replace(`fill="${L.accent}" stroke="${L.card}"`, `fill="${L.onAccent}" stroke="${L.accent}"`).replace(`fill="${L.onAccent}">?`, `fill="${L.accent}">?`)}</span><span>${text}</span></button>`;
}

/** The heading: the instruction while asking, then the result in the same place. */
function heading2(look, z, quiz, state) {
  const L = LOOKS[look];
  const fs = z.phone ? 23 : 34;
  const right = label12(quiz.time);
  if (state === 'ask') return `<h2 style="margin:0;font-size:${fs}px;font-weight:800;line-height:1.15;color:${L.ink}">${INSTRUCTION[quiz.answer]}</h2>`;
  const motif = (s, k = 0) => `<svg aria-hidden="true" viewBox="0 0 24 24" width="${s}" height="${s}" style="flex:none;transform:rotate(${k}deg)"><path d="${MOTIFS[look]}" fill="${LOOK_STYLES[look].deco}" stroke="${LOOK_STYLES[look].edge}" stroke-width="1.3"></path></svg>`;
  if (state === 'wrong') return `<p role="status" style="margin:0;font-size:${fs}px;font-weight:800;line-height:1.15;color:${L.ink}">This is the one.${SR(` ${right}`)}</p>`;
  const calm = state === 'calm' ? `${motif(R(fs * 1.1), -12)}` : '';
  return `<p role="status" style="margin:0;display:flex;align-items:center;gap:${R(fs * 0.35)}px;font-size:${R(fs * 1.08)}px;font-weight:800;line-height:1.15;color:${L.ink}">${calm}${motif(R(fs * 1.2))}<span>Hooray! You got it!${SR(` ${right}`)}</span>${motif(R(fs * 1.2), 18)}${calm}</p>`;
}

// The burst, round 2: 12 pieces in two sizes, out from the chosen card's top and
// bottom edges (never over any text), the look's picture plus a few sparkles.
const SPARKLE = 'M12 1.5 L14.4 9.6 L22.5 12 L14.4 14.4 L12 22.5 L9.6 14.4 L1.5 12 L9.6 9.6z';
function burst2(look, w, h, z) {
  const st = LOOK_STYLES[look];
  const big = z.phone ? 32 : 44, small = z.phone ? 22 : 28;
  const spots = [[0.06, 0], [0.28, 0], [0.52, 0], [0.76, 0], [0.97, 0], [0.5, 0, 'x'], [0.03, 1], [0.24, 1], [0.48, 1], [0.72, 1], [0.95, 1], [0.38, 1, 'x']];
  return spots.map(([fx, edge, extra], i) => {
    const s = i % 2 ? small : big;
    const sparkle = i % 3 === 2;
    const x = R(w * fx - s / 2), y = edge ? R(h + s * 0.15 + (extra ? s * 0.6 : 0)) : R(-s * 1.15 - (extra ? s * 0.6 : 0));
    const path = sparkle ? `<path d="${SPARKLE}" fill="#FFD43B" stroke="${st.edge}" stroke-width="1.1"></path>` : `<path d="${MOTIFS[look]}" fill="${st.deco}" stroke="${st.edge}" stroke-width="1.2"></path>`;
    return `<svg aria-hidden="true" viewBox="0 0 24 24" width="${s}" height="${s}" style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${(i * 41) % 60 - 30}deg);pointer-events:none">${path}</svg>`;
  }).join('');
}

/**
 * One answer, round 2. After answering nothing moves: every card keeps its box.
 *   win (right answer, picked): soft fill, ring with a gap, tick, small pop, burst.
 *   answer (the right one after a wrong pick): ring with a gap and a "This one" tag; no tick.
 *   picked (the child's wrong pick): faded, dashed outline and a "You picked" tag.
 *   faded: flat, softened but readable colours (4.5:1 or better).
 */
function choice2(look, z, quiz, i, state, w, h) {
  const L = LOOKS[look];
  const t = quiz.choices[i];
  const isRight = i === quiz.rightIndex;
  const role = state === 'ask' ? 'ask'
    : isRight ? (state === 'wrong' ? 'answer' : 'win')
      : state === 'wrong' && i === quiz.wrongPick ? 'picked' : 'faded';
  const fade = role === 'faded' || role === 'picked';
  const pad = quiz.answer === 'analog' ? R(z.cp * 0.5) : z.cp;
  const inner = shown2(quiz.answer, t, look, w - 2 * pad - 6, h - 2 * pad - 6, z, false, fade);
  const ringW = z.phone ? 9 : 11;
  const ring = `0 0 0 5px ${L.card},0 0 0 ${ringW}px ${L.ctl}`;
  const base = `width:${w}px;height:${h}px;padding:${pad}px;display:flex;align-items:center;justify-content:center;font-family:inherit;cursor:pointer;position:relative`;
  let style;
  if (role === 'ask') style = cardStyle(look, z, `${base};box-shadow:${shadowOf(look)}`);
  else if (role === 'win') style = flatCard(look, z, `${base};border:3px solid ${L.soft};background:${L.soft};box-shadow:${ring}${state === 'calm' ? `,0 0 36px 14px ${L.accent}66` : ''};transform:scale(1.04)`);
  else if (role === 'answer') style = cardStyle(look, z, `${base};box-shadow:${ring}`);
  else style = flatCard(look, z, `${base};border:3px solid ${L.soft};transform:scale(.96)${role === 'picked' ? `;outline:3px dashed ${L.sub};outline-offset:5px` : ''}`);
  const tagFs = z.phone ? 16 : 18;
  const tag = (text, bg, fg, extra = '') => `<span aria-hidden="true" style="position:absolute;left:${z.phone ? 14 : 20}px;top:${-R(tagFs * 1.05)}px;display:flex;align-items:center;gap:6px;padding:${R(tagFs * 0.2)}px ${R(tagFs * 0.7)}px;border-radius:999px;background:${bg};color:${fg};font-size:${tagFs}px;font-weight:800;line-height:1.2;white-space:nowrap;${extra}">${text}</span>`;
  const badgeS = z.phone ? 32 : 42;
  let extras = '';
  if (role === 'win') extras = `<span aria-hidden="true" style="position:absolute;top:10px;right:10px;width:${badgeS}px;height:${badgeS}px;border-radius:50%;background:${L.ctl};color:${L.card};display:flex;align-items:center;justify-content:center">${icon('check', badgeS * 0.62, 3.4)}</span>`;
  if (role === 'answer') extras = tag(`${icon('check', tagFs, 3)}This one`, L.ctl, L.card);
  if (role === 'picked') extras = tag('You picked', L.soft, L.softInk, `border:2px dashed ${L.sub}`);
  const fly = role === 'win' && state === 'right' ? burst2(look, w, h, z) : '';
  // Once answered, the choices can't be pressed again (aria-disabled keeps the focus where it is).
  const aria = `aria-label="${labelOf(quiz.answer, t)}"${state === 'ask' ? '' : ' aria-disabled="true"'}`;
  return `<div style="position:relative;width:${w}px;height:${h}px;flex:none">
<button type="button" ${aria} style="${style}">${inner}${role === 'win' ? extras : ''}</button>${role === 'win' ? '' : extras}${fly}</div>`;
}

function question2(look, z, quiz, w, h) {
  if (quiz.question === 'analog') return `<div role="img" aria-label="${labelOf('analog', quiz.time)}" style="width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center;flex:none">${clockSvg2(Math.min(w, h), quiz.time, look)}</div>`;
  return `<div style="${flatCard(look, z, `width:${w}px;height:${h}px;padding:${z.cp}px;display:flex;align-items:center;justify-content:center;flex:none`)}">${shown2(quiz.question, quiz.time, look, w - 2 * z.cp, h - 2 * z.cp, z, true)}</div>`;
}

/** Done and Another one, always in the same place; the room is kept while asking. */
function footer2(look, z, state) {
  const spot = `<div aria-hidden="true" style="width:${z.kid + 8}px;height:${z.kid + 8}px;flex:none;visibility:hidden"></div>`;
  const buttons = state === 'ask' ? '' : `${secondaryBtn(look, z, 'Done', 'done')}${primaryBtn2(look, z, 'Another one')}`;
  return `${spot}<div style="display:flex;gap:${z.gap}px;${z.phone ? 'flex:1;justify-content:space-between' : ''}">${buttons}</div>`;
}

const CHOICE_H = { tablet: { analog: 320, digital: 176, words: 176 }, phone: { analog: 124, digital: 112, words: 124 } };

function choicesRow2(look, z, quiz, state, inW, chH) {
  if (z.phone) {
    return `<div style="display:flex;flex-direction:column;gap:${z.gap}px">${[0, 1, 2].map((i) => choice2(look, z, quiz, i, state, inW, chH)).join('')}</div>`;
  }
  const chW = quiz.answer === 'analog' ? chH : R((inW - 2 * z.gap) / 3);
  return `<div style="display:flex;justify-content:center;gap:${quiz.answer === 'analog' ? z.gap * 2 : z.gap}px">${[0, 1, 2].map((i) => choice2(look, z, quiz, i, state, chW, chH)).join('')}</div>`;
}

// D · Question in the world, choices on a tray (C's structure, B's sizes).
function layoutD(f, z, look, quiz, state) {
  const { W, H } = f;
  const L = LOOKS[look];
  const closeS = z.phone ? 48 : 64;
  const sheetPad = z.phone ? 16 : 28, bottomPad = sheetPad + (z.phone ? 16 : 0);
  const headH = z.phone ? 56 : 60, footH = z.kid + 8;
  const chH = CHOICE_H[z.phone ? 'phone' : 'tablet'][quiz.answer];
  const choicesH = z.phone ? 3 * chH + 2 * z.gap : chH;
  const sheetH = sheetPad + headH + z.gap + choicesH + z.gap + footH + bottomPad;
  const qAreaH = H - sheetH - z.pad - 14;
  const qW = quiz.question === 'analog' ? qAreaH : z.phone ? W - 2 * z.px : 560;
  const qH = quiz.question === 'analog' ? qAreaH : Math.min(qAreaH, 140);
  const closeBtn2 = closeBtn(look, z).replace(/width:\d+px;height:\d+px/, `width:${closeS}px;height:${closeS}px`);
  return `<div style="position:absolute;left:0;right:0;top:${z.pad}px;height:${qAreaH}px;display:flex;align-items:center;justify-content:center">${question2(look, z, quiz, qW, qH)}</div>
<div style="position:absolute;right:${z.px}px;top:${z.pad}px">${closeBtn2}</div>
<div style="position:absolute;left:0;right:0;bottom:0;height:${sheetH}px;box-sizing:border-box;padding:${sheetPad}px ${sheetPad}px ${bottomPad}px;display:flex;flex-direction:column;gap:${z.gap}px;background:${L.card};${LOOK_STYLES[look].cardTex};border-radius:${R(z.r * 1.4)}px ${R(z.r * 1.4)}px 0 0;box-shadow:0 -8px 30px rgba(11,37,69,.22)">
<div style="height:${headH}px;flex:none;display:flex;align-items:center;justify-content:${z.phone ? 'flex-start' : 'center'}">${heading2(look, z, quiz, state)}</div>
${choicesRow2(look, z, quiz, state, W - 2 * sheetPad, chH)}
<div style="height:${footH}px;flex:none;display:flex;align-items:center;justify-content:space-between;gap:${z.gap}px">${footer2(look, z, state)}</div>
</div>`;
}

// E · Question in the world, choices on the table (B's row, no tray): a flat
// heading banner on top, the question on the scene, then the choices, then the buttons.
function layoutE(f, z, look, quiz, state) {
  const { W, H } = f;
  const closeS = z.phone ? 48 : 64;
  const inW = W - 2 * z.px;
  const bottom = z.pad + (z.phone ? 16 : 0);
  const inH = H - z.pad - bottom;
  const topH = z.kid + 8, footH = z.kid + 8;
  const chH = CHOICE_H[z.phone ? 'phone' : 'tablet'][quiz.answer];
  const choicesH = z.phone ? 3 * chH + 2 * z.gap : chH;
  const qAreaH = inH - topH - footH - choicesH - 3 * z.gap;
  const qW = quiz.question === 'analog' ? qAreaH : z.phone ? inW : 560;
  const qH = quiz.question === 'analog' ? qAreaH : Math.min(qAreaH, 140);
  const closeBtn2 = closeBtn(look, z).replace(/width:\d+px;height:\d+px/, `width:${closeS}px;height:${closeS}px`);
  const bannerMax = z.phone ? inW - closeS - z.gap : inW - 2 * (closeS + z.gap);
  return `<div style="position:absolute;left:${z.px}px;right:${z.px}px;top:${z.pad}px;bottom:${bottom}px;display:flex;flex-direction:column;gap:${z.gap}px">
<div style="height:${topH}px;flex:none;display:flex;align-items:center;justify-content:${z.phone ? 'space-between' : 'center'};position:relative;gap:${z.gap}px">
<div style="${flatCard(look, z, `max-width:${bannerMax}px;min-height:${topH}px;padding:0 ${z.phone ? 18 : 32}px;display:flex;align-items:center;${z.phone ? 'flex:1' : ''}`)}">${heading2(look, z, quiz, state)}</div>
<div style="${z.phone ? 'flex:none' : `position:absolute;right:0;top:${R((topH - closeS) / 2)}px`}">${closeBtn2}</div></div>
<div style="height:${qAreaH}px;flex:none;display:flex;align-items:center;justify-content:center">${question2(look, z, quiz, qW, qH)}</div>
${choicesRow2(look, z, quiz, state, inW, chH)}
<div style="height:${footH}px;flex:none;display:flex;align-items:center;justify-content:space-between;gap:${z.gap}px">${footer2(look, z, state)}</div>
</div>`;
}

LAYOUTS.D = { name: 'Blend · question in the world, choices on a tray', fn: layoutD, phoneLook: 'space', flow: false, round: 2 };
LAYOUTS.E = { name: 'Blend · question in the world, choices on the table', fn: layoutE, phoneLook: 'hero', flow: false, round: 2 };

// The clock screen's bottom row, round 2: the quiz button in the palette
// button's family, filled with the look's soft colour, with a "?" badge; the
// sticker-book slot keeps its room but shows nothing.
function toolsBody2(f) {
  const look = 'sky';
  const z = screenSizes(f.W, f.W > 600 ? 800 : 915);
  const L = LOOKS[look];
  const h = z.btn;
  const phone = f.W < 600;
  const speak = `<button type="button" aria-label="Hear it" style="height:${h}px;${phone ? `width:${h}px` : 'flex:1 1 auto'};display:flex;align-items:center;justify-content:center;gap:12px;border:none;border-radius:${R(h / 2)}px;background:${L.accent};color:${L.onAccent};font-family:inherit;font-size:${R(Math.max(17, h * 0.3))}px;font-weight:800;${LOOK_STYLES[look].btnFx}">${icon('speaker', h * 0.52)}${phone ? '' : '<span>Hear it</span>'}</button>`;
  const now = `<div role="status" style="height:${h}px;box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:0 ${R(h * 0.24)}px;border-radius:${R(h / 2)}px;background:${L.card};color:${L.ink};font-size:${R(Math.max(16, h * 0.27))}px;font-weight:800;flex:none"><span aria-hidden="true" style="width:${R(h * 0.2)}px;height:${R(h * 0.2)}px;border-radius:50%;background:#1F9D55;box-shadow:0 0 0 ${R(h * 0.06)}px rgba(31,157,85,.22)"></span><span>Now</span></div>`;
  const quiz = `<button type="button" aria-label="Quiz" aria-haspopup="dialog" style="height:${h}px;${phone ? `width:${h}px;padding:0` : `padding:0 ${R(h * 0.32)}px 0 ${R(h * 0.22)}px`};box-sizing:border-box;flex:none;display:flex;align-items:center;justify-content:center;gap:10px;border:none;border-radius:${R(h / 2)}px;background:${L.soft};color:${L.accent};font-family:inherit;font-size:${R(Math.max(17, h * 0.3))}px;font-weight:800;box-shadow:0 0 0 2px rgba(11,37,69,.12),0 3px 0 rgba(11,37,69,.18)">${quizIcon(look, h * 0.6)}${phone ? '' : `<span style="color:${L.ink}">Quiz</span>`}</button>`;
  const slot = `<div aria-hidden="true" style="width:${h}px;height:${h}px;flex:none;visibility:hidden"></div>`;
  const palette = `<button type="button" aria-label="Change the look" style="width:${h}px;height:${h}px;flex:none;display:flex;align-items:center;justify-content:center;padding:0;border:none;border-radius:50%;background:${L.card};color:${L.accent};box-shadow:0 0 0 2px rgba(11,37,69,.12),0 3px 0 rgba(11,37,69,.18)">${icon('palette', h * 0.5)}</button>`;
  return `<div style="position:relative;width:${f.W}px;height:${f.H}px;overflow:hidden;font-family:'Baloo 2', sans-serif">
${background(look, 'day', f.W, 500, z, `tools2-${f.W}`).replace('position:absolute;inset:0', 'position:absolute;left:0;right:0;bottom:0;height:500px')}
<div style="position:absolute;left:${z.px}px;right:${z.px}px;bottom:${z.pad}px;display:flex;align-items:center;gap:${z.gap}px">${speak}${now}${quiz}${slot}${palette}</div>
</div>`;
}

// The round 2 overview: what changed and why.
const ROUND2 = { W: 1800, H: 1180 };
function round2Body() {
  const ink = '#141826';
  const card = (title, body) => `<div style="background:#FFFFFF;border-radius:28px;padding:32px;display:flex;flex-direction:column;gap:12px"><h3 style="margin:0;font-family:'Baloo 2', sans-serif;font-size:34px;line-height:1.1;font-weight:800;color:${ink}">${title}</h3>${body}</div>`;
  const ul = (items) => `<ul style="margin:0;padding-left:24px;display:flex;flex-direction:column;gap:6px;font-size:19px;line-height:1.45;color:#222736">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  const p = (t) => `<p style="margin:0;font-size:19px;line-height:1.45;color:#222736">${t}</p>`;
  return `<div style="width:${ROUND2.W}px;height:${ROUND2.H}px;box-sizing:border-box;padding:72px;display:flex;flex-direction:column;gap:36px;background:#F4F5F8;font-family:Inter, system-ui, sans-serif;color:${ink}">
<div style="display:flex;flex-direction:column;gap:14px;max-width:1560px">
<h1 style="margin:0;font-family:'Baloo 2', sans-serif;font-size:76px;line-height:1;font-weight:800">Round 2 · two blended layouts, D and E</h1>
<p style="margin:0;font-size:25px;line-height:1.45;color:#3A3F4B">Drawn from the first review of A, B and C (left above as they were). Both blends put an analog question straight on the scene like the clock screen, use B’s row of three equal choices (clocks get the most room), put the result where the instruction was, and keep Done and Another one in one fixed place.</p>
</div>
<div style="display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:24px">
${card('D · Choices on a tray', p('Everything you can tap sits on one tray that comes up from the bottom; the tray grows when the answers are clocks. The heading on the tray says the instruction, then the result. Phone in Space.'))}
${card('E · Choices on the table', p('No tray: a flat heading banner at the top, the question on the scene, three raised choice cards, then the buttons. Things you read are flat; things you tap are raised. Phone in Hero.'))}
</div>
${card('Fixes from the first review, in both', ul([
    '<b>Right and wrong look different.</b> Right: the card fills with the look’s soft colour, gets a tick, a ring and a small pop. Wrong: the right card gets a ring and a “This one” tag (no tick); the child’s own pick gets a dashed “You picked” tag, never red.',
    '<b>Faded choices stay readable</b> (4.5 : 1 or better) and keep softened hour and minute colours, so 2:20 and 3:20 can still be compared.',
    '<b>Hands never hide numbers:</b> the hour numbers are drawn above the hands, the hour hand above the minute hand. A wrong choice whose hands nearly overlap (8:45) is skipped.',
    '<b>Nothing moves when the answer shows:</b> the cards keep their boxes; Done and Another one appear in room kept for them. Another one uses the quiz picture.',
    '<b>The sticker spot and the sticker-book slot keep their room but show nothing</b> until stickers are built.',
    '<b>The burst</b> comes out from the chosen card’s top and bottom edges, never over text: 12 pieces in two sizes, the look’s picture plus sparkles. Less motion: a glow and still pictures by the heading.',
    '<b>Quiz button:</b> a filled “?” badge on the clock, the look’s soft fill, in the same family as the look button.',
    '<b>Edges:</b> 64 px close button on tablets, room for the phone’s gesture bar, the tick inside the card. Result text names the time for screen readers.',
  ]))}
<p style="margin:0;font-size:19px;color:#4A5063">New frames: asking, right, wrong and the less-motion right state (3:20 PM); asking and wrong with clock answers (7:45 PM); and asking, right and wrong on a phone (6:10 PM).</p>
</div>`;
}

// ======================================================================
// Round 3: D refined from the second review. All five reviewers picked D.
// ======================================================================

const INSTRUCTION3 = { ...INSTRUCTION, digital: 'Which one shows this time?' };
const isDark = (look) => contrastRatio(LOOKS[look].card, '#000000') < 5;
const trayBg = (look) => (isDark(look) ? mixHex(LOOKS[look].card, '#FFFFFF', 0.07) : LOOKS[look].card);
ICONS.down = '<path d="M12 4v15"></path><path d="M6 13l6 6 6-6"></path>';

/** A faded choice: the card goes a shade flatter, and the colours keep their hue,
 *  lightened toward the card only as far as 4.6:1 allows. */
const fadedBg = (look) => mixHex(LOOKS[look].card, LOOKS[look].sub, 0.06);
function fade3(colour, look, bg) {
  let best = colour;
  for (let t = 0.05; t <= 0.5; t += 0.05) {
    const c = mixHex(colour, bg, t);
    if (contrastRatio(c, bg) < 4.6) break;
    best = c;
  }
  return best;
}
/** The right answer's fill: stronger than the soft colour (it must show on the card),
 *  but every hour, minute and plain text colour stays at 4.5:1 or better on it. */
function winFill(look) {
  const L = LOOKS[look];
  const col = partColours(look, 'theme', true);
  const texts = [col.hourDigits, col.minuteDigits, col.hourWords, col.minuteWords, L.ink, L.sub];
  const toward = isDark(look) ? '#FFFFFF' : L.accent;
  const goal = isDark(look) ? 1.8 : 1.35;
  let fill = L.soft;
  for (let t = 0; t <= 0.7; t += 0.02) {
    const c = mixHex(L.soft, toward, t);
    if (texts.some((x) => contrastRatio(x, c) < 4.5)) break;
    fill = c;
    if (contrastRatio(c, trayBg(look)) >= goal) break;
  }
  return fill;
}
/** A raised choice's edge: 3:1 against the tray, so you can see where to tap. */
function edge3(look) {
  const L = LOOKS[look];
  const to = isDark(look) ? L.sub : L.ctl;
  for (let t = 0; t <= 1; t += 0.05) {
    const c = mixHex(L.soft, to, t);
    if (contrastRatio(c, trayBg(look)) >= 3) return c;
  }
  return to;
}

// The clock, round 3: drawn exactly like the clock screen (numbers, then the hour
// hand, then the minute hand on top, reaching past the numbers), so the quiz
// shares the clock screen's painting. fade softens the colours for a faded choice.
function clockSvg3(size, t, look, fade = false) {
  const L = LOOKS[look];
  const col = partColours(look, 'theme', true);
  const f = (c) => (fade ? fade3(c, look, L.face) : c);
  return clockSvg(size, t, look)
    .replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true"')
    .replace(`fill="${col.minutesRing}"`, `fill="${fade ? fade3(col.minutesRing, look, L.soft) : col.minutesRing}"`)
    .replace(`fill="${col.hourNumbers}"`, `fill="${f(col.hourNumbers)}"`)
    .replaceAll(`stroke="${col.hourHand}"`, `stroke="${f(col.hourHand)}"`)
    .replaceAll(`stroke="${col.minuteHand}"`, `stroke="${f(col.minuteHand)}"`)
    .replace(`r="8" fill="${col.hourHand}"`, `r="8" fill="${f(col.hourHand)}"`);
}
function digitsHtml3(t, look, fd, bg = null) {
  const L = LOOKS[look];
  const col = partColours(look, 'theme', true);
  const c = twelveHourClock(t.hours, t.minutes);
  const m = (x) => (bg ? fade3(x, look, bg) : x);
  return `<span style="display:flex;align-items:baseline;gap:${R(fd * 0.14)}px;white-space:nowrap;line-height:1">
<span style="font-size:${R(fd)}px;font-weight:800;font-variant-numeric:tabular-nums"><span style="color:${m(col.hourDigits)}">${c.hourDigits}</span><span style="color:${m(L.ink)}">:</span><span style="color:${m(col.minuteDigits)}">${c.minuteDigits}</span></span>
<span style="font-size:${R(Math.max(16, fd * 0.42))}px;font-weight:800;color:${m(L.sub)}">${c.period}</span></span>`;
}
function wordsHtml3(t, look, fs, bg = null) {
  const L = LOOKS[look];
  const col = partColours(look, 'theme', true);
  const m = (x) => (bg ? fade3(x, look, bg) : x);
  const colour = { hour: m(col.hourWords), minute: m(col.minuteWords), plain: m(L.ink) };
  const spans = sentenceParts(t.hours, t.minutes).map((p) => `<span style="color:${colour[p.kind]}${p.kind === 'plain' ? '' : ';font-weight:700'}">${p.text}</span>`).join('');
  return `<span style="font-family:Andika, sans-serif;font-size:${R(fs)}px;line-height:1.3;text-align:center;text-wrap:balance">${spans}</span>`;
}
function shown3(form, t, look, w, h, z, big, bg = null) {
  if (form === 'analog') return clockSvg3(Math.min(w, h), t, look, !!bg);
  if (form === 'digital') return digitsHtml3(t, look, Math.min(h * (big ? 0.62 : 0.55), w / 3.9, big ? z.fd * 1.4 : z.fd * 1.35), bg);
  return wordsHtml3(t, look, big ? (z.phone ? 26 : 40) : z.phone ? 22 : 32, bg);
}
const labelOf3 = (form, t) => (form === 'analog' ? `Clock showing ${label12(t)}` : form === 'digital' ? label12(t) : words(t));

// The quiz icon, round 3: a bigger "?" badge that a child can see.
function quizIcon3(look, size, { badge = LOOKS[look].accent, mark = LOOKS[look].onAccent, rim = LOOKS[look].card } = {}) {
  return `<svg aria-hidden="true" width="${R(size)}" height="${R(size)}" viewBox="0 0 24 24" style="flex:none;display:block;overflow:visible"><circle cx="9.6" cy="14.2" r="7.6" fill="none" stroke="currentColor" stroke-width="2.3"></circle><path d="M9.6 10.2v4l2.7 1.6" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"></path><circle cx="17.6" cy="6.6" r="7" fill="${badge}" stroke="${rim}" stroke-width="1.5"></circle><text x="17.6" y="7.1" text-anchor="middle" dominant-baseline="central" font-family="'Baloo 2', sans-serif" font-size="12" font-weight="800" fill="${mark}">?</text></svg>`;
}
function primaryBtn3(look, z, text) {
  const L = LOOKS[look];
  const h = z.kid, fs = R(Math.max(18, h * 0.34));
  return `<button type="button" style="height:${h}px;flex:none;display:flex;align-items:center;gap:${R(h * 0.16)}px;padding:0 ${R(h * 0.36)}px 0 ${R(h * 0.26)}px;border:none;border-radius:${R(h / 2)}px;background:${L.accent};color:${L.onAccent};font-family:inherit;font-size:${fs}px;font-weight:800;white-space:nowrap;cursor:pointer;${LOOK_STYLES[look].btnFx}"><span style="display:flex;color:${L.onAccent}">${quizIcon3(look, h * 0.56, { badge: L.onAccent, mark: L.accent, rim: L.accent })}</span><span>${text}</span></button>`;
}

const motifSvg = (look, s, k = 0) => `<svg aria-hidden="true" viewBox="0 0 24 24" width="${s}" height="${s}" style="flex:none;transform:rotate(${k}deg)"><path d="${MOTIFS[look]}" fill="${LOOK_STYLES[look].deco}" stroke="${LOOK_STYLES[look].edge}" stroke-width="1.3"></path></svg>`;
/** The heading: one element whose text changes; screen readers hear a separate status line. */
function heading3(look, z, quiz, state) {
  const L = LOOKS[look];
  const fs = z.phone ? 25 : 34;
  const base = `margin:0;display:flex;align-items:center;justify-content:center;gap:${R(fs * 0.35)}px;font-size:${fs}px;font-weight:800;line-height:1.15;color:${L.ink};text-align:center;white-space:nowrap`;
  if (state === 'ask') return `<h2 id="quiz-title" style="${base}">${INSTRUCTION3[quiz.answer]}</h2>`;
  if (state === 'wrong') return `<h2 id="quiz-title" style="${base}">This is the one.</h2>`;
  const calm = state === 'calm' ? motifSvg(look, R(fs * 1.1), -12) : '';
  return `<h2 id="quiz-title" style="${base}">${calm}${motifSvg(look, R(fs * 1.2))}<span>Hooray! You got it!</span>${motifSvg(look, R(fs * 1.2), 18)}${calm}</h2>`;
}
/** The status line is in the page, empty, from the moment the quiz opens; it is filled on the answer. */
function status3(quiz, state) {
  const right = label12(quiz.time);
  const said = state === 'ask' ? ''
    : state === 'wrong' ? `You picked ${labelOf3(quiz.answer, quiz.choices[quiz.wrongPick])}. This is the one: ${right}.`
      : `Hooray! ${right} is right.`;
  return `<p role="status" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;margin:0">${said}</p>`;
}

// The burst, round 3: smaller pieces that stay clear of all text and of the other
// cards. On a tablet they sit in the room kept above and below the row, inside the
// chosen card's width; on both they also sit in the card's own empty side margins.
function burst3(look, w, h, z, band) {
  const st = LOOK_STYLES[look];
  const piece = (cx, cy, s, i, sparkle) => `<svg aria-hidden="true" viewBox="0 0 24 24" width="${s}" height="${s}" style="position:absolute;left:${R(cx - s / 2)}px;top:${R(cy - s / 2)}px;transform:rotate(${(i * 41) % 60 - 30}deg);pointer-events:none">${sparkle ? `<path d="${SPARKLE}" fill="#FFD43B" stroke="${st.edge}" stroke-width="1.1"></path>` : `<path d="${MOTIFS[look]}" fill="${st.deco}" stroke="${st.edge}" stroke-width="1.2"></path>`}</svg>`;
  const out = [];
  let i = 0;
  if (!z.phone) {
    for (const fx of [0.14, 0.38, 0.62, 0.86]) { out.push(piece(w * fx, -band / 2, i % 2 ? 20 : 26, i, i % 3 === 2)); i++; }
    for (const fx of [0.2, 0.5, 0.8]) { out.push(piece(w * fx, h + band / 2, i % 2 ? 20 : 26, i, i % 3 === 2)); i++; }
  }
  const side = z.phone ? 20 : 24;
  const m = z.phone ? 28 : 36;
  for (const [x, fy] of [[m, 0.3], [m, 0.72], [w - m, 0.56], [w - m, 0.86]]) { out.push(piece(x, h * fy, side, i, i % 2 === 0)); i++; }
  return out.join('');
}

/**
 * One answer, round 3. Nothing grows or shrinks after the answer.
 *   win: a stronger fill, a ring and a tick; the burst (or, with less motion, a glow).
 *   answer (the right one after a wrong pick): a ring and a "This one" tag with an arrow; never a tick.
 *   picked (the child's wrong pick): faded, with a dashed frame and a "You picked" tag.
 *   faded: flat (no shadow, a thin edge), hue kept, readable.
 */
function choice3(look, z, quiz, i, state, w, h, band) {
  const L = LOOKS[look];
  const t = quiz.choices[i];
  const isRight = i === quiz.rightIndex;
  const role = state === 'ask' ? 'ask'
    : isRight ? (state === 'wrong' ? 'answer' : 'win')
      : state === 'wrong' && i === quiz.wrongPick ? 'picked' : 'faded';
  const faded = role === 'faded' || role === 'picked';
  const fbg = fadedBg(look);
  const pad = quiz.answer === 'analog' ? R(z.cp * 0.5) : z.cp;
  const inner = shown3(quiz.answer, t, look, w - 2 * pad - 6, h - 2 * pad - 6, z, false, faded ? (quiz.answer === 'analog' ? L.face : fbg) : null);
  const ringW = z.phone ? 9 : 11;
  const ring = `0 0 0 5px ${trayBg(look)},0 0 0 ${ringW}px ${L.ctl}`;
  const edge = look === 'hero' ? '' : `;border-color:${edge3(look)}`; // Hero's comic border is already strong.
  // On a phone the tags sit inside the card, so the text sits a little low in every state (it never moves).
  const base = `width:${w}px;height:${h}px;padding:${z.phone && quiz.answer !== 'analog' ? `${pad + 18}px ${pad}px ${pad - 4}px` : `${pad}px`};display:flex;align-items:center;justify-content:center;font-family:inherit;cursor:pointer;position:relative`;
  let style;
  if (role === 'ask') style = cardStyle(look, z, `${base};box-shadow:${shadowOf(look)}${edge}`);
  else if (role === 'win') style = flatCard(look, z, `${base};border:3px solid ${L.ctl};background:${winFill(look)};box-shadow:${ring}${state === 'calm' ? `,0 0 36px 14px ${L.accent}66` : ''}`);
  else if (role === 'answer') style = cardStyle(look, z, `${base};box-shadow:${ring}${edge}`);
  else style = flatCard(look, z, `${base};background:${fbg};border:2px solid ${mixHex(L.card, L.sub, 0.25)}`);
  const tagFs = z.phone ? 16 : 18;
  const inside = z.phone; // In the phone's column the tags go inside the card, so they never meet the card above.
  const tagPos = inside ? `left:10px;top:8px` : `left:20px;top:${-R(tagFs * 1.05)}px`;
  const tag = (text, bg, fg, extra = '') => `<span aria-hidden="true" style="position:absolute;${tagPos};display:flex;align-items:center;gap:6px;padding:${R(tagFs * 0.2)}px ${R(tagFs * 0.7)}px;border-radius:999px;background:${bg};color:${fg};font-size:${tagFs}px;font-weight:800;line-height:1.2;white-space:nowrap;z-index:2;${extra}">${text}</span>`;
  const badgeS = z.phone ? 32 : 42;
  let extras = '';
  if (role === 'win') extras = `<span aria-hidden="true" style="position:absolute;top:10px;right:10px;width:${badgeS}px;height:${badgeS}px;border-radius:50%;background:${L.ctl};color:${trayBg(look)};display:flex;align-items:center;justify-content:center">${icon('check', badgeS * 0.62, 3.4)}</span>`;
  if (role === 'answer') extras = tag(`${icon('down', tagFs, 3)}This one`, L.ctl, isDark(look) ? L.onAccent : L.card);
  if (role === 'picked') {
    // The dashed frame is its own box, so the focus ring (outline) stays free.
    extras = `<span aria-hidden="true" style="position:absolute;inset:-8px;border:3px dashed ${L.sub};border-radius:${z.r + 8}px;pointer-events:none"></span>${tag('You picked', L.soft, L.softInk, `border:2px dashed ${L.sub}`)}`;
  }
  const fly = role === 'win' && state === 'right' ? burst3(look, w, h, z, band) : '';
  const aria = `aria-label="${labelOf3(quiz.answer, t)}"${state === 'ask' ? '' : ' aria-disabled="true"'}`;
  return `<div style="position:relative;width:${w}px;height:${h}px;flex:none">
<button type="button" ${aria} style="${style}">${inner}${role === 'win' ? extras : ''}</button>${role === 'win' ? '' : extras}${fly}</div>`;
}

function question3(look, z, quiz, w, h) {
  if (quiz.question === 'analog') return `<div role="img" aria-label="The clock to read" style="width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center;flex:none">${clockSvg3(Math.min(w, h), quiz.time, look)}</div>`;
  return `<div style="${flatCard(look, z, `width:${w}px;height:${h}px;padding:${z.cp}px;display:flex;align-items:center;justify-content:center;flex:none`)}">${shown3(quiz.question, quiz.time, look, w - 2 * z.cp, h - 2 * z.cp, z, true)}</div>`;
}

// D3 · D refined: the tray has an edge in every look; room above and below the row
// for the burst on tablets; Done and Another one centred; phone cards 24 px in.
function layoutD3(f, z, look, quiz, state) {
  const { W, H } = f;
  const L = LOOKS[look];
  const closeS = z.phone ? 48 : 64;
  const trayPad = z.phone ? z.px : 28, bottomPad = (z.phone ? 16 : 28) + (z.phone ? 16 : 0);
  const headH = z.phone ? 52 : 60, footH = z.kid + 8;
  const bandTop = z.phone ? z.gap : 40, bandBottom = z.phone ? z.gap + 4 : 36;
  const gap = z.phone ? 24 : z.gap;
  const chH = CHOICE_H[z.phone ? 'phone' : 'tablet'][quiz.answer];
  const choicesH = z.phone ? 3 * chH + 2 * gap : chH;
  const trayH = trayPad + headH + bandTop + choicesH + bandBottom + footH + bottomPad;
  const qAreaH = H - trayH - z.pad - 14;
  const qMax = z.phone ? W - 2 * (closeS + z.px + 8) : Infinity; // the clock stays clear of the close button
  const qSide = Math.min(qAreaH, qMax);
  const qW = quiz.question === 'analog' ? qSide : z.phone ? W - 2 * z.px : 560;
  const qH = quiz.question === 'analog' ? qSide : Math.min(qAreaH, 140);
  const close = closeBtn(look, z).replace(/width:\d+px;height:\d+px/, `width:${closeS}px;height:${closeS}px`).replace('aria-label="Close"', 'aria-label="Close quiz"');
  const inW = W - 2 * trayPad;
  const row = z.phone
    ? `<div style="display:flex;flex-direction:column;gap:${gap}px">${[0, 1, 2].map((i) => choice3(look, z, quiz, i, state, inW, chH, 0)).join('')}</div>`
    : (() => {
      const chW = quiz.answer === 'analog' ? chH : R((inW - 2 * gap) / 3);
      return `<div style="display:flex;justify-content:center;gap:${quiz.answer === 'analog' ? gap * 2 : gap}px">${[0, 1, 2].map((i) => choice3(look, z, quiz, i, state, chW, chH, bandTop)).join('')}</div>`;
    })();
  const spot = `<div aria-hidden="true" style="position:absolute;left:0;top:0;width:${footH}px;height:${footH}px;visibility:hidden"></div>`;
  const buttons = state === 'ask' ? '' : `${secondaryBtn(look, z, 'Done', 'done')}${primaryBtn3(look, z, 'Another one')}`;
  const tray = `background:${trayBg(look)};${isDark(look) ? '' : LOOK_STYLES[look].cardTex};border-top:3px solid ${mixHex(LOOKS[look].card, L.sub, 0.4)}`;
  return `<div role="dialog" aria-modal="true" aria-labelledby="quiz-title" style="position:absolute;inset:0">
${status3(quiz, state)}
<div style="position:absolute;left:0;right:0;top:${z.pad}px;height:${qAreaH}px;display:flex;align-items:center;justify-content:center">${question3(look, z, quiz, qW, qH)}</div>
<div style="position:absolute;right:${z.px}px;top:${z.pad}px">${close}</div>
<div style="position:absolute;left:0;right:0;bottom:0;height:${trayH}px;box-sizing:border-box;padding:${trayPad}px ${trayPad}px ${bottomPad}px;display:flex;flex-direction:column;${tray};border-radius:${R(z.r * 1.4)}px ${R(z.r * 1.4)}px 0 0;box-shadow:0 -8px 30px rgba(11,37,69,.22)">
<div style="height:${headH}px;flex:none;display:flex;align-items:center;justify-content:center">${heading3(look, z, quiz, state)}</div>
<div style="height:${bandTop}px;flex:none"></div>
${row}
<div style="height:${bandBottom}px;flex:none"></div>
<div style="height:${footH}px;flex:none;position:relative;display:flex;align-items:center;justify-content:center;gap:${z.gap}px">${spot}${buttons}</div>
</div>
</div>`;
}
LAYOUTS.D3 = { name: 'D refined · choices on a tray, after the second review', fn: layoutD3, phoneLook: 'space', flow: false, round: 3 };

// The clock screen's bottom row, round 3: the quiz button is white with a ring in
// the look's colour (like the other buttons, never looking pressed or disabled),
// with a bigger "?" badge. No empty slot: "Hear it" gives up room when the
// sticker book comes.
function toolsBody3(f) {
  const look = 'sky';
  const z = screenSizes(f.W, f.W > 600 ? 800 : 915);
  const L = LOOKS[look];
  const h = z.btn;
  const phone = f.W < 600;
  const speak = `<button type="button" aria-label="Hear it" style="height:${h}px;${phone ? `width:${h}px` : 'flex:1 1 auto'};display:flex;align-items:center;justify-content:center;gap:12px;border:none;border-radius:${R(h / 2)}px;background:${L.accent};color:${L.onAccent};font-family:inherit;font-size:${R(Math.max(17, h * 0.3))}px;font-weight:800;${LOOK_STYLES[look].btnFx}">${icon('speaker', h * 0.52)}${phone ? '' : '<span>Hear it</span>'}</button>`;
  const now = `<div role="status" style="height:${h}px;box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:0 ${R(h * 0.24)}px;border-radius:${R(h / 2)}px;background:${L.card};color:${L.ink};font-size:${R(Math.max(16, h * 0.27))}px;font-weight:800;flex:none"><span aria-hidden="true" style="width:${R(h * 0.2)}px;height:${R(h * 0.2)}px;border-radius:50%;background:#1F9D55;box-shadow:0 0 0 ${R(h * 0.06)}px rgba(31,157,85,.22)"></span><span>Now</span></div>`;
  const quiz = `<button type="button" aria-label="Quiz" aria-haspopup="dialog" style="height:${h}px;${phone ? `width:${h}px;padding:0` : `padding:0 ${R(h * 0.32)}px 0 ${R(h * 0.2)}px`};box-sizing:border-box;flex:none;display:flex;align-items:center;justify-content:center;gap:10px;border:3px solid ${L.ctl};border-radius:${R(h / 2)}px;background:${L.card};color:${L.accent};font-family:inherit;font-size:${R(Math.max(17, h * 0.3))}px;font-weight:800;box-shadow:0 3px 0 rgba(11,37,69,.22)">${quizIcon3(look, h * (phone ? 0.62 : 0.6))}${phone ? '' : `<span style="color:${L.ink}">Quiz</span>`}</button>`;
  const palette = `<button type="button" aria-label="Change the look" style="width:${h}px;height:${h}px;flex:none;display:flex;align-items:center;justify-content:center;padding:0;border:none;border-radius:50%;background:${L.card};color:${L.accent};box-shadow:0 0 0 2px rgba(11,37,69,.12),0 3px 0 rgba(11,37,69,.18)">${icon('palette', h * 0.5)}</button>`;
  return `<div style="position:relative;width:${f.W}px;height:${f.H}px;overflow:hidden;font-family:'Baloo 2', sans-serif">
${background(look, 'day', f.W, 500, z, `tools3-${f.W}`).replace('position:absolute;inset:0', 'position:absolute;left:0;right:0;bottom:0;height:500px')}
<div style="position:absolute;left:${z.px}px;right:${z.px}px;bottom:${z.pad}px;display:flex;align-items:center;gap:${z.gap}px">${speak}${now}${quiz}${palette}</div>
</div>`;
}

const ROUND3 = { W: 1800, H: 1240 };
function round3Body() {
  const ink = '#141826';
  const card = (title, body) => `<div style="background:#FFFFFF;border-radius:28px;padding:32px;display:flex;flex-direction:column;gap:12px"><h3 style="margin:0;font-family:'Baloo 2', sans-serif;font-size:34px;line-height:1.1;font-weight:800;color:${ink}">${title}</h3>${body}</div>`;
  const ul = (items) => `<ul style="margin:0;padding-left:24px;display:flex;flex-direction:column;gap:6px;font-size:19px;line-height:1.45;color:#222736">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  return `<div style="width:${ROUND3.W}px;height:${ROUND3.H}px;box-sizing:border-box;padding:72px;display:flex;flex-direction:column;gap:36px;background:#F4F5F8;font-family:Inter, system-ui, sans-serif;color:${ink}">
<div style="display:flex;flex-direction:column;gap:14px;max-width:1560px">
<h1 style="margin:0;font-family:'Baloo 2', sans-serif;font-size:76px;line-height:1;font-weight:800">Round 3 · D, refined</h1>
<p style="margin:0;font-size:25px;line-height:1.45;color:#3A3F4B">All five reviewers picked D (choices on a tray) over A, B, C and E. This row is D with the fixes they agreed on. A–E stay above, unchanged.</p>
</div>
<div style="display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:24px">
${card('What the child sees', ul([
    '<b>Nothing grows or shrinks</b> after the answer, in either motion setting. The state shows in fill, ring, tags and words.',
    '<b>A tick only ever means “you got it”.</b> After a wrong pick the right card’s tag has an arrow: “This one”.',
    '<b>The right answer’s fill is stronger</b> in every look (checked: every hour, minute and plain colour stays 4.5 : 1 on it).',
    '<b>Faded choices are flat</b> (no shadow, a thin edge, a shade darker card) and keep their hour and minute hue.',
    '<b>The wrong-answer line stays “This is the one.”</b> (the owner’s choice); the “This one” tag on the card shows which.',
    '<b>“Which one shows this time?”</b> replaces “Which digital clock…”, an easier word (the owner’s choice).',
  ]))}
${card('Layout and the clock', ul([
    '<b>The clocks match the clock screen exactly</b> (the owner’s choice): numbers, then the hour hand, then the long minute hand on top. It covers the number it points at; the minutes ring still shows the minutes.',
    '<b>Room for the burst:</b> on tablets, bands above and below the row; the burst also uses the card’s empty sides. It never touches text or the other cards.',
    '<b>The tray has an edge in every look</b> (and is a shade lighter in Space). Raised choices get an edge of 3 : 1.',
    '<b>Done and Another one are centred</b> under the cards. Another one has the bigger “?” badge.',
    '<b>Phone:</b> cards 24 px in from the edges (the back gesture), 24 px apart, tags inside the card, heading centred, the clock clear of the close button.',
  ]))}
</div>
${card('For screen readers and keyboards', ul([
    'The quiz is a dialog named by its heading. An empty status line is there from the start and is filled on the answer: “You picked 4:15 PM. This is the one: 3:20 PM.” or “Hooray! 3:20 PM is right.”',
    'The “You picked” frame is its own box, so the focus ring stays free. The close button is “Close quiz”. The question clock is “The clock to read”, so its label doesn’t give the answer away; every choice says its time with AM or PM.',
    '<b>Quiz button:</b> white with a ring in the look’s colour, like the other buttons, so it never looks pressed. No empty slot in the row: “Hear it” will give up room when the sticker book comes.',
  ]))}
</div>`;
}

// ---------- writing the files ----------
const FONTS_LINK = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@400;600;700;800&amp;family=Andika:wght@400;700&amp;family=Inter:wght@400;600;700;800&amp;display=swap">';

function dcFile(title, body, W, H) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
${FONTS_LINK}
<style>
body{margin:0}
a{color:#1A64C8}a:hover{color:#0F4A99}
</style>
</helmet>
${body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${W},"height":${H}}}'>
class Component extends DCLogic {
renderVals() {
return {};
}
}
</script>
</body>
</html>
`;
}

const fontFace = (family, file, weight) => `@font-face{font-family:'${family}';src:url('file://${path.join(REPO, 'fonts', file)}') format('woff2');font-weight:${weight};font-display:block}`;
function previewFile(title, body) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title>
<style>${fontFace('Baloo 2', 'baloo-2.woff2', '400 800')}${fontFace('Andika', 'andika-400.woff2', 400)}${fontFace('Andika', 'andika-700.woff2', 700)}body{margin:0}</style></head>
<body>${body}</body></html>`;
}

const boards = {};
const order = [];
const notes = {};
const files = [];
function add(file, title, body, W, H, x, y) {
  files.push({ file, title, body, W, H });
  boards[file] = { x, y, w: W, h: H, title };
  order.push(file);
}

add('Main.dc.html', 'Quiz screen · overview', mainBody(), MAIN.W, MAIN.H, 0, 0);

const GAP = 80, ROW_GAP = 120 + 260;
let y = MAIN.H + ROW_GAP;
const ROUND1 = Object.entries(LAYOUTS).filter(([, l]) => !l.round);
const ROUND2_ROWS = Object.entries(LAYOUTS).filter(([, l]) => l.round === 2);
function addRow(id, layout, frames) {
  notes[`row${id}`] = { x: 0, y: y - 250, text: `${id} · ${layout.name}`, kind: 'title1', maxW: 6000 };
  let x = 0;
  for (const [f, look, q, state] of frames) {
    const quiz = QUIZZES[q];
    const n = order.length;
    const file = `${id}-${q}-${state}-${f === PHONE ? 'phone' : 'tablet'}.dc.html`;
    const title = `${id} · ${label12(quiz.time)}, ${quiz.question} → ${quiz.answer} · ${STATE_NAME[state]} · ${f === PHONE ? 'phone' : 'tablet'} · ${LOOKS[look].name}`;
    add(file, title, screenBody(f, layout, look, q, state, `${id}${n}`), f.W, f.H, x, y);
    x += f.W + GAP;
  }
  y += PHONE.H + ROW_GAP;
}
for (const [id, layout] of ROUND1) {
  addRow(id, layout, [
    [TABLET, 'sky', 'q1', 'ask'],
    [TABLET, 'sky', 'q1', 'right'],
    [TABLET, 'sky', 'q1', 'wrong'],
    [TABLET, 'sky', 'q2', 'ask'],
    [PHONE, layout.phoneLook, 'q3', 'ask'],
    [PHONE, layout.phoneLook, 'q3', 'right'],
  ]);
}

notes.tools = { x: 0, y: y - 250, text: 'The quiz button on the clock screen', kind: 'title1', maxW: 3000 };
add('Tools-tablet.dc.html', 'Clock screen bottom row · tablet · Quiz button and the room kept for stickers', toolsBody({ W: 1280, H: 160 }), 1280, 160, 0, y);
add('Tools-phone.dc.html', 'Clock screen bottom row · phone', toolsBody({ W: 412, H: 120 }), 412, 120, 1280 + GAP, y);
y += 160 + ROW_GAP + 120;

// Round 2, below everything from round 1.
add('Round-2.dc.html', 'Round 2 · overview', round2Body(), ROUND2.W, ROUND2.H, 0, y);
y += ROUND2.H + ROW_GAP;
for (const [id, layout] of ROUND2_ROWS) {
  addRow(id, layout, [
    [TABLET, 'sky', 'q1', 'ask'],
    [TABLET, 'sky', 'q1', 'right'],
    [TABLET, 'sky', 'q1', 'wrong'],
    [TABLET, 'sky', 'q1', 'calm'],
    [TABLET, 'sky', 'q2b', 'ask'],
    [TABLET, 'sky', 'q2b', 'wrong'],
    [PHONE, layout.phoneLook, 'q3', 'ask'],
    [PHONE, layout.phoneLook, 'q3', 'right'],
    [PHONE, layout.phoneLook, 'q3', 'wrong'],
  ]);
}
notes.tools2 = { x: 0, y: y - 250, text: 'Round 2 · the quiz button on the clock screen', kind: 'title1', maxW: 3000 };
add('Tools2-tablet.dc.html', 'Clock screen bottom row, round 2 · tablet', toolsBody2({ W: 1280, H: 160 }), 1280, 160, 0, y);
add('Tools2-phone.dc.html', 'Clock screen bottom row, round 2 · phone', toolsBody2({ W: 412, H: 120 }), 412, 120, 1280 + GAP, y);
y += 160 + ROW_GAP + 120;

// Round 3, below round 2.
add('Round-3.dc.html', 'Round 3 · overview', round3Body(), ROUND3.W, ROUND3.H, 0, y);
y += ROUND3.H + ROW_GAP;
addRow('D3', LAYOUTS.D3, [
  [TABLET, 'sky', 'q1', 'ask'],
  [TABLET, 'sky', 'q1', 'right'],
  [TABLET, 'sky', 'q1', 'wrong'],
  [TABLET, 'sky', 'q1', 'calm'],
  [TABLET, 'sky', 'q2b', 'ask'],
  [TABLET, 'sky', 'q2b', 'wrong'],
  [PHONE, 'space', 'q3', 'ask'],
  [PHONE, 'space', 'q3', 'right'],
  [PHONE, 'space', 'q3', 'wrong'],
]);
notes.tools3 = { x: 0, y: y - 250, text: 'Round 3 · the quiz button on the clock screen', kind: 'title1', maxW: 3000 };
add('Tools3-tablet.dc.html', 'Clock screen bottom row, round 3 · tablet', toolsBody3({ W: 1280, H: 160 }), 1280, 160, 0, y);
add('Tools3-phone.dc.html', 'Clock screen bottom row, round 3 · phone', toolsBody3({ W: 412, H: 120 }), 412, 120, 1280 + GAP, y);

const canvas = {
  v: 3,
  createdOnFiles: { v: 1, at: process.env.CREATED_AT || new Date().toISOString().replace(/\.\d+Z$/, 'Z') },
  title: 'Learning Clock — Quiz screen mockups',
  launch: { view: 'canvas' },
  pages: [],
  boards,
  order,
  notes,
  designSystems: [],
};

for (const { file, title, body, W, H } of files) {
  const dc = path.join(OUT, 'project', file);
  fs.mkdirSync(path.dirname(dc), { recursive: true });
  fs.writeFileSync(dc, dcFile(title, body, W, H));
  const pv = path.join(OUT, 'preview', file.replace(/\.dc\.html$/, '.html'));
  fs.mkdirSync(path.dirname(pv), { recursive: true });
  fs.writeFileSync(pv, previewFile(title, body));
}
fs.writeFileSync(path.join(OUT, 'project', 'canvas.json'), `${JSON.stringify(canvas, null, 1)}\n`);
fs.writeFileSync(path.join(OUT, 'sizes.json'), JSON.stringify(files.map(({ file, W, H }) => ({ file, W, H }))));
console.log(`${files.length} artboards in ${OUT}`);
