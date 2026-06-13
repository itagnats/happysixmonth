# 🥟 Dumpling Fortune

A little interactive love-story website. She squeezes nine glitter dumplings in a
bamboo steamer; each one opens a fortune and a memory. Finishing them all unlocks a
legendary golden letter — and a hidden birthday surprise. 💜

## What's inside

```
6m-anniversary/
├── index.html          the page
├── css/style.css       all the styling & animations
├── js/
│   ├── content.js      ✏️ EDIT THIS — all the words (fortunes, captions, dialogs, letter, card)
│   └── script.js       the engine (scenes, squish, sounds) — no need to touch
└── images/             all the artwork
```

## How it flows

1. **Home** — the steamer basket with all nine dumplings shaking. Tap one to hear
   "I love you" in a different language.
2. **Steamer** — tap each dumpling; it squishes and opens its **fortune**.
3. **Memory** — each fortune leads to a photo memory with a caption.
4. **Golden / Legendary** — after all nine, a golden letter is typed out, then a
   golden dumpling to squish.
5. **Final scene** — a golden memory photo. Squishing the golden dumpling shows a
   sweet message…
6. **🤫 Secret** — squish the golden dumpling **29 times** (her age!) and a birthday
   cake appears, "Happy Birthday" plays, the candle blows out, and a card flies in.

## To personalize the words

Open **`js/content.js`** — it's the only file you need to edit:

- Each dumpling has a `fortune`, `caption` (memory line), and `dialog` (the "I love
  you" bubble). The golden one also has the big `letter`.
- The `UI` block at the bottom holds every other on-screen string (titles, buttons,
  the birthday card message, etc.).

## To swap a photo

Images are named by color. To change a dumpling's memory photo, just replace the
matching file in `images/` — e.g. `memory-jade.png`. Same idea for `d-<color>.png`
(the dumpling) and `open-<color>.png` (the opened scroll).

## Run it locally

Just double-click `index.html` — it opens in any browser. No build step, no server.
(Sound starts after the first tap, which browsers require.)
