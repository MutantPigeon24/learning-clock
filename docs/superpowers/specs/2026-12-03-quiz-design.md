# Quiz: design

Status: approved by the owner (3 Dec 2026), with the screen chosen from mockups after three review rounds (see "The chosen screen"). Branch `quiz-design`.

## Why

The child (about 7) can already see the time shown three ways at once: the analog clock, the digital clocks and the sentence. The quiz lets them practise reading one form and finding the same time in another. They choose to start it, and a right answer is celebrated. It is for the child's learning and fun, not a test for grown-ups. Stickers for right answers come next, as a separate piece of work; this design leaves room for them but does not build them.

## What one quiz is

1. **The child opts in.** A quiz button on the clock screen starts a quiz. A quiz never starts by itself.
2. **One quiz is one question.** The question shows a time in one form (analog clock, digital clock or sentence). Three answer choices show times in a different form. Exactly one choice is right.
3. **A wrong answer ends the quiz.** The other choices fade (the tapped one included) and the right choice is highlighted. Nothing is taken away, and there is no buzzer, red cross or "Wrong!".
4. **A right answer ends the quiz with a celebration.** A short jingle plays and a cheerful burst moves on screen. Then the quiz is over.
5. **Another quiz.** Pressing the quiz button again starts a new question. It is never the same as the one before.

## Goals

- All six pairings, with multiple-choice answers: analog → digital, analog → words, digital → analog, digital → words, words → analog, words → digital.
- Times on the **5-minute marks only** (the owner's choice: what the minutes ring shows). Hours 1–12, AM and PM.
- Wrong choices copy real mistakes children make, not random times.
- The celebration works with the sound off, and with less motion turned on.
- It works on every screen the clock does (wide, tall and in between) and fully offline.

## Non-goals (for now)

- Stickers and the sticker book. They're next, and the right-answer moment is where a sticker will be given.
- Any record of quizzes, scores or history. The owner may add this later; listed under "Possible later additions".
- Times off the 5-minute marks. The owner will iterate once this works.
- Setting the hands to answer (drag-to-answer). It's a later quiz type, and `set-clock.js` already has the dragging.
- The 24-hour clock in quizzes, timed questions, levels and a quiz sound setting.

## Anti-goals (a failure even if it works)

- It feels like a punishment: harsh sounds, red, crosses, scolding words, or anything taken away.
- A quiz appears without the child asking for it.
- A wrong choice can be ruled out without reading the clock. Examples: it isn't on a 5-minute mark, it differs only by AM/PM (an analog clock can't show which), or it is a duplicate.
- The clock screen breaks or changes behaviour. The quiz leaves the clock's set or real time untouched.
- Anything needs the network or a download.

## Constraints (from the project)

- Plain HTML/CSS/JS ES modules, no build step, no dependencies. Tests use `node --test`, and the logic is tested in Node.
- Requirements go in BDD first: a new `features/12-quiz.feature`, with tests reading its `Examples` tables through `test/support/gherkin-examples.js`.
- Every new file the app loads goes in `FILES` in `sw.js`, then run `npm run stamp`.
- Kids' UI rules already in use: touch targets 64 px for child buttons (48 px minimum anywhere), text on solid cards, contrast of 4.5:1 or better in all six looks, nothing scrolls on the main screens, no text under 16 px, and pressed states. Colour is never the only clue.
- The grown-up settings apply: **wording style** (past or quarter) for the sentences, and **hour and minute helpers** (colours and the minutes ring on or off) on every clock, digit and sentence in the quiz.
- Branch per change, PR, owner squash-merges. Keep `HANDOFF.md` and `features/README.md` current in the same PR.

## Approaches considered

1. **A quiz screen of its own (chosen by the owner).** The quiz button opens a full screen over the clock screen, with the time-of-day scene still behind it and its own wide, tall and in-between layouts. Every pairing gets room, including three answer clocks. The clock screen is untouched, and the sticker book and calendar can open the same way later.
2. **Turn the clock screen into the question.** It needs little new layout, but "→ analog" questions need three clock faces where there is room for one, and quiz rules would mix into the working screen.
3. **A small pop-up card like the look picker.** It's the quickest, but the clocks would be small (worst on phones), and it would feel like a settings box, not a game.

## How it works

### Quiz logic: `src/quiz.js` (no DOM, tested in Node)

- **Forms:** `analog`, `digital`, `words`. **Pairings:** the six ordered pairs of different forms.
- **Picking a quiz:** `newQuiz({ previous, wording, random, pairings })` picks a pairing and a time: hour 0–23 and minute a multiple of 5. Both are picked at random, with `random` passed in (like `grown-up-check.js`) so tests are repeatable. `pairings` (all six by default) are the ones the window has room for (`pairingsThatFit` in `quiz-screen.js`), and `wording` is the grown-up's wording style for the wrong choices. The new quiz never has the same time as `previous`, and never the same pairing unless it is the only one that fits. The previous quiz is kept in memory only, not stored.
- **Wrong choices (distractors).** They're built from the right time, in order of preference, keeping the first two that are valid:
  1. **Hands swapped:** reading the hour hand as the minutes and the minute hand as the hour. 2:45 gives 9:10. On the 5-minute grid: the new hour is the number the minute hand points to, and the new minutes are 5 × the hour hand's number.
  2. **Next or last hour:** from 30 minutes on, the hour hand is nearer the next number, so 8:55 gives 9:55. Before 30, 9:05 gives 8:05.
  3. **Minutes mirrored:** reading the ring the wrong way round, M → 60 − M. 9:15 gives 9:45.
  4. **Fallback:** a random 5-minute time.

  A distractor is **valid** when it is on a 5-minute mark, has the **same AM/PM as the right answer** (worked out on the 12-hour dial, so 11:45 AM's "next hour" is 12:45 AM, not PM), differs from the right answer and the other distractor, and **looks different in the answer form**. Two times that give the same sentence or the same digits count as the same.

  **When the answers are words**, a distractor must also have the **same part of the day** as the right answer ("in the morning", "at night"…). Otherwise the scene behind the question, or the words alone, would rule it out without reading the clock. Examples: 7:05 AM's hands-swapped 1:35 AM is "at night", so it is skipped. 11:45 AM's next hour, 12:45 AM, is skipped too. When the mistake rules give too few valid choices, the fallback picks a random 5-minute time in the same part of the day. *(Builder's call, from the anti-goal; it means more word quizzes use the fallback.)* For the "quarter, half, to" wording, the hour mistake still follows the hour hand, as above, rather than the words. That style is off by default, and the child hasn't learnt fractions. *(Builder's call.)*
  **When the answers are clocks**, a distractor whose hands nearly overlap (the hour and minute hands within 15°, such as 8:45) is skipped, because one hand hides the other. 7:45's "next hour" (8:45) is skipped, so its choices are 9:35 and 7:15. For the same reason, `newQuiz` never picks a time whose hands nearly overlap when the question or the answers are clocks. *(Builder's call, from the mockup review.)*
- **Choices:** the right answer and two distractors, in a random order.
- **Answering:** `answerQuiz(quiz, index)` gives the quiz back with `chosen: index` and `right: true|false` set (`rightIndex` is on the quiz from the start). A quiz takes one answer; after that it's over, and answering again gives it back unchanged.
- **What each form shows** comes from the existing helpers. Analog uses `handAngles`. Digital uses `twelveHourClock`: 12-hour with AM or PM written after it, as on the clock screen. Words uses `sentenceParts` with the grown-up's wording style. The colours come from `partColours`, so the quiz looks like the clock screen.

### The chosen screen

The screen was drawn as mockups and reviewed in three rounds by five design reviewers (impeccable, taste-skill, ui-ux-pro-max, kids-app-ui-design, and an accessibility review with web-design-guidelines):
- **Round 1:** three layouts, A, B and C.
- **Round 2:** two blends of them, D and E.
- **Round 3:** D refined.

All five reviewers picked **D, choices on a tray**, over A, B, C and E. The mockups are made by `design/quiz-mockups/generate.mjs`. Their rules are below.

### The quiz screen

- **Opening:** a new quiz button on the clock screen's bottom row, next to the look button. It opens a full-screen native `<dialog>` (`showModal`), using `src/panel.js` for focus, Escape and returning focus to the button. An Escape or a close button mid-question just closes, with no penalty.
- **The quiz button:**
  - a clock with a filled "?" badge in the look's accent colour, the badge big enough to see (about 30 px across on a tablet);
  - white, with a 3 px ring in the look's control colour, like the other bottom-row buttons, so it never looks pressed or disabled;
  - the word "Quiz" next to it where the row has room (tablets), a picture alone on phones;
  - its accessible name is "Quiz".
- **Room for stickers:** no empty slot is drawn in the bottom row, because reviewers read a gap as a mistake. Instead, "Hear it" (which stretches) gives up the room when the sticker-book button comes. The browser check adds a stand-in 64 px button to prove the row still fits at every size. The right-answer state keeps an invisible spot for the won sticker. *(Changed from the first design after the review.)*
- **Behind it:** the time-of-day scene for the **question's** time, in the child's look, so the picture agrees with the words. When the quiz closes, the scene goes back to the clock's time.
- **Layout (D, choices on a tray):**
  - **The question** sits at the top, straight on the scene like the clock screen. An analog question is a bare clock; a digital or words question is on a flat card.
  - **The close button** ("Close quiz") sits in the top right corner. It is 64 px on tablets and 48 px on phones, and the question clock stays clear of it.
  - **One tray** comes up from the bottom and holds everything you tap or read after the question:
    - the heading;
    - the three choices;
    - Done and Another one.
  - **The tray in every look:** it has a visible top edge, and is a shade lighter than the cards in dark looks.
  - **The choices** sit in a row of three where three fit at full size (tablets, wide screens), and otherwise in a column of three (phones held upright). They are never 2 + 1. Answer clocks are as big as fit: about 320 px on a 1280 × 800 tablet, and never under 128 px.
  - **On phones** the cards sit 24 px in from the edges (clear of the back gesture) and 24 px apart. Where a row of three can't fit 24 px apart (such as a short wide phone, 640 × 360), they are 18 px apart, the least at which the ring of "This one" and the dashed frame of "You picked" stay clear of each other. A digital or words card is never narrower than its "This one" or "You picked" tag needs (the tag never wraps or shrinks); where a row of such cards would be, the choices go in a column, or that pairing isn't asked on that screen.
  - **Done and Another one** are centred under the choices. Their room is kept while asking, so nothing moves when the quiz ends.
  - The layout is checked at the same sizes as the clock screen.
- **The heading** is one line of text above the choices. It shows the instruction while asking, then the result in the same place:
  - The instructions are text only, with no speaker (the owner's choice): "Which clock shows this time?", "Which one shows this time?" (digital answers; the owner chose to avoid the word "digital") and "Which words say this time?".
  - It is centred on every screen, 34 px on tablets and 25 px on phones.
- **Analog clocks in the quiz** use a **read-only** version of `clockFaceMarkup()`: no grips, no focus rings, no slider role, nothing draggable. The painting code is shared with the clock screen, moved out of `app.js` into a function both use.
  - The hands are drawn exactly as on the clock screen: the numbers, then the hour hand, then the long minute hand on top. The minute hand covers the number it points at, and the minutes ring still shows the minutes (the owner's choice).
  - Ring numbers stay 16 px or more (`ringFontSize`).
- **Words question:** gets the same "Hear it" button as the clock screen, for the question only. Answer sentences have no speaker, because reading them is the skill.
- **Things you tap are raised; things you read are flat.** Choices have the look's card style, a shadow, and an edge of 3:1 or more against the tray where the look's own card border is weaker. Unicorn's rainbow border and Hero's comic border are kept. The question card, heading and tray are flat.

### After the answer

Nothing grows, shrinks or moves after the answer, in either motion setting. The state shows in fill, ring, tags and words, so colour is never the only clue.
- **Right:**
  - **The chosen card** gets a fill (below), a ring in the look's control colour with a small gap, and a tick badge inside its top-right corner. A tick only ever means "you got it".
  - **The fill** is stronger than the look's soft colour, as strong as it can be while every hour, minute and plain text colour on it keeps 4.5:1. It aims for 1.35:1 against the tray, or 1.8:1 in dark looks.
  - **The heading** says "Hooray! You got it!" with the look's picture on each side.
  - **The burst** shows about 11 pieces, the look's own picture (`MOTIFS`) plus a few yellow sparkles:
    - They spring from the chosen card into the room kept above and below the row (tablets), and into the card's own empty sides.
    - They never cover text or another card, and stay at least 12 px clear of them.
    - It lasts about 1.5 s.
  - **With less motion** nothing flies. The card glows instead, and still pictures sit beside the heading.
  - The jingle plays.
- **Wrong:**
  - The heading says "This is the one." (the owner's choice).
  - **The right card** gets the ring and a "This one" tag with a down arrow, and no tick.
  - **The child's own pick** gets a dashed frame and a "You picked" tag, never red or a cross.
  - **Tag positions:** on tablets the tags sit on the card's top edge. On phones they sit inside the card's top-left corner, so they never meet the card above. The text on phone cards sits a little low in every state to leave them room.
- **Faded** (every choice that isn't highlighted):
  - The card goes flat: no shadow, a thin edge, and a card a shade darker.
  - Its hour and minute colours keep their hue, lightened only as far as 4.6:1 allows, so the times can still be compared.
- **Then:** Done (back to the clock screen) and **Another one** appear in the room kept for them. Another one has the quiz button's picture and starts a new quiz straight away. Nothing closes by itself, so the child has time to look.

### Screen readers and keyboards

- The quiz is a dialog named by its heading (`aria-labelledby`), and the clock screen behind it is inert. Focus goes to the heading when the quiz opens, and back to the Quiz button when it closes.
- **The result line:** a visually hidden `role="status"` line is in the page, empty, from the moment the quiz opens, and is filled on the answer. That way, screen readers announce it reliably:
  - "You picked 4:15 PM. This is the one: 3:20 PM."
  - "Hooray! 3:20 PM is right."
- **Choices** are buttons named by their time, with AM or PM ("Clock showing 7:45 PM", "7:45 PM", or the sentence). After the answer they get `aria-disabled="true"`, so focus stays put, and focus moves to Done.
- **The question clock** is named "The clock to read", so its name doesn't give the answer away.
- **The dashed "You picked" frame** is drawn as its own box, so the focus outline stays free for keyboard focus.

### The jingle: `src/jingle.js`

- It's made in the app with the Web Audio API (oscillators and a gain envelope): about 1.5–2 s, rising, bright and soft. It uses no sound file, so it's offline with no licence. The audio context is created or resumed on the answer tap, so autoplay rules allow it.
- After the jingle, if a voice is installed (`pickVoice` in `read-aloud.js`), it says "Hooray!" at the grown-up's talking speed. With no voice, the jingle alone plays.
- The note sequence and timing are plain data and can be tested. Real sound is checked by ear.

## Requirements and tests

- New `features/12-quiz.feature`: rules for opting in, one question per quiz, the six pairings, 5-minute times, the distractor rules (with `Examples` tables: right time → hands swapped, next or last hour, mirrored), same AM/PM, no duplicates, never the same quiz twice in a row, wrong-answer and right-answer endings, Done and Another one, and the settings it follows.
- `test/12-quiz.test.js` reads those tables. It also checks, over many seeded random quizzes, that every quiz has three different valid choices with exactly one right.
- `features/README.md`: add `12` to the index, and add "a record of quizzes" and "stickers" to the later additions (stickers will get their own feature file next). `HANDOFF.md`: describe what's built.

## Design and checking

- The screen's design was reviewed as mockups (above). When it is built, polish it and check it with the design skills the owner named: **impeccable** (design, then critique and polish), **ui-ux-pro-max**, and taste-skill used lightly (it's written for company websites). Also use the project's own **kids-app-ui-design**, **web-design-guidelines** and **design:accessibility-review**.
- Check in the browser at the same screen sizes as the clock screen (at least 1280 × 800, 800 × 1280, 412 × 915, 915 × 412, 1000 × 900 and 470 × 470), in all six looks, with the helpers on and off. Nothing overflows, every target is 64 px, every clock is readable, the ring numbers are 16 px or more, and less motion works.

## Left to the builder

- The exact sizes at each screen size, within the rules above (the mockups show 1280 × 800 and 412 × 915), and the burst's motion path and timing.
- The jingle's exact notes.
- How `newQuiz` weights the six pairings: equal by default.
