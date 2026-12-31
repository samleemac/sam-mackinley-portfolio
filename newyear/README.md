# New Year on the portfolio

New Year's Eve on a Galician harbour: fireworks, a clock in the sky counting down, the work tied to balloons, and the first sunrise of 2027 at the bottom of the page. It sits on top of the usual site and changes none of it.

## Switching it off (or back to Christmas)

Open `index.html`, find `SEASON SWITCH` near the end of `<head>`, and change one word:

```js
window.SEASON = 'newyear';     // this
window.SEASON = 'christmas';   // the tree
window.SEASON = 'off';         // the usual site, exactly as it was
```

Push to `main` and Vercel does the rest in a minute or so. When it's off, nothing in this folder is even downloaded.

To see another one without changing anything, add `?season=off`, `?season=christmas` or `?season=newyear` to the address.

## Midnight

It goes by the visitor's own clock. Anyone with the page open at midnight gets the twelve chimes, twelve grapes and a bigger show, and the words change from "next year" to "this year" by themselves. To see it without waiting, add `?midnight` to the address, or press the countdown under the name.

- before midnight: Ata o ano que vén! (see you next year)
- 1 to 6 January: Feliz aninovo!
- after that: "A bit late, I know." Switch it off.

The balloons and the glasses say 2027, so this one's for this year only.

## What's here

| File | What it is |
| --- | --- |
| `newyear.css` | Every rule starts from `html.newyear` or `.ny-`, which only the switch adds |
| `newyear.js` | Paints the harbour, runs the fireworks, ties the photos to balloons |
| `walker.webp`, `wink.webp`, `dachshund.webp`, `cavapoo.webp` | Sam in his 2027 glasses, and the dogs in party hats. Made by `tools/build-newyear-art.py` from the originals in `media/` |
| `balloon-1.webp` to `balloon-4.webp` | The gold 2027, made with AI (Higgsfield) and cut out |

New work added to the usual page gets its own balloons by itself. `ORDER` in `newyear.js` decides who goes first.

## Things worth knowing

- **Flashing.** The sky never flashes more than twice a second, however many go off. Keep it that way: fast flashing can make people ill.
- **Sound.** Only ever because somebody pressed something. The fireworks are silent.
- **Reduced motion:** a few painted fireworks, nothing moving. The countdown still changes the words.
- **"Stop the fireworks"** remembers the visitor's choice in `localStorage` (`nyHold`).
- **Sparks are formulas, not a simulation.** Where one is comes from when it started, so its tail is the same sum a moment earlier (`drawBurst`).

## Getting rid of it for good

Delete this folder and `tools/build-newyear-art.py`, and take `newyear` out of the switch in `index.html`. Nothing else refers to it.
