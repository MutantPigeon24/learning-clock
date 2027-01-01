Feature: Quiz
  As a child who is learning to read the time
  I want to start a quick question when I feel like it
  So that I can check what I have learnt and feel proud when I get it right

  # The child starts the quiz. Nothing starts one by itself.
  # A quiz is one question with three choices. When it is over, the child
  # picks "Done" or "Another one".
  # Times are on 5-minute marks. Every wrong choice is on a 5-minute mark too.
  # The wrong choices are real mistakes a child makes. Only when those give
  # too few fair choices does a random fair time fill the gap.
  # There is no red, no cross and no buzzer: a wrong answer is shown kindly.

  Rule: The child starts the quiz

    Scenario: The quiz button starts a quiz
      Given the clock screen is showing
      When the child taps the quiz button
      Then a quiz opens with one question

    Scenario: Nothing starts a quiz by itself
      Given the clock screen is showing
      When time passes and the child does not tap the quiz button
      Then no quiz opens

  Rule: A quiz is one question with three choices

    Scenario: Three choices and one right answer
      Given a quiz is open
      Then there are three choices
      And exactly one choice is right

  Rule: The question and the answers come in six pairings

    # On narrow phones held upright (such as 360 × 640), a column of three
    # clocks beside the question may not fit the window, so the quiz asks
    # only the pairings that fit it there.
    Scenario Outline: Pairing a question with its answers
      Given a quiz is made
      Then a question shown as <question> is answered with <answers>

      Examples:
        | question | answers |
        | analog   | digital |
        | analog   | words   |
        | digital  | analog  |
        | digital  | words   |
        | words    | analog  |
        | words    | digital |

    Scenario: Only 5-minute times
      Given a quiz is made
      Then the right time and every wrong choice are on a 5-minute mark

  Rule: Wrong choices are real mistakes

    # Each mistake gives a time on the 12-hour dial, kept in the right
    # answer's half of the day (AM or PM). A mistake that gives the same time
    # as the right answer is left out.
    #
    # Hands the wrong way round: the child reads the hour hand as the minutes
    # and the minute hand as the hour. The new hour is the minute number
    # divided by 5 (0 is 12) and the new minutes are 5 times the old hour.
    #
    # The hour the hand is nearest: the child reads the hour from where the
    # hour hand has got to. From 30 minutes on they say the next hour, and
    # before that the last one. 12 and 1 wrap round.
    #
    # Minutes the wrong way round: the child counts the minutes from the
    # wrong side of the clock, so 15 becomes 45.

    Scenario Outline: Getting the hands the wrong way round
      Given the right time is <time>
      Then the hands-swapped choice is <mistake>

      Examples:
        | time  | mistake |
        | 14:45 | 21:10   |
        | 09:15 | 03:45   |
        | 08:55 | 11:40   |
        | 03:00 | 00:15   |
        | 05:25 | -       |
        | 12:00 | -       |

    Scenario Outline: Reading the hour the hand is nearest
      Given the right time is <time>
      Then the next-or-last-hour choice is <mistake>

      Examples:
        | time  | mistake |
        | 08:55 | 09:55   |
        | 09:30 | 10:30   |
        | 09:05 | 08:05   |
        | 11:45 | 00:45   |
        | 12:10 | 23:10   |
        | 01:05 | 00:05   |

    Scenario Outline: Reading the minutes the wrong way round
      Given the right time is <time>
      Then the mirrored-minutes choice is <mistake>

      Examples:
        | time  | mistake |
        | 09:15 | 09:45   |
        | 16:40 | 16:20   |
        | 09:00 | -       |
        | 09:30 | -       |

    # The mistakes are tried in order (hands swapped, next or last hour,
    # mirrored minutes), the first two fair ones are kept, and a random fair
    # time fills any gap. In the last row, 19:45's next hour (20:45) is
    # skipped because its hands are 7.5 degrees apart.
    Scenario Outline: Picking the two wrong choices
      Given the right time is <time>
      And the answers are shown as <answer>
      Then the wrong choices are <offered>

      Examples:
        | time  | answer  | offered      |
        | 07:05 | words   | 06:05, 07:55 |
        | 07:05 | digital | 01:35, 06:05 |
        | 11:45 | words   | 09:55, 11:15 |
        | 11:45 | digital | 09:55, 00:45 |
        | 19:45 | analog  | 21:35, 19:15 |

    Scenario: Wrong choices keep the right answer's AM or PM
      Given a quiz is made
      Then every wrong choice is in the same half of the day as the right one

    Scenario: Word answers keep the part of the day
      Given a quiz whose answers are words
      Then every wrong choice is in the same part of the day as the right one

    Scenario: No clock with hands that hide each other
      Given a quiz whose question or answers are clocks
      Then no clock shown has its hour and minute hands within 15 degrees of each other

    Scenario: No two choices look the same
      Given a quiz is made
      Then no two choices show the same time or read the same

    Scenario: Never the same quiz twice in a row
      Given a quiz has just been answered
      When the child taps "Another one"
      Then the new quiz is not the same as the last one

  Rule: The instruction says what to do

    Scenario Outline: Telling the child what to do
      Given a quiz whose answers are <answer>
      Then the instruction says "<instruction>"

      Examples:
        | answer  | instruction                      |
        | analog  | Which clock shows this time?     |
        | digital | Which one shows this time?       |
        | words   | Which words say this time?       |

  Rule: A wrong answer is shown kindly

    Scenario: Picking a wrong choice
      Given a quiz is open
      When the child picks a wrong choice
      Then the right choice gets a ring and a "This one" tag with no tick
      And the child's pick gets a "You picked" tag
      And the other choice fades
      And the result says "This is the one."
      And half a star quietly goes, if the child has any (13-badges.feature)
      And the quiz is over

  Rule: A right answer is celebrated

    Scenario: Picking the right choice
      Given a quiz is open
      When the child picks the right choice
      Then the choice gets a fill, a ring and a tick
      And the jingle plays
      And a burst of colour shows, or a glow when the device asks for less motion
      And the result says "Hooray! You got it!"
      And "Hooray!" is spoken when a voice exists
      And the quiz is over

  Rule: Nothing moves after the answer

    Scenario: The choices stay still
      Given a quiz has been answered
      Then no choice grows, shrinks or moves
      And a second tap on any choice changes nothing

  Rule: When the quiz is over the child chooses what next

    Scenario: Done and Another one
      Given a quiz has been answered
      Then the buttons "Done" and "Another one" appear in room kept for them
      When the child taps "Done"
      Then the quiz closes and the clock screen is as it was
      When the child taps "Another one"
      Then a new quiz opens

  Rule: The quiz follows the grown-up's settings

    Scenario: Wording style
      Given the wording style is set to "past" or "quarter"
      Then the sentences in a quiz use that style

    Scenario: Helpers
      Given the hour and minute helpers are on or off
      Then the colours and the minutes ring in a quiz follow them
      And the three choices still look different from each other

  Rule: Right answers lead to prizes

    Scenario: The stars so far
      Given the quiz is open
      Then the stars the child has show in clear room, away from the question and the answers
      # What the stars win is in 13-badges.feature.
