# Seaside: a third set of badges

Approved by the owner on 1 Jan 2027.

## Why

The children's first two pages of the badge book are filling up. A third theme keeps the next present worth opening, so they keep asking for "Another one" in the quiz.

## What it is

- **A third badge theme, Seaside** (beach and ocean), next to Candy Land and Unicorns: 12 badges, with the same rarities and chances as the others.

  | Rarity | Badges |
  |---|---|
  | Common | Clicky Crab, Stella Starfish, Sandy Bucket, Bo Beach Ball, Finn Clownfish, Gully Seagull |
  | Rare | Tilly Turtle, Otto Octopus, Coral Seahorse |
  | Super rare | Glowy Jelly, Captain Chomp |
  | Legendary | Wanda Whale |

- **Won the same way:** five stars, then a present. All three themes are mixed, so about one prize in three is Seaside.
- **A third tab in the badge book**, with a sea-coloured page.

## Constraints

- Badges and stars the children already have stay as they are.
- Offline, no dependencies, no build step. Every picture is stored by `sw.js`.
- Three tabs must fit wherever the book opens, phones included.
- The art's size limit goes up on purpose, from 3.5 MB to 5.3 MB.

## Approaches

1. **Add it to the mix (chosen).** The children can win a Seaside badge with their very next present.
2. **Lock it until the first two are finished.** More to look forward to, but it could take weeks before they see any of it.
3. **Let the child choose which set the present comes from.** A new screen and a choice between "Hooray!" and the present, which slows down the best moment.

## Which drawing skill

`svg-characters`, the cut paper the other 24 badges are made of. A badge drawn another way would look like it came from a different game. `svg-cartoon` was tried on the same character for comparison.

## Steps

1. Requirements and failing tests (`13-badges.feature`, `test/13-badges.test.js`).
2. The drawings, in `design/badges/seaside.py`, looked at after every round and reviewed blind.
3. `src/badges.js`, `sw.js` and the book's third page in `styles.css`.
4. The whole journey in Chrome at the book's sizes, then the PR.
