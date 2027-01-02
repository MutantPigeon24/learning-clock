// The scenes a child can stick badges on (14-sticker-scenes.feature). A new
// scene is one entry here, one picture in scenes/ (drawn in design/scenes),
// a line in sw.js and a row in the feature file.

/** Every scene is this big in its own units, whatever size it is on screen. Stickers are kept in them. */
export const SCENE = Object.freeze({ w: 1200, h: 900 });

export const SCENES = Object.freeze([
  Object.freeze({ id: 'beach', name: 'Beach' }),
  Object.freeze({ id: 'under-the-sea', name: 'Under the sea' }),
  Object.freeze({ id: 'sweet-town', name: 'Sweet town' }),
  Object.freeze({ id: 'unicorn-meadow', name: 'Unicorn meadow' }),
  Object.freeze({ id: 'night-sky', name: 'Night sky' }),
  Object.freeze({ id: 'snowy-hills', name: 'Snowy hills' }),
]);

export const sceneFile = (id) => `./scenes/${id}.webp`;
