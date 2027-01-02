# Sticker scenes

Approved by the owner on 2 Jan 2027.

## Why

Winning a badge is exciting, but after that it only sits in the book. Sticker scenes give children something to make with the badges they win, and make repeats worth having. (The reason is our reading of the request; the owner approved the design with it stated.)

## What it is

- **A "Sticker scenes" button in the badge book.** It opens an album of saved pictures, with "New picture".
- **Six paper scenes to pick from:** Beach, Under the sea, Sweet town, Unicorn meadow, Night sky, Snowy hills.
- **The studio:** the scene large, with a tray of won badges beside it or below it. Tap a badge, or drag it in, to add it.
- **As many as they have won.** Three wins of Clicky Crab means up to three crabs in a picture. Using a badge in one picture doesn't use it up in another, or in the book.
- **Moving, turning and resizing:** one finger moves a sticker; two fingers turn and resize it. The chosen sticker also has a big corner handle that turns and resizes it, for small hands.
- **Taking off:** a bin button on the chosen sticker, or drag it back to the tray.
- **A touched sticker comes to the front.** A sticker's middle always stays in the scene, and it can't get too small to grab.
- **Undo**, and every change is saved by itself. Throwing away a whole picture asks first.
- **Up to 12 pictures.** Children share one device, so each can have their own.

## Constraints

- Offline, no dependencies, no build step. Every picture is stored by `sw.js`.
- A picture looks the same however the device is held, so a scene is always 4 : 3 and stickers are kept in the scene's own units (1200 x 900).
- Stars, badges and the quiz stay as they are. "Reset to defaults" doesn't touch the pictures.
- The new scenes add about 1 MB at most.

## Not included

Typing, drawing, sharing or exporting pictures, and changing the scene of a picture already begun.

## Approaches

1. **New paper scenes, 4 : 3, with stickers as page elements (chosen).** They match the badges, and moving one is a cheap CSS transform.
2. **Reuse the seven looks' lands.** No new art, but they are mostly sky with a strip of land, and none shows the sea.
3. **Draw everything on a canvas.** Makes saving as an image easy, which isn't wanted, and loses focus, labels and keyboard use.

## Decided while building

- A new picture is kept once it has its first sticker, so opening a scene and leaving doesn't fill the album.
- Tapping a sticker that was behind brings it forward, but isn't an Undo step by itself: Undo always undoes something a child can see.
- With no badges yet, the album says to win one in the quiz.
- Stickers can be moved, turned, resized and taken off with the keyboard, like the clock's hands.
