// Which layout the clock screen uses (00-learning-clock.feature). The layout
// comes from the shape of the screen or window, not from the kind of device,
// so a phone, a tablet and a desktop window all work the same way.

/** Width ÷ height at or above this is wide: the clock beside everything else. */
export const WIDE_FROM = 1.2;
/** Width ÷ height at or below this is tall: the clock on top, the rest below. */
export const TALL_UP_TO = 0.85;
/** A short side under this many CSS pixels is a small screen, like a phone. */
export const SMALL_BELOW = 480;

/**
 * { shape: "wide" | "tall" | "in between", small: true | false }
 * "in between" puts the clock beside a strip of two rows.
 * small screens use smaller type and buttons, never below the minimum sizes.
 */
export function layoutFor(width, height) {
  const ratio = width / height;
  const shape = ratio >= WIDE_FROM ? 'wide' : ratio <= TALL_UP_TO ? 'tall' : 'in between';
  return { shape, small: Math.min(width, height) < SMALL_BELOW };
}

// --- Sizes for the Clock Hub screen -----------------------------------------
// The design canvas generator (design/concepts-generator) imports these too,
// so the app and the canvas are laid out by the same numbers.

/**
 * Every size on the screen, in CSS pixels, scaled from an 800 px short side
 * and never below the minimums for small fingers and young readers.
 * pad/px: space at the top and bottom / sides (24 px or more at the sides,
 * clear of Android's back gesture). gap: between cards. bg: between buttons.
 * btn: child buttons. small: grown-up buttons. kid: the header row.
 * fs: the sentence. fd: the digits (largest). fl: card labels. r: card corners.
 * ampH: the AM/PM switch's height. cp: card padding. chip: AM or PM text.
 */
export function screenSizes(W, H) {
  const S = Math.min(W, H) / 800;
  const r = (v) => Math.round(v);
  const lay = layoutFor(W, H);
  return {
    W, H, S, wide: lay.shape === 'wide', mid: lay.shape === 'in between', phone: lay.small,
    pad: r(Math.max(14, 32 * S)), px: r(Math.max(24, 32 * S)), gap: r(Math.max(12, 22 * S)), bg: r(Math.max(12, 13 * S)), btn: r(Math.max(52, 84 * S)),
    small: r(Math.max(48, 60 * S)), kid: r(Math.max(Math.min(W, H) < SMALL_BELOW ? 52 : 64, 60 * S)), fs: r(Math.max(18, 36 * S)), fd: r(Math.max(30, 72 * S)),
    fl: r(Math.max(14, 20 * S)), r: r(Math.max(16, 28 * S)), ampH: r(Math.max(48, 64 * S)),
    cp: r(Math.max(12, 24 * S)), chip: r(Math.max(14, 18 * S)),
  };
}

/** Height of the sentence card at a given width, allowing generously for wrapping. */
export function wordsCardHeight(z, width, fs = z.fs, cp = z.cp) {
  const lines = Math.max(1, Math.ceil((fs * 0.53 * 42) / Math.max(60, width - 2 * cp)));
  return Math.round(lines * fs * 1.3 + 2 * cp);
}

// Room for the AM or PM text after the 12-hour digits.
const periodWidth = (z) => z.chip * 2.2 + 12;

/** The digit size that fits "12:45 PM" in a card of this width. */
export function digitSize(z, cardW, cp = z.cp, max = z.fd) {
  return Math.floor(Math.min(max, (cardW - 2 * cp - periodWidth(z) - 10) / 2.75));
}

/** The card width that fits "12:45 PM" at this digit size (the reverse of digitSize). */
export function digitCardWidth(z, fd) {
  return Math.ceil(2.75 * fd + 2 * z.cp + periodWidth(z) + 10);
}

/** The smallest the digits may get beside other things: 60 % of their size, and 30 px or more. */
function leastDigitSize(z) {
  return Math.min(z.fd, Math.max(30, Math.round(z.fd * 0.6)));
}

/** Height of a digital clock card: its label, the digits and padding. */
export function digitCardHeight(z, fd) {
  return z.fl * 1.3 + fd + 2 * z.cp + 8;
}

/**
 * The Clock Hub layout for a screen: every size from screenSizes, plus
 * shape ("wide", "tall" or "in between"), clock (the analog clock's side),
 * digits (the digit size) and side (the width beside the clock, or the
 * full inner width when the clock is on top).
 *   wide: the clock (with AM/PM under it) beside a column of the header,
 *         the sentence, the two digital clocks and the buttons.
 *   in between: the clock beside a strip of the two digital clocks and the
 *         sentence, with the buttons along the bottom.
 *   tall: the header, the clock, the sentence, the two digital clocks and
 *         the buttons, top to bottom.
 */
export function clockHubLayout(W, H) {
  const z = screenSizes(W, H);
  const { pad, px, gap, btn, ampH } = z;
  const inner = W - 2 * px;
  const shape = z.wide ? 'wide' : z.mid ? 'in between' : 'tall';

  if (z.wide) {
    // The clock fills the height, but leaves the column beside it room for
    // two digital clocks side by side at 60 % or more of the full digit size.
    const minSide = 2 * digitCardWidth(z, leastDigitSize(z)) + gap;
    const clock = Math.min(H - 2 * pad - ampH - gap, inner - minSide - 2 * gap);
    const side = inner - clock - 2 * gap;
    return { ...z, shape, clock, side, digits: digitSize(z, (side - gap) / 2) };
  }
  if (z.mid) {
    const topH = H - 2 * pad - btn - gap;
    const minSide = z.phone ? 160 : 300;
    const stripH = (side) => {
      const fd = Math.min(z.fd, digitSize(z, side));
      return 2 * digitCardHeight(z, fd) + wordsCardHeight(z, side) + 2 * gap;
    };
    let clock = Math.min(topH - ampH - gap, inner - minSide - 2 * gap);
    while (clock > 120 && stripH(inner - clock - 2 * gap) > topH) clock -= 2;
    const side = inner - clock - 2 * gap;
    return { ...z, shape, clock, side, digits: Math.min(z.fd, digitSize(z, side)) };
  }
  const digits = digitSize(z, (inner - gap) / 2);
  const rest = 2 * pad + z.kid + ampH + wordsCardHeight(z, inner) + digitCardHeight(z, digits) + btn + 6 * gap;
  return { ...z, shape, clock: Math.min(inner, H - rest), side: inner, digits };
}

// --- Where everything goes on the quiz screen ---------------------------------
// D3 in design/quiz-mockups: the question on the scene at the top, the close
// button in the top right corner, and a tray along the bottom holding the
// heading, the three choices and the footer (Done, Another one and the hidden
// sticker spot, always reserved so nothing moves when the quiz ends).

/** Answer clocks, and an analog question, are never smaller than this. */
export const MIN_ANSWER_CLOCK = 128;
/** The width the footer needs for Done and Another one side by side. */
export function footerMinWidth(z) {
  return z.kid * 5.6 + z.gap;
}
/** A digital or words question card is never shorter than this. */
const MIN_QUESTION_CARD = 56;
/** Every choice is at least this big both ways, for small fingers. */
const MIN_CHOICE = 64;
/** The smallest sentence size a words choice may shrink to. */
const MIN_SENTENCE = 16;
/** The smallest digits a digital card may shrink to, in the question or a choice. */
const MIN_DIGITS = 16;
/** A words choice in a row is at full size while its sentence takes this many lines or fewer. */
const ROW_LINES = 4;
/** In a column, the sentence's full size is this many lines. */
const COLUMN_LINES = 2;
/** Room above and below a row of choices on tablets, for the burst. */
const BURST_ROOM = 36;
/**
 * On phones the "This one" and "You picked" tags sit inside a band at the
 * top of a digital or words card (styles.css keeps the same band), so the
 * card is this much taller than what it shows needs.
 */
export const TAG_BAND = 26;

/** The heading is never smaller than this. */
export const MIN_HEADING = 16;
const tagBand = (z) => (z.phone ? TAG_BAND : 0);

/**
 * The heading and the room around the choices. Phones (and, as a last
 * resort, a window too small for the tablet sizes) use the smaller heading
 * and keep no burst room above and below the choices.
 */
function trayStyle(z, compact, headingPx = z.phone || compact ? 25 : 34) {
  const small = z.phone || compact;
  return { compact, band: small ? z.gap : BURST_ROOM, headingPx, headingLine: Math.round(headingPx * (small ? 2.08 : 1.765)) };
}

/**
 * The heading's three texts (the instructions and both results), as the
 * width of each word in em: Baloo 2 at weight 800, measured in the browser.
 * The right result also has a picture on each side (1.2 em each, with
 * 0.35 em gaps, in styles.css), so its words have 3.1 em less room.
 */
export const HEADING_TEXTS = [
  { text: 'Which clock shows this time?', words: [2.8, 2.4, 2.94, 1.76, 2.57], beside: 0 },
  { text: 'Which one shows this time?', words: [2.8, 1.72, 2.94, 1.76, 2.57], beside: 0 },
  { text: 'Which words say this time?', words: [2.8, 2.85, 1.58, 1.76, 2.57], beside: 0 },
  { text: 'This is the one.', words: [1.91, 0.77, 1.53, 1.96], beside: 0 },
  { text: 'Hooray! You got it!', words: [3.62, 1.7, 1.55, 0.98], beside: 3.1 },
];
const HEADING_SPACE = 0.2; // a space, in em
const HEADING_SPARE = 1.04; // a little extra on every word, for rounding
const HEADING_LINE_HEIGHT = 1.15; // as in styles.css

/** How many lines one heading text takes in a box `width` em wide, wrapping between words; Infinity if a word is wider. */
function linesIn({ words, beside }, width) {
  const room = width - beside;
  let lines = 1;
  let line = 0;
  for (const word of words) {
    const w = word * HEADING_SPARE;
    if (w > room) return Infinity;
    if (line === 0) line = w;
    else if (line + HEADING_SPACE + w <= room) line += HEADING_SPACE + w;
    else {
      lines += 1;
      line = w;
    }
  }
  return lines;
}

/** The most lines any of the heading's texts takes at px in a box this wide. */
export function headingLines(px, width) {
  return Math.max(...HEADING_TEXTS.map((h) => linesIn(h, width / px)));
}

/**
 * The height the heading needs at px in a box this wide, so the instruction
 * and both results all fit: one line keeps its roomy line, more lines take
 * 1.15 em each (2.5 em for two, as before). Infinity if a word doesn't fit.
 */
export function headingBoxHeight(px, width, line = Math.round(px * (px <= 25 ? 2.08 : 1.765))) {
  const lines = headingLines(px, width);
  if (lines === 1) return line;
  if (lines === 2) return Math.ceil(2.5 * px);
  return Math.ceil((lines * HEADING_LINE_HEIGHT + 0.2) * px);
}

/** The heading's height for a tray style in a box this wide. */
const headingHeight = (t, width) => headingBoxHeight(t.headingPx, width, t.headingLine);

/** The narrowest box (whole px) in which every heading text takes `lines` lines or fewer. */
function headingWidthIn(px, lines) {
  let width = Math.ceil(px);
  while (headingLines(px, width) > lines) width += 1;
  return width;
}

// Space between the choices in a row, and in a column (24 px or more on
// phones, so the tags on phone cards never meet the card above; 30 px or
// more elsewhere, where a text card's tag crosses its top edge and would
// otherwise meet the ring of the card above). Phone rows are 24 px apart
// too, or, where that doesn't fit (such as 470 × 470), 18 px: the least at
// which the ring of "This one" (9 px on phones, 11 px elsewhere) and the
// dashed frame of "You picked" (8 px) never touch. Other rows keep the
// screen's gap, and 20 px or more for the same reason.
const ringClear = (z) => (z.phone ? 9 : 11) + 8 + 1;
const rowGap = (z) => (z.phone ? (z.snugRow ? ringClear(z) : Math.max(24, z.gap)) : Math.max(ringClear(z), z.gap));
const columnGap = (z) => Math.max(z.phone ? 24 : 30, z.gap);

/**
 * The "This one" and "You picked" tags on a digital or words card
 * (styles.css): one line of text at most 6.7 em wide (about 105 px at
 * 16 px text on phones and in a compact tray, 119 px at 18 px otherwise),
 * 10 px in from a phone card's left edge (20 px elsewhere). On a clock card
 * in a column the tag is 6.8 em wide (COLUMN_TAG).
 */
const TAG = { width: 6.7, inset: 10, insetLarge: 20 };
const tagEm = (phone, headingSize) => (phone || headingSize < 34 ? 16 : 18);
const tagInset = (phone) => (phone ? TAG.inset : TAG.insetLarge);
const tagHeight = (em) => Math.ceil(em * 1.2 + 12);

/**
 * The narrowest digital or words card: wide enough for its tag, which never
 * wraps or shrinks, with the same room on both sides of it.
 */
const textCardLeast = (z) => Math.ceil(2 * tagInset(z.phone) + TAG.width * (z.phone ? 16 : 18));

/** The card width at which a sentence at size fs takes this many lines (the reverse of wordsCardHeight). */
function wordsCardWidth(z, lines, fs = z.fs) {
  return Math.ceil((fs * 0.53 * 42) / lines + 2 * z.cp);
}

/** The width one choice needs at full size: digits at 60 % or more of their size, the sentence in a few lines, clocks at the minimum. */
function fullChoiceWidth(z, form, inRow) {
  if (form === 'analog') return MIN_ANSWER_CLOCK;
  if (form === 'digital') return Math.max(textCardLeast(z), digitCardWidth(z, inRow ? leastDigitSize(z) : z.fd));
  return Math.max(textCardLeast(z), wordsCardWidth(z, inRow ? ROW_LINES : COLUMN_LINES));
}

/** Whether three choices fit across this width at full size. */
const rowFits = (z, form, width) => 3 * fullChoiceWidth(z, form, true) + 2 * rowGap(z) <= width;

/** The biggest digits a digital card this tall can hold (the reverse of digitCardHeight). */
const digitsForHeight = (z, h) => Math.floor(h - z.fl * 1.3 - 2 * z.cp - 8);

/**
 * A digital card `w` wide and no taller than `tallest`, at least `least`
 * tall: its digits are as big as the width and height allow, up to the
 * full size. { w, h, digits }, or null if the digits would be under
 * MIN_DIGITS.
 */
function digitalCard(z, w, tallest, least) {
  const digits = Math.min(z.fd, digitSize(z, w), digitsForHeight(z, tallest));
  if (digits < MIN_DIGITS) return null;
  const h = Math.max(least, Math.ceil(digitCardHeight(z, digits)));
  return h <= tallest ? { w, h, digits } : null;
}

/** One choice's width when three share a box this wide. */
const choiceWidth = (z, inRow, width) => (inRow ? Math.floor((width - 2 * rowGap(z)) / 3) : width);

/** The height of three choices: one row, or a column with its gaps. */
const choicesHeight = (z, inRow, h) => (inRow ? h : 3 * h + 2 * columnGap(z));

/**
 * The size of one choice when three of them share a box `width` wide and
 * `room` tall, or null if they don't fit. Clocks are square and as big as
 * fit; digital cards fit their digits to the width and room (16 px or more);
 * words cards are as tall as their sentence at size fs needs.
 */
function choiceSize(z, form, inRow, width, room, fs) {
  const w = choiceWidth(z, inRow, width);
  const tallest = inRow ? room : Math.floor((room - 2 * columnGap(z)) / 3);
  if (w < MIN_CHOICE || tallest < MIN_CHOICE) return null;
  if (form === 'analog') {
    const side = Math.min(w, tallest);
    return side >= MIN_ANSWER_CLOCK ? { w: side, h: side } : null;
  }
  if (w < textCardLeast(z)) return null; // too narrow for its "This one" or "You picked" tag
  const band = tagBand(z);
  if (form === 'digital') {
    const card = digitalCard(z, w, tallest - band, MIN_CHOICE - band);
    return card ? { ...card, h: card.h + band } : null;
  }
  const h = Math.max(MIN_CHOICE, wordsCardHeight(z, w, fs) + band);
  return h <= tallest ? { w, h } : null;
}

/** The height of three card choices at their least: 16 px digits, or the sentence at 16 px. */
function leastChoicesHeight(z, form, inRow, width) {
  const h = form === 'digital'
    ? Math.ceil(digitCardHeight(z, MIN_DIGITS))
    : wordsCardHeight(z, choiceWidth(z, inRow, width), MIN_SENTENCE);
  return choicesHeight(z, inRow, Math.max(MIN_CHOICE, h + tagBand(z)));
}

/** The sentence sizes to try for words choices, largest first; other forms have one try. */
function sentenceSizes(z, form) {
  if (form !== 'words') return [z.fs];
  const sizes = [];
  for (let fs = z.fs; fs >= MIN_SENTENCE; fs--) sizes.push(fs);
  return sizes;
}

/** The question card's widest, and its width in a space this wide. */
const questionCardMax = (z) => Math.round(560 * z.S);
const questionCardWidth = (z, spaceW) => Math.min(spaceW, questionCardMax(z));

/**
 * A words question card and its Hear it button in a space this wide: the
 * button to the card's right (the card narrowing to make room), or below the
 * card, whichever is shorter. In a centred space the same room is kept on the
 * card's left too, so the card itself stays centred.
 * { beside, cardW, cardH, w, h } (w × h: the card and the button together).
 */
function wordsQuestion(z, spaceW, centred) {
  const { gap, kid } = z;
  const belowW = questionCardWidth(z, spaceW);
  const belowH = wordsCardHeight(z, belowW);
  const below = { beside: false, cardW: belowW, cardH: belowH, w: belowW, h: belowH + gap + kid };
  const reserve = (centred ? 2 : 1) * (gap + kid);
  const besideW = questionCardWidth(z, spaceW - reserve);
  if (besideW < MIN_CHOICE) return below;
  const besideH = wordsCardHeight(z, besideW);
  const beside = { beside: true, cardW: besideW, cardH: besideH, w: besideW + reserve, h: Math.max(besideH, kid) };
  return beside.h <= below.h ? beside : below;
}

/**
 * The question's height in a space this wide: [at its own size, at its
 * least]. A clock takes whatever is left, so both are the minimum; a digital
 * card may shrink to 16 px digits; a words card (with Hear it) never shrinks.
 */
function questionHeights(z, form, spaceW, centred) {
  if (form === 'analog') return [MIN_ANSWER_CLOCK, MIN_ANSWER_CLOCK];
  if (form === 'words') {
    const { h } = wordsQuestion(z, spaceW, centred);
    return [h, h];
  }
  const natural = Math.ceil(digitCardHeight(z, Math.min(z.fd, digitSize(z, questionCardWidth(z, spaceW)))));
  return [natural, Math.max(MIN_QUESTION_CARD, Math.ceil(digitCardHeight(z, MIN_DIGITS)))];
}

/**
 * The question centred in `space`: an analog clock as big as fits, or a
 * card at its own height (a digital card may shrink its digits to fit, down
 * to 16 px). A words card has its Hear it button (kid px square) to its
 * right, or below it where there isn't room. Returns { question, hearIt }
 * (hearIt only for words) or { question, questionDigitSize } (digital), or
 * null if it doesn't fit.
 */
function placeQuestion(z, form, space, centred) {
  const { x, y, w, h } = space;
  const centre = (bw, bh) => ({ x: x + Math.floor((w - bw) / 2), y: y + Math.floor((h - bh) / 2), w: bw, h: bh });
  if (form === 'analog') {
    const side = Math.min(w, h);
    return side >= MIN_ANSWER_CLOCK ? { question: centre(side, side) } : null;
  }
  if (form === 'digital') {
    const card = digitalCard(z, questionCardWidth(z, w), h, MIN_QUESTION_CARD);
    return card ? { question: centre(card.w, card.h), questionDigitSize: card.digits } : null;
  }
  const { gap, kid } = z;
  const words = wordsQuestion(z, w, centred);
  const { cardW, cardH } = words;
  const block = centre(words.w, words.h);
  if (cardH < MIN_QUESTION_CARD || block.h > h) return null;
  if (words.beside) {
    const cardX = block.x + (centred ? gap + kid : 0);
    return {
      question: { x: cardX, y: block.y + Math.floor((block.h - cardH) / 2), w: cardW, h: cardH },
      hearIt: { x: cardX + cardW + gap, y: block.y + Math.floor((block.h - kid) / 2), w: kid, h: kid },
    };
  }
  return {
    question: { x: block.x, y: block.y, w: cardW, h: cardH },
    hearIt: { x: block.x + Math.floor((cardW - kid) / 2), y: block.y + cardH + gap, w: kid, h: kid },
  };
}

/**
 * On phones, a clock card's "This one" or "You picked" tag in a column sits
 * over the card's top-left corner and reaches 6.8 em (16 px text) to the
 * left of it, from 10 px above the card to about 20 px into it (styles.css).
 * In a side tray that reaches into the question's column.
 */
export const COLUMN_TAG = { above: 10, height: 30, width: 6.8 * 16 };

/** Where each column clock card's tag reaches, with 4 px to spare. */
export function columnTagBoxes(choices) {
  return choices.map((c) => ({ x: c.x + 24 - 3 - COLUMN_TAG.width - 4, y: c.y - COLUMN_TAG.above - 4, w: COLUMN_TAG.width + 8, h: COLUMN_TAG.height + 8 }));
}

/**
 * Where the "This one" and "You picked" tags can reach for each choice of a
 * layout (answers in answerForm), as the screen places them (styles.css): over a clock card's
 * top-left corner, reaching left, in a phone column (columnTagBoxes); above
 * a clock card elsewhere; and on (tablets) or just inside (phones) a text
 * card's top edge. Generous: 8 em of 18 px text wide (16 px on phones), and
 * 40 px above the card to 30 px into it.
 */
export function tagBoxes(l, phone, answerForm) {
  if (phone && answerForm === 'analog' && l.choicesIn === 'column') return columnTagBoxes(l.choices);
  const em = phone ? 16 : 18;
  return l.choices.map((c) => ({ x: c.x + (phone ? 10 : 20), y: c.y - 40, w: 8 * em, h: 70 }));
}

/**
 * Where each choice's "This one" or "You picked" tag sits on screen, as
 * styles.css places it, with 2 px to spare: inside a phone text card's
 * top-left corner; across a text card's top edge elsewhere; above a clock
 * card in a row; and over a clock card's top-left corner, reaching left, in
 * a column. Narrower than tagBoxes, which is generous on purpose.
 */
export function tagPlaces(l, z, answerForm) {
  const { phone } = z;
  const em = tagEm(phone, l.headingSize);
  const w = TAG.width * em;
  const h = tagHeight(em);
  const bw = 3;
  const grow = (b) => ({ x: b.x - 2, y: b.y - 2, w: b.w + 4, h: b.h + 4 });
  return l.choices.map((c) => {
    if (answerForm !== 'analog') {
      return grow({ x: c.x + bw + tagInset(phone), y: c.y + bw + (phone ? 4 : -19), w, h });
    }
    if (l.choicesIn === 'column') {
      const cw = (COLUMN_TAG.width / 16) * em;
      return grow({ x: Math.max(8, c.x + 24 - cw), y: c.y + bw - 10, w: cw, h });
    }
    // Above the clock: the tag's bottom edge is the card's top padding less 4 px.
    const top = c.y + z.cp / 2 - 4 - h;
    return grow({ x: c.x + bw + tagInset(phone), y: top, w, h });
  });
}

const meets = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * The question in its space, clear of the column tags: centred if that is
 * clear, otherwise centred in the tallest stretch of the space between the
 * tags that holds it. A words question too tall for any stretch puts its
 * card in one stretch and Hear it in the next one below. Null if nothing
 * is clear (that pairing doesn't fit this plan).
 */
function placeClearOfTags(z, form, space, choices) {
  const tags = columnTagBoxes(choices);
  const clear = (q) => q && ![q.question, q.hearIt].some((b) => b && tags.some((t) => meets(b, t)));
  const centred = placeQuestion(z, form, space, false);
  if (clear(centred)) return centred;
  const edges = [space.y, ...tags.flatMap((t) => [t.y, t.y + t.h]), space.y + space.h]
    .map((y) => Math.min(Math.max(y, space.y), space.y + space.h));
  const stretches = [];
  for (let i = 0; i + 1 < edges.length; i += 2) stretches.push({ ...space, y: edges[i], h: edges[i + 1] - edges[i] });
  const byHeight = [...stretches].sort((a, b) => b.h - a.h);
  for (const stretch of byHeight) {
    const q = placeQuestion(z, form, stretch, false);
    if (clear(q)) return q;
  }
  if (form !== 'words') return null;
  // A words card in one stretch and Hear it at the top of the next one
  // below, at the card's left edge, clear of the tags.
  const { cardW, cardH } = wordsQuestion(z, space.w, false);
  if (cardH < MIN_QUESTION_CARD) return null;
  for (const i of stretches.map((_, k) => k).sort((a, b) => stretches[b].h - stretches[a].h)) {
    const top = stretches[i];
    const next = stretches[i + 1];
    if (!next || top.h < cardH || next.h < z.kid) continue;
    const x = space.x + Math.floor((space.w - cardW) / 2);
    const q = {
      question: { x, y: top.y + Math.floor((top.h - cardH) / 2), w: cardW, h: cardH },
      hearIt: { x, y: next.y, w: z.kid, h: z.kid },
    };
    if (clear(q)) return q;
  }
  return null;
}

/** The three choices laid out in a box: a centred row, or a column. */
function placeChoices(z, inRow, box, size) {
  if (!inRow) {
    const gap = columnGap(z);
    const x = box.x + Math.floor((box.w - size.w) / 2);
    const y = box.y + Math.floor((box.h - (3 * size.h + 2 * gap)) / 2);
    return [0, 1, 2].map((k) => ({ x, y: y + k * (size.h + gap), w: size.w, h: size.h }));
  }
  // Clocks smaller than the width spread out a little, up to twice the gap.
  const gap = Math.min(2 * rowGap(z), Math.floor((box.w - 3 * size.w) / 2));
  const x = box.x + Math.floor((box.w - (3 * size.w + 2 * gap)) / 2);
  const y = box.y + Math.floor((box.h - size.h) / 2);
  return [0, 1, 2].map((k) => ({ x: x + k * (size.w + gap), y, w: size.w, h: size.h }));
}

/**
 * The choices to try, as { room, fs }: the room they may take and the
 * sentence size. Card choices give way first, so the question keeps its own
 * size: sentences shrink a pixel at a time and digits fit the room, down to
 * 16 px. Only then does the question give way, with the choices at their
 * least. Answer clocks are as big as fit beside the question at its own
 * size; if that leaves them too small, the question gives way until they
 * are the minimum.
 */
function choiceTries(z, answerForm, inRow, width, room, [naturalQ, leastQ]) {
  if (answerForm === 'analog') {
    const clocksAtLeast = choicesHeight(z, inRow, MIN_ANSWER_CLOCK);
    return [{ room: room - naturalQ, fs: z.fs }, { room: Math.min(room - leastQ, clocksAtLeast), fs: z.fs }];
  }
  return [
    ...sentenceSizes(z, answerForm).map((fs) => ({ room: room - naturalQ, fs })),
    { room: leastChoicesHeight(z, answerForm, inRow, width), fs: answerForm === 'words' ? MIN_SENTENCE : z.fs },
  ];
}

/** What the tray adds to the layout: the heading's text size, the choices' arrangement, sentence size and digit size. */
const choiceKeys = (t, inRow, fs, size) => ({
  headingSize: t.headingPx,
  choicesIn: inRow ? 'row' : 'column',
  sentenceSize: fs,
  ...(size.digits ? { choiceDigitSize: size.digits } : {}),
});

/**
 * The bottom tray: full width, with the question above it, centred on the
 * screen and clear of the close button (`centred`), or centred in the room
 * left of the close button. Null if the question would be too small.
 */
function bottomTray(z, t, questionForm, answerForm, closeSide, centred, arrangements) {
  const { W, H, pad, px, gap } = z;
  const inner = W - 2 * px;
  const headH = headingHeight(t, inner);
  const footH = z.kid + 8;
  // The tray's top padding is the gap; the question keeps a gap above the tray.
  const room = H - 2 * pad - 2 * gap - headH - 2 * t.band - footH; // for the question and the choices
  const space = centred
    ? { x: px + closeSide + gap, w: W - 2 * (px + closeSide + gap) }
    : { x: px, w: W - 2 * px - closeSide - gap };
  const heights = questionHeights(z, questionForm, space.w, centred);
  for (const inRow of arrangements) {
    for (const { room: r, fs } of choiceTries(z, answerForm, inRow, inner, room, heights)) {
      const size = choiceSize(z, answerForm, inRow, inner, r, fs);
      if (!size) continue;
      const footer = { x: px, y: H - pad - footH, w: inner, h: footH };
      const choicesBox = { x: px, y: footer.y - t.band - choicesHeight(z, inRow, size.h), w: inner, h: choicesHeight(z, inRow, size.h) };
      const heading = { x: px, y: choicesBox.y - t.band - headH, w: inner, h: headH };
      const trayBox = { x: 0, y: heading.y - gap, w: W, h: H - heading.y + gap };
      const q = placeQuestion(z, questionForm, { ...space, y: pad, h: trayBox.y - gap - pad }, centred);
      if (!q) continue;
      const choices = placeChoices(z, inRow, choicesBox, size);
      return { tray: 'bottom', ...choiceKeys(t, inRow, fs, size), ...q, trayBox, heading, choices, footer };
    }
  }
  return null;
}

/**
 * The side tray, for short wide screens: the tray on the right at full
 * height, with the heading beside the close button, and the question to its
 * left. A tray too narrow for Done and Another one puts the footer along the
 * bottom of the screen instead, under both. Null if nothing fits.
 */
function sideTray(z, t, questionForm, answerForm, closeSide) {
  const { W, H, pad, px, gap } = z;
  const footH = z.kid + 8;
  const footW = Math.ceil(footerMinWidth(z));
  // The question at its least: a clock at the minimum, or a card with digits as big as the sentence.
  const leastQW = questionForm === 'analog' ? MIN_ANSWER_CLOCK : digitCardWidth(z, z.fs);
  const widest = W - 3 * px - gap - leastQW; // the tray's inner width with the question at its least
  // The heading sits beside the close button in two lines or fewer.
  const headingIn = (lines) => headingWidthIn(t.headingPx, lines) + closeSide + gap;
  // Choices in their preferred arrangement; the other only as a last resort.
  const preferRow = rowFits(z, answerForm, widest);
  for (const inRow of t.compact ? [preferRow, !preferRow] : [preferRow]) {
    const needs = answerForm === 'analog' ? widest : (inRow ? 3 * fullChoiceWidth(z, answerForm, true) + 2 * rowGap(z) : fullChoiceWidth(z, answerForm, false));
    let inner = Math.min(widest, Math.max(headingIn(2), needs));
    const oneLine = inner >= headingIn(1);
    // The heading goes beside the close button, or, in a tray too narrow for
    // it there in two lines, under the close button (8 px below it) across
    // the tray if that takes less height.
    const besideW = inner - closeSide - gap;
    const beside = { y: pad, w: besideW, h: headingHeight(t, besideW), top: Math.max(closeSide, headingHeight(t, besideW)) };
    const under = { y: pad + closeSide + 8, w: inner, h: headingHeight(t, inner), top: closeSide + 8 + headingHeight(t, inner) };
    const head = headingLines(t.headingPx, besideW) <= 2 || beside.top <= under.top ? beside : under;
    const headH = head.top; // from the top padding to the heading's bottom
    const room = H - 2 * pad - headH - 2 * t.band - footH;
    for (const fs of sentenceSizes(z, answerForm)) {
      const size = choiceSize(z, answerForm, inRow, inner, room, fs);
      if (!size) continue;
      // Clocks limited by the height leave the rest of the width to the
      // question, but never so much that the heading needs another line or
      // the footer stops fitting in the tray.
      if (answerForm === 'analog') {
        const headingLeast = head === beside
          ? headingIn(Math.max(oneLine ? 1 : 2, headingLines(t.headingPx, besideW)))
          : headingWidthIn(t.headingPx, headingLines(t.headingPx, inner));
        const least = Math.max(headingLeast, inner >= footW ? footW : 0);
        inner = Math.min(inner, Math.max(least, inRow ? 3 * size.w + 4 * rowGap(z) : size.w));
      }
      const trayX = W - inner - 2 * px;
      const footerInTray = inner >= footW;
      const footer = footerInTray
        ? { x: trayX + px, y: H - pad - footH, w: inner, h: footH }
        : { x: px, y: H - pad - footH, w: W - 2 * px, h: footH };
      const spaceH = (footerInTray ? H - pad : footer.y - gap) - pad;
      const heading = head === beside
        ? { x: trayX + px, y: pad, w: inner - closeSide - gap, h: headH }
        : { x: trayX + px, y: head.y, w: inner, h: head.h };
      const choicesBox = { x: trayX + px, y: pad + headH + t.band, w: inner, h: room };
      const choices = placeChoices(z, inRow, choicesBox, size);
      const space = { x: px, y: pad, w: trayX - gap - px, h: spaceH };
      const q = z.phone && answerForm === 'analog' && !inRow
        ? placeClearOfTags(z, questionForm, space, choices)
        : placeQuestion(z, questionForm, space, false);
      if (!q) continue;
      return { tray: 'side', ...choiceKeys(t, inRow, fs, size), ...q, trayBox: { x: trayX, y: 0, w: W - trayX, h: H }, heading, choices, footer };
    }
  }
  return null;
}

/** Phones have a short side of 360 px or more; anything smaller is too small for the quiz. */
export const SMALLEST_SIDE = 360;

/** Thrown by quizLayout for a window too small for the quiz at all (a short side under 360 px). */
export class QuizWindowTooSmall extends Error {
  constructor(W, H) {
    super(`The quiz needs a short side of ${SMALLEST_SIDE} px or more, not ${W} × ${H}`);
    this.name = 'QuizWindowTooSmall';
  }
}

/** Thrown by quizLayout when one pairing can't be laid out at a size; others may fit. */
export class QuizDoesNotFit extends Error {
  constructor(W, H, questionForm, answerForm) {
    super(`The quiz doesn't fit ${W} × ${H} with a ${questionForm} question and ${answerForm} answers`);
    this.name = 'QuizDoesNotFit';
  }
}

/**
 * Whether a window may be too small for the quiz: a short side under
 * 360 px (below the phones the app supports; quizLayout always fails), or
 * a small squarish window (short side under 468 px, long side under
 * 620 px), where three 128 px clocks (a row 420 px wide, 18 px apart, or a
 * column 432 px tall) and the question, heading and footer may not fit.
 * quizLayout always fails for a short side under 360 px, and the screen
 * then shows "Make the window bigger to play the quiz." It can also throw
 * QuizDoesNotFit for some pairings on narrow phones held upright (such as
 * 360 × 640) and on short wide windows just over 620 px wide (such as
 * 624 × 360), which are not too small: the screen then asks only the
 * pairings that fit (pairingsThatFit in quiz-screen.js).
 */
export function tooSmallForTheQuiz(W, H) {
  return (Math.min(W, H) < 468 && Math.max(W, H) < 620) || Math.min(W, H) < SMALLEST_SIDE;
}

/**
 * The quiz screen's boxes, { x, y, w, h } in CSS pixels:
 *   question: the clock to read, or the card it's on;
 *   close: the close button, top right (64 px, or 48 px on phones);
 *   trayBox: the tray, along the bottom ('bottom') or, on short wide
 *     screens, on the right at full height ('side');
 *   heading: the instruction, then the result;
 *   choices: three, in a 'row' when they fit at full size, or a 'column';
 *   footer: Done and Another one, footerMinWidth
 *     wide or more (along the bottom of the screen when a side tray is
 *     too narrow for it);
 *   hearIt: a words question's Hear it button, beside or below its card
 *     (absent for analog and digital questions).
 * headingSize is the heading's text size (34 px, or 25 px on phones and
 * in the smallest windows), sentenceSize the text size for words choices
 * (16 px or more), and
 * questionDigitSize and choiceDigitSize the digit sizes of a digital
 * question or digital choices (16 px or more; absent otherwise).
 *
 * The plans, in order: a bottom tray with the question centred on the
 * screen; with a card question centred left of the close button (phones);
 * a side tray; and, as a last resort for windows too small for the tablet
 * sizes, the same with the phone's heading, no burst room, and the choices
 * in either arrangement.
 */
export function quizLayout(W, H, questionForm, answerForm) {
  if (Math.min(W, H) < SMALLEST_SIDE) throw new QuizWindowTooSmall(W, H);
  const z = screenSizes(W, H);
  const closeSide = z.phone ? 48 : 64;
  const close = { x: W - z.px - closeSide, y: z.pad, w: closeSide, h: closeSide };
  const card = questionForm !== 'analog';
  // Last of all, the compact plans again with a smaller heading, down to
  // 16 px, for narrow trays where the phone's heading needs too many lines.
  const styles = [trayStyle(z, false), trayStyle(z, true)];
  for (let px = 24; px >= MIN_HEADING; px--) styles.push(trayStyle(z, true, px));
  // All of that with phone rows 24 px apart; then again with the least gap
  // (18 px, ringClear).
  const gaps = z.phone ? [z, { ...z, snugRow: true }] : [z];
  const plans = gaps.flatMap((zz) => {
    const preferred = [rowFits(zz, answerForm, W - 2 * zz.px)];
    const either = [preferred[0], !preferred[0]];
    return styles.flatMap((t) => {
      const arrangements = t.compact ? either : preferred;
      return [
        () => bottomTray(zz, t, questionForm, answerForm, closeSide, true, arrangements),
        () => (card ? bottomTray(zz, t, questionForm, answerForm, closeSide, false, arrangements) : null),
        () => sideTray(zz, t, questionForm, answerForm, closeSide),
      ];
    });
  });
  for (const plan of plans) {
    const fitted = plan();
    if (fitted) return { shape: layoutFor(W, H).shape, close, ...fitted };
  }
  throw new QuizDoesNotFit(W, H, questionForm, answerForm);
}

// --- Where the five stars go (13-badges.feature) -------------------------------

/** Stars are never smaller than this. */
export const MIN_STAR = 18;
const STAR_COUNT = 5;

/** The strip of five stars at a star size: { w, h } lying down ('row') or standing ('column'). */
export function starStrip(size, direction) {
  const gap = Math.round(size * 0.16);
  const pad = Math.round(size * 0.18);
  const long = STAR_COUNT * size + (STAR_COUNT - 1) * gap + 2 * pad;
  const short = size + 2 * pad;
  return direction === 'row' ? { w: long, h: short } : { w: short, h: long };
}

/**
 * The strip of stars on a finished quiz layout: { x, y, w, h, size,
 * direction }, in the clear spot nearest the top left corner that holds the
 * biggest stars. The layout itself never changes for it. The strip keeps
 * clear of the question, Hear it, Close, the heading, the choices, their
 * tags and the footer, before and after the answer. It isn't a button, so it
 * may sit in the margins (EDGE from the screen's edge), and it has its own
 * background, so it may lie across the tray's edge. A row is preferred: a
 * column is used only where it lets the stars be a quarter bigger. Null if
 * nothing is clear.
 */
export function starSpot(l, W, H, answerForm) {
  const EDGE = 4;
  const STEP = 3;
  const z = screenSizes(W, H);
  const clear = z.phone ? 3 : 8;
  const taken = [l.question, l.hearIt, l.close, l.heading, l.footer, ...l.choices, ...tagPlaces(l, z, answerForm)].filter(Boolean);
  const biggest = Math.round(Math.min(46, Math.max(26, 48 * z.S)));

  const spotFor = (size, direction) => {
    const { w, h } = starStrip(size, direction);
    let best = null;
    for (let y = EDGE; y + h <= H - EDGE; y += STEP) {
      for (let x = EDGE; x + w <= W - EDGE; x += STEP) {
        // Nearest the margins' top left corner, so it lines up with the rest where it can.
        const far = Math.abs(x - z.px) + Math.abs(y - z.pad);
        if (best && far >= best.far) continue;
        const box = { x: x - clear, y: y - clear, w: w + 2 * clear, h: h + 2 * clear };
        if (!taken.some((t) => meets(box, t))) best = { x, y, w, h, size, direction, far };
      }
    }
    if (!best) return null;
    const { far, ...spot } = best;
    return spot;
  };
  const biggestSpot = (direction, from) => {
    for (let size = from; size >= MIN_STAR; size -= size > 30 ? 2 : 1) {
      const spot = spotFor(size, direction);
      if (spot) return spot;
    }
    return null;
  };
  const row = biggestSpot('row', biggest);
  if (row?.size === biggest) return row;
  const column = biggestSpot('column', biggest);
  return column && (!row || column.size >= row.size * 1.25) ? column : row;
}
