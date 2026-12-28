# Badges: prizes for right answers

Approved by the owner on 28 Dec 2026.

## Why

Two children, one who reads and one who doesn't yet, use the quiz. Winning something they can collect makes them want "Another one", so they practise more. It must be exciting to win, and a collection worth looking through.

## What it is

- **Five right answers win a prize.** Five stars in the quiz light up one at a time. **A wrong answer leaves the stars as they are** (the owner's choice, so the younger child gets there too). Stars are kept when the quiz or the app closes.
- **A prize is one random badge.** 12 badges in each of two themes, Candy Land and Unicorns. Each has a name, a tiny story and a rarity.

  | Rarity | In each theme | Chance | Extra effect |
  |---|---|---|---|
  | Common | 6 | 60 % | a clean sticker |
  | Rare | 3 | 25 % | glitter |
  | Super rare | 2 | 12 % | a holographic shine that moves |
  | Legendary | 1 | 3 % | rainbow foil, sparkles and its own animation |

- **Repeats add to the count.** After two repeats in a row the next badge is a new one, until every badge is found.
- **The reveal.** A wrapped present. Each of three taps shakes it harder, with a higher sound and more light; the light's colour climbs toward the badge's rarity. The third tap bursts it open, a silhouette rises, then fills with colour, with a fanfare that is bigger for rarer badges. With less motion it is a calm glow.
- **The badge book**, from a button in the clock screen's bottom row: a page for each theme with "7 of 12 found", every badge with its count, and a silhouette named "???" for each one still to find. A tap shows the badge big, with its story and "Hear it". Shiny badges shimmer as a finger moves over them.

## Constraints

- Offline, no dependencies, no build step. Everything is stored by `sw.js`.
- The collection lives on the device only. "Reset to defaults" never touches it.
- Works at every size the quiz works at: desktop, tablet and phone, upright and sideways.
- Rarity is never shown by colour alone: each has its own mark and word.
- One soft flash at most in the reveal, never a strobe.

## Approaches

1. **Drawn in code with our cut-paper kit, then baked (chosen).** One light, one paper, blinking eyes, and silhouettes and foil cut from the same picture. About 100 KB a badge.
2. **Plain vector shapes in the page.** Smallest, but flat. The owner asked for the best art we can make.
3. **Generated pictures.** Could be more painterly, but harder to match, animate and cut out cleanly.

## My calls

- A full row of stars *is* the prize waiting. It is saved, so closing the app never loses it; the present is there at the next quiz. The badge is saved as soon as the present is opened, before the animation.
- The badge's name is spoken when it is revealed, like "Hooray!" in the quiz, for a child who can't read it yet.
- All children on one device share one book.
- `quizLayout` is not changed. The stars take the biggest clear spot in the finished layout (`starSpot`), checked at every size.
- Stills in the book, moving pictures only on the big card, so a small tablet stays smooth.
