// The director. The AI only says WHAT to show, like "meet mini, laughing, speech balloons".
// This file decides where everything lands, when, and on which colour of paper.
//
//   direct(list, voices)  gives the full list that layouts.js can draw
//   findMistakes(list)  says in plain words what is wrong with a list
//
// It needs no screen, so the server can use it too.

// ---- What a list can use ----

const PERSON_KEYS = ["who", "face", "then", "doing"];
const SCENES = {
  meet: { least: 3.6, keys: [...PERSON_KEYS, "map", "things", "many", "size"], needs: ["who"] },
  words: { least: 3, keys: [...PERSON_KEYS, "lines", "shadow"], needs: ["lines"] },
  two: { least: 3.6, keys: ["people", "mood", "things", "label"], needs: ["people"] },
  time: {
    least: 4.6,
    keys: [...PERSON_KEYS, "place", "things", "label"],
    needs: ["who", "place", "label"],
  },
  thing: { least: 3.4, keys: ["thing", "ring", "arrow", "label", "things"], needs: ["thing"] },
  way: { least: 3.4, keys: ["people", "thing"], needs: ["people", "thing"] },
  map: { least: 3.8, keys: ["from", "to", "thing"], needs: ["to"] },
  act: { least: 3.4, keys: ["people", "thing", "things"], needs: ["people"] },
};
const EVERY_SCENE = ["show", "says"];
const CAST_WORDS = ["body", "age", "build", "skin", "hair", "hairColour", "extra", "size"];
const MOODS_OF_TWO = ["friends", "fight", "together"];
// The quiet moment before and after a voice, in seconds.
const VOICE_LEAD = 0.4;
const VOICE_REST = 0.5;
const LAST_REST = 2.3; // after the last word, we stay on the picture
const LONGEST = { line: 18, label: 16, size: 8, says: 110, question: 60 };

// The best parts of this kit. Every film needs two of them.
const BEST_PARTS = {
  'a big arrow ("size" in meet)': (s) => s.show === "meet" && s.size,
  'a real place ("map")': (s) => s.show === "map" || (s.show === "meet" && s.map),
  'a red circle ("ring" in thing)': (s) => s.show === "thing" && s.ring,
  'a red arrow ("arrow" in thing)': (s) => s.show === "thing" && s.arrow,
  'a red string ("way")': (s) => s.show === "way",
  'big "words"': (s) => s.show === "words",
};
// Anybody who does something with one of these sits in it.
const BOATS = ["boat", "canoe", "sailboat", "speedboat", "motor-boat"];

const listOf = (v) => (v === undefined || v === null || v === "" ? [] : Array.isArray(v) ? v : [v]);
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const noStars = (text) => String(text).replace(/\*/g, "");
const fit = (text, biggest, width) =>
  Math.round(Math.min(biggest, width / (0.6 * text.length + 1.1)));

// The kit's own name for a word: "terrified" → "scared". Gives null if nothing is close.
function wordFor(kind, word) {
  const found = typeof word === "string" ? B.closest(B.table(kind), word, kind) : null;
  return found ? found.key : null;
}

// The kit's name for a thing: its own drawing first, then one of the 839 pictures.
function thingFor(name) {
  if (typeof name !== "string") return null;
  const key = name
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, "_");
  const canDraw = (k) => B.THINGS[k] && B.THINGS[k].box && !B.THINGS[k].live && !B.THINGS[k].hidden;
  if (canDraw(key)) return key;
  const picture = B.picName(name);
  if (picture) return picture;
  const close = B.closest(B.table("thing"), name, "thing");
  return close && close.how === "exact" && canDraw(close.key) ? close.key : null;
}

// The same small picture again and again looks cheap. Only calendars may come more often.
const mostCopies = (picture) => (picture.includes("calendar") ? 6 : 2);
const countOf = (item, list) => list.filter((other) => other === item).length;
const withoutExtraCopies = (pictures) =>
  pictures.filter((p, i) => countOf(p, pictures.slice(0, i)) < mostCopies(p));
const thingsFor = (names) => withoutExtraCopies(listOf(names).map(thingFor).filter(Boolean));

// Every thing as often as it may come, one after the other: key, ring, key, ring.
function repeated(things) {
  const different = [...new Set(things)];
  const rounds = Math.max(0, ...different.map(mostCopies));
  return Array.from({ length: rounds }, (_, round) =>
    different.filter((thing) => round < mostCopies(thing)),
  ).flat();
}

// ---- Paper colours: [paper, dots] ----

const PAPERS = {
  blue: ["#2F5FD0", "rgba(255,194,26,.55)"],
  red: ["#E5392B", "rgba(23,21,15,.5)"],
  green: ["#1F8A5B", "rgba(255,194,26,.7)"],
  night: ["#23303F", "rgba(191,211,230,.35)"],
  cream: ["#EFE8D8", "rgba(229,57,43,.7)"],
  pink: ["#F4A9BC", "rgba(229,57,43,.6)"],
  yellow: ["#FFC21A", "rgba(229,57,43,.55)"],
  pale: ["#BFD3E6", "rgba(255,255,255,.8)"],
};
const PAPERS_FOR = {
  tense: ["red", "cream", "night"],
  sad: ["night", "blue", "pale"],
  happy: ["green", "yellow", "pink", "blue"],
  calm: ["blue", "yellow", "pale", "green", "pink"],
};
const DARK_PAPERS = ["blue", "red", "green", "night"]; // big words are white and yellow

const FEELINGS = {
  tense: ["scared", "angry", "pain", "surprised"],
  sad: ["sad", "crying", "worried", "tired"],
  happy: ["happy", "laughing"],
};
function feelingOf(scene) {
  if (scene.mood === "fight") return "tense";
  if (scene.mood === "friends") return "happy";
  const people = [scene, ...listOf(scene.people)].filter(isObject);
  const faces = people.flatMap((p) => [wordFor("face", p.then), wordFor("face", p.face)]);
  const found = Object.keys(FEELINGS).find((feeling) =>
    faces.some((f) => FEELINGS[feeling].includes(f)),
  );
  return found || "calm";
}

// The colour that fits the feeling and that we have not seen for the longest time.
function makePaperPicker() {
  const lastUse = {};
  let turn = 0;
  return (scene, dotsX) => {
    let names = PAPERS_FOR[feelingOf(scene)];
    if (scene.show === "words") names = names.filter((name) => DARK_PAPERS.includes(name));
    if (scene.show === "way") names = ["cream"];
    if (scene.isOnWater) names = ["yellow", "pale", "pink", "cream"]; // the sea is blue already
    const age = (name) => lastUse[name] ?? -1;
    let name = [...names].sort((a, b) => age(a) - age(b))[0];
    // Never the same colour twice in a row.
    if (turn > 0 && age(name) === turn && scene.show !== "way") {
      const others = scene.show === "words" ? DARK_PAPERS : Object.keys(PAPERS);
      name = [...others].sort((a, b) => age(a) - age(b))[0];
    }
    lastUse[name] = ++turn;
    const [bg, dots] = PAPERS[name];
    return { bg, dots: [[dotsX, 450, 900, dots, 32]] };
  };
}

// ---- Words at the bottom ----

// "*so* many words" → short lines. A yellow part can go over two lines, so every line gets its own stars.
function linesFrom(text, longest) {
  let isYellow = false;
  const words = String(text)
    .trim()
    .split(/\s+/)
    .map((word) => {
      const stars = word.split("*").length - 1;
      const yellow = isYellow || stars > 0;
      if (stars % 2) isYellow = !isYellow;
      return { word: noStars(word), yellow };
    })
    .filter(({ word }) => word);

  const lines = [];
  let length = Infinity;
  for (const item of words) {
    if (length + item.word.length + 1 > longest) {
      lines.push([]);
      length = 0;
    }
    lines.at(-1).push(item);
    length += item.word.length + 1;
  }
  return lines.map((line) => {
    let out = "";
    line.forEach(({ word, yellow }, i) => {
      const before = line[i - 1]?.yellow ?? false;
      out += (yellow !== before ? (yellow ? (i ? " *" : "*") : "* ") : i ? " " : "") + word;
    });
    return line.at(-1)?.yellow ? out + "*" : out;
  });
}

// The shortest line length that still needs no extra line. So the last line is never one lonely word.
function evenLines(text, longest) {
  const fewest = linesFrom(text, longest).length;
  let length = Math.max(1, Math.ceil(noStars(text).length / Math.max(1, fewest)));
  while (length < longest && linesFrom(text, length).length > fewest) length++;
  return linesFrom(text, length);
}

// Two lines at a time. Longer talks come one part after another.
function captionsFor(says) {
  const lines = evenLines(says, 42);
  const parts = [];
  for (let i = 0; i < lines.length; i += 2) parts.push(lines.slice(i, i + 2).join("\n"));
  const seconds = parts.map((part) => Math.max(1.7, 0.9 + part.split(/\s+/).length * 0.33));
  return { parts, seconds, total: seconds.reduce((a, b) => a + b, 0) };
}

// ---- People ----

const isKid = (cast, who) => wordFor("age", cast[who]?.age) === "kid";
const isTall = (cast, who) =>
  listOf(cast[who]?.wears).some((w) =>
    ["hat", "turban", "crown", "soldier_hat"].includes(wordFor("wears", w)),
  );

function personFrom(value, cast) {
  const p = typeof value === "string" ? { who: value } : isObject(value) ? value : {};
  const names = Object.keys(cast);
  const who = names.find(
    (n) =>
      n.toLowerCase() ===
      String(p.who ?? "")
        .toLowerCase()
        .trim(),
  );
  const person = { who, face: wordFor("face", p.face) ?? "calm" };
  if (p.then) person.then = wordFor("face", p.then) ?? person.face;
  if (p.doing) person.doing = wordFor("doing", p.doing) ?? "stand";
  return person;
}

// How big a face is, and how high it sits. Kids are smaller.
function faceSize(cast, who) {
  if (isKid(cast, who)) return { y: 730, z: 0.8 };
  return isTall(cast, who) ? { y: 630, z: 0.94 } : { y: 610, z: 0.92 };
}

// ---- Places for things. [width, x, y, turn] ----

const RIGHT_SIDE = {
  1: [[560, 1410, 430, -0.03]],
  2: [
    [400, 1200, 330, -0.08],
    [400, 1620, 560, 0.07],
  ],
  3: [
    [340, 1160, 270, -0.1],
    [340, 1640, 300, 0.08],
    [360, 1400, 640, -0.03],
  ],
  4: [
    [300, 1140, 260, -0.1],
    [300, 1570, 220, 0.08],
    [300, 1270, 640, 0.06],
    [300, 1690, 620, -0.07],
  ],
  many: [
    [240, 1130, 330, -0.12],
    [240, 1420, 200, 0],
    [240, 1720, 340, 0.12],
    [240, 1260, 600, 0.1],
    [240, 1530, 500, 0],
    [240, 1790, 640, -0.1],
    [230, 1080, 110, 0.08],
    [230, 1700, 110, 0.1],
    [230, 1090, 810, -0.1],
    [230, 1480, 790, 0.06],
  ],
};
const AROUND = [
  [230, 380, 280, -0.12],
  [230, 1540, 260, 0.12],
  [230, 330, 640, 0.08],
  [230, 1600, 650, -0.1],
  [190, 620, 130, 0.1],
  [190, 1310, 120, -0.08],
];

// The first thing is in the water, in front of the boat. A second one goes up in the air.
const NEXT_TO_BOAT = [
  [430, 265, 690, -0.06],
  [230, 1680, 250, 0.1],
];

// Every thing gets one place. We never fill the places that are left with copies.
function putThings(names, places, start, from) {
  return names.slice(0, places.length).map((name, i) => {
    const [width, x, y, turn] = places[i];
    return [name, width, start + i * 0.14, x, y, turn, ...from];
  });
}

// ---- One function for each kind of scene ----

const DIRECT = {
  meet(scene, { cast, paper, nameOnce }) {
    const person = personFrom(scene, cast);
    const asked = thingsFor(scene.things).slice(0, 4);
    const things = scene.many ? repeated(asked) : asked;
    const isClose =
      !person.doing && !scene.size && (isKid(cast, person.who) || person.face !== "calm");
    const x = things.length || scene.map || scene.size ? 560 : 960;
    const places = RIGHT_SIDE[things.length] ?? RIGHT_SIDE.many;
    const map = scene.map && whereIs(scene.map) ? String(scene.map) : undefined;
    // On a map the place name is at the top, so the things go lower and stay small.
    const onMap = [
      [330, 1340, 700, -0.05],
      [300, 1690, 690, 0.08],
      [230, 1090, 560, 0.1],
    ];
    return {
      lay: "meet",
      ...paper(x === 960 ? 960 : 1350),
      ...person,
      x,
      map,
      ...(isClose ? { close: 1, dy: isKid(cast, person.who) ? 30 : 60, z: 1.08 } : {}),
      look: things.length && !map ? [0.7, -0.1] : [0.4, 0.05],
      size: scene.size ? String(scene.size).toUpperCase() : undefined,
      name: nameOnce(person.who),
      things: things.length ? putThings(things, map ? onMap : places, 1.2, [x + 140, 540]) : [],
      least: map ? 6.2 : 0,
    };
  },

  words(scene, { cast, paper }) {
    const lines = listOf(scene.lines).slice(0, 3).map(String);
    const longest = Math.max(...lines.map((line) => noStars(line).length));
    const person = scene.who ? personFrom(scene, cast) : null;
    const isScared = person?.face === "scared";
    const shadowPerson = scene.shadow && personFrom(scene.shadow, cast).who;
    const shadow = scene.shadow ? shadowPerson || thingFor(scene.shadow) : undefined;
    const width = shadow && !shadowPerson ? 900 : person || shadow ? 1130 : 1700; // animals are wide
    const place = shadow ? { x: 1690, y: 880, z: 0.72 } : { x: 1570, y: 660, z: 0.88 };
    return {
      lay: "words",
      ...paper(1480),
      lines: lines.map((line) => [noStars(line), line.includes("*") ? 1 : 0]),
      font: Math.round(Math.min(230, 700 / lines.length, width / (0.53 * longest))),
      shake: isScared
        ? Math.max(
            0,
            lines.findIndex((line) => line.includes("*")),
          )
        : undefined,
      shadow,
      who: person ? { ...person, ...place, look: shadow ? [-0.7, -0.8] : [-0.4, 0.4] } : undefined,
    };
  },

  two(scene, { cast, paper, nameOnce }) {
    const mood = MOODS_OF_TWO.includes(scene.mood) ? scene.mood : "together";
    const things = thingsFor(scene.things);
    const people = listOf(scene.people)
      .slice(0, 2)
      .map((value) => {
        const person = personFrom(value, cast);
        return {
          ...person,
          ...faceSize(cast, person.who),
          look: [0.8, 0],
          name: nameOnce(person.who),
        };
      });
    const [a, b] = people;
    // A small person looks up, and the big one looks down.
    if (b && isKid(cast, a.who) !== isKid(cast, b.who)) {
      a.look = [0.8, isKid(cast, a.who) ? -0.5 : 0.35];
      b.look = [0.8, isKid(cast, b.who) ? -0.5 : 0.35];
    }
    return {
      lay: "two",
      ...paper(960),
      people,
      mood: mood === "together" ? "still" : mood,
      burst: mood !== "together" && things.length ? repeated(things) : undefined,
      top: mood === "friends" ? "red-heart" : mood === "together" ? things[0] : undefined,
      mid: scene.label && !(mood === "together" && things[0]) ? noStars(scene.label) : undefined,
    };
  },

  time(scene, { cast, paper }) {
    const label = noStars(scene.label ?? "");
    return {
      lay: "time",
      ...paper(1330),
      place: thingFor(scene.place) ?? "house",
      days: repeated([thingsFor(scene.things)[0] ?? "calendar"]),
      words: label,
      ws: fit(label, 110, 740),
      lock: ["prison", "castle"].includes(thingFor(scene.place)) ? "chains" : undefined,
      who: { ...personFrom(scene, cast), look: [0.4, 0.4] },
    };
  },

  thing(scene, { paper }) {
    const label = scene.label ? noStars(scene.label) : undefined;
    const things = thingsFor(scene.things);
    // The label sits at the top right, so nothing may land there.
    const places = AROUND.filter(([, x, y]) => !label || !(x > 1200 && y < 400));
    const start = 1.1;
    return {
      lay: "thing",
      ...paper(960),
      thing: thingFor(scene.thing) ?? "closed-book",
      ring: scene.ring ? start : undefined,
      arrow: scene.arrow ? start : undefined,
      name: label,
      nameAt: 1.7,
      nx: 1500,
      ny: 235,
      ns: label ? fit(label, 110, 740) : undefined,
      things: things.length
        ? putThings(things, places.slice(0, scene.ring || scene.arrow ? 3 : 5), 1.4, [960, 450])
        : [],
    };
  },

  way(scene, { cast, paper, nameOf }) {
    const [from, to] = listOf(scene.people).map((value) => personFrom(value, cast));
    return {
      lay: "way",
      ...paper(960),
      gives: thingFor(scene.thing) ?? "wrapped-gift",
      from: { ...from, look: [0.8, 0], name: nameOf(from.who) },
      to: { ...to, then: to.then ?? to.face, look: [0.5, 0], name: nameOf(to.who) },
    };
  },

  map(scene) {
    const thing = thingsFor(scene.thing)[0];
    const to = listOf(scene.to).filter(whereIs);
    const from = scene.from && whereIs(scene.from) ? scene.from : undefined;
    return {
      lay: "map",
      bg: "#7fb6dc",
      from,
      to,
      with: thing,
      least: 2.4 + (to.length + (from ? 1 : 0)) * 0.8,
    };
  },

  act(scene, { cast, paper, number }) {
    const people = listOf(scene.people)
      .slice(0, 3)
      .map((value) => {
        const { then, ...person } = personFrom(value, cast);
        return then ? { ...person, face: then } : person;
      });
    const things = thingsFor(scene.things);
    const isInBoat =
      people.some((p) => p.doing === "row") || BOATS.includes(String(thingFor(scene.thing)));
    if (isInBoat) {
      return {
        lay: "act",
        ...paper(960, { isOnWater: true }),
        who: `scene ${number} `,
        ...(things.length ? { x0: 1180, x1: 1100 } : { x0: 860, x1: 1060 }),
        boat: people.map((p) => ({
          face: p.face,
          who: p.who,
          doing: p.doing === "row" ? "row" : "sit",
        })),
        things: things.length ? putThings(things, NEXT_TO_BOAT, 1, [960, 450]) : [],
      };
    }
    return {
      lay: "act",
      ...paper(960),
      who: `scene ${number} `,
      x0: 900,
      x1: 1020,
      does: { people, ...(scene.thing ? { thing: scene.thing } : {}) },
      whole: thingFor(scene.thing),
      things: things.length ? putThings(things, AROUND.slice(0, 5), 1, [960, 450]) : [],
    };
  },
};

function endCard(title, forgot) {
  const lines = evenLines(noStars(title), 24);
  const longest = Math.max(1, ...lines.map((line) => line.length));
  const asks = forgot.flatMap((question) => evenLines(noStars(question), 44)).slice(0, 5);
  return {
    lay: "end",
    bg: "#17150F",
    dots: [[960, 540, 900, "rgba(255,194,26,.16)", 34]],
    lines,
    ts: Math.round(Math.min(220, 1640 / (0.53 * longest))),
    asks,
    s: asks.length ? 3.6 + asks.length * 0.7 : 3,
    feel: asks.length ? "silence" : "calm",
  };
}

// ---- The whole film ----

// voices = one clip { seconds, rate, L, R } for each scene, or null
function direct(list, voices = []) {
  const scenes = listOf(list?.scenes);
  if (scenes.length === 0) throw new Error('This list has no "scenes".');
  if (scenes[0].lay) return list; // already a full list, with every place in it

  // Everybody in a scene needs a look. Somebody who is not in the cast gets a normal one.
  const cast = {};
  const names = {};
  for (const [who, look] of Object.entries(list.cast ?? {})) {
    const { name, ...rest } = isObject(look) ? look : {};
    cast[who] = rest;
    if (name) names[who] = String(name).toUpperCase();
  }
  const everyone = scenes.flatMap((s) => [s.who, ...listOf(s.people)]).filter(Boolean);
  for (const value of everyone) {
    const who = isObject(value) ? value.who : value;
    if (who && !personFrom(who, cast).who) cast[who] = {};
  }

  const paper = makePaperPicker();
  const named = new Set();
  const nameOf = (who) => {
    named.add(who);
    return names[who];
  };
  // A name shows the first time we see somebody. After that we know them.
  const nameOnce = (who) => (named.has(who) ? undefined : nameOf(who));

  const firstTime = scenes.findIndex((scene) => scene.show === "time");
  const full = scenes.map((scene, number) => {
    // "time" works only once. After that, the same person with the same things around them.
    const isAgain = scene.show === "time" && number !== firstTime;
    const show = SCENES[scene.show] && !isAgain ? scene.show : "meet";
    const tools = {
      cast,
      nameOf,
      nameOnce,
      number,
      paper: (dotsX, more) => paper({ ...scene, show, ...more }, dotsX),
    };
    const { least = 0, ...made } = DIRECT[show](scene, tools);
    // Big words are already on the screen, so they need no words at the bottom.
    const captions = scene.says && show !== "words" ? captionsFor(scene.says) : null;
    const voice = voices[number] ?? null;
    let reading = 0;
    if (captions) reading = captions.total + 0.5;
    const rest = number === scenes.length - 1 ? LAST_REST : VOICE_REST;
    if (voice) reading = VOICE_LEAD + voice.seconds + rest;
    const s = Math.round(Math.max(SCENES[show].least, least, reading) * 10) / 10;

    // With a voice, the words at the bottom follow it.
    let start = voice ? VOICE_LEAD : 0.3;
    const speaking = voice ? voice.seconds : s - 0.5;
    const stretch = captions ? speaking / captions.total : 1;
    const say = captions?.parts.map((part, i) => {
      const end = start + captions.seconds[i] * stretch;
      const caption = [start, end, part];
      start = end;
      return caption;
    });
    const feeling = { tense: "tense", sad: "uneasy", happy: "warm", calm: "calm" }[
      feelingOf(scene)
    ];
    return { ...made, s, say, voice, feel: feeling };
  });

  full.push(endCard(String(list.title ?? ""), listOf(list.forgot).map(String)));
  return { title: list.title, mood: list.mood, cast, scenes: full };
}

// ---- Mistakes, in plain words ----

function findMistakes(list, story) {
  const mistakes = [];
  let at = "";
  const bad = (text) => mistakes.push(at + text);
  if (!isObject(list)) return ['this should be { "title": ..., "cast": ..., "scenes": [ ... ] }'];
  const scenes = listOf(list.scenes);
  if (scenes.length === 0) return ['there are no "scenes"'];
  if (scenes[0]?.lay) return []; // a full list, made by hand

  const cast = isObject(list.cast) ? list.cast : {};
  const names = Object.keys(cast);

  function checkWord(kind, word) {
    if (word === undefined || word === null) return;
    const found = typeof word === "string" ? B.closest(B.table(kind), word, kind) : null;
    if (found?.how === "exact") return;
    const options = Object.keys(B.table(kind)).map(B.nice).join(", ");
    bad(
      `no ${kind} called "${word}", ${found ? `the closest is "${B.nice(found.key)}"` : `pick from: ${options}`}`,
    );
  }
  function checkPerson(value) {
    const p = isObject(value) ? value : { who: value };
    if (!personFrom(p, cast).who)
      bad(`nobody called "${p.who}" is in the cast. It has: ${names.join(", ") || "nobody"}`);
    checkWord("face", p.face);
    checkWord("face", p.then);
    checkWord("doing", p.doing);
  }
  function checkThing(name) {
    if (!thingFor(name))
      bad(`there is no picture of "${name}". Name something else that you can see`);
  }
  function checkCopies(things) {
    const pictures = listOf(things).map(thingFor);
    for (const picture of new Set(pictures.filter(Boolean))) {
      const count = countOf(picture, pictures);
      const most = mostCopies(picture);
      if (count <= most) continue;
      bad(
        `the same small picture, "${B.nice(picture)}", is there ${count} times. ${most} is the most. Take some out, or show other things from the words`,
      );
    }
  }
  function checkPlace(name) {
    if (!whereIs(name))
      return bad(`"${name}" is not on our map. Use the country, or leave the map out`);
    const place = String(name).toLowerCase().replace(/^the /, "");
    if (story && !story.toLowerCase().includes(place)) {
      bad(`they never said "${name}". A map is only for places they said`);
    }
  }
  function checkLength(what, text) {
    if (typeof text !== "string") return bad(`"${what}" should be words in quotes`);
    if (noStars(text).length > LONGEST[what]) {
      bad(`"${text}" is too long for "${what}". Keep it under ${LONGEST[what]} letters`);
    }
  }

  for (const key of Object.keys(list)) {
    if (
      !["title", "mood", "cast", "scenes", "forgot", "answered", "notes", "draw", "drawn"].includes(
        key,
      )
    )
      bad(`no setting called "${key}"`);
  }
  if (!list.title) bad('the film needs a "title"');
  checkWord("mood", list.mood ?? "nothing");

  for (const [who, look] of Object.entries(cast)) {
    at = `cast, ${who}: `;
    if (!isObject(look)) {
      bad("should be { ... }");
      continue;
    }
    for (const kind of CAST_WORDS) listOf(look[kind]).forEach((word) => checkWord(kind, word));
    listOf(look.wears).forEach((word) => checkWord("wears", word));
    checkWord("colour", look.top);
    checkWord("colour", look.bottom);
    if (!look.hair) bad('has no "hair"');
  }

  scenes.forEach((scene, i) => {
    at = `scene ${i + 1}: `;
    if (!isObject(scene)) return bad('should be { "show": ... }');
    const kind = SCENES[scene.show];
    if (!kind)
      return bad(`no "show" called "${scene.show}", pick from: ${Object.keys(SCENES).join(", ")}`);

    for (const key of Object.keys(scene)) {
      if (![...EVERY_SCENE, ...kind.keys].includes(key)) {
        bad(`"${scene.show}" has no setting called "${key}". It has: ${kind.keys.join(", ")}`);
      }
    }
    for (const key of kind.needs)
      if (listOf(scene[key]).length === 0) bad(`"${scene.show}" needs "${key}"`);

    if (scene.show === "words") {
      listOf(scene.lines).forEach((line) => checkLength("line", line));
      if (listOf(scene.lines).length > 3) bad('"lines" can have 3 short lines, not more');
    } else if (!scene.says) bad('needs "says"');
    if (scene.says !== undefined) checkLength("says", scene.says);
    if (scene.label !== undefined) checkLength("label", scene.label);
    if (scene.size !== undefined) checkLength("size", scene.size);

    if (scene.who !== undefined) checkPerson(scene);
    listOf(scene.people).forEach(checkPerson);
    if (["two", "way"].includes(scene.show) && listOf(scene.people).length !== 2)
      bad(`"${scene.show}" needs 2 people`);
    if (scene.mood !== undefined && !MOODS_OF_TWO.includes(scene.mood))
      bad(`"mood" can be: ${MOODS_OF_TWO.join(", ")}`);
    if (scene.shadow !== undefined && !personFrom(scene.shadow, cast).who) checkThing(scene.shadow);

    listOf(scene.things).forEach(checkThing);
    checkCopies(scene.things);
    if (scene.thing !== undefined) checkThing(scene.thing);
    if (scene.place !== undefined) checkThing(scene.place);
    if (scene.from !== undefined) checkPlace(scene.from);
    if (scene.map !== undefined) checkPlace(scene.map);
    listOf(scene.to).forEach(checkPlace);

    if (scenes[i - 1]?.show === scene.show) {
      bad(`"${scene.show}" comes twice in a row. Show this one another way`);
    }
    if (scene.show === "time" && scenes.findIndex((other) => other.show === "time") < i) {
      bad('"time" can be used once in a film. Show this one another way');
    }
  });

  at = "";
  const used = Object.keys(BEST_PARTS).filter((part) => scenes.some(BEST_PARTS[part]));
  if (used.length < 2) {
    const others = Object.keys(BEST_PARTS).filter((part) => !used.includes(part));
    bad(
      `use at least 2 of the best parts, where the words fit. You could add: ${others.join(", ")}`,
    );
  }
  if (JSON.stringify(list).includes("???")) {
    bad('never write "???". If they said they forgot something, put it in "forgot" as a question');
  }
  listOf(list.forgot).forEach((question) => checkLength("question", question));
  if (listOf(list.forgot).length > 3)
    bad('"forgot" can have 3 questions, keep the ones that matter most');
  if (mistakes.length === 0) {
    const seconds = direct(list).scenes.reduce((sum, scene) => sum + scene.s, 0);
    // Every word of the story is in the film, so a long story makes a long film.
    if (seconds > 150) bad(`the film is ${Math.round(seconds)} seconds. Use fewer, fuller scenes`);
  }
  return mistakes;
}
