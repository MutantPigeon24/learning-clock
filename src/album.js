// The album of sticker pictures (14-sticker-scenes.feature): a full-screen
// <dialog> over the badge book with the pictures made so far and "New
// picture", a second one to pick a scene, and the question before a picture
// is thrown away. The pictures themselves are made in studio.js.

import { albumFull, keepPicture, newPicture, throwAway } from './pictures.js';
import { pictureView, sceneName, sceneView } from './picture-view.js';
import { SCENES } from './sticker-scenes.js';
import { setUpStudio } from './studio.js';

/** What the album says above the pictures, if anything. won: whether the child has any badge. */
export function albumNote(album, won) {
  if (!won) return 'Win a badge in the quiz first. Then you can stick it in a picture!';
  if (albumFull(album)) return 'Your album is full. Throw a picture away to make a new one.';
  return '';
}

const count = (n) => (n === 1 ? '1 sticker' : `${n} stickers`);

const BIN = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10.2 11v5M13.8 11v5"/></svg>';
const PLUS = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';

/**
 * opener: the button in the badge book. getCounts(): how many of each badge
 * the child has. getAlbum() and keepAlbum(album): the pictures, kept on the
 * device. Returns { refresh() }, for when another window changed them.
 */
export function setUpAlbum({ opener, getCounts, getAlbum, keepAlbum }) {
  const $ = (id) => document.getElementById(id);
  const dialog = $('album');
  const grid = $('album-pictures');
  const picker = $('scene-pick');
  const question = $('throw-away');
  let doomed = null; // the picture the question is about
  let fresh = false; // the picture in the studio was begun there, so it is only kept with a sticker on it
  let openId = null; // the picture in the studio

  const studio = setUpStudio({
    getCounts,
    onChange(picture) {
      keepAlbum(fresh && picture.stickers.length === 0 ? throwAway(getAlbum(), picture.id) : keepPicture(getAlbum(), picture));
    },
    onClose() {
      refresh();
      (grid.querySelector(`[data-id="${openId}"] .album-open`) ?? grid.querySelector('.album-new') ?? $('album-title')).focus();
    },
  });

  function openPicture(picture, isNew) {
    fresh = isNew;
    openId = picture.id;
    studio.open(picture);
  }

  function tile(picture) {
    const el = document.createElement('div');
    el.className = 'album-tile';
    el.dataset.id = picture.id;
    const name = `${sceneName(picture.scene)}, ${count(picture.stickers.length)}`;
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'album-open';
    open.setAttribute('aria-label', `Open picture: ${name}`);
    open.append(pictureView(picture));
    open.addEventListener('click', () => openPicture(picture, false));
    const bin = document.createElement('button');
    bin.type = 'button';
    bin.className = 'album-bin';
    bin.setAttribute('aria-label', `Throw away picture: ${name}`);
    bin.innerHTML = BIN;
    bin.addEventListener('click', () => ask(picture));
    el.append(open, bin);
    return el;
  }

  function refresh() {
    if (!dialog.open) return;
    const album = getAlbum();
    const won = Object.keys(getCounts()).length > 0;
    const text = albumNote(album, won);
    $('album-note').textContent = text;
    $('album-note').hidden = !text;
    const tiles = album.map(tile).reverse(); // the newest first
    if (won && !albumFull(album)) {
      const start = document.createElement('button');
      start.type = 'button';
      start.className = 'album-new';
      start.innerHTML = `${PLUS}<span>New picture</span>`;
      start.addEventListener('click', () => picker.showModal());
      tiles.unshift(start);
    }
    grid.replaceChildren(...tiles);
  }

  // --- Picking a scene ---

  $('scene-tiles').replaceChildren(...SCENES.map((scene) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'scene-tile';
    const name = document.createElement('span');
    name.className = 'scene-name';
    name.textContent = scene.name;
    button.append(sceneView(scene.id), name);
    button.addEventListener('click', () => {
      picker.close('picked');
      openPicture(newPicture(getAlbum(), scene.id), true);
    });
    return button;
  }));
  $('scene-pick-close').addEventListener('click', () => picker.close(''));
  picker.addEventListener('close', () => {
    const picked = picker.returnValue === 'picked';
    picker.returnValue = '';
    if (picked) return;
    // With no pictures yet, the scenes came up by themselves: closing them closes the lot.
    if (getAlbum().length === 0) dialog.close();
    else grid.querySelector('.album-new')?.focus();
  });

  // --- Throwing a picture away ---

  function ask(picture) {
    doomed = picture;
    $('throw-away-picture').replaceChildren(pictureView(picture));
    question.showModal();
    $('throw-away-keep').focus();
  }
  $('throw-away-keep').addEventListener('click', () => question.close());
  $('throw-away-yes').addEventListener('click', () => {
    keepAlbum(throwAway(getAlbum(), doomed.id));
    doomed = null;
    question.close();
  });
  question.addEventListener('close', () => {
    const kept = doomed;
    doomed = null;
    $('throw-away-picture').replaceChildren();
    refresh();
    (kept ? grid.querySelector(`[data-id="${kept.id}"] .album-bin`) : $('album-title'))?.focus();
  });

  // --- Opening and closing ---

  opener.addEventListener('click', () => {
    dialog.showModal();
    refresh();
    $('album-title').focus();
    if (getAlbum().length === 0 && Object.keys(getCounts()).length > 0) picker.showModal();
  });
  $('album-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    grid.replaceChildren();
    opener.focus();
  });

  return { refresh };
}
