# Adding a game (or changing one)

All game cards on both sites come from one file: [`games.json`](games.json).
The script `js/blobi-grid.js` builds the cards from it, in a masonry layout (each card goes into the
shortest column). You never need to move cards by hand, and you don't need Nicepage or publishing.

## Add a new game in 4 steps (all on github.com)

1. **Short link:** in short.io, create `blobigames.short.gy/<name>` for the game.
2. **Picture:** open the `images` folder on github.com → **Add file → Upload files** → drop the picture → **Commit changes**.
   A picture about 620×388 (16:10) is best. 4:3 pictures work too (see `format` below).
3. **games.json:** open `games.json` → click the **pencil** (Edit). Copy a line of a similar game, paste it where
   the new game should appear (the top of the list = the top of the page), and change it:

   ```json
   {"name":"My Game","link":"https://blobigames.short.gy/mygame","image":"images/my-game.jpg","text":"Short description in Swiss German (ss, never ß).","tag":"neu"},
   ```

   Every line ends with a comma, **except the last line of a list**. Text goes in "double quotes".
4. **Commit changes.** After about a minute the game is on both sites (refresh the page).

## The fields

| Field | Needed? | What it does |
|---|---|---|
| `name` | yes | Title on the card (also used by the search) |
| `link` | yes | Where the picture and the button go |
| `image` | yes | Picture, e.g. `images/my-game.jpg` |
| `text` | yes | Description (used by the search and for the categories) |
| `tag` | no | `"neu"` (red), `"FAVORIT"` (green) or `"HOT"` (orange). Shown on PC only. Remove it when the game is no longer new. |
| `format` | no | `"4:3"` for a taller picture. Without it the picture is 16:10. |
| `scratch` | no | `true` shows the yellow MADE WITH SCRATCH label (PC and tablet) |
| `phone` | no | `false` = not shown on phones and tablets (e.g. games that need a keyboard) |
| `button` | no | Button text if not "Spielen" (the Apps section uses "Öffnen" for all) |

Sections: the 1st section in the file is the 1st carousel slide and the 1st phone tab ("Spiele von Blobigames"),
then "Andere Spiele", then "Apps von Blobigames". Ads per section are in `adsLeft` / `adsRight`
(`{"image": "...", "link": "..."}`); they show next to the cards on wide PC screens.

## If something goes wrong

- **Page shows the old cards:** `games.json` has a mistake (usually a missing or extra comma, or a missing quote).
  On github.com, open the file: GitHub shows an error for broken JSON. Or paste it into https://jsonlint.com.
- To undo: open `games.json` → **History** → pick the last good version → copy it back.

## For Claude / technical notes

- `js/blobi-grid.js` must be loaded **before** `js/blobi-plus.js` (search, hearts). The search waits for the cards.
- Nicepage head needs: `<script src="https://blobigames.github.io/js/blobi-grid.js" defer></script>` before the blobi-plus line.
  The old hand-placed Nicepage cards stay in the Nicepage project as a fallback; the script replaces them in the browser.
- The what's-new tour must start after `window.blobiGridReady` and find boxes with `.u-group, .bg-box`.
- Test page: https://blobigames.github.io/preview/ = repo blobigames/preview, its index.html is a copy of this index.html plus blobi-grid.js (not indexed; builder: Desktop/blobigames-thumbnails/blobigames-thumbnails/tools/mkpreview.py).
