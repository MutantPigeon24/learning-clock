// What the quiz screen shows, worked out from the quiz and the settings. No
// DOM here, so it can be tested in Node (12-quiz.feature).

import { handAngles, scene, sentenceParts, twelveHourClock } from './time.js';
import { partColours } from './colours.js';

const INSTRUCTIONS = {
  analog: 'Which clock shows this time?',
  digital: 'Which one shows this time?',
  words: 'Which words say this time?',
};

const time12 = ({ hours, minutes }) => {
  const t = twelveHourClock(hours, minutes);
  return `${t.display} ${t.period}`;
};

/**
 * Everything the quiz screen shows.
 * quiz: from quiz.js. look/pair/helpers/wording: the settings, as for clockView.
 */
export function quizView(quiz, { look = 'sky', pair = 'theme', helpers = true, wording = 'past' } = {}) {
  const colours = partColours(look, pair, helpers);
  const wordColour = helpers ? { hour: colours.hourWords, minute: colours.minuteWords, plain: null } : {};

  const shown = (form, { hours, minutes }, isQuestion) => {
    const label = time12({ hours, minutes });
    if (form === 'analog') {
      return { form, angles: handAngles(hours, minutes), label: isQuestion ? 'The clock to read' : `Clock showing ${label}` };
    }
    if (form === 'digital') {
      const t = twelveHourClock(hours, minutes);
      return { form, hourDigits: t.hourDigits, minuteDigits: t.minuteDigits, period: t.period, label };
    }
    const parts = sentenceParts(hours, minutes, { style: wording });
    return {
      form,
      sentence: parts.map((p) => ({ text: p.text, colour: wordColour[p.kind] ?? null })),
      label: parts.map((p) => p.text).join(''),
    };
  };

  const answered = quiz.chosen !== null;
  const stateOf = (i) => {
    if (!answered) return 'waiting';
    if (quiz.right) return i === quiz.chosen ? 'won' : 'faded';
    if (i === quiz.rightIndex) return 'answer';
    return i === quiz.chosen ? 'picked' : 'faded';
  };

  let result = null;
  if (answered) {
    const right = time12(quiz.time);
    result = quiz.right
      ? { right: true, message: 'Hooray! You got it!', status: `Hooray! ${right} is right.` }
      : { right: false, message: 'This is the one.', status: `You picked ${time12(quiz.choices[quiz.chosen])}. This is the one: ${right}.` };
  }

  return {
    instruction: INSTRUCTIONS[quiz.pairing.answer],
    question: shown(quiz.pairing.question, quiz.time, true),
    choices: quiz.choices.map((c, i) => ({ ...shown(quiz.pairing.answer, c, false), state: stateOf(i) })),
    result,
    scene: scene(quiz.time.hours, quiz.time.minutes),
    colours,
  };
}
