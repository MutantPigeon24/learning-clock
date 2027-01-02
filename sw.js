// Service worker: stores every file on install and serves them from the
// device, so the app works offline and keeps working after its web address is
// taken down (00-learning-clock.feature).
//
// FILES lists everything the app loads. A test checks it against what
// index.html, the manifest, the CSS and the JS imports actually use.
// BUILD is a fingerprint of those files. A test fails if it is out of date;
// run `npm run stamp` to update it. Changing BUILD changes this file, which is
// how the browser notices a new version.

const BUILD = '8d4203a5df1e';
const CACHE_PREFIX = 'learning-clock-';
const CACHE = CACHE_PREFIX + BUILD;
const START_PAGE = './index.html';

const FILES = [
  './index.html',
  './manifest.webmanifest',
  './styles.css',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './fonts/andika-400.woff2',
  './fonts/andika-700.woff2',
  './fonts/audiowide.woff2',
  './fonts/baloo-2.woff2',
  './fonts/bangers.woff2',
  './fonts/chewy.woff2',
  './fonts/grandstander-800.woff2',
  './fonts/sniglet-800.woff2',
  './src/album.js',
  './src/app.js',
  './src/badge-book.js',
  './src/badge-card.js',
  './src/badges.js',
  './src/cast-spots.js',
  './src/clock-face.js',
  './src/clock-view.js',
  './src/colours.js',
  './src/grown-up-check.js',
  './src/grown-up-panel.js',
  './src/jingle.js',
  './src/layout.js',
  './src/look-art.js',
  './src/look-choice.js',
  './src/look-picker.js',
  './src/look-pictures.js',
  './src/panel.js',
  './src/picture-view.js',
  './src/pictures.js',
  './src/prize-screen.js',
  './src/prize-sounds.js',
  './src/prizes.js',
  './src/pwa.js',
  './src/quiz-screen.js',
  './src/quiz-view.js',
  './src/quiz.js',
  './src/read-aloud.js',
  './src/scene-art.js',
  './src/set-clock.js',
  './src/settings.js',
  './src/sound.js',
  './src/sticker-moves.js',
  './src/sticker-scenes.js',
  './src/storage.js',
  './src/studio.js',
  './src/time.js',
  './looks/astronaut-asleep.webp',
  './looks/astronaut.webp',
  './looks/baker_mouse-asleep.webp',
  './looks/baker_mouse.webp',
  './looks/balloon-asleep.webp',
  './looks/balloon.webp',
  './looks/bands.webp',
  './looks/bee.webp',
  './looks/bird-asleep.webp',
  './looks/bird.webp',
  './looks/biscuit_house-asleep.webp',
  './looks/biscuit_house.webp',
  './looks/branch.webp',
  './looks/bunny-asleep.webp',
  './looks/bunny.webp',
  './looks/card-blossom.webp',
  './looks/card-candy.webp',
  './looks/card-dino.webp',
  './looks/card-hero.webp',
  './looks/card-sky.webp',
  './looks/card-space.webp',
  './looks/card-unicorn.webp',
  './looks/castle-asleep.webp',
  './looks/castle.webp',
  './looks/cloud-pink.webp',
  './looks/cloud.webp',
  './looks/egg-asleep.webp',
  './looks/egg.webp',
  './looks/ground-blossom.webp',
  './looks/ground-candy.webp',
  './looks/ground-dino.webp',
  './looks/ground-hero.webp',
  './looks/ground-sky.webp',
  './looks/ground-space.webp',
  './looks/ground-unicorn.webp',
  './looks/hero_cat-asleep.webp',
  './looks/hero_cat.webp',
  './looks/ice_lolly-asleep.webp',
  './looks/ice_lolly.webp',
  './looks/lava.webp',
  './looks/moon.webp',
  './looks/planet.webp',
  './looks/pow_burst.webp',
  './looks/ptero.webp',
  './looks/ring-blossom.webp',
  './looks/ring-candy.webp',
  './looks/ring-dino.webp',
  './looks/ring-hero.webp',
  './looks/ring-sky.webp',
  './looks/ring-space.webp',
  './looks/ring-unicorn.webp',
  './looks/robot-asleep.webp',
  './looks/robot.webp',
  './looks/rocket-asleep.webp',
  './looks/rocket.webp',
  './looks/signal.webp',
  './looks/sleepy_cloud-asleep.webp',
  './looks/sleepy_cloud.webp',
  './looks/smoke.webp',
  './looks/sun-low.webp',
  './looks/sun.webp',
  './looks/sweet_fly.webp',
  './looks/trex-asleep.webp',
  './looks/trex.webp',
  './looks/tulips.webp',
  './looks/ufo-asleep.webp',
  './looks/ufo.webp',
  './looks/unicorn-asleep.webp',
  './looks/unicorn.webp',
  './looks/wishing_star-asleep.webp',
  './looks/wishing_star.webp',
  './badges/aurora.svg',
  './badges/aurora.webp',
  './badges/beach-ball.svg',
  './badges/beach-ball.webp',
  './badges/berry.svg',
  './badges/berry.webp',
  './badges/breezy.svg',
  './badges/breezy.webp',
  './badges/bucket.svg',
  './badges/bucket.webp',
  './badges/candy-castle.svg',
  './badges/candy-castle.webp',
  './badges/candyfloss-sheep.svg',
  './badges/candyfloss-sheep.webp',
  './badges/chocolate-dragon.svg',
  './badges/chocolate-dragon.webp',
  './badges/clownfish.svg',
  './badges/clownfish.webp',
  './badges/crab.svg',
  './badges/crab.webp',
  './badges/cupcake.svg',
  './badges/cupcake.webp',
  './badges/daisy.svg',
  './badges/daisy.webp',
  './badges/donut.svg',
  './badges/donut.webp',
  './badges/ember.svg',
  './badges/ember.webp',
  './badges/frost.svg',
  './badges/frost.webp',
  './badges/gingerbread.svg',
  './badges/gingerbread.webp',
  './badges/glitter.webp',
  './badges/gummy-bear.svg',
  './badges/gummy-bear.webp',
  './badges/ice-cream.svg',
  './badges/ice-cream.webp',
  './badges/jellyfish.svg',
  './badges/jellyfish.webp',
  './badges/lolly.svg',
  './badges/lolly.webp',
  './badges/luna.svg',
  './badges/luna.webp',
  './badges/marina.svg',
  './badges/marina.webp',
  './badges/marshmallow.svg',
  './badges/marshmallow.webp',
  './badges/octopus.svg',
  './badges/octopus.webp',
  './badges/pip.svg',
  './badges/pip.webp',
  './badges/present-box.webp',
  './badges/present-lid.webp',
  './badges/puddles.svg',
  './badges/puddles.webp',
  './badges/seagull.svg',
  './badges/seagull.webp',
  './badges/seahorse.svg',
  './badges/seahorse.webp',
  './badges/shark.svg',
  './badges/shark.webp',
  './badges/skye.svg',
  './badges/skye.webp',
  './badges/snail.svg',
  './badges/snail.webp',
  './badges/snooze.svg',
  './badges/snooze.webp',
  './badges/starfish.svg',
  './badges/starfish.webp',
  './badges/turtle.svg',
  './badges/turtle.webp',
  './badges/whale.svg',
  './badges/whale.webp',
  './badges/wrapped-sweet.svg',
  './badges/wrapped-sweet.webp',
  './scenes/beach.webp',
  './scenes/night-sky.webp',
  './scenes/snowy-hills.webp',
  './scenes/sweet-town.webp',
  './scenes/under-the-sea.webp',
  './scenes/unicorn-meadow.webp',
];

// Store every file. `cache: 'reload'` skips the browser's own HTTP cache, so a
// new version never stores an old copy of a file. If any file fails, install
// fails and the version already installed stays in use.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: 'reload' })))),
  );
  // No skipWaiting(): a new version takes over the next time the app opens,
  // so nothing changes while a child is using it.
});

// Remove older versions' files once this version is in charge.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Serve from the device first. Only go to the network for something not
// stored, and never store what comes back, so an error page can't replace a
// good file. Every page in the app opens the start page.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(respond(request));
});

async function respond(request) {
  const key = request.mode === 'navigate' ? START_PAGE : request;
  let stored;
  try {
    stored = await (await caches.open(CACHE)).match(key, { ignoreSearch: true });
  } catch {
    // Storage is broken: carry on with the network rather than fail.
  }
  return stored || fetch(request);
}
