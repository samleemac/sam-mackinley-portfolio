# Christmas on the portfolio

Snow, a moon, and the work hung on a tree. It sits on top of the usual site and changes none of it.

## Switching it off (and on again)

Open `index.html`, find `SEASON SWITCH` near the end of `<head>`, and change one word:

```js
window.SEASON = 'christmas';   // the Christmas site
window.SEASON = 'newyear';     // the New Year site (see newyear/README.md)
window.SEASON = 'off';         // the usual site, exactly as it was
```

Push to `main` and Vercel does the rest in a minute or so. When it's off, nothing in this folder is even downloaded.

To see the other one without changing anything, add `?season=off` or `?season=christmas` to the address.

## What it says, and when

The wording follows the visitor's date (`season` near the top of `christmas.js`):

- up to 26 December: Bo Nadal
- 27 December to 6 January: Feliz aninovo
- after that: "Still up, then."

So it won't wish anyone a merry Christmas in February, but it's still a tree. Switch it off.

## What's here

| File | What it is |
| --- | --- |
| `christmas.css` | Every rule starts from `html.xmas`, a class only the switch adds |
| `christmas.js` | Moves the photos onto the tree, paints the scenery, runs the snow |
| `walker.webp`, `wink.webp`, `dachshund.webp`, `cavapoo.webp` | Sam and the dogs, dressed up. Made by `tools/build-christmas-art.py` from the originals in `media/` |

New work added to the usual page goes onto the tree by itself. `ORDER` in `christmas.js` decides who's at the top.

## Things worth knowing

- **Snow that has settled** is one number per 2px of edge (`Cap`). One bad number there once locked up the whole page, about one load in five and only on small screens, because the snow on the name was measured before the handwriting font had arrived. If you touch `trace`, `fit` or `draw`, load the page thirty times at phone size, not once.
- **Reduced motion:** no falling snow, no sleigh, steady lights. The settled snow stays.
- **"Stop the snow"** remembers the visitor's choice in `localStorage` (`xmasHold`).

## Getting rid of it for good

Delete this folder, `tools/build-christmas-art.py`, and take `christmas` out of the switch in `index.html`. Nothing else refers to it.
