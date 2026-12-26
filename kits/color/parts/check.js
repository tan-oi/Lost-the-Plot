// check.js: reads a shot list and says in plain words what's wrong with it. It uses the same tables and the same "closest" as the films.
// B.check(list or text, { clips }) gives { ok, fix: [...], notes: [...], shots, seconds }. fix = wrong, notes = it'll play, but maybe not how you meant.
(function (root) {
  const B = root.B,
    nice = (k) => String(k).replace(/_/g, " ");
  // what to call each kind of option, and which setting it belongs to
  const CALL = {
    shot: "shot",
    place: "place",
    time: "time",
    transition: "transition",
    camera: "camera move",
    mood: "mood",
    wears: "clothes",
    height: "height",
    face: "face",
    doing: "action",
    creatureDoing: "creature action",
    kind: "creature",
    creatureColour: "colour",
    colour: "clothes colour",
    hairColour: "hair colour",
    thing: "thing",
    state: "state",
  };
  const KEYS = {
    film: ["title", "look", "mood", "cast", "shots", "notes", "captions"],
    shot: [
      "shot",
      "place",
      "kind",
      "time",
      "seconds",
      "says",
      "people",
      "person",
      "creatures",
      "creature",
      "things",
      "thing",
      "meets",
      "becomes",
      "unknown",
      "between",
      "transition",
      "camera",
      "voice",
      "recap",
      "from",
      "to",
    ],
    person: [
      "who",
      "age",
      "build",
      "height",
      "wears",
      "hat",
      "skin",
      "hair",
      "hairColour",
      "hairColor",
      "face",
      "turns_to",
      "doing",
      "top",
      "bottom",
      "extra",
      "holds",
      "looks_at",
      "unknown",
      "revealed",
    ],
    creature: ["who", "kind", "colour", "color", "face", "doing", "count", "looks_at", "unknown"],
    thing: ["what", "state", "colour", "color", "face", "amount", "unknown"],
  };
  const obj = (v) => v && typeof v === "object" && !Array.isArray(v),
    list = (v) => (v === undefined || v === null || v === false ? [] : Array.isArray(v) ? v : [v]),
    isA = (w) => (/^[aeiou]/.test(w) ? "an " : "a ") + w;
  const show = (v) => (typeof v === "string" ? `'${v}'` : JSON.stringify(v));
  // where in the text the JSON broke
  const where = (str, e) => {
    const m = String(e.message),
      a = m.match(/line (\d+)/i),
      p = m.match(/position (\d+)/i);
    return a ? +a[1] : p ? str.slice(0, +p[1]).split("\n").length : null;
  };

  B.check = (input, opt = {}) => {
    const fix = [],
      notes = [];
    let json = input,
      at = "";
    const bad = (m) => {
        m = at + m;
        if (!fix.includes(m)) fix.push(m);
      },
      note = (m) => {
        m = at + m;
        if (!notes.includes(m)) notes.push(m);
      };
    const end = (f) => ({
      ok: !fix.length,
      fix,
      notes,
      shots: f ? f.shots.length : 0,
      seconds: f ? Math.round(f.seconds * 10) / 10 : 0,
    });
    if (typeof input === "string") {
      if (!input.trim()) {
        bad("the list is empty");
        return end();
      }
      try {
        json = B.readList(input);
      } catch (e) {
        let ln = null;
        try {
          JSON.parse(input);
        } catch (e2) {
          ln = where(input, e2);
        }
        bad(
          `this isn't readable JSON${ln ? `, it breaks at line ${ln}` : ""}. Look for a missing comma, quote or bracket just before that`,
        );
        return { ...end(), lost: true };
      }
    }
    if (Array.isArray(json)) json = { shots: json };
    if (obj(json) && json.look === "paper" && B.checkPaper) return B.checkPaper(json, opt);
    if (!obj(json)) {
      bad('this should be { "mood": ..., "shots": [ ... ] }');
      return end();
    }

    // one option: is the name in the box?
    const word = (kind, v, pre = "") => {
      if (v === undefined || v === null || v === "") return null;
      const t = B.table(kind),
        c = typeof v === "string" || typeof v === "number" ? B.closest(t, v, kind) : null;
      if (c && c.how === "exact") return c.key;
      bad(
        `${pre}no ${CALL[kind] || kind} called ${show(v)}, ${c ? `closest is '${nice(c.key)}'` : `pick from ${Object.keys(t).map(nice).join(", ")}`}`,
      );
      return c ? c.key : null;
    };
    // a setting nobody reads
    const keys = (o, k, pre = "") => {
      for (const q of Object.keys(o))
        if (!KEYS[k].includes(q)) {
          if (q === "???") continue;
          const n = B.closest(
            Object.fromEntries(KEYS[k].map((z) => [z.toLowerCase(), z])),
            q,
            "setting",
          );
          const real = n && KEYS[k].find((z) => z.toLowerCase() === n.key);
          bad(
            `${pre}no setting called '${q}'${real ? `, closest is '${real}'` : ", so it does nothing"}`,
          );
        }
    };
    const text = (v, name) => {
      if (v !== undefined && v !== null && typeof v !== "string")
        bad(`'${name}' should be words in quotes`);
    };
    const faceOK = (v, pre) => {
      if (v === "???" || v === "none" || v === false || v === true) return;
      word("face", v, pre);
    };

    const cast = obj(json.cast) ? json.cast : {};
    if (json.cast !== undefined && !obj(json.cast)) bad(`'cast' should be { "name": { ... } }`);
    const person = (p, pre) => {
      if (typeof p === "string") p = { who: p };
      if (!obj(p)) {
        bad(`${pre}should be { ... } or a name from the cast, not ${show(p)}`);
        return;
      }
      keys(p, "person", pre);
      for (const k of ["age", "build", "skin", "hair", "doing"]) word(k, p[k], pre);
      word("hairColour", p.hairColour || p.hairColor, pre);
      word("colour", p.top, pre);
      word("colour", p.bottom, pre);
      faceOK(p.face, pre);
      word("face", p.turns_to, pre);
      word("height", p.height, pre);
      list(p.wears).forEach((e) => word("wears", e, pre));
      if (p.hat && p.hat !== true) word("wears", p.hat, pre);
      list(p.extra).forEach((e) => word("extra", e, pre));
      if (p.holds) thing(p.holds, pre + "holds: ");
      if (p.looks_at !== undefined && !["camera", "person", "up"].includes(p.looks_at))
        bad(`${pre}'looks_at' can be camera, person or up, not ${show(p.looks_at)}`);
      if (p.doing === "read" && !p.holds)
        note(`${pre}is reading but holds nothing. Add "holds": "book"`);
    };
    const creature = (c, pre) => {
      if (typeof c === "string") c = B.CREATURES.colour[c] ? { colour: c } : { kind: c };
      if (!obj(c)) {
        bad(`${pre}should be { ... } or a kind of creature, not ${show(c)}`);
        return;
      }
      keys(c, "creature", pre);
      if (!(c.kind && B.CREATURES.colour[c.kind])) word("kind", c.kind, pre);
      word("creatureColour", c.colour || c.color, pre);
      faceOK(c.face, pre);
      word("creatureDoing", c.doing, pre);
      const n = c.count;
      if (
        n !== undefined &&
        n !== "few" &&
        n !== "many" &&
        !(typeof n === "number" && n >= 1 && n <= 30)
      )
        bad(`${pre}'count' can be 1 to 30, "few" or "many", not ${show(n)}`);
    };
    const states = (what, v, pre) =>
      list(v).forEach((q) => {
        const k = word("state", q, pre);
        if (k && k !== "normal" && !(B.STATES[what] || []).includes(k))
          bad(
            `${pre}${isA(what)} can't be '${nice(k)}', ${B.STATES[what] ? `only ${B.STATES[what].concat("normal").join(", ")}` : "it only has one look"}`,
          );
      });
    const thing = (n, pre) => {
      if (typeof n === "string") n = { what: n };
      if (!obj(n)) {
        bad(`${pre}should be { "what": ... } or a thing, not ${show(n)}`);
        return;
      }
      keys(n, "thing", pre);
      if (!n.what) {
        bad(`${pre}has no 'what'`);
        return;
      }
      if (B.isBeast({ kind: String(n.what).toLowerCase() })) {
        creature(
          {
            kind: String(n.what).toLowerCase(),
            colour: n.colour || n.color,
            face: n.face === true || n.face === false ? undefined : n.face,
          },
          pre,
        );
        return;
      }
      /* an animal is fine as a thing too */ const k = word("thing", n.what, pre);
      if (k) states(k, n.state, pre);
      word("creatureColour", n.colour || n.color, pre);
      faceOK(n.face, pre);
    };

    keys(json, "film");
    text(json.title, "title");
    if (json.mood === undefined) note("no 'mood', so it gets science");
    else word("mood", json.mood);
    for (const k in cast) {
      at = `cast, ${k}: `;
      person(cast[k], "");
    }
    at = "";
    if (!Array.isArray(json.shots) || !json.shots.length) {
      bad("there are no 'shots'");
      return end();
    }
    let asks = 0,
      first = null;
    json.shots.forEach((d, i) => {
      at = `shot ${i + 1}: `;
      if (!obj(d)) {
        bad(`should be { "shot": ... }, not ${show(d)}`);
        return;
      }
      const o = (() => {
        const k = B.notes.length,
          q = B.readShot(d, cast);
        B.notes.length = k;
        return q;
      })(); // what the film will make of it
      keys(d, "shot");
      if (d.shot === undefined) bad("doesn't say which 'shot' it is, so it would be far");
      else word("shot", d.shot);
      if (d.place === undefined) note("has no place, so it gets night hills");
      else word("place", obj(d.place) ? d.place.name : d.place);
      list(d.time).forEach((q) => word("time", q));
      if (Array.isArray(d.time) && d.time.length > 2) bad("'time' takes one or two, not more");
      word("transition", d.transition);
      word("camera", d.camera);
      const pe = d.people !== undefined ? d.people : d.person;
      if (typeof pe === "number") {
        if (pe < 0 || pe > 12) bad(`'people' can be up to 12, not ${pe}`);
      } else if (
        typeof pe === "string" &&
        /^(everyone|everybody|crowd|all|many|people)$/i.test(pe)
      ) {
        /* fine */
      } else
        list(pe).forEach((p, j) => {
          const nm = typeof p === "string" ? p : obj(p) && p.who;
          if (typeof p === "string" && !cast[p]) {
            bad(
              `nobody called '${p}' in the cast${Object.keys(cast).length ? `, it has ${Object.keys(cast).join(", ")}` : ""}`,
            );
            return;
          }
          if (nm && Object.keys(cast).length && !cast[nm] && Object.keys(p).length < 3)
            note(`'${nm}' isn't in the cast, so they get a made-up look`);
          person(p, list(pe).length > 1 ? `person ${j + 1}: ` : "");
        });
      const cr = list(d.creatures !== undefined ? d.creatures : d.creature);
      cr.forEach((c, j) => creature(c, cr.length > 1 ? `creature ${j + 1}: ` : ""));
      const th = list(d.things !== undefined ? d.things : d.thing);
      th.forEach((n, j) => thing(n, th.length > 1 ? `thing ${j + 1}: ` : ""));
      if (d.meets) {
        if (typeof d.meets !== "string") bad("'meets' should be one kind of creature");
        else word("kind", d.meets);
        if (!["close_face", "travel_through"].includes(o.shot))
          note(`'meets' only does something in close face and travel through`);
      }
      if (d.becomes !== undefined && d.becomes !== null) {
        const b = d.becomes;
        if (o.shot !== "big_reveal") note(`'becomes' only does something in a big reveal`);
        if (Array.isArray(b)) b.forEach((c) => creature(c, "becomes: "));
        else if (obj(b)) thing(b, "becomes: ");
        else {
          const all = Object.assign(
              {},
              B.table("thing"),
              B.table("state"),
              B.table("creatureColour"),
              B.table("kind"),
            ),
            k = String(b)
              .toLowerCase()
              .trim()
              .replace(/[\s-]+/g, "_");
          if (!all[k] && !(k in all)) {
            const c =
              B.closest(B.table("state"), b, "state") ||
              B.closest(B.table("thing"), b, "thing") ||
              B.closest(B.table("kind"), b, "kind");
            bad(`can't become ${show(b)}${c ? `, closest is '${nice(c.key)}'` : ""}`);
          } else if (k in B.table("state") && k !== "normal") {
            if (o.things[0]) states(o.things[0].what, k, "becomes: ");
            else bad(`becomes '${b}', but there's no thing to turn`);
          }
        }
      }
      if (o.why) bad(`${nice(o.asked)} ${o.why}. Use ${nice(o.shot)}, or change who's in it`);
      if (
        d.unknown === "person" &&
        o.people.length > 1 &&
        !list(pe).some((p) => {
          const q = typeof p === "string" ? cast[p] : p;
          return obj(q) && (q.face === "???" || q.unknown);
        })
      )
        bad(`says "unknown": "person" but not which one. Give that person "face": "???"`);
      // the ???
      let un = d.unknown !== undefined ? d.unknown : d["???"];
      if (d.between) un = { between: d.between };
      if (un) {
        asks++;
        if (obj(un)) {
          const q = list(un.between);
          if (q.length !== 2) bad(`the ??? needs two ends, like { "between": ["sun", "sky"] }`);
          const here = [
            ...o.people.map((p) => p.who),
            ...o.creatures.map((c) => c.kind),
            ...o.creatures.map((c) => c.who),
            ...o.things.map((n) => n.what),
            "sky",
          ];
          q.forEach((w) => {
            const k = String(w).toLowerCase(),
              t = B.closest(B.table("thing"), w, "thing"),
              c = B.closest(B.table("kind"), w, "kind");
            if (!here.includes(k) && !(t && here.includes(t.key)) && !(c && here.includes(c.key)))
              note(`the ??? is next to '${w}', which isn't in this shot`);
          });
        } else if (!["person", "thing", "between", true].includes(un))
          bad(`'unknown' can be "person", "thing" or { "between": [...] }, not ${show(un)}`);
      }
      // time and words
      if (d.seconds !== undefined && typeof d.seconds !== "number")
        bad(`'seconds' should be a number, not ${show(d.seconds)}`);
      else if (d.seconds < 1.2 || d.seconds > 20)
        bad(
          `${d.seconds} seconds is too ${d.seconds > 20 ? "long, the most is 20" : "short, the least is 1.2"}`,
        );
      text(d.says, "says");
      text(d.voice, "voice");
      const clip = B.findClip(opt.clips, o, i);
      if (o.voice && opt.clips && !clip) bad(`no voice clip called '${o.voice}'`);
      if (o.says) {
        const n = o.says.split(/\s+/).length;
        if (o.says.length > 115) note(`the words are long (${n}). Split them over two shots`);
        else if (!clip && n / o.seconds > 3.6)
          note(
            `${n} words in ${o.seconds} seconds is hard to read. Give it about ${Math.ceil(n / 3)}`,
          );
      }
      // things the shot has no room for
      const nP = o.people.length,
        nC = o.creatures.length,
        nT = o.things.length,
        small = nT && B.THINGS.def[o.things[0].what].small,
        lost = [];
      if (o.shot === "far" && nP > 6) lost.push("far fits 6 people");
      if (o.shot === "close_face") {
        if (nP + nC + nT > 2) lost.push("close face fits two: a face and what it looks at");
        if (!nP && nC && nT) {
          /* a creature and a thing: fine */
        }
      }
      if (o.shot === "two_together") {
        if (nP > 2) lost.push("two together fits 2 people");
        else if (nP + nC + (small ? 0 : nT) < 2)
          note(`two together has only one in it, so a made-up person fills the other side`);
      }
      if (o.shot === "crowd" && nT > 1) lost.push("a crowd has room for one thing");
      if (o.shot === "big_reveal") {
        if (nT > 1) lost.push("a big reveal has room for one thing");
        if (nT && nC)
          lost.push("a big reveal shows a thing or creatures, so the creatures won't be there");
        if (nP > 6 && !o.everyone) lost.push("a big reveal fits 6 people");
      }
      if (o.shot === "travel_through") {
        if (nC && nT)
          lost.push("creatures and a thing don't travel together, so the thing won't be there");
        if (nT > 1) lost.push("travel through has room for one thing");
        if (!nC && !small && nP > 4) lost.push("travel through fits 4 people walking");
      }
      if (o.people.some((p) => B.pairs[p.doing]) && !o.pairs.length)
        note(
          `${nice(o.people.find((p) => B.pairs[p.doing]).doing)} takes two people, in far or two together`,
        );
      if (o.people.some((p) => p.holds && B.rigs(p.doing)))
        note("somebody has their hands full, so what they hold will not be there");
      lost.forEach(note);
      if (o.creatures.some((c) => c.doing === "multiply") && o.shot !== "crowd")
        note("'multiply' only works in a crowd");
      if (
        o.people.some((p) => p.doing === "ride" && !p.mount) &&
        o.creatures.some((c) => B.isBeast(c)) &&
        ["far", "travel_through"].includes(o.shot)
      )
        note("a ride needs a horse, an elephant, a cow or a lion, so this one is on a bicycle");
      if (o.creatures.some((c) => c.doing === "chase") && o.shot !== "travel_through")
        note("'chase' only works in travel through");
      if (!nP && !nC && !nT)
        note(
          "has nobody and nothing in it" +
            (o.shot === "far" ? "" : ", so someone made-up steps in"),
        );
      if (!i) first = o;
    });
    at = "";
    if (asks > 1) note(`${asks} shots have a ???. It hits hardest once`);
    const keep = B.notes.length,
      f = B.film(json, opt);
    B.notes.length = keep;
    return end(f);
  };
  // the same thing as lines of text
  B.checkText = (r) => [
    ...r.fix,
    ...r.notes.map((m) => "maybe: " + m),
    r.fix.length
      ? `${r.fix.length} thing${r.fix.length > 1 ? "s" : ""} to fix.${r.lost ? "" : " It still plays, with the closest option each time."}`
      : `All good. ${r.shots} shot${r.shots === 1 ? "" : "s"}, ${r.seconds} seconds.`,
  ];
})(typeof window !== "undefined" ? window : globalThis);
