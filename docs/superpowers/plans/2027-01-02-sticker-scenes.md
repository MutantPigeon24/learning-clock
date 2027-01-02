# Sticker scenes: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** children make pictures from the badges they have won.

**Architecture:** plain rules and geometry in DOM-free modules, tested in Node from the `Examples` tables; two full-screen `<dialog>`s (album, studio) that only connect them to the page. A picture is drawn by one function everywhere, sized by its container.

**Spec:** [`2027-01-02-sticker-scenes-design.md`](../specs/2027-01-02-sticker-scenes-design.md), requirements in [`14-sticker-scenes.feature`](../../../features/14-sticker-scenes.feature).

## Global constraints

- No dependencies, no build step. New files go in `FILES` in `sw.js`, then `npm run stamp`.
- Scene 1200 x 900 units. Usual sticker 260 units. Size 0.5 to 2. At most 12 pictures.
- Store: `learning-clock:pictures`. Buttons 64 px, 48 px or more on phones.
- No personal details in files or commits.

## Review focus

1. A third finger or a resting palm: ignored, the sticker doesn't jump.
2. The app closes, or the tablet turns, in the middle of a drag: nothing stuck, the sticker stays where it was last.
3. Damaged or blocked storage: what makes sense is kept, and the studio still works for this visit.
4. Two windows of the app: neither loses the other's pictures.
5. Frantic tapping in the tray: never more stickers than were won.

## Tasks

1. **Scenes** (`design/scenes/make.py` → `scenes/*.webp`, `src/sticker-scenes.js`): `SCENES: {id, name}[]`, `sceneFile(scene)`, `SCENE = {w, h}`. Test: names match the table, files exist, at most 1.5 MB.
2. **Rules** (`src/pictures.js`): `readPictures(storage)`, `savePictures(storage, album)`, `newPicture(album, sceneId)`, `keepPicture(album, picture)`, `throwAway(album, id)`, `albumFull(album)`, `stickersLeft(picture, counts, badgeId)`, `addSticker(picture, counts, badgeId, spot?)`, `changeSticker(picture, i, sticker)`, `toFront(picture, i)`, `removeSticker(picture, i)`.
3. **Geometry** (`src/sticker-moves.js`): `settle`, `moveBy`, `pinch(sticker, from, to)`, `swing(sticker, from, to)`, `keyStep`, `stickerAt`, `freeSpot`, `controlSpots`.
4. **Studio** (`src/studio.js`, `src/picture-view.js`): `studioLayout(w, h)` tested at every screen size; pointers, tray, Undo, keyboard.
5. **Album** (`src/album.js`) and the book's button; `app.js` connects them.
6. **Check** in Chrome at all sizes, rough handling, offline; handoff notes; PR.
