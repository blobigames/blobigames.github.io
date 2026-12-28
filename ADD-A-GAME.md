# Adding a game (or changing one)

All game cards on both sites come from one file: [`games.json`](games.json).
The script `js/blobi-grid.js` builds the cards from it, in a masonry layout (each card goes into the
shortest column). You never need to move cards by hand, and you don't need Nicepage or publishing.

## Fastest: one command (on your PC)

```
cd C:\Users\robot\Desktop\blobigames-thumbnails\blobigames.github.io
python tools\add_game.py
```

It asks for name, section, picture, address and description, shrinks the picture, makes the short link, adds the line to
`games.json` and asks whether to put it online. For your own automation, give everything as options
(`python tools\add_game.py --help`). The short.io secret key stays in the file `.shortio-key` in your user folder.

## Add a new game in 4 steps (all on github.com)

1. **Short link:** in short.io, create `blobigames.short.gy/<name>` for the game.
2. **Picture:** open the `images` folder on github.com → **Add file → Upload files** → drop the picture → **Commit changes**.
   Name it after the game, small letters and dashes: `images/my-game.jpg` (ads: `images/ad-<name>.png`).
   A picture about 620×388 (16:10) is best. 4:3 pictures work too (see `format` below).
3. **games.json:** open `games.json` → click the **pencil** (Edit). Copy a line of a similar game, paste it where
   the new game should appear, and change it (the order is mostly automatic, see "Order and tags" below):

   ```json
   {"name":"My Game","link":"https://blobigames.short.gy/mygame","image":"images/my-game.jpg","text":"Short description in Swiss German (ss, never ß)."},
   ```

   Every line ends with a comma, **except the last line of a list**. Text goes in "double quotes".
   Change **all four** of `name`, `link`, `image` and `text` in the copied line. If two games share one of them,
   the "Check games.json" action fails (red cross on the Actions tab, GitHub sends an email).
4. **Commit changes.** After about a minute the game is on both sites (refresh the page).

## The fields

| Field | Needed? | What it does |
|---|---|---|
| `name` | yes | Title on the card (also used by the search) |
| `link` | yes | Where the picture and the button go |
| `image` | yes | Picture, e.g. `images/my-game.jpg` |
| `text` | yes | Description (used by the search and for the categories) |
| `tag` | no | `"top"`: for seasonal games and such. The game sits at the very top of its section (in the Featured row, above everything). Remove it when the season is over. Any other word shows as an extra label. NEU, HOT and FAVORIT are automatic, do not write them here. |
| `format` | no | `"4:3"` or `"1:1"` (square) for a taller picture. Without it the picture is 16:10 and the edges are cut. |
| `scratch` | no | `true` shows the yellow MADE WITH SCRATCH label (PC and tablet) |
| `phone` | no | `false` = not shown on phones and tablets (games that need a keyboard or mouse). These games also never get HOT/FAVORIT on phones. |
| `button` | no | Button text if not "Spielen" (the Apps section uses "Öffnen" for all) |
| `offline` | no | Only for our own one-file games on robotik0.github.io, e.g. `"https://robotik0.github.io/flappy-blob/"`. The installed Blobigames app (PWA, `sw.js`) downloads it on Wi-Fi and plays it without internet. Games without it are greyed out while offline. Not for multiplayer games or other people's games. |
| `download` | `true` | Other sites' games (not multiplayer) that work offline once played: the Windows app shows "Save for offline" under the card. Test it first with the app offline. |

Sections: the 1st section in the file is the 1st carousel slide and the 1st phone tab ("Spiele von Blobigames"),
then "Andere Spiele", then "Apps von Blobigames". Ads per section are in `adsLeft` / `adsRight`
(`{"image": "...", "link": "..."}`); they show next to the cards on wide PC screens.

## Order and tags (automatic)

- **NEU is automatic.** The "Check games.json" and "Small pictures" actions run after your commit; "Small pictures" writes the day a new game
  first appeared into `images/small/added.json` (by its link). First week: NEU, before all other games ("neu-top"). Second week: NEU, behind those.
  After that the tag goes away. To change a date, edit that file. A changed link counts as a new game.
- **Columns**: NEU games sit in the left column (the left 2 on wide screens); the others fill the rest and continue below them.
- Inside each group and inside the rest: the games **clicked most in the last 30 days** come first.
  Same number of clicks = the order in `games.json`.
- **HOT** (orange): the 2 most clicked games of the **last 7 days**.
- **FAVORIT** (green): the next 2 most clicked games of the **last 30 days**.
- **Featured** (row at the top of each slide/tab): one game per column (3 on phones, up to 8 on wide screens, at most half
  the section), from the less clicked half of the last 30 days (never NEU, HOT or FAVORIT games, never apps; on phones never
  PC-only games). Not repeated in the grid below. Moves on every day, the same for everyone. `"tag":"top"` games come first.
- **Categories**: each section has a bar that filters its games. Games are sorted in by the words in their name and
  text (the list is `CATS` in `js/blobi-grid.js`; the search uses the same one).
- **Pink pictures** (edges about as pink as the page) get a thin pink border by themselves.
- **Slides** move on by themselves every 15 seconds (`SLIDE_MS` in `js/blobi-grid.js`).
- **Show more**: a section shows 30 games in the grid, then a "Mehr anzeigen" button.
- The Apps section is sorted too, but apps never get HOT/FAVORIT (`"awards": false`).
- On phones and tablets the tags are small pills on the picture; phones only award games they can show.
- The clicks come from short.io (all game links are short.io links), updated every 6 hours. Nothing extra is tracked on the site.
- Without click data (no API key yet, or the Worker not reachable) the order of `games.json` is used and there is no HOT/FAVORIT.

## Design changes from Nicepage (header, footer, texts, head code)

Games and ads do not need this: they come from `games.json`. For everything else you changed in Nicepage:

1. Nicepage: export the site as HTML into a new, empty folder:
   - top right **Publish** → **HTML** tab, Export: **Folder**
   - Folder Name: a new name, e.g. the next version (`Blobigames 2.5`), Path: `C:\Users\robot\Documents\Blobigames HTML`
   - untick **Include Blog Posts**, **Include E-Commerce Products** and **Generate Sitemap** (GitHub has its own sitemap)
   - **Export HTML** → in the Premium popup click **Export** (the free export is enough) → **OK** on the
     "Invalid Product" and "Contact Form Submissions" notices. "File already exists. Overwrite?" only comes when the
     folder name is already used: then Cancel and pick a new name.
2. Open PowerShell and run (with the path of your export):

   ```
   cd C:\Users\robot\Desktop\blobigames-thumbnails\blobigames.github.io
   python tools\from_nicepage.py "C:\Users\robot\Documents\Blobigames HTML\Blobigames 2.5"
   ```

   This only lists what would change. If the list looks right, run the same line again with ` --push` at the end.
3. After 1–2 minutes: check the Actions tab on github.com (green ticks) and the site.

The script keeps everything that only GitHub has: the new game cards, the GitHub titles, descriptions and Google
tags of each page, the game list for Google, the picture names and the logo's alt text. It leaves out Nicepage's demo blog/shop pages and its empty grey strip under the footer. It never deletes files, and it refuses to push
if the folder has changes that are not committed. Never upload a Nicepage export to GitHub by hand.

## English and Ukrainian (automatic)

Visitors see the site in German, English or Ukrainian (the browser's language; a 🌐 menu at the bottom left changes it).
You write everything in German as before. After every change on GitHub, the "Translations" action translates new texts
once and saves them in `lang/en.json` and `lang/uk.json` (Actions tab: a run named "Translations").
- A bad translation: edit it in `lang/en.json` / `lang/uk.json` on github.com. Your fix is kept.
- Game names are never translated. A text in "quotes" (the team nicknames) neither.
- Texts changed only in Nicepage are translated after the next export to GitHub (tools/from_nicepage.py).
- Better translations (DeepL): make a free API account on deepl.com/pro-api, copy the key, then on github.com:
  repo **Settings → Secrets and variables → Actions → New repository secret**, name `DEEPL_KEY`. Never put the key in a file.
  Only new texts use it; to translate a text again, delete its line in `lang/en.json` and `lang/uk.json`.
- Without that key the old translator (MyMemory) is used: about 5000 characters a day, the rest follows the next day.

## If something goes wrong

- **Page shows the old cards:** `games.json` has a mistake (usually a missing or extra comma, or a missing quote).
  On github.com, open the file: GitHub shows an error for broken JSON. Or paste it into https://jsonlint.com.
- To undo: open `games.json` → **History** → pick the last good version → copy it back.

## For Claude / technical notes

- Small pictures: the cards load `images/small/<name>.webp` (made automatically by the GitHub Action
  `.github/workflows/small-pictures.yml` running `tools/small.py`, about a minute after a commit). Until the copy exists,
  or if it fails, the original picture is used. Two pictures must not share a name in different folders.

- Load the scripts with the loader in `js/head-snippet.html` (replaces the separate blobi-grid/blobi-plus script tags).
  It tries blobigames.github.io, then the backup Worker https://blobigames-games.blobigames.workers.dev (which fetches
  the same files from github.io, so it never needs updating). The search waits for the cards.
- Backup Worker source + click ranking: Desktop/blobigames-thumbnails/blobigames-thumbnails/games-worker (deploy: `npx wrangler deploy`,
  test: `node worker.test.mjs`). `/popular.json` needs the Worker secret `SHORTIO_KEY` (short.io secret API key).
- The old hand-placed Nicepage cards stay in the Nicepage project as a fallback; the script replaces them in the browser.
- The what's-new tour must start after `window.blobiGridReady` and find boxes with `.u-group, .bg-box`.
- Test page: https://blobigames.github.io/preview/ = repo blobigames/preview, its index.html is a copy of this index.html plus blobi-grid.js (not indexed; builder: Desktop/blobigames-thumbnails/blobigames-thumbnails/tools/mkpreview.py).
- Languages: the first part of js/blobi-grid.js (runs before the cards; dictionary lang/<code>.json, made by tools/translate.py via MyMemory,
  workflow .github/workflows/translate.yml). Texts made by the scripts must be written as T('German text') so the tool finds them.
  blobi-plus.js reads the German text back (window.blobiDe), so the search categories work in every language.

## Speed (2026-12-28)

- Returning visitors see the copy saved in their browser at once. New games are then exchanged in place; other changes (pages, styles, scripts) show on their next visit.
- After changing `nicepage.css`, `nicepage.js` or a page by hand, run `python tools/fast.py`: it writes `nicepage.fast.css`, the small file the pages really load. `tools/from_nicepage.py` does this by itself.
- Moving ads: put a small MP4 next to the GIF and add `"video": "images/name.mp4"` to the ad in `games.json`. Make the MP4 with
  `ffmpeg -i images/name.gif -vf format=yuv420p -c:v libx264 -crf 26 -preset veryslow -an -movflags +faststart images/name.mp4`
