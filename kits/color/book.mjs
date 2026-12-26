// The notebook for one book. The model may read it, but only this file writes it.
// Each day keeps its own shots, so an old film never changes.
const LOOKS = ["colour", "ink", "paper"],
  BODY = [
    "age",
    "build",
    "height",
    "wears",
    "skin",
    "hair",
    "hairColour",
    "hairColor",
    "top",
    "bottom",
    "extra",
  ];
const plain = (n) =>
  String(n ?? "")
    .toLowerCase()
    .trim()
    .replace(/^(the|a|an|her|his|their|my)\s+/, "")
    .replace(/[\s_-]+/g, " ");
const list = (v) =>
  v === undefined || v === null || v === false ? [] : Array.isArray(v) ? v : [v];

export const newBook = (id) => ({ id, title: "", days: [] });
export const now = (book) =>
  book.days.at(-1)?.after ?? { look: null, mood: null, cast: {}, story: "", unknown: [] };

// Everybody keeps the look they got on the day we met them, whatever the model says later.
export function lock(film, book, B) {
  const was = now(book),
    cast = structuredClone(was.cast),
    find = (n) => Object.keys(cast).find((k) => plain(k) === plain(n));
  const whole = (d, i) => {
    const p = B.person(d, i);
    return Object.fromEntries(
      [
        "age",
        "build",
        "height",
        "wears",
        "skin",
        "hair",
        "hairColour",
        "top",
        "bottom",
        "extra",
      ].map((k) => [k, p[k]]),
    );
  };
  const meet = (n, d) => {
    const k = find(n);
    if (k) return k;
    const name = plain(n);
    cast[name] = whole({ ...d, who: name }, Object.keys(cast).length);
    return name;
  };
  for (const [n, d] of Object.entries(film.cast ?? {}))
    if (d && typeof d === "object" && d.face !== "???" && !d.unknown) meet(n, d);
  for (const s of film.shots) {
    if (!s || typeof s !== "object") continue;
    const key = s.people !== undefined ? "people" : s.person !== undefined ? "person" : null;
    if (!key || typeof s[key] === "number" || (typeof s[key] === "string" && !find(s[key])))
      continue;
    s[key] = list(s[key]).map((p) => {
      if (typeof p === "string") return { who: find(p) ?? p };
      if (!p || typeof p !== "object") return p;
      if (p.face === "???" || p.unknown) {
        const { who, ...rest } = p;
        for (const k of BODY) delete rest[k];
        return rest;
      }
      if (!p.who) return p;
      const who = meet(p.who, p),
        q = { ...p, who };
      for (const k of BODY) delete q[k];
      return q;
    });
  }
  film.cast = cast;
  film.look = was.look ?? (LOOKS.includes(film.look) ? film.look : "colour");
  film.mood = was.mood ?? film.mood ?? "story";
  // nobody can be revealed if nobody was hidden
  if (!was.unknown.length)
    for (const s of film.shots)
      for (const p of list(s?.people ?? s?.person))
        if (p && typeof p === "object") delete p.revealed;
  return film;
}

// Day 2 and later open on the last thing we saw.
export function withRecap(film, book) {
  const last = book.days.at(-1)?.shots.at(-1);
  if (!last) return film;
  const { voice, ...shot } = structuredClone(last);
  return {
    ...film,
    shots: [
      { ...shot, seconds: 3, recap: true },
      ...film.shots.map((s, i) => (i ? s : { ...s, transition: "fade" })),
    ],
  };
}

export function remember(book, ramble, film) {
  const was = now(book),
    n = film.notes ?? {},
    words = (v) =>
      list(v)
        .map(String)
        .map((s) => s.trim())
        .filter((s) => s && !/^(nothing|none|no one|n\/a)\.?$/i.test(s));
  book.title ||= film.title ?? "";
  book.days.push({
    ramble,
    title: film.title ?? "",
    shots: film.shots,
    after: {
      look: film.look,
      mood: film.mood,
      cast: film.cast,
      story:
        typeof n.story === "string" && n.story.trim()
          ? n.story.trim()
          : [was.story, ramble].filter(Boolean).join(" "),
      unknown: n.still_unknown === undefined ? was.unknown : words(n.still_unknown),
    },
  });
}

// What the model is told about the days before.
export function before(book) {
  if (!book?.days.length) return "";
  const w = now(book),
    last = book.days.at(-1).shots.at(-1);
  return `# This book so far
This is day ${book.days.length + 1}. They've read more, and this film carries on from the last one.

- The story so far: ${w.story}
- What they said each day: ${book.days.map((d, i) => `day ${i + 1}: "${d.ramble}"`).join(" ")}
- Still unknown: ${w.unknown.join("; ") || "nothing"}
- The people: ${JSON.stringify(w.cast)}
- The last shot they saw: ${JSON.stringify(last)}

Rules for today:
- Only tell what's new in today's ramble. Don't retell the story so far.
- We replay the last shot for you before yours, so start with the next thing that happens.
- Use the same names for the same people. They already have a look, so don't describe them again. Only put new people in "cast".
- If today's ramble says who a hidden person was, show it once: a close face of that person, by name, with "revealed": true. Build up to it. If they're new, put them in "cast".
- If they changed their mind about something, tell it that way. The old film stays as it was.

`;
}

// Every day in a row, exactly as they were.
export const wholeFilm = (book) => ({
  title: book.title || "The whole thing",
  look: now(book).look,
  mood: now(book).mood,
  cast: now(book).cast,
  shots: book.days.flatMap((d, n) =>
    d.shots.map((s, i) => (n && !i ? { ...s, transition: "fade" } : s)),
  ),
});
