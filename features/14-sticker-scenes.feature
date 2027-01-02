Feature: Sticker scenes
  As a child who has won badges
  I want to stick them in pictures I make
  So that every badge is fun to have, even one I already had

  # The badge book has a "Sticker scenes" button. It opens an album of the
  # pictures made so far. A picture is a scene with stickers on it, and a
  # sticker is a badge the child has won. Everyone on the device shares the
  # album, as they share the badge book.

  Rule: The child picks a scene

    Scenario Outline: Scenes
      Given the child starts a new picture
      Then "<scene>" is one of the scenes to pick

      Examples:
        | scene          |
        | Beach          |
        | Under the sea  |
        | Sweet town     |
        | Unicorn meadow |
        | Night sky      |
        | Snowy hills    |

    Scenario: No badges yet
      Given the child has no badges
      When the child opens the sticker scenes
      Then a message says to win a badge in the quiz first

  Rule: A badge can be used as many times as it was won

    Scenario Outline: Stickers left
      Given the child has won Clicky Crab <won> times
      And the picture has <used> Clicky Crabs
      Then the tray has <left> Clicky Crabs left
      And another one <can> be added

      Examples:
        | won | used | left | can    |
        | 0   | 0    | 0    | cannot |
        | 1   | 0    | 1    | can    |
        | 1   | 1    | 0    | cannot |
        | 3   | 2    | 1    | can    |
        | 3   | 3    | 0    | cannot |

    Scenario: Each picture has all the stickers
      Given the child has won Clicky Crab once and used it in a picture
      When the child starts another picture
      Then the tray has 1 Clicky Crab left
      And the badge book still shows Clicky Crab

  Rule: Stickers can be added, moved, turned, resized and taken off

    Scenario: Adding
      When the child taps a badge in the tray
      Then it is stuck near the middle of the scene, not exactly on top of another
      When the child drags a badge from the tray into the scene
      Then it is stuck where the finger let go

    Scenario Outline: Moving stays in the scene
      Given a sticker in the middle of the scene, which is 1200 wide and 900 high
      When it is moved by <right> and <down>
      Then its middle is at <x>, <y>

      Examples:
        | right | down  | x    | y   |
        | 100   | -50   | 700  | 400 |
        | 5000  | 0     | 1200 | 450 |
        | -5000 | 5000  | 0    | 900 |

    Scenario Outline: Two fingers turn and resize
      Given a sticker at its usual size
      When two fingers go from <apart> to <apart after> apart and turn by <turn> degrees
      Then it is <size> times its usual size, turned by <turned> degrees

      Examples:
        | apart | apart after | turn | size | turned |
        | 200   | 300         | 0    | 1.5  | 0      |
        | 200   | 200         | 90   | 1    | 90     |
        | 200   | 100         | -45  | 0.5  | 315    |
        | 200   | 20          | 0    | 0.5  | 0      |
        | 200   | 900         | 0    | 2    | 0      |

    # Half to twice its usual size: never too small to grab, never the whole scene.

    Scenario: The corner handle does the same with one finger
      Given a sticker is chosen
      When the child drags its corner handle round it and outwards
      Then it turns and grows with the finger

    Scenario: The touched sticker comes to the front
      Given two stickers overlap
      When the child touches the one behind
      Then it is in front

    Scenario: Taking a sticker off
      Given a sticker is chosen
      When the child taps its bin, or drags it back to the tray
      Then it is gone from the scene, and the tray has one more left

    Scenario: Undo
      Given the child has added, moved or taken off a sticker
      When the child taps Undo
      Then the picture is as it was before that

    Scenario Outline: With a keyboard
      Given a chosen sticker in the middle of the scene
      When the key <key> is pressed
      Then it <does>

      Examples:
        | key        | does              |
        | ArrowLeft  | moves by -20, 0   |
        | ArrowRight | moves by 20, 0    |
        | ArrowUp    | moves by 0, -20   |
        | ArrowDown  | moves by 0, 20    |
        | +          | gets bigger       |
        | -          | gets smaller      |
        | .          | turns by 15       |
        | ,          | turns by -15      |
        | Delete     | comes off         |

  Rule: Pictures are kept

    Scenario: Kept by itself
      Given a picture with stickers
      When the app is closed and opened again
      Then the album still has the picture, exactly as it was

    Scenario: An empty new picture isn't kept
      When the child picks a scene and goes back without adding a sticker
      Then the album has no new picture

    Scenario: A full album
      Given the album has 12 pictures
      Then no new picture can be started
      And a message says to throw one away first

    Scenario: Throwing a picture away
      When the child taps a picture's bin
      Then the app asks first
      And "Keep it" is the easy choice

    Scenario: The same picture however the device is held
      Given a picture with stickers
      When the tablet is turned
      Then every sticker is at the same place in the scene

    Scenario: Resetting the settings
      When a grown-up resets the settings to their defaults
      Then the pictures stay
