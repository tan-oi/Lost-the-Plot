# Color kit

The code that draws the colour cartoon films. The app starts it through `engine/color/index.ts`.

- `OPTIONS.md`: every word a list can use. Shots, places, faces, actions, clothes.
- `prompt.md`: the instructions for Sarvam.
- `parts/`: the code that draws everything. `check.js` finds mistakes in a list.
- `pictures.json`: 794 small pictures, found by name.
- `fonts/`: letters for English and nine Indian scripts.
- `rambles/`: example stories, as somebody would tell them.
- `make.mjs`, `book.mjs`: the old way to call the AI and remember a book. Kept to read from until `agent/` replaces them. `make.mjs` no longer runs.
