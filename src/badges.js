// The badges a child can win (13-badges.feature): the themes, how rare each
// badge is, and each one's name and story. A new badge is one entry here,
// two pictures in badges/ (drawn in design/badges) and two lines in sw.js.

export const THEMES = Object.freeze([
  Object.freeze({ id: 'candy', name: 'Candy Land' }),
  Object.freeze({ id: 'unicorns', name: 'Unicorns' }),
  Object.freeze({ id: 'seaside', name: 'Seaside' }),
]);

/**
 * chance: how many prizes in 100. effect: what a badge has beyond its
 * picture, drawn by styles.css. Common first, rarest last.
 */
export const RARITIES = Object.freeze([
  Object.freeze({ id: 'common', name: 'Common', chance: 60, effect: 'none' }),
  Object.freeze({ id: 'rare', name: 'Rare', chance: 25, effect: 'glitter' }),
  Object.freeze({ id: 'super rare', name: 'Super rare', chance: 12, effect: 'holo' }),
  Object.freeze({ id: 'legendary', name: 'Legendary', chance: 3, effect: 'rainbow' }),
]);

const badge = (theme, rarity) => ([id, name, story]) => Object.freeze({ id, theme, rarity, name, story });

export const BADGES = Object.freeze([
  ...[
    ['lolly', 'Lola Lollipop', 'Lola spins round and round until she is dizzy. Then she giggles and spins back the other way!'],
    ['gummy-bear', 'Gus Gummy Bear', 'Gus is so bouncy that his hugs go boing! Boing! Boing!'],
    ['marshmallow', 'Millie Mallow', 'Millie is soft and squishy. Her favourite place is a warm mug of hot chocolate.'],
    ['cupcake', 'Coco Cupcake', 'Coco wears her cherry like a hat. She only takes it off for birthdays.'],
    ['donut', 'Dottie Donut', 'Dottie rolls everywhere she goes. Whee! She leaves a trail of sprinkles behind her.'],
    ['wrapped-sweet', 'Minty Twist', 'Minty rustles when he dances. Crinkle, crinkle, twist!'],
  ].map(badge('candy', 'common')),
  ...[
    ['gingerbread', 'Ginger Jack', 'Run, run, as fast as you can! Jack always wins at hide and seek.'],
    ['ice-cream', 'Triple Scoop', 'Three scoops, three flavours, one big smile. Quick, before the sun comes out!'],
    ['snail', 'Swirly Snail', 'Swirly carries a lollipop house on his back. He is never late, just slow.'],
  ].map(badge('candy', 'rare')),
  ...[
    ['candyfloss-sheep', 'Fluffy Floss', 'Her wool is candyfloss! When it is windy, the whole meadow smells sweet.'],
    ['chocolate-dragon', 'Truffle Dragon', 'Truffle does not breathe fire. He puffs out warm chocolate sprinkles instead!'],
  ].map(badge('candy', 'super rare')),
  ...[
    ['candy-castle', 'Castle Sweetheart', 'The magic castle that is made of sweets. It only wakes up for children who can tell the time.'],
  ].map(badge('candy', 'legendary')),

  ...[
    ['daisy', 'Daisy', 'Daisy grows flowers wherever she steps. Her garden follows her everywhere!'],
    ['puddles', 'Puddles', 'Rainy days are the best days. Splish, splash, splosh go his yellow boots!'],
    ['snooze', 'Snooze', 'Snooze naps on a cloud all afternoon. Shhh! She is dreaming about pancakes.'],
    ['berry', 'Berry', 'Berry ate so many strawberries that she turned pink from nose to tail!'],
    ['breezy', 'Breezy', 'Breezy holds on tight to his balloon. Up, up, up he goes to say hello to the birds.'],
    ['pip', 'Pip', 'Pip is the smallest unicorn of all. He sleeps in a teacup.'],
  ].map(badge('unicorns', 'common')),
  ...[
    ['skye', 'Skye', 'Skye has real wings! She races the clouds and always lets them win.'],
    ['frost', 'Frost', 'Every snowflake comes from Frost. He makes each one different, just for you.'],
    ['marina', 'Marina', 'Half unicorn, half mermaid! Marina plays tag with the dolphins under the waves.'],
  ].map(badge('unicorns', 'rare')),
  ...[
    ['luna', 'Luna', 'When you go to bed, Luna wakes up. She switches on the stars, one by one.'],
    ['ember', 'Ember', 'Her mane glows like a cosy campfire. She toasts marshmallows for all her friends.'],
  ].map(badge('unicorns', 'super rare')),
  ...[
    ['aurora', 'Aurora', 'The queen of all the unicorns. Every rainbow you see is Aurora waving hello!'],
  ].map(badge('unicorns', 'legendary')),

  ...[
    ['crab', 'Clicky Crab', 'Clicky walks sideways everywhere. He even goes sideways down the slide! Click, clack, whee!'],
    ['starfish', 'Stella Starfish', 'Stella has five arms, so she gives the best high fives. Five at once!'],
    ['bucket', 'Sandy Bucket', 'Sandy wears a sandcastle for a hat. When the tide comes in, she builds a new one.'],
    ['beach-ball', 'Bo Beach Ball', 'Boing! Bo bounces over every wave. He has never once got his hair wet. He has no hair!'],
    ['clownfish', 'Finn Clownfish', 'Finn tells jokes under the water. Every laugh comes out as a bubble. Ha ha, blub blub!'],
    ['seagull', 'Gully Seagull', 'Gully only wants one chip. Just one. Okay, two. Is anybody eating that one?'],
  ].map(badge('seaside', 'common')),
  ...[
    ['turtle', 'Tilly Turtle', 'Tilly is slow on the sand and super fast on a surfboard. Out of the way, here she comes!'],
    ['octopus', 'Otto Octopus', 'Otto has eight arms, so he gives eight hugs at once. His little fish friend likes them best.'],
    ['seahorse', 'Coral Seahorse', 'Coral dances with the seaweed all day. She holds on with her curly tail and never falls over.'],
  ].map(badge('seaside', 'rare')),
  ...[
    ['jellyfish', 'Glowy Jelly', 'It is dark at the bottom of the sea. Glowy is the night light for all the little fish.'],
    ['shark', 'Captain Chomp', 'The friendliest pirate in the sea! His treasure map leads to the biggest sandwich in the world.'],
  ].map(badge('seaside', 'super rare')),
  ...[
    ['whale', 'Wanda Whale', 'Wanda carries a whole island on her back. When she sings, every wave in the sea starts to dance.'],
  ].map(badge('seaside', 'legendary')),
]);

export const rarityOf = (b) => RARITIES.find((r) => r.id === b.rarity);

/** A badge's pictures: moving (it blinks and sways) and a still one, for the book and the silhouettes. */
export const badgeFiles = (b) => ({ moving: `./badges/${b.id}.svg`, still: `./badges/${b.id}.webp` });
