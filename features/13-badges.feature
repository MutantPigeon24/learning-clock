Feature: Badges
  As a child who plays the quiz
  I want to win surprise badges and keep them in a book
  So that I look forward to the next question

  # Five right answers win a prize: one random badge. A wrong answer never
  # takes a star away. Badges belong to themes (Candy Land, Unicorns and
  # Seaside), and a prize can come from any of them.
  # The collection is kept on the device.

  Rule: Five right answers win a prize

    Scenario Outline: Counting stars
      Given the child has <stars> stars
      When the child gives a <answer> answer
      Then the child has <after> stars
      And a prize is <prize>

      Examples:
        | stars | answer | after | prize       |
        | 0     | right  | 1     | not waiting |
        | 0     | wrong  | 0     | not waiting |
        | 3     | right  | 4     | not waiting |
        | 4     | wrong  | 4     | not waiting |
        | 4     | right  | 5     | waiting     |
        | 5     | right  | 5     | waiting     |

    Scenario: Stars are kept
      Given the child has 3 stars
      When the app is closed and opened again
      Then the child still has 3 stars

    Scenario: A prize that is waiting is never lost
      Given the child has 5 stars and has not opened the present
      When the app is closed and opened again
      And the child starts a quiz
      Then the present is waiting

    Scenario: Opening the present
      Given a prize is waiting
      When the child opens the present
      Then one badge is added to the collection
      And the stars start again from 0

  Rule: Some badges are rarer than others

    Scenario Outline: Rarities
      Then each theme has <count> <rarity> badges
      And <chance> in 100 prizes are <rarity>

      Examples:
        | rarity     | count | chance |
        | common     | 6     | 60     |
        | rare       | 3     | 25     |
        | super rare | 2     | 12     |
        | legendary  | 1     | 3      |

    Scenario Outline: Themes
      Then the <theme> theme has 12 badges
      And its rarest badge is <legendary>

      Examples:
        | theme      | legendary         |
        | Candy Land | Castle Sweetheart |
        | Unicorns   | Aurora            |
        | Seaside    | Wanda Whale       |

    Scenario: A new theme arrives
      Given the child has badges and stars from before the theme was added
      When the app is opened with the new theme
      Then the child still has every badge and star
      And the next prize can come from the new theme

    Scenario: Not too many repeats
      Given the last two prizes were badges the child already had
      When the child wins another prize
      Then it is a badge the child does not have yet, unless every badge is found

    Scenario Outline: Rarer badges have more to see
      Given a <rarity> badge is shown big
      Then it has <effect>

      Examples:
        | rarity     | effect  |
        | common     | none    |
        | rare       | glitter |
        | super rare | holo    |
        | legendary  | rainbow |

  Rule: Every badge has a name and a story

    Scenario: Name and story
      Then every badge has its own name, a story of 25 words or fewer, and its own picture

  Rule: Winning is exciting

    Scenario: The reveal
      Given a prize is waiting
      Then the child sees a wrapped present
      When the child taps it three times
      Then each tap shakes it more, with a higher sound and more light
      And after the third tap it bursts open and a silhouette rises
      And the silhouette fills with colour, with a fanfare for its rarity
      And the badge's name is spoken when a voice exists

    Scenario: Less motion
      Given the device asks for less motion
      Then the present and the badge glow and fade, and nothing shakes, spins or flies

  Rule: The badge book shows the collection

    Scenario: A page for each theme
      Given the child opens the badge book
      Then each theme has a page that says how many of its badges are found
      And each found badge shows its picture, its name and how many the child has
      And each badge still to find shows its silhouette and "???"

    Scenario: Looking at a badge
      When the child taps a found badge
      Then it shows big, with its name, rarity, story, count and "Hear it"
      When the child taps a badge still to find
      Then its silhouette shows big, and its name and story stay secret

    Scenario: Resetting the settings
      When a grown-up resets the settings to their defaults
      Then the stars and the badges stay
