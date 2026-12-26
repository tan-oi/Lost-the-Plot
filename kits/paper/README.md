# Paper kit

Turns a list into a loud paper cut-out film. Double-click `play.html` to see it. Two films are in there, with their lists underneath. Change a word and press "Use this list".

- `films/`: the two lists (Kabuliwala, 80 Days) and their sound. A new film is a new `.json` here. The sound for a new one is not made automatically yet.
- `look/layouts.js`: the 9 layouts. meet, words, two, time, thing, way, map, act, unknown.
- `look/upi.js`: the look. Cutting out, dots, white edges, captions, paper rips, red pen.
- `look/people.js`: prints the people in black and white with colour clothes.
- `parts/`: Duet's kit. The people, faces, actions, animals, objects and the world map.
- `pictures.json`: 839 small pictures, found by name.

After changing any file: `node build.mjs` makes `play.html` again.

## In your own app

`const v = makePaperFilm(list); await v.ready; v.draw(seconds)` draws that moment on `v.canvas`. `v.seconds` is how long the film is.

## Not done yet

- No instructions for Sarvam, and nothing that checks a list for mistakes.
- Captions only work in English letters. Hindi, Bengali and the rest need fonts added to this look.
- The lists still say where some objects land and which colour the paper is. The engine should pick those itself.
- It prints every pose once before playing ("Getting ready"). That took about a minute on a slow machine with no graphics card.
