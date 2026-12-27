// shots.js: far, close face, two together, crowd, travel through, big reveal.
// A shot knows where everybody stands. The list never gives a position, only names and options.
(function (root) {
  const B = root.B,
    {
      mix,
      cl,
      lerp,
      pr,
      io,
      out,
      sm,
      back,
      hash,
      fill,
      form,
      at,
      circ,
      ell,
      rrect,
      line,
      layer,
      toScreen,
    } = B;
  const s = Math.sin,
    S = (B.SHOTS = {});
  B.alias.shot = {
    wide: "far",
    far_away: "far",
    establishing: "far",
    landscape: "far",
    close: "close_face",
    closeup: "close_face",
    close_up: "close_face",
    face: "close_face",
    portrait: "close_face",
    two: "two_together",
    pair: "two_together",
    meeting: "two_together",
    conversation: "two_together",
    together: "two_together",
    group: "crowd",
    everyone: "crowd",
    many: "crowd",
    travel: "travel_through",
    journey: "travel_through",
    through: "travel_through",
    fly: "travel_through",
    reveal: "big_reveal",
    explode: "big_reveal",
    transform: "big_reveal",
  }; // other words for the same shot

  // ---- handing something over, left to right. g = 0..1 through the whole move.
  // The giver slides one hand across behind it, holds it out, both have it for a moment, then the taker draws it in.
  const HAND = (g, xa, ya, xb, yb, hw) => {
    const m1 = (xa + xb) / 2,
      f1 = io(pr(g, 0.16, 0.46)),
      f2 = io(pr(g, 0.56, 0.86)),
      cx = lerp(lerp(xa, m1, f1), xb, f2),
      cy = lerp(ya, yb, sm(pr(g, 0.2, 0.8))) - 16 * s(pr(g, 0.16, 0.86) * Math.PI);
    const a = io(pr(g, 0.02, 0.16)),
      b = io(pr(g, 0.84, 0.98)),
      y = cy + 6,
      l = cx - hw,
      r = cx + hw;
    const giver = {
      left: { x: l, y, w: 1 - sm(pr(g, 0.16, 0.28)), inw: 1, hold: g < 0.16 },
      right: {
        x: lerp(r, l, a),
        y: y + 14 * s(a * Math.PI),
        w: 1 - sm(pr(g, 0.57, 0.72)),
        inw: a < 0.5 ? -1 : 1,
        hold: g < 0.57 && (a <= 0.02 || g >= 0.16),
      },
    };
    const taker = {
      left: {
        x: lerp(r, l, b),
        y: y + 14 * s(b * Math.PI),
        w: sm(pr(g, 0.2, 0.44)),
        inw: b < 0.5 ? -1 : 1,
        hold: g >= 0.45 && (g < 0.84 || b >= 0.98),
      },
      right: { x: r, y, w: sm(pr(g, 0.7, 0.83)), inw: -1, hold: g >= 0.84 },
    };
    return { x: cx, y: cy, giver, taker };
  };
  const chest = (p, y, z, n, size) => {
    const A = B.frame(p);
    return (
      y - 234 * A.body * z + Math.max(58 * A.body * z, (B.gripHeight(n) * size) / 100 + 12 * z)
    );
  };
  const hi = (p) => (p.height === "tall" ? 100 : 0) + (p.hat ? 70 : 0);
  // ================= the camera =================
  // Left alone, every shot has its own small move. "camera" asks for a bigger one. First we look through the shot to see where the
  // faces are (once, very small), then move as far as we can with every one of them, and the words, still in the picture.
  B.CAMERAS = {
    push_in: 1.5,
    pull_back: 1.5,
    fast_zoom: 1.62,
    shake: 1.07,
    follow: 1.24,
    still: 1,
  }; // how close it gets
  B.alias.camera = {
    zoom_in: "push_in",
    zoom: "push_in",
    closer: "push_in",
    dolly_in: "push_in",
    slow_zoom: "push_in",
    zoom_out: "pull_back",
    pull_out: "pull_back",
    dolly_out: "pull_back",
    back: "pull_back",
    crash_zoom: "fast_zoom",
    quick_zoom: "fast_zoom",
    snap_zoom: "fast_zoom",
    punch_in: "fast_zoom",
    handheld: "shake",
    shaky: "shake",
    earthquake: "shake",
    track: "follow",
    tracking: "follow",
    pan: "follow",
    chase: "follow",
    none: "still",
    static: "still",
    fixed: "still",
    locked: "still",
  };
  const scout = (o, D) => {
    const N = o.people.some((p) => p.doing === "fall") ? 27 : 9,
      k = 1 / 16,
      g = B.g,
      was = B.quality,
      L = [],
      light = B.light,
      c = B.newCanvas(120, 68);
    B.g = c.getContext("2d");
    for (let i = 0; i < N; i++) {
      const u = 0.015 + (0.97 * i) / (N - 1),
        q = (B.seen = []);
      q.k = k;
      B.g.setTransform(k, 0, 0, k, 0, 0);
      try {
        S[o.shot](o, u * D, u, D);
      } finally {
        B.seen = null;
      }
      q.u = u;
      L.push(q);
    }
    B.g = g;
    B.quality = was;
    B.light = light;
    const n = L[N - 1].length,
      inn = (q) => q[0] > -6 && q[1] > -30 && q[2] < 1926 && q[3] < 1086;
    for (let i = N - 2; i >= 0; i--)
      if (L[i].length !== n) {
        const q = L[i + 1].slice();
        q.cam = L[i + 1].cam;
        q.u = L[i].u;
        L[i] = q;
      }
    const all = [...Array(n).keys()];
    let keep = all.filter((j) => L.filter((q) => inn(q[j])).length > N * 0.6 && inn(L[N >> 1][j]));
    if (o.shot === "crowd" || o.everyone) {
      const h = (j) => L[N - 1][j][4],
        m = Math.max(0, ...keep.map(h).filter((q) => q < 50));
      keep = keep.filter((j) => h(j) > m * 0.84);
    }
    for (const j of keep) {
      const good = L.map((q) => (inn(q[j]) ? q[j] : null));
      L.forEach((q, i) => {
        if (!good[i]) {
          let d = 1;
          while (!good[i - d] && !good[i + d]) d++;
          q[j] = good[i - d] || good[i + d];
        }
      });
    }
    const boxes = L.map((q) => {
      const cam = q.cam || { x: 0, y: 0, z: 1 },
        js = keep.length
          ? keep
          : all.filter((j) => inn(q[j]) && Math.abs((q[j][0] + q[j][2]) / 2 - 960) < 420);
      if (!js.length) return null;
      const b = [
        Math.min(...js.map((j) => q[j][0])),
        Math.min(...js.map((j) => q[j][1])),
        Math.max(...js.map((j) => q[j][2])),
        Math.max(...js.map((j) => q[j][3])),
      ];
      return [
        (b[0] - 960) / cam.z + 960 + cam.x,
        (b[1] - 540) / cam.z + 540 + cam.y,
        (b[2] - 960) / cam.z + 960 + cam.x,
        (b[3] - 540) / cam.z + 540 + cam.y,
      ];
    });
    // steps and gallops go up and down: one box round all of it, so the camera doesn't bounce along. Only somebody who really crosses the picture gets followed
    const cams = L.map((q) => q.cam || { x: 0, y: 0, z: 1 }),
      goes = cams[N - 1].x - cams[0].x,
      whole = keep.length > 0 && boxes.every(Boolean),
      off = (i) => (Math.abs(goes) > 400 ? cams[i].x : 0),
      rel = whole ? boxes.map((b, i) => [b[0] - off(i), b[1], b[2] - off(i), b[3]]) : null,
      mids = rel ? rel.map((b) => (b[0] + b[2]) / 2) : [0],
      held =
        whole && Math.max(...mids) - Math.min(...mids) < 170
          ? [0, 1, 2, 3].map((j) => Math[j < 2 ? "min" : "max"](...rel.map((b) => b[j])))
          : null;
    return {
      boxes: held
        ? rel.map((b, i) => held.map((q, j) => (j % 2 ? q : q + off(i))))
        : whole
          ? boxes
          : null,
      sure: keep.length > 0,
      cams,
      goes,
      held,
    };
  };
  const shoot = (o, cam, t, D) => {
    if (B.seen) {
      B.seen.cam = { x: cam.x, y: cam.y, z: cam.z };
      return cam;
    }
    if (!o.camera) return cam;
    const M = o.scouted || (o.scouted = scout(o, D)),
      k = o.camera,
      u = cl(t / D),
      N = M.cams.length,
      i = cl((u - 0.015) / 0.97) * (N - 1),
      i0 = Math.min(N - 2, Math.floor(i)),
      v = i - i0,
      going = Math.abs(M.goes) > 400;
    let F = M.held
      ? [M.held[0] + (going ? cam.x : 0), M.held[1], M.held[2] + (going ? cam.x : 0), M.held[3]]
      : M.boxes
        ? M.boxes[i0].map((q, j) => {
            const P = (d) => M.boxes[cl(i0 + d, 0, N - 1)][j],
              a = (P(1) - P(-1)) / 2,
              b = (P(2) - q) / 2,
              e = P(1),
              v2 = v * v,
              v3 = v2 * v;
            return (
              (2 * v3 - 3 * v2 + 1) * q +
              (v3 - 2 * v2 + v) * a +
              (3 * v2 - 2 * v3) * e +
              (v3 - v2) * b
            );
          })
        : null;
    const mid = M.cams[(N - 1) >> 1],
      H = going || !F ? cam : { x: mid.x, y: mid.y, z: mid.z },
      l = 54,
      r = 1866,
      top = 40,
      b = o.says ? 912 : 1040;
    // how close, and how much of the way from the shot's own framing to the faces
    let m = B.CAMERAS[k],
      w = 0,
      dx = 0,
      dy = 0;
    const t0 = Math.min(D * 0.4, 1.7);
    if (k === "push_in") {
      const e = sm(u);
      m = lerp(1, m, e);
      w = e;
    } else if (k === "pull_back") {
      const e = 1 - sm(pr(u, 0.04, 0.92));
      m = lerp(1, m, e);
      w = e;
    } else if (k === "fast_zoom") {
      const a = t - t0,
        e =
          a < 0
            ? 0
            : a < 0.3
              ? out(a / 0.3)
              : 1 + 0.05 * Math.exp(-(a - 0.3) * 5) * s((a - 0.3) * 21);
      m = lerp(1, m, e) + (a > 0.3 ? 0.02 * (a - 0.3) : 0);
      w = cl(e);
    } else if (k === "shake") {
      const q = 0.7 + 0.3 * s(t * 2.3);
      dx = q * (13 * s(t * 37) + 9 * s(t * 53 + 1));
      dy = q * (10 * s(t * 43 + 2) + 7 * s(t * 61));
    } else if (k === "follow") {
      w = 1;
      if (going) {
        w = 0.35;
        dy = 9 * s(t * 2.1);
      } else if (F && Math.abs(M.boxes[N - 1][0] - M.boxes[0][0]) < 120)
        dx = lerp(-130, 130, sm(u));
    }
    let zMax = 9;
    if (M.boxes)
      for (const q of M.boxes)
        zMax = Math.min(
          zMax,
          (r - l) / Math.max(1, q[2] - q[0]),
          (b - top) / Math.max(1, q[3] - q[1]),
        );
    const base = k === "still" || k === "shake" ? H.z : Math.min(H.z, 1.1);
    if (!F) zMax = 1.42; // people come and go here, so stay with the middle
    const z = Math.max(
      1,
      Math.min(base * m, Math.max(zMax * (k === "fast_zoom" ? 0.97 : 1), 1)) +
        (zMax < base * m && k === "fast_zoom"
          ? 0.012 * Math.exp(-Math.max(0, t - t0 - 0.3) * 5) * s(Math.max(0, t - t0 - 0.3) * 21)
          : 0),
    );
    let x = 960 + H.x,
      y = 540 + H.y;
    if (F) {
      x = lerp(x, (F[0] + F[2]) / 2, w);
      y = lerp(y, (F[1] + F[3]) / 2 + 60 / z, w);
    }
    if (k === "still" && going && F) {
      const room = Math.max(0, (r - l) / z - (F[2] - F[0])),
        T = Math.abs(M.goes);
      x = 960 + mid.x + (cam.x - mid.x) * (1 - Math.min(1, room / T));
    }
    x += dx;
    y += dy;
    if (H.z >= 1) y = Math.max(540 / z - 40, Math.min(y, 540 + H.y + 540 * (1 - 1 / z) + 40));
    if (F) {
      const fit = (c, a0, a1) => (a0 > a1 ? (a0 + a1) / 2 : cl(c, a0, a1)),
        pad = k === "shake" ? 26 : 0;
      x = fit(x, F[2] - (r - pad - 960) / z, F[0] + (960 - l - pad) / z);
      y = fit(y, F[3] - (b - 540) / z, F[1] + (540 - top) / z);
    }
    return Object.assign(cam, { x: x - 960, y: y - 540, z });
  };
  // some shots draw their people straight onto the glass. Then the scenery behind follows, a bit less
  const glass = (o, t, D, cam) => {
    const q = shoot(o, { x: 0, y: 0, z: 1 }, t, D);
    if (o.camera && !B.seen) {
      cam.x += q.x * 0.6;
      cam.y += q.y * 0.6;
      cam.z *= 1 + (q.z - 1) * 0.7;
    }
    return q;
  };

  // ---- reading the list: people, creatures and things, with every gap filled in
  const auto = (n, base = 0) =>
    [...Array(n)].map((_, i) => {
      const k = i + base,
        hr = ["curly", "long", "short", "bun", "swoop", "afro", "bob", "spiky", "balding"],
        ag = ["adult", "kid", "adult", "old", "teen", "adult", "kid", "adult", "old"];
      return {
        age: ag[k % 9],
        build: ["regular", "thin", "round", "regular", "broad", "round", "regular", "thin"][
          (k * 3) % 8
        ],
        skin: ["tan", "brown", "light", "deep", "dark"][(k * 2) % 5],
        hair: hr[(k * 4) % 9],
        hairColour:
          ag[k % 9] === "old"
            ? "grey"
            : ["black", "brown", "black", "ginger", "black"][(k * 3) % 5],
        top: ["teal", "orange", "pink", "yellow", "purple", "green", "red", "blue"][(k * 5) % 8],
        bottom: ["navy", "plum", "brown"][k % 3],
        extra: k % 9 === 8 ? ["glasses", "moustache"] : k % 5 === 3 ? ["glasses"] : [],
        face: "calm",
        doing: "stand",
      };
    });
  B.adrift = (v) => {
    adrift = v;
  };
  B.readShot = (d, cast = {}) => {
    d = d && typeof d === "object" ? d : {};
    const list = (v) =>
      v === undefined || v === null || v === false ? [] : Array.isArray(v) ? v : [v];
    const o = {
      raw: d,
      shot: B.pick(S, d.shot, "far", "shot"),
      place: B.place(d),
      time: d.time,
      camera: B.pick(B.CAMERAS, d.camera, null, "camera"),
    };
    let pe = d.people !== undefined ? d.people : d.person,
      all = false;
    if (typeof pe === "number")
      pe = auto(cl(Math.round(pe) || 0, 0, 12)).map((q, i, L) =>
        L.length < 4
          ? q
          : Object.assign(q, {
              wears: [
                ["coat"],
                ["cap"],
                ["suit", "hat"],
                ["dress"],
                ["hoodie"],
                ["uniform", "cap"],
              ][i % 6],
              height: ["tall", "regular", "short", "regular", "regular"][i % 5],
            }),
      );
    else if (typeof pe === "string" && /^(everyone|everybody|crowd|all|many|people)$/i.test(pe)) {
      pe = auto(9);
      all = true;
    }
    o.everyone = all;
    o.people = list(pe)
      .slice(0, 12)
      .map((q, i) => {
        let b = typeof q === "string" ? { who: q } : q || {};
        const c = cast[b.who];
        if (c && typeof c === "object") b = Object.assign({ who: b.who }, c, b);
        const p = B.person(b, i);
        p.revealed = !!b.revealed && !p.unknown;
        p.look = b.looks_at || b.look;
        p.holds = b.holds ? B.thing(b.holds) : null;
        p.turnsTo = b.turns_to ? B.pick(B.PEOPLE.face, b.turns_to, null, "face") : null;
        return p;
      });
    o.creatures = list(d.creatures !== undefined ? d.creatures : d.creature || d.animal)
      .slice(0, 12)
      .map((q, i) => {
        const b = typeof q === "string" ? { kind: q } : q || {},
          c = B.creature(b, i),
          m = b.count;
        c.count =
          typeof m === "number"
            ? cl(Math.round(m), 1, 30)
            : m === "many"
              ? 12
              : m === "few"
                ? 3
                : 0;
        c.look = b.looks_at;
        return c;
      });
    // an animal the boiler draws itself is somebody, even when the list calls it a thing
    const zoo = (q) => {
      const w = q && (typeof q === "object" ? q.what : q),
        c =
          typeof w === "string" && !(q && q.unknown)
            ? B.closest(B.CREATURES.kind, w.replace(/s$/, ""), "kind")
            : null;
      return !!c && c.how !== "near" && B.isBeast({ kind: c.key });
    };
    o.things = list(d.things !== undefined ? d.things : d.thing)
      .filter((q) => !zoo(q))
      .slice(0, 3)
      .map(B.thing)
      .filter(Boolean);
    list(d.things !== undefined ? d.things : d.thing)
      .filter(zoo)
      .forEach((q, i) =>
        o.creatures.push(
          Object.assign(
            B.creature(
              Object.assign({}, typeof q === "object" ? q : {}, {
                kind: (typeof q === "object" ? q.what : q).replace(/s$/, ""),
              }),
              i,
            ),
            { count: 0 },
          ),
        ),
      );
    o.obstacle = d.meets ? B.creature({ kind: d.meets }) : null;
    const bc = d.becomes;
    o.becomes =
      bc === undefined || bc === null
        ? null
        : Array.isArray(bc)
          ? { creatures: bc.slice(0, 9).map((q, i) => B.creature(q, i)) }
          : typeof bc === "string" && (B.CREATURES.colour[bc] || B.CREATURES.kind[bc])
            ? { creatures: [B.creature(bc)] }
            : (() => {
                const n = o.things[0],
                  w = typeof bc === "string" ? bc : bc.what || bc.state;
                const al = B.alias.state[w] || w;
                if (n && B.THINGS.state[al]) return { thing: Object.assign({}, n, { state: al }) };
                if (n && w === n.what)
                  return {
                    thing: Object.assign(
                      {},
                      n,
                      { state: "normal" },
                      bc.state ? { state: bc.state } : {},
                    ),
                  };
                return { thing: B.thing(bc) };
              })();
    // ??? on a person, on a thing, or in the gap between two things
    const un = null;
    for (const q of [...o.people, ...o.creatures, ...o.things]) q.unknown = false; // no ??? on the picture. What they forgot goes on the last card: "forgot"
    if (un) {
      const k =
        typeof un === "object"
          ? "between"
          : un === true
            ? "between"
            : {
                person: "person",
                who: "person",
                face: "person",
                thing: "thing",
                what: "thing",
                object: "thing",
                gap: "between",
                between: "between",
                why: "why",
                reason: "why",
                how: "between",
              }[String(un).toLowerCase()] || "between";
      const pair = typeof un === "object" ? list(un.between || [un.from, un.to]).slice(0, 2) : [];
      o.unknown = { on: k, pair };
      if (k === "why" && !o.people.length) o.people = [B.person({}, 0)];
      if (k === "person") {
        if (!o.people.length) o.people = [B.person({}, 0)];
        if (!o.people.some((p) => p.unknown)) o.people[o.people.length - 1].unknown = true;
      }
      if (k === "thing") {
        if (!o.things.length) o.things = [B.thing("book")];
        if (!o.things.some((n) => n.unknown)) o.things[0].unknown = true;
      }
    }
    o.people.forEach((p) => {
      if (p.unknown) B.hide(p);
      if ((p.doing === "walk" || p.doing === "run") && !["far", "travel_through"].includes(o.shot))
        p.doing = "stand";
    }); // nobody walks on the spot
    // fight and hug take two: if only one of them says so, the one next to them joins in
    o.pairs = [];
    if (["far", "two_together", "close_face"].includes(o.shot)) {
      const L = o.people,
        free = L.map((_, i) => i);
      for (const k of Object.keys(B.pairs))
        for (let i = 0; i < L.length; i++) {
          if (L[i].doing !== k || !free.includes(i)) continue;
          const rest = free.filter((j) => j !== i),
            j =
              rest.find((q) => L[q].doing === k) !== undefined
                ? rest.find((q) => L[q].doing === k)
                : rest.sort((a, b) => Math.abs(a - i) - Math.abs(b - i))[0];
          if (j === undefined) continue;
          L[j].doing = k;
          o.pairs.push({ kind: k, a: Math.min(i, j), b: Math.max(i, j) });
          free.splice(free.indexOf(i), 1);
          free.splice(free.indexOf(j), 1);
        }
    }
    // the same thing in their hands and floating next to them is one thing, not two
    o.things = o.things.filter(
      (n) => !o.people.some((p) => p.holds && p.holds.what === n.what && !n.unknown),
    );
    if (!o.unknown && o.people.some((p) => p.unknown)) o.unknown = { on: "person", pair: [] }; // a hidden face stops the music too
    // never lose somebody, and never add somebody the teller didn't mention: if the shot can't hold what's in it, use one that can
    {
      const np = o.people.length,
        nc = o.creatures.length,
        nt = o.things.filter((n) => !(n && B.THINGS.def[n.what].sky)).length,
        one = np === 1 && !nc && !o.things.length,
        sm1 = o.things[0] && B.THINGS.def[o.things[0].what].small;
      o.asked = o.shot;
      o.why = "";
      const go = (s, w) => {
          o.shot = s;
          o.why = w;
        },
        busy = o.people.map((p) => p.doing);
      if (o.shot === "two_together" && busy.includes("ride"))
        go("travel_through", "has no room to ride");
      else if (
        o.shot === "travel_through" &&
        np &&
        busy.every((k) => ["climb", "fall", "lie_down", "fight", "hug"].includes(k)) &&
        !nc
      )
        go("far", `has nobody going anywhere, they ${busy[0].replace("_", " ")}`);
      else if (o.shot === "close_face" && o.pairs.length && !nt)
        go("two_together", "only shows a face, and this takes two");
      else if (
        o.shot === "two_together" &&
        o.pairs.length &&
        nt &&
        !B.THINGS.def[o.things[0].what].sky
      )
        go("far", "has no hands free for the thing");
      if (
        !o.why &&
        (o.shot === "close_face" || o.shot === "two_together") &&
        np + nc + nt > 2 &&
        !o.everyone &&
        !(
          o.shot === "two_together" &&
          np === 2 &&
          !nc &&
          nt === 1 &&
          B.THINGS.def[o.things[0].what].small
        )
      )
        go("far", "only has room for two");
      else if (o.shot === "two_together" && np === 1 && !nc && (one || sm1))
        go(one ? "close_face" : "far", "needs two, or it adds a stranger");
      else if (o.shot === "travel_through" && np === 1 && !nc && sm1)
        go("far", "passes it to people who were never mentioned");
      else if (o.shot === "big_reveal" && !nc && !o.things.length && !o.becomes)
        go(np > 1 ? "far" : "close_face", "has nothing to reveal");
    }
    if (["close_face", "crowd", "big_reveal"].includes(o.shot))
      o.people.forEach((p) => {
        if (B.rigs(p.doing)) {
          p.face = B.feel(p);
          p.doing = "stand";
        }
      }); // no room to do it, but the feeling stays
    // somebody who rides, next to something big enough to ride, gets on it
    if (["far", "travel_through"].includes(o.shot))
      o.people.forEach((p) => {
        if (p.doing !== "ride") return;
        const i = o.creatures.findIndex((c) => beast(c) && BK(c).seat);
        if (i < 0) return;
        p.mount = o.creatures[i];
        const m = p.mount.count;
        if (m > 1)
          ((p.mount = Object.assign({}, p.mount, { count: 0 })), (o.creatures[i].count = m - 1));
        else o.creatures.splice(i, 1);
      });
    o.seconds = cl(+d.seconds || 4.5, 1.2, 20);
    o.transition = B.pick(B.TRANSITIONS, d.transition, "ring", "transition");
    o.voice = typeof d.voice === "string" ? d.voice : "";
    o.says = typeof d.says === "string" ? d.says : "";
    if (o.says)
      o.seconds = Math.max(o.seconds, Math.min(12, o.says.trim().split(/\s+/).length / 3 + 0.6)); // always time to read it
    return o;
  };

  // ---- helpers for staging
  const skyThing = (n) => n && B.THINGS.def[n.what].sky,
    small = (n) => n && B.THINGS.def[n.what].small,
    big = (n) => n && !skyThing(n) && !small(n);
  // a point on layer f, given in depth-1 numbers, so people on the ground can look at the sun
  const inWorld = (cam, x, y, f) => {
    const q = toScreen(cam, x, y, f);
    return [(q[0] - 960) / cam.z + 960 + cam.x, (q[1] - 540) / cam.z + 540 + cam.y];
  };
  let adrift = false; // true inside a place with no floor, where everything floats
  const beast = B.isBeast,
    BK = (c) => B.CREATURES.beast[c.kind],
    idle = (c) => c.doing === "sit" || c.doing === "stand";
  const floats = (c) =>
    beast(c)
      ? adrift || c.kind === "fish" || (c.kind === "bird" && ["float", "run"].includes(c.doing))
      : adrift ||
        ["colour", "air", "star", "fluff", "coin", "letter"].includes(c.kind) ||
        c.doing === "float" ||
        /bat$|bird|crow|raven|owl|eagle|bee$|bees$|butterfl|bug|fly$|flies|mosquito|dragon|dove|parrot|ghost|balloon|plane|leaf|feather|fish|whale|shark|octopus/.test(
          c.kind,
        );
  const held = (n) =>
    n
      ? {
          n,
          s:
            n.what === "money"
              ? n.state === "coin"
                ? 42
                : 46
              : n.what === "book"
                ? 58
                : n.what === "letter"
                  ? 52
                  : n.what === "cup"
                    ? 54
                    : 60,
        }
      : null;
  const faceOf = (p, on) => (on && p.turnsTo ? Object.assign({}, p, { face: p.turnsTo }) : p);
  const veil = (pal, a) => {
    B.alpha(a, () => {
      B.g.fillStyle = mix(pal.sky[1], pal.shade, 0.3);
      B.g.fillRect(-10, -10, 1940, 1100);
    });
  };
  const rays = (x, y, r0, r1, n, t, c, a) =>
    B.alpha(a, () =>
      at(x, y, () => {
        B.g.rotate(t * 0.1);
        for (let i = 0; i < n; i++) {
          B.g.rotate(B.TAU / n);
          fill(
            B.poly([
              [r0, -r0 * 0.09],
              [r1, -r1 * 0.085],
              [r1, r1 * 0.085],
              [r0, r0 * 0.09],
            ]),
            c,
          );
        }
      }),
    );
  const sparks = (x, y, u, n, r0, r1, cs) => {
    if (u <= 0 || u >= 1) return;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * B.TAU + 0.2,
        d = lerp(r0, r1 * (i % 2 ? 1 : 0.72), out(u));
      B.spark(
        x + Math.cos(a) * d,
        y + s(a) * d,
        (i % 2 ? 34 : 22) * s(u * Math.PI),
        cs[i % cs.length],
      );
    }
  };
  const crate = (x, y, w, h) => {
    form(rrect(x - w / 2, y - h, w, h, 10), "#C9774A", { s: 14, r: 4 });
    for (const d of [0.33, 0.66])
      line(
        [
          [x - w / 2 + 8, y - h + h * d],
          [x + w / 2 - 8, y - h + h * d],
        ],
        4,
        "#9A5038",
      );
    form(rrect(x - w / 2 - 9, y - h - 9, w + 18, 18, 7), "#E89A5C", { s: 5, r: 3 });
  };
  // the sky as one end of a gap: a big soft piece of it leans in from the corner, looking at the ???
  const skyBands = (x, y, r, t, pal, k) => {
    const red = pal.star > 0.5 ? pal.sky[1] : pal.star > 0.1 ? "#F0304E" : pal.sky[1],
      cs = [mix(red, "#FFFFFF", 0.1), mix(red, pal.shade, 0.2), mix(red, pal.shade, 0.42)];
    at(1960 + (1 - k) * 700, -40, () => {
      for (let i = 2; i >= 0; i--) {
        const R = 500 + i * 74,
          N = 9,
          p = B.puff(
            [...Array(N)]
              .map((_, j) => {
                const a = Math.PI * 0.44 + (j / (N - 1)) * Math.PI * 0.66,
                  q = R + 10 * s(t * 1.5 + j * 1.3 + i);
                return [Math.cos(a) * q * 1.12, s(a) * q, 0.3];
              })
              .concat([
                [-R * 1.1, -300, 0],
                [400, -300, 0],
                [400, 700, 0],
              ]),
          );
        if (i) fill(p, cs[i]);
        else form(p, { b: cs[0], s: cs[1], r: mix(red, "#FFB05E", 0.6) }, { s: 30, r: 8 });
      }
      B.eyeLid = cs[1];
      for (const d of [-1, 1])
        B.alpha(0.6, () => fill(ell(-250 + d * 112, 276, 27, 16), "#FF9A8A"));
      B.eyes(-250, 222, 62, 46, -0.9, 0.25, t, 4, "thinking");
    });
  };
  const pose = (p, d) => (p.doing === "stand" && d ? Object.assign({}, p, { doing: d }) : p);

  // what is the ??? between? names are looked up among what's in the shot
  const gapEnds = (o, spots) => {
    const nm = (q) => {
      if (!q) return null;
      const k = String(typeof q === "object" ? q.what || q.who || q.kind : q).toLowerCase();
      if (spots[k]) return spots[k];
      const a = B.alias.thing[k];
      if (a && spots[a]) return spots[a];
      if (/sky|red|air/.test(k) && spots.sky) return spots.sky;
      const c = Object.keys(spots).find((z) => z.includes(k) || k.includes(z));
      return c ? spots[c] : null;
    };
    const vals = Object.values(spots);
    let a = nm(o.unknown.pair[0]) || vals[0] || [500, 420],
      b = nm(o.unknown.pair[1]);
    if (!b) b = vals.find((v) => v !== a) || [1500, 380];
    return [a, b];
  };
  const gapIn = (o, t) => pr(t, 0.35, 1.75);

  // water for whoever is swimming, wherever they are: the back of it behind them, the front of it over them
  const wet = (p) => p.doing === "swim",
    pool = (cam, y, t, pal, front) => {
      const C = B.bits.tint(pal),
        v = [cam.x - 200, cam.x + 2120],
        a = C("#38A9EC", "#D84A80", "#43299E"),
        b = C("#63CDEE", "#F26E72", "#5A36B4"),
        w = C("#FFFFFF", "#FFE3CF", "#CDB9FF"),
        h = front ? 34 : 0,
        f = (x) => y + h + 7 * s(x / 84 + t * (front ? 1.7 : -1.2)) + 4 * s(x / 37 - t * 2);
      const p = B.ground(f, v[0], v[1], 1900, 20);
      B.alpha(front ? 0.8 : 1, () => fill(p, front ? b : a));
      B.inside(p, () => {
        const g = B.g;
        g.beginPath();
        for (let x = v[0]; x <= v[1]; x += 20) g.lineTo(x, f(x) + 3);
        g.lineWidth = 13;
        g.strokeStyle = w;
        g.stroke();
        for (let i = Math.floor(v[0] / 230); i <= v[1] / 230; i++) {
          const X = i * 230 + hash(i, 4) * 120 + 20 * s(t + i),
            Y = y + h + 34 + hash(i, 5) * 130;
          B.alpha(0.5, () => B.curve([X, Y], [X + 26, Y - 10], [X + 58, Y], 6, w));
        }
      });
    };
  const splash = (x, y, z, t, d) => {
    for (let i = 0; i < 7; i++) {
      const u = (t * 1.8 + hash(i, 2)) % 1,
        a = -0.4 - hash(i, 3) * 2.2,
        r = (30 + 60 * hash(i, 4)) * u;
      B.alpha(1 - u, () =>
        fill(
          circ(
            x + d * -168 * z + Math.cos(a) * r,
            y + s(a) * r * 1.3 + 60 * u * u,
            (5 + 7 * hash(i, 5)) * (1 - u * 0.5) * z,
          ),
          "#FFFFFF",
        ),
      );
    }
  };
  const deep = (o) => ["underwater", "sky", "space", "inside_body"].includes(o.place.name); // nothing to stand on, so no water line either
  // "set": the bedroom already has a bed. In a hospital or at home we bring one
  const bed = (o) =>
    o.place.name === "bedroom"
      ? "set"
      : o.place.name === "hospital" || (o.place.name === "room" && o.place.kind === "home");
  // a fish on dry land lives in a bowl, unless it's told to swim. Then the water comes to it
  const leaps = (c) => c.kind === "fish" && !["stand", "sit", "sleep", "eat"].includes(c.doing),
    bowl = (c, x, y, z, t, o) => {
      B.alpha(0.3, () => B.fill(B.ell(x, y + 2, 120 * z, 14 * z), "#1B0B47"));
      at(
        x,
        y - 4 * z,
        () => {
          const p = new Path2D();
          p.moveTo(-62, -176);
          p.bezierCurveTo(-150, -150, -146, -10, -66, 0);
          p.lineTo(66, 0);
          p.bezierCurveTo(146, -10, 150, -150, 62, -176);
          p.closePath();
          B.alpha(0.3, () => fill(p, "#FFFFFF"));
          B.inside(p, () => {
            const w = B.ground((q) => -134 + 4 * s(q / 26 + t * 2), -160, 160, 40, 12);
            B.alpha(0.72, () => fill(w, B.bits.tint(o.pal)("#63CDEE", "#F2A0A6", "#5A5AD0")));
            for (let i = 0; i < 9; i++)
              form(
                circ(-78 + i * 20, -4 - hash(i, 2) * 5, 12),
                ["#FFD257", "#FF8F3C", "#FFF3DE"][i % 3],
                { s: 4, r: 2 },
              );
            const q = s(t * 0.7);
            B.drawBeast(
              Object.assign({}, c, { doing: c.doing === "sleep" ? "sleep" : "stand" }),
              q * 16,
              -8,
              0.92,
              t,
              {
                seed: o.seed,
                dir: o.dir,
                look: o.look && [(o.look[0] - x) / z, (o.look[1] - y) / z + 104],
                noBubbles: 1,
              },
            );
          });
          B.stroke(p, 6, B.rgba("#FFFFFF", 0.75));
          B.arc(-20, -88, 92, 2.6, 3.5, 9, B.rgba("#FFFFFF", 0.85));
          form(
            rrect(-72, -186, 144, 17, 8),
            { b: "#D9F3FA", s: "#A9CDE8", r: "#FFFFFF" },
            { s: 5, r: 3 },
          );
        },
        z,
      );
    };
  // how much room somebody needs, at size 1
  const room = (p) =>
    p.doing === "ride" && p.mount
      ? BK(p.mount).w * 0.92
      : { lie_down: 450, swim: 420, ride: 400, climb: 330, fall: 350 }[p.doing] || 268;

  // ================= far =================
  S.far = (o, t, u, D) => {
    const { pal, place } = o,
      gy = place.ground,
      n0 = o.things[0],
      gap = o.unknown && o.unknown.on === "between",
      e = sm(u);
    const cam = shoot(o, { x: lerp(-70, 80, e), y: lerp(30, -14, e), z: lerp(1.0, 1.1, e) }, t, D);
    const spots = {},
      W = [];
    // sky things live far away, so they barely move
    const skyT = o.things.filter(skyThing),
      gnd = o.things.filter((n) => !skyThing(n)),
      sx = gap ? 400 : 1370,
      sy = gap ? 330 : 318,
      sr = gap ? 150 : 160;
    const ppl = o.people.slice(0, 6),
      crs = o.creatures.slice(0, 6);
    const px = ppl.map((_, i) =>
      gap
        ? 960 + (i - (ppl.length - 1) / 2) * 240
        : 640 - (ppl.length - 1) * (ppl.length > 4 ? 95 : 118) + i * (ppl.length > 4 ? 215 : 268),
    );
    // two in a hug, somebody lying down or on a bike: everyone else makes room
    let zz = 0.98;
    const bx = [],
      zoo = crs.some(beast);
    if (o.pairs.length || zoo || ppl.some((p) => room(p) !== 268)) {
      const U = [];
      ppl.forEach((p, i) => {
        const q = o.pairs.find((q) => q.a === i || q.b === i);
        if (q && q.b === i) return;
        U.push(
          q
            ? { q, w: q.kind === "hug" ? 400 : 500 }
            : { i, w: room(p) + (p.doing === "lie_down" && bed(o) ? 130 : 0) },
        );
      });
      if (zoo)
        crs.forEach((c, i) => U.push({ c: i, w: beast(c) ? Math.max(220, BK(c).w * 0.98) : 190 }));
      const tot = U.reduce((a, q) => a + q.w, 0),
        alone = !gnd.length && (zoo || !crs.length),
        lim = alone ? 1640 : 1010,
        k = Math.min(1, lim / tot);
      zz *= Math.max(0.72, Math.min(1, k * 1.12));
      let x = (alone ? (skyT.length && !gap ? 800 : 960) : 640) - (tot * k) / 2;
      if (x < 150) x = 150;
      U.forEach((q) => {
        const c = x + (q.w * k) / 2;
        if (q.c !== undefined) bx[q.c] = c;
        else if (q.q) {
          q.q.x = c;
          px[q.q.a] = c - 100;
          px[q.q.b] = c + 100;
        } else px[q.i] = c;
        x += q.w * k;
      });
    }
    const sunW = skyT.length ? inWorld(cam, sx, sy, 0.3) : null;
    const gsx = (i) => (gap ? (i || skyT.length ? 1490 : 430) : 1290 + i * 280);
    const thingW = gnd.length ? [gsx(0), gy - (big(gnd[0]) ? 190 : 240)] : null;
    if (sunW) spots[skyT[0].what] = toScreen(cam, sx, sy, 0.3);
    if (skyT[1]) spots[skyT[1].what] = toScreen(cam, sx + 1050, sy, 0.3);
    gnd.forEach(
      (n, i) =>
        (spots[n.what + (spots[n.what] ? i : "")] = toScreen(
          cam,
          gsx(i),
          gy - (big(n) ? 210 : 250),
        )),
    );
    if (gap && (Object.keys(spots).length < 2 || /sky/.test(JSON.stringify(o.unknown.pair))))
      spots.sky = [1540, 330];
    const mid = gap ? [960 + cam.x, 330] : null,
      tgt =
        mid ||
        sunW ||
        thingW ||
        (zoo && beast(crs[0])
          ? [bx[0], gy - BK(crs[0]).h * 0.62]
          : crs.length
            ? [1200, gy - 150]
            : [1500, 300]);
    const behind = (f) => () => {};
    B.drawPlace(
      place,
      pal,
      t,
      cam,
      () =>
        layer(cam, 1, () => {
          gnd.forEach((n, i) => {
            const x = gsx(i);
            if (big(n))
              B.drawThing(n, x, gy - 175, 185, t, {
                look: [px[0] || 900, gy - 200],
                night: pal.star > 0.5,
                floor: 1,
              });
            else B.drawThing(n, x, gy - 86, 100, t, { look: [px[0] || 900, gy - 250], floor: 1 });
          });
          const pool0 = (ppl.some(wet) || crs.some(leaps)) && !deep(o),
            lift = gy - 60,
            swims = [];
          crs.forEach((c, i) => {
            if (beast(c)) {
              const X = bx[i],
                fr = px.length
                  ? px.reduce((a, b) => (Math.abs(b - X) < Math.abs(a - X) ? b : a))
                  : null,
                going = ["walk", "run"].includes(c.doing),
                dr = going
                  ? c.look === "left"
                    ? -1
                    : 1
                  : (fr !== null ? fr : tgt[0]) < X
                    ? -1
                    : 1,
                v = going ? Math.min(B.beastPace(c), 760 / D) * (t - D * 0.5) : 0,
                op = {
                  seed: i,
                  dir: dr,
                  look: fr !== null && !going ? [fr, gy - 330] : [X + dr * 600, gy - 260],
                  dist: going ? v / zz + 4000 : undefined,
                  pal,
                },
                Xg = X + dr * v,
                wtr = c.kind === "fish" && !deep(o);
              if (wtr && !pool0) bowl(c, X, gy + 14, zz, t, op);
              else if (wtr)
                swims.push(() =>
                  B.drawBeast(
                    Object.assign({}, c, { doing: "hop" }),
                    Xg + 60 * s(t * 0.6 + i),
                    lift + 66,
                    zz * 1.1,
                    t + i,
                    op,
                  ),
                );
              else if (adrift || floats(c))
                B.drawBeast(
                  idle(c) || going ? Object.assign({}, c, { doing: "float" }) : c,
                  Xg + 30 * s(t * 0.5 + i),
                  (deep(o) ? gy - 90 - (i % 2) * 130 : gy - 330 - (i % 2) * 70) +
                    14 * s(t * 0.9 + i * 2),
                  zz * (BK(c).h < 150 ? 1.25 : 1),
                  t,
                  Object.assign(op, { noShadow: 1, dist: undefined }),
                );
              else B.drawBeast(c, Xg, gy + 14, zz * (c.kind === "bird" ? 1.25 : 1), t, op);
              return;
            }
            const fl = floats(c),
              x = zoo ? bx[i] : ppl.length ? 960 + i * 175 : 960 + (i - (crs.length - 1) / 2) * 250,
              back1 = ppl.length && !fl ? 62 : 0,
              y = fl ? gy - 260 - (i % 2) * 90 : gy - 40 - back1;
            B.drawCreature(
              fl && c.doing === "sit" ? Object.assign({}, c, { doing: "float" }) : c,
              x,
              y,
              fl ? 62 : 74,
              t,
              { seed: i, look: tgt, shadow: fl ? 0 : gy + 26 - back1 },
            );
          });
          if (pool0) pool(cam, lift, t, pal, 0);
          swims.forEach((q) => q());
          ppl.forEach((p, i) => {
            const pr2 = o.pairs.find((q) => q.a === i || q.b === i);
            if (pr2) {
              if (pr2.a === i)
                B.drawPair(
                  pr2.kind,
                  faceOf(p, u > 0.5),
                  faceOf(ppl[pr2.b], u > 0.5),
                  pr2.x,
                  gy + 28,
                  zz,
                  t,
                  { seed: i },
                );
              return;
            }
            const tg =
              p.look === "camera"
                ? null
                : p.look === "person" && px[1 - i]
                  ? [px[1 - i], gy - 200]
                  : tgt;
            let go = ["walk", "run", "ride", "swim"].includes(p.doing);
            const dr = tg && tg[0] < px[i] ? -1 : 1;
            let gone =
                p.doing === "ride"
                  ? Math.min(B.pace(p), (ppl.length > 1 ? 700 : 1000) / D) * (t - D * 0.5)
                  : (t - D * 0.5) * B.pace(p) * 0.98 * (p.doing === "run" ? 0.8 : 1),
              gx = go ? px[i] + dr * gone : px[i];
            // somebody walking up to a person or a thing stops in front of it, never walks through
            let from, k;
            if (go && ["walk", "run"].includes(p.doing)) {
              const stops = [
                  ...px.map((x, j) =>
                    j !== i && !["walk", "run", "ride", "swim"].includes(ppl[j].doing)
                      ? [x, 310]
                      : null,
                  ),
                  ...gnd.map((n, j) => [gsx(j), big(n) ? 380 : 250]),
                ]
                  .filter((q) => q && (q[0] - px[i]) * dr > 0)
                  .map((q) => (q[0] - px[i]) * dr - q[1]),
                // people who walk in front of them keep their own place
                line = px.filter(
                  (x, j) =>
                    j !== i &&
                    ["walk", "run"].includes(ppl[j].doing) &&
                    (x - px[i]) * dr > 0 &&
                    Math.abs(x - px[i]) < 900,
                ).length,
                end = Math.max(0, Math.min(...stops) - line * 230),
                pace = B.pace(p) * 0.98 * (p.doing === "run" ? 0.8 : 1),
                ta = D * 0.6;
              if (stops.length && pace * D * 0.5 > end) {
                const left = Math.max(0, ta - t);
                gone = end - pace * left;
                gx = px[i] + dr * gone;
                if (t >= ta) {
                  from = p.doing;
                  k = pr(t, ta, ta + 0.3);
                  go = false;
                  p = Object.assign({}, p, { doing: "stand" });
                }
              }
            }
            const sw = wet(p) ? (deep(o) ? -200 - (i % 2) * 60 : 64) : 0;
            if (sw > 0) splash(gx, lift + 10, zz, t + i, dr);
            const inBed = p.doing === "lie_down" && bed(o) === "set";
            B.drawPerson(
              faceOf(p, u > 0.5),
              inBed ? 800 : gx,
              inBed ? 890 : gy + 24 + (i % 2) * 12 + sw,
              zz,
              go && p.doing === "run" ? t * 0.8 : t,
              {
                seed: i,
                from,
                k,
                look: tg,
                dir: p.doing === "shrug" || p.doing === "cheer" ? 1 : tg && tg[0] < px[i] ? -1 : 1,
                held: held(p.holds || (small(n0) && p.doing === "hold" ? n0 : null), t),
                dist: gone / zz + 4000,
                up: 40 + 190 * u,
                air: deep(o),
                bed: bed(o),
              },
            );
          });
          if (pool0) pool(cam, lift, t, pal, 1);
        }),
      {
        behind: (() => {
          const h = {};
          const Ls = B.PLACES[place.name].layers(pal, t, {});
          const f = (Ls.find((q) => q[0] > 0.28) || [0])[0];
          h[f] = () => {
            if (gap && spots.sky) skyBands(1560, 250, 230, t, pal, back(pr(t, 0.1, 0.9)));
            if (skyT.length)
              layer(cam, 0.3, () =>
                skyT.slice(0, 2).forEach((n, i) =>
                  B.drawThing(n, sx + i * 1050, sy, sr, t, {
                    look: gap ? [960, 330] : ppl.length ? [px[0], gy - 160] : [900, 700],
                  }),
                ),
              );
          };
          return h;
        })(),
      },
    );
    if (gap) {
      const [a, b] = gapEnds(o, spots);
      B.gapBetween([a[0], a[1] - 26], [b[0], b[1] - 26], t, gapIn(o, t), 0.86, 185, 100);
    }
  };

  // ================= close face =================
  S.close_face = (o, t, u, D) => {
    const { pal, place } = o,
      e = sm(u),
      cam = { x: lerp(40, 150, e), y: 60, z: lerp(1.45, 1.62, e) },
      fig = shoot(o, { x: 24 * e, y: 0, z: 1 + 0.07 * e }, t, D),
      n = o.things[0],
      gap = o.unknown && o.unknown.on === "between";
    if (o.camera) {
      cam.x = 95 + fig.x * 0.55;
      cam.y = 60 + fig.y * 0.55;
      cam.z = 1.45 * (1 + (fig.z - 1) * 0.5);
    }
    B.drawPlace(place, pal, t, cam, null, { noFront: 1 });
    veil(pal, 0.3);
    const z = fig.z,
      main = o.people[0],
      c0 = o.creatures[0],
      side = o.people[1];
    const other = !!(n || side || (main && c0) || o.creatures[1] || o.obstacle),
      flip = o.flip && side && !n && !c0 && !gap,
      mx = flip ? 1220 : other ? 700 : 960,
      tx = flip ? 455 : 1465,
      ty = n && !skyThing(n) ? 500 : 420;
    const wander = [960 + s(t * 0.7) * 500, 300 + s(t * 1.1) * 60],
      up = main && (main.face === "thinking" || main.look === "up") ? [1500, 60] : null;
    const look =
      main && main.look === "camera"
        ? null
        : other
          ? [tx, ty]
          : up || (o.toward ? [960 + o.toward * 560, 440] : wander);
    B.g.save();
    B.g.translate(960, 540);
    B.g.scale(z, z);
    B.g.translate(-960 - fig.x, -540 - fig.y);
    if (other) {
      // the other one is further back, so it moves less
      B.g.save();
      B.g.translate(30 * e, 0);
      const inn = back(pr(t, 0.1, 0.6)),
        meet = [mx + (flip ? -60 : 60), 520];
      if (n)
        B.drawThing(
          n,
          tx,
          ty + (big(n) ? 60 : 0) + s(t * 2) * 8,
          (big(n) ? 230 : skyThing(n) ? 170 : 165) * Math.max(0.01, inn),
          t,
          { look: meet },
        );
      else if (side)
        B.drawPerson(side, tx, 1190, 1.9 * Math.max(0.01, inn), t, {
          seed: 4,
          look: meet,
          dir: flip ? 1 : -1,
        });
      else {
        const c = o.obstacle || (main ? c0 : o.creatures[1]);
        if (beast(c))
          B.beastFace(c, tx, 520, 200 * Math.max(0.01, inn), t, { seed: 2, look: meet, dir: -1 });
        else
          B.drawCreature(
            Object.assign({}, c, { doing: c.doing === "sit" ? "float" : c.doing }),
            tx,
            520,
            200 * Math.max(0.01, inn),
            t,
            { seed: 2, look: meet },
          );
        if (o.obstacle && !beast(c))
          [
            [1150, 170, 74],
            [1800, 190, 92],
            [1160, 830, 88],
            [1800, 800, 66],
            [1480, 160, 48],
            [1890, 500, 50],
          ].forEach((q, i) =>
            B.drawCreature(Object.assign({}, c, { doing: "float" }), q[0], q[1], q[2], t, {
              seed: i + 3,
              look: meet,
            }),
          );
      }
      B.g.restore();
    }
    if (main) {
      const zz = (main.age === "kid" ? 2.75 : 2.6) * (main.hat ? 0.9 : 1),
        k = B.frame(main).body;
      const hy = (122 + 112) * k + 103 * B.frame(main).head;
      B.drawPerson(faceOf(main, u > 0.45), mx, 575 + (main.hat ? 36 : 0) + hy * zz, zz, t, {
        seed: 1,
        look,
        dir: look && look[0] < mx ? -1 : 1,
        noShadow: 1,
        held: held(main.holds, t),
      });
    } else if (c0) {
      const q = o.obstacle ? lerp(-560, 0, out(pr(t, 0, 0.9))) : 0;
      if (beast(c0))
        B.beastFace(c0, mx + q, 560, other ? 250 : 290, t, {
          seed: 1,
          look: other ? [tx, 520] : wander,
          dir: 1,
        });
      else
        B.drawCreature(
          Object.assign({}, c0, { doing: c0.doing === "sit" ? "float" : c0.doing }),
          mx + q,
          560,
          290,
          t,
          { seed: 1, look: other ? [tx, 520] : wander },
        );
    } else if (n) {
      B.drawThing(n, 960, 540, 300, t, { look: wander });
    } else
      B.drawPerson(B.person({ face: "happy" }, 0), 960, 1450, 2.6, t, {
        look: wander,
        noShadow: 1,
      });
    B.g.restore();
    if (gap) {
      const G = (X) => (o.camera ? toScreen(fig, X, 330).slice(0, 2) : [X, 330]);
      B.gapBetween(G(mx + 330), G(tx + 160), t, gapIn(o, t), 0.8);
    }
  };

  // ================= two together =================
  S.two_together = (o, t, u, D) => {
    const { pal, place } = o,
      e = sm(u),
      gy = place.ground,
      cam = shoot(o, { x: lerp(-46, 46, e), y: lerp(20, 34, e), z: lerp(1.02, 1.12, e) }, t, D),
      n = o.things[0],
      gap = o.unknown && o.unknown.on === "between";
    let L = o.people[0],
      R = o.people[1];
    const cs = o.creatures.slice();
    const Lc = L ? null : cs.shift() || null,
      Rc = R ? null : cs.shift() || null;
    if (!L && !Lc) L = B.person({}, 0);
    if (!R && !Rc && !(n && o.things.length > 1) && (!n || small(n))) R = B.person({}, 3);
    const wide = adrift && gap,
      cz = wide ? 165 : 135;
    const far2 = (p) => (p && B.rigs(p.doing) && room(p) >= 400 ? 110 : 0),
      xl = (wide ? 390 : 610) - far2(L),
      xr = (wide ? 1530 : 1310) + far2(R),
      z = 1.42,
      y = gy + 78,
      shop = place.name === "room" && place.kind === "shop";
    const pair2 = L && R && o.pairs[0],
      pool2 = [L, R].some((p) => p && wet(p)) && !deep(o),
      giving = n && small(n) && L && R && !gap && ![L, R].some((p) => B.rigs(p.doing));
    let Lp = L,
      Rp = R,
      H = null;
    const hs = n && n.what === "money" ? 70 : 62;
    const hy = (p) => y - (234 * B.frame(p).body + 100) * z,
      sk = n && skyThing(n);
    let np = sk ? inWorld(cam, 960, 250, 0.3) : [960, gy - 330 + s(t * 2) * 8];
    if (giving) {
      // the first one takes it, so it goes the other way: from right to left
      const g0 = pr(t, D * 0.2, D * 0.2 + 2.1),
        back2 = L.doing === "take" || (R.doing === "give" && L.doing !== "give");
      H = HAND(
        back2 ? 1 - g0 : g0,
        xl + 34,
        chest(L, y, z, n, hs),
        xr - 34,
        chest(R, y, z, n, hs) - (shop ? 14 : 0),
        (B.gripWidth(n) * hs) / 100,
      );
      np = [H.x, H.y];
      Lp = Object.assign({}, L, { doing: "stand" });
      Rp = Object.assign({}, R, { doing: "stand" });
    }
    const eyeB = (c) => (c && beast(c) ? y - BK(c).h * 1.42 * 0.72 : gy - 120),
      lookL = giving || n ? np : R ? [xr, hy(R)] : [xr, eyeB(Rc)],
      lookR = giving || n ? np : L ? [xl, hy(L)] : [xl, eyeB(Lc)];
    const own = (p, q, other) => (p.look === "person" ? other : p.look === "camera" ? null : q);
    B.drawPlace(place, pal, t, cam, () => {
      if (sk) layer(cam, 0.3, () => B.drawThing(n, 960, 250, 150, t, { look: [960, 700] }));
      layer(cam, 1, () => {
        const own2 = [];
        const side = (p, c, x, d, look, i) => {
          if (p)
            (B.drawPerson(
              faceOf(p, u > 0.6),
              x,
              y + (wet(p) ? (deep(o) ? -190 : 40) : 0),
              z,
              p.doing === "fall" ? t : t + i,
              {
                air: deep(o),
                bed: !!bed(o),
                up: 20 + 90 * u,
                seed: i * 3 + 1,
                look,
                dir: d,
                held: giving ? null : held(p.holds, t),
                reach: H ? (i ? H.taker : H.giver) : null,
              },
            ),
              (own2[i] = B.lastThumbs));
          else if (beast(c)) {
            const K = BK(c),
              Z = Math.min(Math.max(z, 300 / K.h), 700 / K.h, 900 / K.w),
              up = adrift || floats(c),
              op = { seed: i + 1, dir: d, look: wide ? [960, 430] : look, noShadow: up, pal };
            if (c.kind === "fish" && !deep(o)) bowl(c, x, y, 1.6, t, op);
            else
              B.drawBeast(
                up && idle(c)
                  ? Object.assign({}, c, { doing: "float" })
                  : ["walk", "run"].includes(c.doing) && !up
                    ? Object.assign({}, c, { doing: "stand" })
                    : c,
                x + (K.w > 400 ? d * -60 : 0),
                up ? (adrift ? 520 : gy - 250) + K.h * Z * 0.5 + 12 * s(t * 1.4 + i) : y,
                Z,
                t,
                op,
              );
          } else if (c)
            B.drawCreature(
              floats(c) && c.doing === "sit" ? Object.assign({}, c, { doing: "float" }) : c,
              x,
              adrift ? 520 : floats(c) ? gy - 230 : gy - 60,
              cz,
              t,
              { seed: i + 1, look: wide ? [960, 430] : look, shadow: adrift ? 0 : gy + 62 },
            );
        };
        if (pool2) pool(cam, y - 185, t, pal, 0);
        if (pair2) {
          B.drawPair(pair2.kind, faceOf(L, u > 0.6), faceOf(R, u > 0.6), 960, y, z, t, {});
          return;
        }
        if (R || Rc) side(Rp, Rc, xr, -1, own(R || {}, lookR, L ? [xl, hy(L)] : null), 1);
        else if (o.things[1]) {
          const m = o.things[1];
          big(m)
            ? B.drawThing(m, xr, gy - 215, 250, t, { look: [xl, gy - 300] })
            : B.drawThing(m, xr, gy - 230, 150, t, { look: [xl, gy - 300] });
        } else if (n && !small(n) && !sk)
          B.drawThing(n, xr, adrift ? 510 + s(t * 1.6) * 12 : gy - 215, wide ? 215 : 250, t, {
            look: wide ? [960, 430] : [xl, gy - 300],
          });
        if (shop) {
          const x0 = 1010,
            w = 1300,
            top = gy - 128;
          form(rrect(x0 + 20, top, w, 420, 10), "#C9774A", { s: 20, r: 5 });
          for (let i = 0; i < 6; i++)
            form(rrect(x0 + 50 + i * 200, top + 46, 172, 150, 12), "#E89A5C", { s: 11, r: 4 });
          form(rrect(x0, top - 20, w + 40, 34, 12), "#FFD9A0", { s: 9, r: 5 });
          const J = (x, h, c) => {
            form(
              rrect(x, top - 20 - h, 62, h, 14),
              { b: mix(c, "#FFFFFF", 0.2), s: mix(c, "#7A2CA8", 0.3), r: "#FFFFFF" },
              { s: 12, r: 4 },
            );
            for (let k = 0; k < 5; k++)
              fill(circ(x + 14 + (k % 3) * 17, top - 34 - (k > 2 ? 17 : 0), 8), c);
            form(rrect(x + 4, top - 32 - h, 54, 20, 8), "#FF5D73", { s: 5, r: 3 });
          };
          J(1560, 104, "#FFC93C");
          J(1636, 84, "#1CC9BE");
          J(1712, 112, "#FF7DA8");
        }
        if (L || Lc) side(Lp, Lc, xl, 1, own(L || {}, lookL, R ? [xr, hy(R)] : null), 0);
        if (pool2) pool(cam, y - 185, t, pal, 1);
        if (n && !sk && (small(n) || o.things[1])) {
          B.drawThing(n, np[0], np[1], giving ? hs : 120, t, {
            look: [xl, gy - 300],
            stiff: giving,
          });
          if (giving) own2.forEach((f) => f && f());
        }
        cs.slice(0, 3).forEach((c, i) =>
          B.drawCreature(c, 860 + i * 110, gy + 20, 46, t, {
            seed: i + 5,
            look: np,
            shadow: gy + 62,
          }),
        );
      });
    });
    if (gap)
      wide
        ? B.gapBetween(
            toScreen(cam, xl + 30, 470),
            toScreen(cam, xr - 30, 470),
            t,
            gapIn(o, t),
            1.0,
            200,
            150,
          )
        : B.gapBetween(
            toScreen(cam, xl + 130, gy - 420),
            toScreen(cam, xr - 130, gy - 420),
            t,
            gapIn(o, t),
            0.8,
          );
  };

  // ================= crowd =================
  S.crowd = (o, t, u, D) => {
    const { pal, place } = o,
      e = sm(u),
      gy = place.ground,
      cr = o.creatures,
      many = cr.length && cr[0].doing === "multiply",
      cam = { x: lerp(-60, 60, e), y: lerp(-10, 26, e), z: lerp(1.1, 1.0, e) },
      q0 = many ? glass(o, t, D, cam) : shoot(o, cam, t, D),
      n = o.things[0],
      gap = o.unknown && o.unknown.on === "between";
    const sk = n && skyThing(n),
      tp = [gap && !cr.length ? 400 : 960, 285 + s(t * 1.8) * 10],
      fly = cr.length && cr.some((c) => floats(c) || c.kind === "bird");
    const row = [];
    let ppl = o.people.slice();
    const named = ppl.length && !o.everyone ? ppl.length : 0;
    if (!cr.length) {
      const need = 15;
      ppl = ppl.concat(
        o.people.length >= 9 ? auto(need - ppl.length, ppl.length) : auto(need - ppl.length, 2),
      );
      const f = ppl[0];
      ppl = ppl.map((p, i) =>
        i < o.people.length
          ? p
          : Object.assign(B.person(p, i), {
              turnsTo: f.turnsTo,
              face: f.unknown ? "calm" : f.face,
            }),
      );
    }
    const grp = (f, y, z, xs, off) => row.push({ f, y, z, xs, off });
    if (!cr.length) {
      grp(0.8, gy - 34, 0.8, [130, 420, 710, 1000, 1290, 1580, 1860], 8);
      grp(0.9, gy + 40, 1.02, [270, 610, 960, 1310, 1650], 3);
      grp(1, gy + 165, 1.32, [440, 960, 1480], 0);
    }
    const spread = (x, y) =>
      pr(
        t,
        0.7 + Math.hypot(x - 960, (y - gy - 165) * 2) / 640,
        1.0 + Math.hypot(x - 960, (y - gy - 165) * 2) / 640,
      );
    const believe = cl((u - 0.12) / 0.55);
    if (cr.length && cr[0].doing === "multiply") {
      // one becomes two, two become four, until they're everywhere
      const N = cl(cr[0].count || 31, 3, 31),
        cyy = adrift ? 515 : 430,
        R = (i) => 5.6 * Math.pow(i / 30, 0.38),
        P = (i) =>
          i
            ? [960 + R(i) * Math.cos(i * 2.4) * 158, cyy + R(i) * s(i * 2.4) * (adrift ? 49 : 62)]
            : [960, cyy],
        gen = (i) => Math.floor(Math.log2(i + 1)),
        step = (D - 1.5) / 5,
        r = (i) => 122 - Math.min(gen(i), 4) * 12 + hash(i, 4) * 10,
        zoom = lerp(1.5, 1, sm(pr(t, 0.2, D * 0.8)));
      B.drawPlace(place, pal, t, cam, () =>
        layer(q0, 1, () =>
          at(
            960,
            cyy,
            () => {
              B.g.translate(-960, -cyy);
              const now = (i) => {
                const b = 0.55 + (gen(i) - 1) * step + hash(i, 6) * step * 0.45,
                  k = i ? pr(t, b, b + 0.55) : 1;
                if (k <= 0) return null;
                const a = P(i);
                if (!i) return [a[0], a[1], 1, 1];
                const q = now((i - 1) >> 1) || P((i - 1) >> 1),
                  e = back(k);
                return [lerp(q[0], a[0], e), lerp(q[1], a[1], e), lerp(0.55, 1, e), k];
              };
              const L = [];
              for (let i = 0; i < N; i++) {
                const q = now(i);
                if (q) L.push([i, q]);
              }
              L.sort((a, b) => a[1][1] - b[1][1]);
              for (const [i, q] of L) {
                const c = cr[i % cr.length],
                  sz = r(i) * 0.72 * q[2],
                  sp = q[3] < 1 ? 1 : 0;
                B.drawCreature(
                  Object.assign({}, c, { doing: "wobble", face: sp && i ? "surprised" : c.face }),
                  q[0] + s(t * 1.7 + i) * 8,
                  q[1] + s(t * 2.1 + i * 2) * 9,
                  sz,
                  t + i,
                  {
                    seed: i,
                    look: [q[0] + s(t * 0.9 + i) * 300, q[1] + Math.cos(t * 0.7 + i * 2) * 160],
                  },
                );
              }
            },
            zoom,
          ),
        ),
      );
      return;
    }
    B.drawPlace(place, pal, t, cam, () => {
      if (cr.length) {
        // a crowd of creatures: fliers fill the sky, walkers fill the ground
        const N = fly ? 30 : 17;
        for (let pass = 0; pass < 3; pass++)
          layer(cam, [0.45, 0.7, 0.95][pass], () => {
            for (let i = pass; i < N; i += 3) {
              const c = cr[i % cr.length],
                gx = (i * 7) % 10,
                x = fly
                  ? 60 + gx * 198 + (hash(i, 8) - 0.5) * 120 + (Math.floor(i / 10) % 2) * 90
                  : 100 + (beast(c) ? Math.floor(i / 3) : i % 6) * 340 + pass * 110,
                y = fly
                  ? 90 + Math.floor(i / 10) * 190 + (hash(i, 9) - 0.5) * 110
                  : gy - 70 + pass * 62,
                r =
                  (fly ? [40, 58, 80][pass] : [58, 78, 104][pass]) *
                  (beast(c) ? (fly ? 1.15 : 1.4) : 1),
                k = back(pr(t, 0.1 + hash(i, 3) * 1.2, 0.5 + hash(i, 3) * 1.2));
              if (k > 0) {
                const X = x + (c.doing === "bounce" ? s(t * 2.3 + i) * 70 : 0),
                  Yy = y + (c.doing === "bounce" ? s(t * 3.1 + i * 2) * 46 : 0),
                  lk = n ? tp : named ? [960, gy] : [960 + s(t * 0.6) * 500, 500],
                  R = r * 2.1;
                B.at(
                  X,
                  Yy,
                  () =>
                    B.sprite(
                      "cr" + i,
                      t,
                      -R,
                      -R,
                      R * 2,
                      R * 2,
                      () =>
                        B.drawCreature(
                          fly && idle(c) ? Object.assign({}, c, { doing: "float" }) : c,
                          0,
                          0,
                          r,
                          t,
                          {
                            seed: i,
                            look: [lk[0] - X, lk[1] - Yy],
                            shadow: fly ? 0 : r * 0.86,
                            real: 1,
                          },
                        ),
                      0.05,
                    ),
                  k,
                );
              }
            }
          });
        if (sk) layer(cam, 0.3, () => B.drawThing(n, 1420, 300, 150, t, { look: [900, 700] }));
        else if (n) layer(cam, 1, () => B.drawThing(n, tp[0], tp[1], 130, t, { look: [960, 900] }));
        layer(cam, 1, () =>
          o.people.slice(0, 5).forEach((p, i) => {
            const x = 960 + (i - (o.people.length - 1) / 2) * 330;
            B.drawPerson(
              faceOf(p, u > 0.4),
              x,
              gy + (cr.some(beast) && !fly ? 205 : 40),
              cr.some(beast) && !fly ? 1.4 : 1.15,
              t,
              { seed: i, look: [x + 260 + s(t * 0.8) * 420, 120], dir: 1 },
            );
          }),
        );
        return;
      }
      if (n) {
        layer(cam, sk ? 0.3 : 0.7, () => {
          if (!sk) rays(tp[0], tp[1], 150, 1300, 14, t, "#FFF3C4", 0.16 + 0.12 * believe);
          B.screen(() =>
            B.glow(tp[0], tp[1], 420 + 160 * believe, "#FFE28A", 0.35 + 0.3 * believe),
          );
          const m =
            o.becomes && o.becomes.thing && n.what === "money"
              ? { plain: n.state === "plain" ? 1 - believe : believe }
              : {};
          B.drawThing(
            n,
            tp[0],
            tp[1],
            n.what === "money" ? 170 : 140,
            t,
            Object.assign({ look: [960, 900] }, m),
          );
        });
      }
      row.forEach((r, ri) =>
        layer(cam, r.f, () =>
          r.xs.forEach((x, i) => {
            const p = ppl[(r.off + i) % ppl.length],
              on = spread(x, r.y),
              j = on > 0 && on < 1 ? -34 * s(on * Math.PI) : 0;
            const xx = x + (hash(r.off + i, 7) - 0.5) * 46,
              q = on > 0.3 ? faceOf(p, true) : p;
            const yy = r.y + hash(i, r.off) * 16,
              one = () =>
                B.drawPerson(q, xx, yy, r.z, t, {
                  seed: r.off + i,
                  look: n
                    ? inWorld2(cam, tp, sk ? 0.3 : 0.7, r.f)
                    : [960 + s(t * 0.7 + i * 0.2) * 600, 300],
                  dir: x > 960 ? -1 : 1,
                  held: held(p.holds, t),
                });
            B.g.save();
            B.g.translate(0, j);
            B.sprite(
              "crowd" + ri + "_" + i,
              t,
              xx - 190 * r.z,
              yy - (520 + hi(p)) * r.z,
              380 * r.z,
              (540 + hi(p)) * r.z,
              one,
              [0.13, 0.1, 0.045][ri],
            );
            B.g.restore();
          }),
        ),
      );
    });
    if (gap) B.gapBetween([330, 250], [1590, 250], t, gapIn(o, t), 0.95, n && !cr.length ? 260 : 0);
  };
  const inWorld2 = (cam, p, f, g) => {
    const q = toScreen(cam, p[0], p[1], f),
      z = 1 + (cam.z - 1) * g;
    return [(q[0] - 960) / z + 960 + cam.x * g, (q[1] - 540) / z + 540 + cam.y * g];
  };

  // ================= travel through =================
  B.chaseTimes = (n, D) =>
    [...Array(Math.max(0, n - 1))].map(
      (_, i) => 1.75 + ((i + 0.5) * (D - 2.7)) / Math.max(1, n - 1),
    ); // when each one is caught
  S.travel_through = (o, t, u, D) => {
    const { pal, place } = o,
      gy = place.ground,
      n = o.things[0],
      cr = o.creatures,
      gap = o.unknown && o.unknown.on === "between";
    // 1. a small thing goes from hand to hand down a line of people, and we go with it
    if (n && small(n) && !cr.length) {
      const gapX = 470,
        step = 1.22,
        k = Math.max(0, t - 1.05) / step,
        i0 = Math.floor(k),
        g = pr(k - i0, 0.1, 1),
        z = 1.24,
        base = o.people,
        size = n.what === "money" ? 68 : 60,
        hw = (B.gripWidth(n) * size) / 100;
      const who = (i) =>
        i >= 0 && i < base.length
          ? base[i]
          : B.person(auto(1, i < 0 ? 10 : i + 2)[0], i < 0 ? 9 : i);
      const Y = (i) => gy + 50 + (((i % 2) + 2) % 2) * 22,
        cy = (i) => chest(who(i), Y(i), z, n, size),
        H = HAND(g, i0 * gapX, cy(i0), (i0 + 1) * gapX, cy(i0 + 1), hw),
        cam = {
          x: lerp(0, H.x, 0.97) + lerp(30, 120, sm(pr(t, 0.6, 2))) - 960,
          y: 26,
          z: lerp(1.2, 1.08, sm(pr(t, 0.7, 2))),
        },
        cam0 = cam.x;
      shoot(o, cam, t, D);
      B.drawPlace(place, pal, t, cam, () =>
        layer(cam, 1, () => {
          const over = [];
          for (let i = i0 + 4; i >= Math.max(-1, i0 - 3); i--) {
            if (Math.abs(i * gapX - 960 - cam0) > 1130) continue;
            const P = who(i),
              on = i === i0 || i === i0 + 1,
              fc =
                i === i0
                  ? P.turnsTo || "happy"
                  : i === i0 + 1
                    ? g > 0.2
                      ? "happy"
                      : "surprised"
                    : i > i0
                      ? i === i0 + 2
                        ? "surprised"
                        : "calm"
                      : "happy";
            const one = () => {
              B.drawPerson(
                Object.assign({}, P, { doing: "stand", face: fc }),
                i * gapX,
                Y(i),
                z,
                t + i,
                {
                  seed: i + 2,
                  look: [H.x, H.y],
                  dir: 1,
                  reach: i === i0 ? H.giver : i === i0 + 1 ? H.taker : null,
                },
              );
              if (on) over.push(B.lastThumbs);
            };
            if (on) one();
            else
              B.sprite(
                "line" + i,
                t,
                i * gapX - 240,
                Y(i) - 640 - 2 * hi(P),
                480,
                665 + 2 * hi(P),
                one,
              );
          }
          B.drawThing(n, H.x, H.y, size, t, { stiff: 1 });
          over.forEach((f) => f && f());
          const fl = pr(g, 0.56, 0.86);
          for (let j = 1; j < 6; j++) {
            const a = fl - j * 0.09;
            if (fl > 0 && fl < 1 && a > 0)
              B.alpha(0.8 - j * 0.13, () =>
                B.spark(H.x - hw - j * 26, H.y - 40 + (j % 2) * 60, 17 - j * 2, "#FFF3C4"),
              );
          }
        }),
      );
      if (gap) B.gapBetween([330, 260], [1590, 260], t, gapIn(o, t), 0.9);
      return;
    }
    // some chase, the others run. The chasers catch them one by one, and the last one gets away
    const herd = cr.length > 0 && !o.obstacle && cr.every((c) => beast(c) && c.doing !== "bounce");
    if (!herd && cr.some((c) => c.doing === "chase")) {
      const H = [],
        F = [];
      cr.forEach((c) => {
        for (let i = 0; i < (c.count || (c.doing === "chase" ? 3 : 5)); i++)
          (c.doing === "chase" ? H : F).push(c);
      });
      H.length = Math.min(H.length, 4);
      F.length = Math.min(F.length, 7);
      if (!F.length) F.push(B.creature({ kind: "germ" }));
      const cm = { x: t * 260 + t * t * 105, y: s(t * 1.3) * 12, z: 1.05 },
        q0 = glass(o, t, D, cm),
        G = B.chaseTimes(F.length, D),
        cy0 = place.floaty ? 520 : 480;
      const run = (i) => {
        const e = i === F.length - 1,
          a = Math.max(0, t - D * 0.45);
        return [
          e
            ? 1580 + s(t * 1.9) * 60 + a * a * 40
            : 1130 + ((i * 5) % 3) * 170 + s(t * 2.3 + i * 2) * 46,
          cy0 + [-120, 70, -20, 150, -160, 20, 100][i % 7] + s(t * 3.1 + i * 1.7) * 34,
        ];
      };
      const near = (i, a, b) => sm(pr(t, G[i] - a, G[i])) * (1 - sm(pr(t, G[i] + 0.1, G[i] + b)));
      const hunt = (j) => {
        let x =
            lerp(
              -420 - j * 120,
              [235, 560, 270, 610][j],
              sm(pr(t, 0.1 + j * 0.12, 1.3 + j * 0.12)),
            ) +
            s(t * 2 + j) * 24,
          y = cy0 + [-128, -20, 138, 170][j] + Math.cos(t * 2.4 + j * 2) * 20,
          gulp = 0,
          tg = null;
        for (let i = 0; i < F.length - 1; i++) {
          if (i % H.length !== j) continue;
          const q = run(i),
            k = near(i, 0.6, 0.7);
          x = lerp(x, q[0] - 30, k);
          y = lerp(y, q[1], k);
          if (t > G[i] && t < G[i] + 0.5) gulp = 1 - (t - G[i]) / 0.5;
          if (t < G[i] && !tg) tg = q;
        }
        return [x, y, gulp, tg || run(F.length - 1)];
      };
      B.drawPlace(place, pal, t, cm, () =>
        layer(q0, 1, () => {
          for (let i = 0; i < 16; i++) {
            const v = 1500 + hash(i, 1) * 900,
              w = 160 + hash(i, 2) * 260,
              x = 2100 - ((t * v + hash(i, 3) * 2700) % 2700),
              y = 250 + hash(i, 4) * 560;
            B.alpha(0.3 * sm(pr(t, 1.2, 2.6)), () =>
              fill(rrect(x, y, w, 5 + hash(i, 5) * 5, 5), "#FFF3C4"),
            );
          }
          const Hs = H.map((_, j) => hunt(j));
          F.forEach((c, i) => {
            if (i < F.length - 1 && t > G[i]) return;
            const q = run(i),
              k = i < F.length - 1 ? pr(t, G[i] - 0.1, G[i]) : 0,
              close = i < F.length - 1 && t > G[i] - 0.7;
            let nh = Hs[0];
            for (const h of Hs)
              if (Math.hypot(h[0] - q[0], h[1] - q[1]) < Math.hypot(nh[0] - q[0], nh[1] - q[1]))
                nh = h;
            B.drawCreature(
              Object.assign({}, c, {
                doing: "bounce",
                face: close ? "surprised" : c.face === "happy" ? "worried" : c.face,
              }),
              q[0],
              q[1],
              62 * (1 - 0.6 * k),
              t,
              { seed: i, look: nh, rot: 0.16 },
            );
          });
          H.forEach((c, j) => {
            const [x, y, g, tg] = Hs[j],
              sq = 1 + 0.2 * s(g * Math.PI * 2) * g;
            at(
              x,
              y,
              () => {
                B.drawCreature(
                  Object.assign({}, c, {
                    doing: "float",
                    face: g > 0 ? "laughing" : t > 1.2 ? "delighted" : c.face,
                  }),
                  0,
                  0,
                  112,
                  t + j,
                  { seed: j * 3 + 1, look: [tg[0] - x, tg[1] - y], rot: 0.1 },
                );
              },
              sq,
              2 - sq,
            );
          });
          G.forEach((g0) => {
            const u = pr(t, g0, g0 + 0.5),
              i = G.indexOf(g0);
            if (u > 0 && u < 1) {
              const h = Hs[i % H.length];
              sparks(h[0] + 40, h[1], u, 9, 110, 230, ["#FFD257", "#FFFFFF", "#3BD08A"]);
            }
          });
        }),
      );
      if (gap) B.gapBetween([360, 300], [1560, 300], t, gapIn(o, t), 0.95);
      return;
    }
    const cam = { x: t * 150, y: s(t * 0.5) * 14, z: 1.06 },
      cam0 = cam.x;
    // 2. creatures stream through something. Those that "bounce" are knocked all over the place, the rest go straight on
    if (cr.length && !herd) {
      const q0 = glass(o, t, D, cam);
      const ob = o.obstacle,
        bub = [...Array(ob ? 17 : 0)].map((_, i) => {
          const c = i % 6,
            r = Math.floor(i / 6);
          return [
            230 + c * 300 + (r % 2) * 150 + (hash(i, 1) - 0.5) * 90,
            175 + r * 330 + (hash(i, 2) - 0.5) * 90 + (r === 1 ? 0 : 0),
            46 + hash(i, 3) * 26,
          ];
        });
      const straight = cr.filter((c) => c.doing !== "bounce"),
        bn = cr.filter((c) => c.doing === "bounce"),
        hit = {},
        balls = [];
      const hop = 0.46;
      bn.forEach((c, ci) => {
        const m = c.count || Math.round(8 / bn.length);
        for (let i = 0; i < m; i++) {
          const t0 = 0.25 + i * 0.34 + ci * 0.2,
            a = t - t0;
          if (a < 0) continue;
          const seedI = ci * 31 + i * 7;
          const first = ob ? 6 + ((i * 5) % 3) : 0;
          const node = (k) => {
            if (!ob) return [200 + hash(seedI, k) * 1520, 140 + hash(seedI, k + 50) * 640, 0, -1];
            let q = first;
            for (let j = 1; j <= k; j++)
              q = (q + 1 + Math.floor(hash(seedI, j) * (bub.length - 1))) % bub.length;
            return [...bub[q], q];
          };
          const p0 = [-140, 520 + ((i % 3) - 1) * 60],
            entry = 0.7;
          let X, Y;
          if (a < entry) {
            const q = node(0);
            X = lerp(p0[0], q[0] - q[2] - 30, a / entry);
            Y = lerp(p0[1], q[1], a / entry);
          } else {
            const h = (a - entry) / hop,
              k = Math.floor(h),
              f = h - k,
              A = node(k),
              Bn = node(k + 1);
            X = lerp(A[0], Bn[0], f);
            Y = lerp(A[1], Bn[1], f);
            const dx = Bn[0] - A[0],
              dy = Bn[1] - A[1],
              l = Math.hypot(dx, dy) || 1,
              pad = 52;
            X += (dx / l) * lerp(A[2] + pad, -Bn[2] - pad, f) * (l > 160 ? 1 : 0);
            Y += (dy / l) * lerp(A[2] + pad, -Bn[2] - pad, f) * (l > 160 ? 1 : 0);
            if (f < 0.5 && (i + k) % 2) c = Object.assign({}, c, { face: "laughing" });
            if (f < 0.35 && A[3] >= 0) hit[A[3]] = Math.max(hit[A[3]] || 0, 1 - f / 0.35);
          }
          balls.push([c, X, Y, i]);
        }
      });
      B.drawPlace(place, pal, t, cam, () => {
        layer(q0, 1, () => {
          // the beam they came in on
          if (ob) {
            const g = B.g,
              q = g.createLinearGradient(0, 0, 980, 0);
            q.addColorStop(0, "rgba(255,250,232,.75)");
            q.addColorStop(1, "rgba(255,250,232,0)");
            fill(
              B.poly([
                [-20, 470],
                [980, 300],
                [980, 800],
                [-20, 610],
              ]),
              q,
            );
            B.alpha(0.6, () =>
              fill(
                B.poly([
                  [-20, 505],
                  [980, 420],
                  [980, 680],
                  [-20, 575],
                ]),
                q,
              ),
            );
          }
          bub.forEach((b, i) => {
            const h = hit[i] || 0;
            B.drawCreature(
              Object.assign({}, ob, { face: h > 0.1 ? "surprised" : ob.face, doing: "float" }),
              b[0] + s(t * 0.7 + i) * 0,
              b[1],
              b[2] * (1 + 0.22 * s(h * Math.PI)),
              t,
              {
                seed: i,
                still: 1,
                look: balls[0]
                  ? [balls[i % balls.length][1], balls[i % balls.length][2]]
                  : [300, 540],
              },
            );
            if (h > 0) {
              B.alpha(h, () => B.stroke(circ(b[0], b[1], b[2] + 50 * (1 - h) + 12), 7, "#FFFFFF"));
            }
          });
          const solo = !ob && !bn.length,
            sz = solo ? 84 : 50,
            gapT = solo ? 0.27 : 0.22,
            per = 3.0;
          straight.forEach((c, i) => {
            const m = c.count || 1;
            for (let j = 0; j < m; j++) {
              const a = t + 1.1 - (i + j * straight.length) * gapT,
                q = a < 0 ? -1 : (a % per) / per,
                x = lerp(-260, 2200, q),
                y =
                  540 +
                  (i - (straight.length - 1) / 2) * 62 +
                  (solo ? s(x / 330 + t * 0.8) * 70 - 20 : s(t * 5 + i) * 8);
              if (q < 0) continue;
              for (let k = 3; k > 0; k--)
                B.alpha(0.14, () =>
                  fill(
                    ell(x - (k * 40 * sz) / 50, y, (46 * sz) / 50, ((30 - k * 5) * sz) / 50),
                    B.CREATURES.colour[c.colour],
                  ),
                );
              B.drawCreature(Object.assign({}, c, { doing: "float" }), x, y, sz, t + j, {
                seed: i,
                look: [x + 400, y],
                rot: 0,
              });
            }
          });
          balls.forEach(([c, x, y, i]) =>
            B.drawCreature(c, x, y, 56, t, {
              seed: i,
              look: [x + s(t * 4 + i) * 300, y + Math.cos(t * 3 + i) * 200],
            }),
          );
        });
        layer(cam, 1, () =>
          o.people.slice(0, 2).forEach((p, i) =>
            B.drawPerson(pose(p, "walk"), 960 + cam0 + i * 240 - 120, gy + 30, 1, t, {
              look: [1500 + cam0, 300],
            }),
          ),
        );
      });
      if (gap) B.gapBetween([360, 300], [1560, 300], t, gapIn(o, t), 0.95);
      return;
    }
    // 3. somebody walks and the world goes by
    // 3a. animals go along with them, or on their own: side by side, everybody as fast as the ground goes past. A chaser never quite gets there
    if (herd) {
      const goers = o.people.slice(0, 4).map((p, i) => ({
        p: ["run", "walk", "ride", "swim"].includes(p.doing)
          ? p
          : Object.assign({}, p, { doing: "walk" }),
        i,
        w: p.mount ? BK(p.mount).w : p.doing === "ride" ? 420 : 290,
      }));
      cr.forEach((c, i) => {
        for (let j = 0; j < Math.min(5, c.count || 1); j++)
          goers.push({ c, i: i * 3 + j, w: BK(c).w * 1.02 + 20 });
      });
      goers.length = Math.min(goers.length, 7);
      const hunt = goers.some((q) => q.c && q.c.doing === "chase");
      goers.sort(
        (a, b) => (a.c && a.c.doing === "chase" ? 1 : 0) - (b.c && b.c.doing === "chase" ? 1 : 0),
      );
      const fast =
          hunt ||
          goers.some(
            (q) => (q.p && ["run", "ride"].includes(q.p.doing)) || (q.c && q.c.doing === "run"),
          ),
        up = (q) => q.c && (adrift || q.c.kind === "fish" || q.c.kind === "bird"),
        low = goers.filter((q) => !up(q)),
        high = goers.filter(up),
        tot = low.reduce((a, q) => a + q.w, 0) + (hunt ? 130 : 0),
        size = Math.min(
          1.28,
          1660 / Math.max(1, tot),
          (deep(o) ? 520 : 640) /
            Math.max(
              ...goers.map((q) => (q.c ? BK(q.c).h : q.p.mount ? BK(q.p.mount).h + 150 : 480)),
            ),
        ),
        act = fast ? "run" : "walk",
        v =
          (goers[0].p
            ? B.pace(goers[0].p)
            : B.beastPace({ kind: (low[0] || goers[0]).c.kind, doing: act })) * size,
        wtr = !deep(o) && goers.some((q) => (q.c && q.c.kind === "fish") || (q.p && wet(q.p))),
        cam = shoot(o, { x: t * v, y: 30, z: 1.1 }, t, D);
      let X = 960 + (tot * size) / 2;
      low.forEach((q, i) => {
        if (
          hunt &&
          q.c &&
          q.c.doing === "chase" &&
          !low.slice(0, i).some((e) => e.c && e.c.doing === "chase")
        )
          X -= 130 * size;
        q.x = X - (q.w * size) / 2;
        X -= q.w * size;
      });
      high.forEach((q, i) => {
        q.x = 960 + ((high.length - 1) / 2 - i) * Math.min(420, 1500 / high.length);
      });
      B.drawPlace(place, pal, t, cam, () => {
        if (n)
          layer(skyThing(n) ? { x: 0, y: 0, z: 1 } : cam, skyThing(n) ? 0.3 : 0.85, () =>
            B.drawThing(
              n,
              skyThing(n) ? 1400 : 1500 + (D * 90 * v) / 205,
              skyThing(n) ? 280 : gy - 200,
              skyThing(n) ? 145 : 200,
              t,
              { look: [800, 800] },
            ),
          );
        layer(cam, 1, () => {
          if (wtr) pool(cam, gy - 80, t, pal, 0);
          goers
            .slice()
            .sort((a, b) => (a.c ? -BK(a.c).h : -1) - (b.c ? -BK(b.c).h : -1))
            .forEach((q) => {
              const x = q.x + t * v + (hunt && q.c ? 34 * s(t * 1.7 + q.i) : 0),
                d = (t * v) / size + q.i * 47;
              if (q.p) {
                const P = q.p;
                if (wtr && wet(P)) splash(x, gy - 70, size, t + q.i, 1);
                B.drawPerson(
                  P,
                  x,
                  gy + 52 + (wet(P) ? (deep(o) ? -190 : 84) : 0),
                  size,
                  ((t + q.i * 0.37) * v) / size / B.pace(P),
                  { seed: q.i, look: [x + 700, 380], dir: 1, held: held(P.holds, t), dist: d },
                );
              } else {
                const K = BK(q.c),
                  U = up(q),
                  fish = q.c.kind === "fish" && wtr,
                  face =
                    q.c.doing === "chase"
                      ? q.c
                      : hunt && q.c.face === "happy"
                        ? Object.assign({}, q.c, { face: "worried" })
                        : q.c;
                B.drawBeast(
                  Object.assign({}, face, { doing: fish ? "hop" : U ? "float" : act }),
                  x + (U ? 40 * s(t * 0.8 + q.i * 2) : 0),
                  fish
                    ? gy + 6
                    : U
                      ? (deep(o) ? 560 : 400) +
                        (q.i % 3) * 90 +
                        K.h * size * 0.3 +
                        26 * s(t * 1.3 + q.i * 1.7)
                      : gy + 40 + (q.i % 2) * 14,
                  size * (K.h < 150 ? 1.2 : 1),
                  t,
                  {
                    seed: q.i,
                    dir: 1,
                    look: [x + 600, gy - 260],
                    dist: U ? undefined : d,
                    noShadow: U,
                  },
                );
              }
            });
          if (wtr) pool(cam, gy - 80, t, pal, 1);
        });
      });
      if (gap) B.gapBetween([360, 280], [1560, 280], t, gapIn(o, t), 0.95);
      return;
    }
    const ppl = o.people.length ? o.people : [B.person({ doing: "walk" }, 0)];
    const goer = (p) =>
        ["run", "walk", "ride", "swim"].includes(p.doing)
          ? p
          : Object.assign({}, p, { doing: "walk" }),
      long = ppl.some((p) => p.doing === "ride" || wet(p)),
      size = ppl.some((p) => p.mount)
        ? Math.min(
            ppl.some((p) => p.mount && hi(p) > 0) ? 0.96 : 1.12,
            1500 / ppl.slice(0, 4).reduce((a, p) => a + (p.mount ? 640 : 420), 0),
          )
        : ppl.length > 2
          ? long
            ? 0.9
            : 1.08
          : 1.28,
      pool3 = ppl.some(wet) && !deep(o),
      v = B.pace(goer(ppl[0])) * size;
    cam.x = t * v;
    cam.z = 1.1;
    cam.y = 30;
    shoot(o, cam, t, D); // the ground goes past exactly as fast as they step
    const x0 = 960 + t * v,
      sk = n && skyThing(n);
    B.drawPlace(place, pal, t, cam, () => {
      if (n)
        layer(sk ? { x: 0, y: 0, z: 1 } : cam, sk ? 0.3 : 0.85, () =>
          B.drawThing(
            n,
            sk ? 1400 : 1500 + (D * 90 * v) / 205,
            sk ? 280 : gy - 200,
            sk ? 145 : 200,
            t,
            { look: [800, 800] },
          ),
        );
      layer(cam, 1, () => {
        if (pool3) pool(cam, gy - 80, t, pal, 0);
        ppl.slice(0, 4).forEach((p, i) => {
          const P = goer(p),
            X =
              x0 +
              (i - (Math.min(ppl.length, 4) - 1) / 2) *
                -(ppl.some((p) => p.mount)
                  ? 600 * size
                  : ppl.length > 2
                    ? long
                      ? 420
                      : 345
                    : long
                      ? 560
                      : 370) -
              60;
          if (pool3 && wet(P)) splash(X, gy - 70, size, t + i, 1);
          B.drawPerson(
            P,
            X,
            gy + 44 + (i % 2) * 18 + (wet(P) ? (deep(o) ? -190 : 84) : 0),
            size,
            ((t + i * 0.37) * v) / size / B.pace(P),
            {
              seed: i,
              look: [x0 + 700, 380],
              dir: 1,
              held: held(p.holds, t),
              dist: (t * v) / size + i * 40,
            },
          );
        });
        if (pool3) pool(cam, gy - 80, t, pal, 1);
      });
    });
    if (gap) B.gapBetween([360, 280], [1560, 280], t, gapIn(o, t), 0.95);
  };

  // ================= big reveal =================
  S.big_reveal = (o, t, u, D) => {
    const { pal, place } = o,
      gy = place.ground,
      t1 = Math.min(1.9, D * 0.32),
      hit = t - t1,
      k = pr(t, t1, t1 + 0.55),
      n = o.things[0] || (o.creatures.length ? null : B.thing({ what: "book", unknown: false })),
      gap = o.unknown && o.unknown.on === "between";
    const watch = o.people.length > 0,
      cy = o.everyone ? 318 : watch ? 400 : 500,
      cx = 960,
      shake = hit > 0 && hit < 0.4 ? (1 - hit / 0.4) * 14 : 0,
      e = sm(u);
    const cam = {
      x: lerp(-30, 40, e) + s(t * 70) * shake,
      y: 0,
      z: hit < 0 ? lerp(1.12, 1.2, pr(t, 0, t1)) : lerp(1.2, 1.0, out(pr(hit, 0, 0.8))),
    };
    if (o.camera || B.seen) {
      shoot(o, cam, t, D);
      if (!B.seen) cam.x += s(t * 70) * shake;
    }
    const moved = o.camera && !B.seen;
    const b = o.becomes,
      sr =
        n && n.what === "money" && n.state !== "coin"
          ? o.everyone
            ? 178
            : 205
          : n && skyThing(n)
            ? 185
            : 200;
    const bC = b && b.creatures,
      bT = b && b.thing,
      col = pal.star > 0.5 ? "#CDB9FF" : "#FFFFFF";
    B.drawPlace(place, pal, t, cam, () => {
      B.layer(moved ? cam : { x: s(t * 70) * shake, y: 0, z: cam.z }, 0.8, () => {
        const up = pr(t, 0, t1),
          tw = hit < 0 ? Math.pow(up, 3) : 0;
        if (hit > 0) {
          rays(cx, cy, 120, lerp(200, 1500, out(k)), 16, t, col, 0.2);
        }
        B.screen(() => B.glow(cx, cy, 430 + 260 * k, "#FFF0B8", 0.35 + 0.25 * k + 0.3 * tw));
        if (hit > 0 && hit < 1.1)
          B.alpha(1 - hit / 1.1, () => {
            B.stroke(
              circ(cx, cy, lerp(120, 1250, out(hit / 1.1))),
              26 * (1 - hit / 1.1) + 2,
              "#FFFFFF",
            );
          });
        // the ones who come out
        if (bC && hit > 0) {
          const N = bC.length;
          bC.forEach((c, i) => {
            const q = back(pr(hit, i * 0.075, i * 0.075 + 0.7)),
              a = lerp(
                Math.PI * (watch ? 1.04 : 1.16),
                Math.PI * (watch ? 1.96 : 1.84),
                N === 1 ? 0.5 : i / (N - 1),
              ),
              R = watch ? 480 : 560;
            const x = cx + Math.cos(a) * R * 1.3 * q,
              y = cy + (watch ? 130 : 190) + s(a) * R * (watch ? 0.68 : 0.92) * q;
            if (q > 0.02) {
              for (let j = 1; j < 7; j++) {
                const g = (q * j) / 7;
                B.alpha(0.24 * (1 - pr(hit, 1.2, 2.4) * 0.55), () =>
                  fill(
                    circ(cx + ((x - cx) * g) / q, cy + ((y - cy) * g) / q, 20 + j * 4),
                    B.CREATURES.colour[c.colour],
                  ),
                );
              }
              B.drawCreature(
                Object.assign({}, c, { doing: c.doing === "sit" ? "float" : c.doing }),
                x,
                y,
                92 * Math.min(1.15, q),
                t,
                { seed: i, look: hit < 1.3 ? [cx, cy] : [cx + s(t * 0.9) * 700, 900] },
              );
            }
          });
        }
        const sq =
          hit < 0
            ? 1 + tw * 0.16 + s(t * 34) * 0.022 * tw
            : 1 + 0.28 * Math.exp(-hit * 5) * Math.cos(hit * 16);
        if (n) {
          let m = n,
            op = {
              look: watch
                ? [cx, 1000]
                : bC && hit > 0.1
                  ? [cx + s(t * 1.2) * 700, 100]
                  : [cx + 300, cy + 200],
            };
          if (
            bT &&
            n.what === "money" &&
            bT.what === "money" &&
            n.state !== "coin" &&
            bT.state !== "coin"
          )
            op.plain = lerp(n.state === "plain" ? 1 : 0, bT.state === "plain" ? 1 : 0, k);
          else if (bT && hit > 0) m = bT;
          else if (!b && !n.unknown && hit < 0 && !(o.unknown && o.unknown.on === "person"))
            m = null; // not out yet. That's a ball of light, never a ???, because nobody forgot anything
          if (!b && !n.unknown && hit > 0) m = Object.assign({}, n, { unknown: false });
          if (hit > 0 && m && m.face) m = Object.assign({}, m, { face: "delighted" });
          else if (m && m.face && tw > 0.15) m = Object.assign({}, m, { face: "surprised" });
          if (m) B.drawThing(m, cx + s(t * 47) * 9 * tw, cy + s(t * 2) * 8, sr * sq, t, op);
          else
            at(cx + s(t * 47) * 9 * tw, cy + s(t * 2) * 8, () => {
              const R = (54 + 40 * up) * sq;
              B.screen(() => B.glow(0, 0, R * 3.2, "#FFD257", 0.8));
              fill(circ(0, 0, R * 1.16), "#FFC93C");
              fill(circ(0, 0, R), "#FFF3C4");
              fill(circ(-R * 0.3, -R * 0.32, R * 0.24), "#FFFFFF");
              for (let i = 0; i < 6; i++) {
                const a = t * 2.2 + (i * Math.PI) / 3,
                  q = R * (1.75 + 0.18 * s(t * 5 + i));
                fill(circ(Math.cos(a) * q, s(a) * q, 9 + 5 * tw), i % 2 ? "#FF8FA0" : "#8DE8F2");
              }
            });
        } else if (bT) {
          // the one we blamed shakes, then the real one bursts out and it tumbles aside
          const c = o.creatures[0],
            w = bT.stateTo ? Object.assign({}, bT, { u: sm(pr(hit, 0.75, 2.3)) }) : bT;
          if (hit > 0) {
            B.drawThing(w, cx, cy - 20 + s(t * 2) * 8, 235 * back(pr(hit, 0, 0.5)), t, {
              look: hit > 0.7 && hit < 2.2 ? [cx, cy + 500] : [cx + s(t * 0.9) * 600, cy + 80],
            });
            const q = out(pr(hit, 0, 0.8));
            B.drawCreature(
              Object.assign({}, c, { doing: "float", face: hit < 1.4 ? "surprised" : "worried" }),
              lerp(cx, 330, q),
              lerp(cy, 650, q) - 190 * s(q * Math.PI),
              lerp(190, 105, q),
              t,
              { seed: 1, look: [cx, cy], rot: -B.TAU * q },
            );
          } else
            B.drawCreature(c, cx + s(t * 47) * 9 * tw, cy, 200 * (1 + tw * 0.16), t, {
              seed: 1,
              look: [cx + 400 * s(t * 2.4), 900],
            });
        } else
          o.creatures.forEach((c, i) => {
            const q = hit < 0 ? 0.5 + 0.1 * tw : back(pr(hit, 0, 0.5)) * 0.6 + 0.5;
            B.drawCreature(c, cx + (i - (o.creatures.length - 1) / 2) * 420, cy, 190 * q, t, {
              seed: i,
              look: [cx, 900],
            });
          });
        sparks(cx, cy, pr(hit, 0, 1), 18, 160, 700, ["#FFD257", "#FF8FA0", "#8DE8F2", "#FFFFFF"]);
      });
      if (watch) {
        const P = o.people.map((p) =>
            p.turnsTo
              ? p
              : Object.assign({}, p, {
                  turnsTo:
                    {
                      happy: "delighted",
                      delighted: "delighted",
                      laughing: "laughing",
                      calm: "surprised",
                    }[p.face] || p.face,
                }),
          ),
          back0 = o.everyone
            ? auto(6, 9).map((q, i) =>
                Object.assign(B.person(q, i), { turnsTo: P[0].turnsTo, face: P[0].face }),
              )
            : [];
        if (o.everyone)
          layer(cam, 0.9, () =>
            back0.forEach((p, i) => {
              const x = 150 + i * 325,
                y = gy + 105;
              B.sprite(
                "back" + i,
                t,
                x - 175,
                y - 480 - hi(p),
                350,
                500 + hi(p),
                () =>
                  B.drawPerson(faceOf(p, hit > 0.1 + i * 0.06), x, y, 0.92, t, {
                    seed: i + 20,
                    look: [cx, cy],
                    dir: x > cx ? -1 : 1,
                  }),
                0.1,
              );
            }),
          );
        const L = o.everyone ? P.slice(0, 5) : P.slice(0, 6),
          N = L.length;
        layer(cam, 1, () =>
          L.forEach((p, i) => {
            const x = o.everyone
                ? cx + (i - (N - 1) / 2) * 410
                : N === 1
                  ? 480
                  : i % 2
                    ? 1500 - (i >> 1) * 260
                    : 420 + (i >> 1) * 260,
              j = hit > 0 && hit < 0.5 ? -26 * s((hit / 0.5) * Math.PI) : 0;
            const y = gy + (o.everyone ? 262 : 90),
              one = () =>
                B.drawPerson(hit > 0 ? faceOf(p, true) : p, x, y, 1.22, t, {
                  seed: i,
                  look: [cx, cy],
                  dir: x > cx ? -1 : 1,
                });
            B.g.save();
            B.g.translate(0, j);
            if (o.everyone)
              B.sprite(
                "front" + i,
                t,
                x - 232,
                y - 640 - 2 * hi(p),
                464,
                665 + 2 * hi(p),
                one,
                0.045,
              );
            else one();
            B.g.restore();
          }),
        );
      }
    });
    if (hit > 0 && hit < 0.22)
      B.alpha(0.5 * (1 - hit / 0.22), () => {
        B.g.fillStyle = "#FFFBEA";
        B.g.fillRect(0, 0, 1920, 1080);
      });
    if (gap) B.gapBetween([360, 300], [1560, 300], t, gapIn(o, t - 1), 0.95);
  };
  B.autoPeople = (n, k) => auto(n, k).map((p, i) => B.person(p, i));
})(typeof window !== "undefined" ? window : globalThis);
// ======== map and shadow ========
// Written by sharemap.py. The coastlines are Natural Earth, public domain
(function (root) {
  const B = root.B,
    S = B.SHOTS,
    { pr, lerp } = B;
  const WORLD =
    "1440,-129 -3,-4 2,1 0,-2 -8,-1 -2,2|1145,-96 5,-19 6,1 6,-6 1,-11 4,-4 4,-17 19,-10 8,-18 2,0 1,3 4,-2 2,-9 8,-5 10,-15 0,-10 4,-11 -5,-22 -4,-9 -10,-9 -8,-18 -3,-13 -3,-2 -13,-1 -8,-6 -5,-1 1,-3 -8,5 1,2 -6,-1 3,2 -2,2 -11,-8 -17,4 -13,9 0,7 -6,6 2,0 0,2 -9,-2 3,5 -3,7 -3,-8 -7,-1 1,3 3,0 4,10 -1,8 -4,-8 -7,-3 -4,-5 1,-3 -3,0 -4,3 3,0 -2,5 -4,6 -4,1 0,5 -25,8 -42,-6 -13,-6 -8,-8 -27,0 -14,-8 -13,0 -12,6 0,6 3,-1 2,3 1,12 -5,10 -2,11 -13,23 5,-2 -3,7 2,-4 4,-1 -7,15 5,19 1,-4 5,5 16,10 5,-1 29,9 11,12 0,9 5,4 4,-8 3,5 -3,3 1,2 9,-1 -3,1 2,3 -1,3 5,0 -2,3 4,0 -2,3 4,4 0,-2 3,0 0,4 5,-1 2,3 5,-2 5,-6 0,-5 4,5 8,-3 2,2 -4,4 10,16 2,-1 3,3 2,-1 10,1 -1,4 -5,4 24,-9 7,3 -1,-3 3,-1 3,3 4,-3 -4,-7 -5,0 1,-5 -4,-8 38,-23 5,3 4,10 1,19 5,22 4,2 2,-9|1426,-139 3,-6 -8,0 -3,1 1,3|1314,-162 22,-15 -1,-2 -3,1 -13,8|1022,7 8,5 0,-3 -4,-3 5,-4 -8,0 4,-9 -5,5 -3,11 5,9|553,-393 11,0 -1,-2 -5,-1 4,-1 -11,-1 0,7 1,2|980,93 5,-1 0,-2 -9,-6 -1,11|985,73 -6,5 4,3 1,6 5,-1|997,91 3,-1 2,-8 -2,1 0,-2 -2,0 0,6 -2,0 -2,5|1002,100 4,-11 -3,0 -9,12|966,108 6,-3 -3,-7 -6,9|1248,-53 -5,-1 -5,8 0,2 2,0|1224,-38 -6,9 -12,7 10,-4 8,-7|1108,-66 -7,-1 5,7 6,-1|1038,-23 7,-2 1,-6 -7,4 -9,1 -5,1 -2,-3 3,5|1015,-25 3,-4 -5,-2 -5,6|982,-69 -23,-2 0,4 6,1 14,-3 4,4|960,-75 7,-5 -4,-2 -3,2 -8,4|946,-67 5,1 2,-4 -14,-2 -5,0 1,4 6,1 3,-3 2,1 -4,4|848,-13 3,-7 4,-1 -2,-4 -5,2 -2,5 -5,2 4,4|173,629 15,-4 -3,-1 14,-2 -19,-3 1,1 -14,0 6,3 -11,5|191,284 15,-1 0,-2 4,1 -1,-2 -11,-1 -9,3 0,2|276,285 -4,-3 0,-2 -10,-3 -4,4|101,446 -6,-8 -6,7 4,3 2,-2 3,3 3,0|-1440,572 13,0 7,-2 -5,-2 -25,-1 -1,1 2,2|-471,-410 5,-3 3,2 0,-3 -3,-1 -10,-3 -1,3|-590,-347 -5,1 3,11 2,0 3,-3 -3,-3 3,-2|-596,-393 -1,-7 -2,2 1,3 -3,-4 -3,1 0,3 3,1 3,4|-494,393 -15,2 -7,4 2,1 11,-2|-489,368 3,-2 4,4 3,-1 -3,-3 -8,-1 -2,3 9,8 -1,-6|-618,148 8,-5 -7,0 -10,3|-529,148 4,-1 -2,-3 -7,0 -4,0 1,4|-1223,463 4,0 0,-3 -5,0 3,-1 -11,-5 2,2 -5,1 -3,2 2,1 4,1 3,-3 -2,5|-1069,451 12,-7 -4,0 5,-2 0,-4 -4,2 -5,3 1,2 -5,1 3,1 -4,1|-1061,433 4,-1 -3,-3 7,4 -2,-3 -1,-4 -5,0 2,1 -6,5|-510,372 13,0 -3,-4 -4,1 0,1 -9,1 -2,3 3,2|1215,-34 4,-1 -2,-9 -13,-6 -7,0 -10,5 12,1 2,4 0,-4 5,0 7,5 0,5|1018,-67 -15,-7 -8,-7 -6,0 1,4 11,8|1160,-326 11,-3 15,2 1,-11 -2,2 -1,-9 -2,0 0,2 -4,1 -3,-7 -7,1 2,1 -6,4 -2,5 2,-1 -6,8 0,6|772,649 11,-3 -6,-1 2,-2 -2,-1 -28,-2 -16,2 13,4 -5,0 4,2 16,2|781,641 3,-1 -3,-2 8,2 11,-2 -3,-3 -5,-1 7,-2 -8,-1 -31,1 -15,4 15,5|823,634 -4,-3 11,2 11,-2 2,-3 -49,-4 19,11|1120,607 7,-2 5,4 30,-4 -10,-5 -9,2 1,4 -7,-1 8,-5 -3,-1 -38,0 -8,3 2,1 0,3 4,0 -1,2 10,2|1174,603 33,-2 -2,-2 -19,-1 -17,4 2,2|1386,-279 9,-3 3,-8 0,-5 6,-3 0,6 5,-9 9,-3 6,4 4,-2 -5,-12 -7,0 -1,-7 -10,-10 -3,-2 -5,2 5,9 -12,7 7,5 2,8 -2,5 2,0 -3,1 -2,4 1,-1 0,3 -4,3 2,-4 -6,7 2,1 -2,-1 -2,2 -3,6 2,1|1385,-330 7,3 -2,-3 2,2 2,0 -2,-2 3,1 -2,-2 1,-4 -14,-13 5,-3 -9,1 1,-1 -7,-3 -4,-13 -9,-5 -10,-1 -1,2 -14,3 4,2 -2,2 3,1 -1,2 11,8 21,10 12,18 4,1 -2,-1|1008,75 5,-17 -3,-3 0,-5 -4,8 -3,-4 2,-4 -1,-5 -2,4 -2,-2 -6,3 -2,5 2,4 -6,3 -1,-3 -6,3 -5,-7 3,9 8,6 4,-3 -1,-3 3,2 6,6 5,0 0,6|969,149 6,-3 3,2 -1,-7 3,-4 -9,-14 3,-10 4,-2 3,4 4,-5 2,2 4,-1 -3,-2 5,-7 -1,-1 -2,2 -10,8 1,-5 -7,5 -3,-2 -6,1 3,7 -3,2 -2,-3 -2,3 -3,11 5,-1 2,19|1068,-6 5,-1 1,-11 6,-9 4,0 7,9 12,6 45,-15 15,-8 3,-4 0,-4 16,-8 0,-3 -6,-1 9,-10 4,-7 5,0 0,-4 6,-2 -1,-2 8,-2 -4,-3 -21,4 -14,16 -19,5 1,-4 -5,-2 -7,0 9,-4 -6,-5 -12,1 -9,8 1,3 -10,-3 2,5 -3,3 3,0 -4,3 2,0 -4,10 -9,5 -16,4 -5,3 2,1 -7,1 -3,3 2,4 -4,-7 -4,-1 -1,6 -6,4 6,0 4,2 4,-1 1,4 -13,-1 -3,6 -7,1 2,4 9,4|999,8 -4,-4 -5,-2 -28,1 -2,-6 5,-8 4,0 4,4 12,2 2,-1 -16,-9 7,-8 0,-6 5,-6 -10,-3 0,5 -6,5 1,7 -6,-3 1,-21 -5,-1 -3,3 1,15 -4,0 -1,3 4,15 3,5 1,-2 -1,6 4,9 3,-1 4,4 22,-4 9,7 2,-2|859,-48 8,-2 2,-4 14,-2 4,5 13,-4 4,-6 11,-1 2,-8 -3,1 -62,10 0,3 -10,2 7,7|772,42 8,0 6,-9 12,-8 6,-7 3,-2 1,2 11,-11 5,-2 0,-2 -4,-1 8,2 2,-4 -2,-5 7,-4 4,-8 -2,-4 6,2 4,-4 -1,-24 -9,3 0,-3 -17,14 -12,14 -11,19 -4,3 -4,12 -7,4 -6,10 -12,9 -2,7|934,54 4,2 4,-5 -2,-4 4,1 0,-2 10,-3 -1,-2 -7,-1 2,-5 -8,-2 2,-3 -6,-1 9,-10 -3,-3 10,-8 -4,-1 -5,2 -3,-7 0,-8 -5,-4 -1,2 -4,-6 3,-4 -3,-7 -8,-6 -5,-2 -2,7 -5,-2 -6,5 -2,-4 -7,-1 -1,5 -12,-1 -2,14 -6,4 -3,13 6,9 13,-5 -2,2 4,9 12,3 8,12 11,3 0,3 4,2 7,11|542,610 -51,-7 -14,-6 -9,-1 1,-2 -16,-8 -19,1 -4,3 13,5 6,1 -4,1 7,3 -5,1 6,0 37,9 26,1 25,5 11,-2|443,586 8,0 -8,-6 -1,-5 10,-6 9,-3 -10,-2 -22,4 4,1 -6,3 -12,0 -3,3 9,3 2,3 -3,1 7,1 0,3|1142,435 5,-11 -1,-8 12,-25 -7,3 -7,-1 -4,-11 8,-8 -1,-6 -1,4 -5,2 -4,-7 -2,5 2,12 -2,6 3,20 -5,8 2,9 5,1 2,3 -3,3|1151,353 7,-2 5,4 -2,-6 2,-3 4,1 -15,-4 -6,-7 -11,5 -7,-2 -4,1 -1,-2 6,-4 -8,-3 -2,9 4,4 0,2 8,0 3,10 -1,7 2,1|1130,331 2,0 4,-16 -4,-8 -4,-2 0,-8 -3,-7 2,-4 -4,-5 -5,-1 3,5 -2,0 -2,-4 -3,1 -3,-5 -1,4 -4,-4 -10,0 2,1 -3,0 -1,2 -2,-3 3,-2 -9,-7 -5,4 2,5 -6,1 -5,-2 -13,-1 -2,-4 -10,1 1,3 15,9 18,2 5,-2 9,15 4,1 -4,-3 3,-3 9,4 11,13 2,14 3,5 3,-3 3,0 1,3 -4,0 1,2|1075,274 3,-3 -5,-5 -4,2 -7,-6 -2,4 -4,1 7,6|1049,269 5,0 -2,-3 3,0 1,-3 -5,-12 -6,-3 1,5 -1,-4 -3,1 0,6 3,5 -3,4 1,-3 -5,-1 -1,3 3,-1 -3,4 9,4|968,181 -2,-5 -5,9 6,13 5,4 3,-2|887,160 1,-3 -8,-10 -4,-1 -7,4 0,4 5,5|640,79 6,-4 9,-17 -2,-7 -7,-3 -5,1 -2,6 -1,10 3,12 2,-1|396,-99 8,-24 -2,-5 -5,4 2,-8 -4,-15 -18,-51 -13,-7 -12,5 -6,22 5,11 5,11 -4,15 4,11 13,4 2,-1 1,3 4,2 1,-1 2,5 1,-2 4,3 0,8 6,3 0,6 4,3|-553,-421 4,0 3,-4 -2,-1 10,-6 16,-6 -10,-2 -32,2 -11,1 8,2 5,-1 -5,3 3,4 1,-3 -2,0 3,-3 10,0 -9,4 6,4 -9,1 3,2 -2,2|-655,185 16,-2 5,-4 14,-4 2,-3 12,-3 0,-3 13,-4 -8,-3 -14,0 -7,0 5,5 -8,2 -5,7 -25,5 -2,1 3,1 -1,1 -7,1 -10,-6 -7,-1 4,2 3,4|167,642 11,-2 2,3 4,1 3,-1 -2,-2 9,2 23,-3 -12,-5 -22,-1 -24,2 7,2 -19,1 4,1 -8,1 12,0 -2,2 5,-1 -1,2|134,639 9,-1 -2,-3 6,2 4,-2 -2,-1 16,-1 6,-3 -18,-3 -19,-14 -22,7 23,3 -22,-1 -4,2 27,3 -4,1 2,1 -11,-1 0,2 -5,0 -3,-2 2,-1 -12,-1 -14,6 8,0 -3,0 0,2 -6,-1 -5,5 25,1 -10,-2 12,-2 5,3 14,-6 -4,6 3,2|77,327 0,-14 -8,-2 -1,8 -2,8 8,3|76,342 0,-5 -3,-6 -3,5 0,4 5,2 0,2|125,306 -4,-6 0,-6 -19,7 -3,2 3,2 8,-1|-422,560 6,-2 -1,-2 -13,-2 -3,1 2,1 -8,1 1,3 3,0 -3,0 0,2|-1018,405 14,-2 5,-7 12,-7 -2,-2 -4,0 -8,3 3,4 -6,-3 -5,4 -4,1 4,1 -14,4 0,3 3,1 -7,1|-576,158 8,1 8,-2 2,-3 4,0 -3,-1 10,-4 -2,-3 -9,2 -11,-3 -2,-4 -5,5 -15,-2 -5,3 2,2 15,0 -4,4 1,3 -6,2 5,1|-397,-2 10,-1 -4,-8 -4,-1 -9,-2 -2,4 1,8|-25,468 -8,-7 16,1 3,-2 -7,-8 -5,-1 5,-1 -9,-1 13,-2 7,-9 9,-5 2,-4 -6,1 7,-3 -2,-4 10,0 4,-3 -4,-5 -7,-3 8,-3 -9,-3 -26,0 -5,-4 -5,1 -11,-3 11,10 9,0 6,4 -7,-3 -5,2 -11,2 9,4 0,4 -4,-1 3,3 12,1 -3,2 2,5 -6,4 5,3 -15,-2 -2,2 4,4 -2,3 2,1 -1,1 -4,-2 1,3 -5,-7 4,11 -3,-2 -4,2 3,1 0,6 5,2 -2,2 3,4|-57,440 8,2 3,-3 -1,-2 3,-1 -7,-4 3,-9 -3,-5 -27,-6 2,1 -5,0 4,2 -6,-1 4,3 -4,0 5,1 1,2 7,1 -9,0 8,5 -10,1 4,3 -3,4 12,0 3,3 -5,0 4,4 5,1 0,-2 3,3 2,-1|-1440,552 37,-11 0,-2 4,0 0,-6 6,-1 0,-2 3,1 -6,6 7,0 4,0 -1,-2 6,1 -4,1 10,-2 16,-7 -7,-3 -6,1 2,-2 -13,1 4,-1 -3,-2 3,-2 -7,-1 6,-4 -6,-1 -2,2 -3,-1 -14,4 -5,5 -18,0 -5,4 4,3 -3,-2 -2,2 -5,-3 3,-4 -9,-5 -8,-2 -17,4 6,-3 -9,2 -12,-3 12,2 3,-1 -2,-1 10,1 3,-4 4,1 4,-4 -2,-2 9,-7 -4,-3 -17,3 1,-2 -34,-8 -18,-9 -2,-3 -9,5 -16,-2 -8,-4 1,5 -11,-5 -10,1 -14,-15 3,-3 2,2 5,-2 -4,-4 5,-8 -4,-1 -2,1 3,2 -3,0 -4,-3 -3,-5 3,-6 -16,-4 -2,-4 1,-5 -12,-1 0,-5 -3,-5 -11,-6 -9,34 3,12 7,4 0,4 11,2 31,20 13,3 4,11 9,2 -8,2 -8,-2 -2,-7 -6,0 -18,-8 2,3 -5,0 4,7 -25,-2 -23,-14 -1,-3 8,-2 -30,-3 -2,2 8,1 -20,4 -7,-2 2,-1 -2,-1 -18,2 -4,-3 -4,2 -23,-1 -59,-34 5,-3 7,0 0,-7 7,4 -2,-1 4,-1 -5,-4 10,4 0,-4 2,7 8,-1 13,-8 -4,-1 5,-8 -8,-11 1,-5 -4,-14 -37,-36 -19,-9 -7,1 0,4 -4,-1 -16,-12 0,-7 -17,-9 -2,-4 8,-5 8,-13 2,-8 -3,-7 -12,-1 -3,-4 -1,2 -6,-3 -2,6 4,6 -2,7 -3,0 7,2 -3,6 -7,2 -3,-2 -3,1 2,2 -4,0 6,4 -3,1 2,6 -6,1 -2,3 -26,-10 6,5 -5,1 8,8 -3,4 -6,-1 -17,-14 -10,0 -1,-6 11,-3 1,-6 5,-1 8,6 15,-4 -2,-4 -4,1 -9,-3 -1,-4 -4,1 1,-2 -9,-9 9,-5 5,-13 8,-6 -11,2 -4,-2 6,1 9,-9 -13,-5 8,0 7,-3 -5,-3 4,0 -1,-3 -3,0 1,-7 -7,-2 -5,-11 -4,1 2,-3 -6,-2 4,-1 0,-5 -4,1 1,-2 -5,-5 -6,-1 1,-2 -5,-5 -4,0 -3,-5 -15,-2 -3,-4 -6,7 0,-7 -25,-7 -2,-3 3,-4 -1,-2 -3,0 -3,5 2,5 -3,2 -3,-2 -4,3 -12,-7 -4,0 -8,-16 7,-8 -1,-2 20,-19 5,-22 -2,0 -2,-10 -14,-8 -2,2 0,-2 -3,1 0,-5 -4,3 4,-5 -6,3 2,-5 -8,-6 -3,0 2,12 -6,3 -5,0 -1,5 -3,-2 -4,11 -7,4 -7,-1 1,6 -8,0 0,-10 -7,-14 1,-9 5,0 4,-16 9,-3 14,-13 2,-19 5,-12 -1,2 -4,-2 -18,12 -4,9 -5,20 -11,14 -4,0 4,16 -2,-1 0,4 3,9 -2,0 0,11 -7,14 0,14 -3,-1 -4,7 -1,-5 -3,-2 -1,2 1,-2 -8,-6 0,3 -2,-2 -2,2 -2,-2 1,5 -4,-4 3,13 -5,13 -1,-3 -3,4 4,1 -2,3 -5,0 0,4 -2,-2 -5,5 -3,13 -3,4 -4,-2 -3,8 -3,-1 3,-2 0,-7 -3,-4 -2,5 -3,-6 -1,4 -1,-4 -3,3 0,-4 -2,0 -1,4 0,-4 -4,0 -1,6 1,-2 -1,-2 -9,-5 -1,-7 -4,-4 -8,-1 2,-1 -11,-11 -14,-9 -1,-5 -8,-1 -2,-5 -6,0 -2,-5 2,-13 -1,1 2,-2 -5,-17 1,-7 -4,-1 -3,-5 3,-3 -8,-1 -3,-6 -4,-2 -8,6 -1,8 -24,53 -5,21 2,1 -3,5 2,6 -2,7 4,2 -5,0 2,4 -5,0 -1,-9 -8,-3 -4,1 -12,11 9,3 3,4 -7,-3 -6,2 -4,5 3,2 -4,-2 -1,2 -4,0 -10,14 -14,-4 -5,2 -21,-2 -29,4 -3,1 -5,11 -17,-5 -24,11 -12,19 -5,-2 -4,4 -1,-4 -7,0 1,-3 -3,-2 2,0 6,-13 11,-9 -1,-4 6,-10 2,9 2,1 2,-2 -2,-12 7,-3 16,1 18,18 0,-11 2,-4 5,-5 12,-3 9,-10 -11,-15 -3,2 -2,-3 -1,-10 -7,-2 -4,-6 -7,-1 -3,-7 -20,-4 -3,-7 -23,-8 -6,-5 -38,-11 -3,1 -2,4 -5,16 1,10 -4,7 -5,5 -7,14 -12,10 -2,13 -4,9 -8,4 -3,8 -16,22 -4,1 3,11 -6,-14 -8,7 -6,10 1,-8 7,-8 14,-27 4,-4 -2,-2 2,-6 9,-7 3,-8 2,-18 9,-6 7,-21 2,-3 1,3 10,-7 18,-18 0,-3 -7,-4 5,1 9,-9 6,-1 19,6 22,3 5,4 4,-1 -2,-11 3,-1 -4,0 0,-8 -23,-39 -16,-16 -18,-13 -19,-22 -9,-7 -8,-15 -4,-12 6,-7 -2,-12 4,-12 7,-5 -2,-18 4,-15 -3,-6 -5,-7 -19,-10 -9,-9 -11,-8 -3,0 6,-21 1,2 0,-1 -1,-15 -3,-4 -18,-8 -1,-3 2,-2 1,1 -1,-6 -3,-11 -20,-25 -17,-13 -18,-8 -25,0 -20,-6 -9,3 -1,2 -2,-2 -1,5 -4,7 4,3 -1,6 -12,22 -12,14 -6,24 0,14 -22,36 0,17 6,19 9,11 2,9 -7,16 3,5 -9,18 7,2 -7,1 -4,9 -17,18 -5,9 4,-2 -6,7 4,2 1,6 5,-1 -5,2 2,1 -2,4 5,16 -2,7 -6,1 -1,3 -5,3 0,-3 -9,2 -2,-3 -1,3 1,-3 -6,-1 -5,5 0,5 -2,0 2,1 -9,6 -7,0 2,2 -20,-4 -26,-11 -10,3 2,0 -1,2 -2,-2 -8,1 -26,-7 -39,24 0,3 -6,5 3,2 -2,0 1,2 -6,5 0,3 -13,11 0,2 2,1 -3,1 3,2 -7,-2 -6,5 2,2 -2,0 0,6 11,1 -9,-1 -1,5 -7,6 7,8 5,17 -4,12 2,7 -5,7 -2,-2 2,8 8,16 8,7 4,12 6,4 5,9 13,4 14,14 -1,10 4,10 6,5 13,6 8,14 5,1 5,-5 13,1 1,-2 8,0 25,11 20,3 12,-2 10,4 11,-2 15,4 4,-1 1,-4 5,2 1,-1 -5,-5 5,-8 -8,-8 1,-4 16,-7 8,0 15,-4 5,-8 17,-4 9,-5 8,4 1,12 12,6 12,-3 1,-3 13,-2 3,-4 12,0 19,-5 16,6 6,-1 2,-1 -3,-1 7,-1 10,0 5,4 12,23 -2,14 3,4 -6,-1 -5,2 -8,-6 -8,-1 -12,7 -5,0 -1,-5 -6,-1 -6,5 -12,-1 6,3 -8,0 2,1 -3,4 1,3 -8,2 2,3 1,-2 4,1 -3,2 2,1 -3,3 2,2 -6,0 0,4 5,3 18,0 0,2 7,1 -6,1 0,3 17,-1 17,7 13,1 11,-7 16,-3 15,1 9,3 3,4 -3,7 -38,19 2,2 6,0 2,5 5,1 -6,4 6,0 6,3 0,2 -27,-5 -7,-4 2,3 -3,-2 1,-4 4,-3 9,0 -2,-2 -7,0 -13,-6 -3,1 0,5 -8,2 9,6 -14,1 1,1 -4,1 9,1 -5,0 -2,5 1,-5 -9,-1 -4,-5 -5,-1 -1,-7 -5,1 -3,-12 -3,-1 -5,-7 6,-8 6,-2 0,-2 -12,0 -10,-7 4,4 -13,3 -11,-2 5,-5 -5,2 2,-3 -11,4 0,-4 6,-7 -4,1 2,-2 -4,-1 11,-6 0,-4 -4,3 -4,-1 4,-3 -6,0 3,-8 -3,2 -3,-2 -2,4 -2,-2 -6,9 6,4 8,-3 2,1 -16,2 -3,4 3,1 -7,3 -7,7 2,12 -21,10 6,-1 -7,4 -7,1 -7,5 3,1 -8,8 -5,-3 -2,7 -11,-2 1,-10 10,-5 7,-11 13,-3 -2,-3 21,-10 -1,-3 -4,3 -8,2 -3,-6 5,-3 0,-3 -4,-2 -5,-6 -3,0 5,8 -4,8 -37,19 -5,5 -3,8 -11,3 -21,-10 -17,4 -6,-3 -2,-3 2,-7 -20,-9 1,-1 -10,-10 5,-6 -6,-3 -2,-6 -7,-2 -4,-5 -18,0 -10,-6 -6,5 1,2 -5,3 -17,-2 1,12 2,-1 -5,2 4,4 -6,-3 7,18 -2,6 1,4 -3,7 11,5 46,-3 4,2 3,15 5,-4 -6,6 1,4 -8,5 0,3 3,0 -20,5 -3,1 3,2 -4,2 12,3 4,-3 11,1 -4,8 5,0 1,-2 12,1 -2,2 10,3 3,6 20,4 -6,1 6,0 -2,3 6,9 6,2 14,0 0,3 3,1 7,-3 1,4 9,-3 -9,6 3,2 -3,7 -4,2 0,8 9,1 -1,2 -7,-2 3,3 16,5 -3,-9 5,-1 -10,-8 -1,-4 4,-3 -1,-1 9,-1 -1,-3 4,0 13,3 13,-6 -6,4 4,-2 30,8 10,-4 14,10 -4,-5 5,-1 -2,14 6,8 6,1 9,-6 6,2 1,9 -6,0 -2,7 16,3 19,-2 1,3 17,1 -12,4 -1,2 -16,-2 1,2 -29,-6 2,1 -3,2 -3,-2 1,3 -10,2 2,8 -4,8 3,5 7,0 17,12 7,2 0,4 -6,3 -18,0 -8,-4 2,-2 -4,-3 3,-2 -6,-5 -27,-11 2,-2 -4,-5 1,-7 6,-1 8,-7 -8,-3 4,0 -2,-2 -16,-4 5,-1 -2,-1 -2,-13 -4,-5 -12,-1 -2,-5 -10,0 1,3 -4,4 2,0 1,3 -13,14 -1,5 2,1 -4,0 -2,5 -4,-6 -5,1 -8,-7 -8,-2 -15,5 0,3 6,0 -4,1 4,3 -10,-2 1,3 8,2 -4,0 3,3 7,2 -7,-1 -8,-6 1,4 4,0 -5,3 4,2 -4,-1 -1,3 16,0 5,2 -1,1 -3,-2 -16,1 -1,1 3,1 -4,3 15,0 -13,2 12,2 -4,0 2,2 14,1 -11,0 7,3 8,-2 -4,2 4,4 17,-1 5,4 -11,-4 -3,2 15,8 -2,0 2,2 10,2 -5,1 7,5 -2,1 10,1 -7,0 1,3 6,1 -3,1 4,2 10,1 -7,0 4,3 5,-2 -3,3 -4,0 10,4 3,-3 -1,4 10,0 -8,1 13,5 1,3 5,-1 -2,1 8,2 0,-3 6,5 -2,-5 5,1 -1,3 11,0 -5,3 10,1 6,-3 10,8 9,-1 -6,-6 12,6 2,0 -1,-4 7,3 -1,2 6,0 2,-1 -4,-2 3,0 0,-3 5,5 16,-4 -17,-2 8,-3 14,0 4,2 8,-2 -7,-1 2,-1 9,-1 -3,-2 4,1 18,0 41,-12 3,-4 -1,-3 -21,-6 -54,8 23,-9 -3,-5 5,-7 20,-5 4,2 -11,5 2,3 23,-4 6,1 -5,7 19,7 15,-4 2,7 -5,3 4,8 -7,3 20,-1 7,-5 -15,-4 13,-5 9,2 2,5 8,0 -1,2 26,5 3,-1 3,1 -3,1 11,3 6,0 -6,-1 1,-4 -5,-1 13,0 4,3 14,-1 15,4 3,-2 -2,-2 5,-1 1,3 8,2 -6,5 6,2 27,-3 34,-9 5,5 -5,0 -7,5 -6,-1 3,10 -4,1 -1,2 13,4 9,11 17,-1 11,-1 -2,-6 -6,-4 7,-4 -1,-16 8,-4 -4,-6 -14,-6 1,-3 -20,1 8,-3 17,-1 21,12 -3,5 6,4 11,1 6,-4 -1,-6 14,-1 -10,1 0,4 3,0 -3,5 -13,3 -18,0 -1,4 6,7 -10,7 15,5 -2,5 7,-1 1,-3 -4,-2 2,-3 -2,-2 4,-1 26,-2 -21,4 -3,3 17,0 -5,2 8,2 25,-5 12,0 -6,-4 -2,-5 1,-2 3,4 3,0 -3,-5 4,-1 5,3 -5,5 3,4 -21,7 0,4 -4,2 2,3 50,2 -9,-3 7,-3 -5,3 13,2 -13,5 10,0 -12,2 10,1 4,2 -4,1 57,6 -10,0 3,2 26,-2 17,3 9,-2 -2,-2 3,3 -8,3 22,0 -6,0 1,4 25,6 15,-3 -14,-2 25,-2 -8,-3 38,2 22,-7 -3,-2 -8,2 10,-3 -7,-4 -45,-11 -17,-7 45,8 -8,0 4,2 10,0 -2,0 1,-1 6,-1 7,1 4,-4 -3,-5 4,-1 -3,1 5,5 -3,1 4,1 36,0 3,-1 -4,-2 11,-2 22,-1 9,3 -2,3 9,1 37,-5 -4,-2 5,-1 -7,-2 7,-1 0,-2 -12,2 9,-5 3,1 2,-1 -5,-1 7,-4 10,-3 13,9 9,-4 19,2 15,-4 3,2 -4,0 3,2 14,-1 -5,4 6,2 -8,1 16,2 -3,2 44,-3 -16,-2 21,0 -6,-2 1,1 -4,1 0,-2 -5,-1 1,-1 16,5 18,-2 4,-2 -8,-1 13,-2 -4,-2 12,0 7,-3 27,2 23,-2 9,-3 0,-6 8,-1 4,-6 -4,-3 6,3 -1,4 14,3 29,-2 8,2 14,-8 7,1 4,2 -7,4 3,4 43,-2|405,376 -10,-4 -5,-5 -10,-2 -6,-9 4,-3 2,-5 1,3 -1,-7 2,-3 14,-15 7,-4 -7,0 -1,-7 -3,-2 1,-12 21,-8 18,2 -1,17 -5,3 0,2 3,-1 -1,4 -4,0 0,-2 -2,2 2,8 7,-3 7,4 -8,8 -6,-1 -1,-6 -3,5 1,7 -11,3 -3,9 -5,1 1,2 9,-1 -4,3 3,4 15,0 -4,2 3,8 -2,3|-124,530 7,1 -4,-2 6,-3 -1,-1 7,-1 0,-4 -8,-5 -29,-7 -16,0 -7,4 -12,-1 -1,2 10,2 -4,0 3,2 -19,2 17,1 -4,1 3,3 -20,0 10,2 -5,1 3,2 8,-2 -4,3 4,0 -5,1 2,1 12,-4 0,-2 -2,0 4,-4 3,3 2,0 2,4 6,-3 1,3 4,0 6,-3 -1,3 6,-1 8,2 2,2|1045,-91 5,1 2,-3 -4,-2 -4,2 -1,3|-1245,152 -2,1 -1,5 1,4 9,-6|-693,568 14,0 1,5 -9,3 4,2 9,-2 -11,6 3,2 8,-2 -10,3 23,5 8,0 8,-5 3,-3 -8,-4 5,2 -2,-5 8,2 -2,2 2,1 10,-5 -2,2 1,2 10,-2 -7,4 9,1 17,-3 1,-1 -7,-4 13,2 -8,-2 4,-1 -2,-3 9,4 -3,-3 4,2 5,-3 -1,2 3,1 10,-1 3,-2 -11,-3 16,1 -10,-5 5,1 -1,-3 6,5 12,0 6,-2 -13,-4 10,2 -2,-2 2,0 6,3 7,-5 -17,-2 21,-2 -19,-1 9,0 0,-3 -12,1 21,-3 -2,-1 1,-2 5,1 -2,-3 4,2 5,-4 4,3 -1,-2 9,-1 -7,-2 14,-1 -6,-3 13,1 7,-3 -7,0 4,-2 -2,-1 -5,1 4,-3 -5,0 2,-1 -2,-2 -7,2 -1,-8 -6,2 1,2 -2,-2 -7,5 7,5 -11,-3 2,2 -11,3 -2,0 0,-3 -5,2 4,-5 -11,3 5,-3 8,-3 -2,-1 5,-4 11,-1 -1,-2 3,-1 -4,-1 10,-4 -2,-4 -5,4 5,-7 -4,0 0,-2 -22,9 1,-3 -9,3 23,-12 -2,-3 -41,10 -5,2 5,2 -9,2 -8,4 2,2 -7,-2 -4,4 -2,-3 -23,-1 -4,3 7,6 12,-2 3,-3 -2,3 18,2 -7,5 17,9 -8,9 -5,0 0,3 -4,-1 -4,2 1,2 -15,-3 1,2 6,2 -27,11 -2,-2 4,-3 -21,1 5,-3 -64,6 -5,4 19,0 -22,4 -1,4 3,1 -2,2 5,6 12,5 21,0 -12,-8 3,-7 10,-4|-556,664 25,-1 -17,-2 39,2 3,-3 16,-2 -59,-8 30,2 -37,-9 -10,1 4,-2 -14,-1 11,0 -6,-3 -24,1 8,-3 -28,0 19,-4 -33,1 34,-3 -16,-2 9,-1 -6,-3 -16,0 -1,-4 -3,-1 -25,1 3,-1 -5,-1 29,-2 2,-2 -2,-1 -20,-4 -2,3 -12,2 2,-2 -16,1 0,-2 -7,-1 -11,3 -15,-2 -1,3 0,-3 -9,1 1,3 8,2 13,0 -9,5 10,1 16,-4 9,1 8,4 -10,-4 -10,0 -1,2 -2,1 10,2 -5,1 1,2 -7,-3 -5,0 3,2 -13,-2 6,5 40,2 -21,0 6,0 -22,7 -1,3 22,0 26,-5 -20,6 49,4 -15,1 15,3 -33,-6 -33,-1 -11,2 26,3 -36,-4 -11,3 33,2 -37,-2 -3,1 6,1 -3,1 16,1 -22,-1 4,2 -14,0 29,4 24,-1 -13,2 14,2 43,-5 -24,4 14,2 -2,1 18,-1 -11,2 20,0 13,-3 3,1 -12,3 36,-2 -7,1 5,2|-754,574 10,-3 0,-4 11,-6 -6,1 -1,-1 4,-1 -7,-3 20,-1 -7,-2 6,-3 -1,-3 3,-2 8,8 10,-4 1,-3 -4,-1 0,-2 8,-7 7,3 6,9 7,1 -2,1 2,2 -4,1 -1,5 25,-2 -3,-1 11,-3 -5,-2 6,-1 -10,-2 10,-8 -2,-3 -15,-6 -9,5 -5,-1 7,-2 3,-3 -23,2 6,-3 -12,-6 -18,4 -13,1 35,-6 -9,-9 -15,0 1,-1 -2,0 0,-2 -6,-1 -23,4 2,-2 22,-5 0,-2 -13,-1 4,-2 -5,-1 -2,-1 2,-2 -6,2 3,-1 -6,-2 3,-2 -12,-10 -2,-11 6,-3 -1,-4 2,4 8,0 6,-11 -3,-4 17,3 40,-13 3,-2 -1,-2 12,2 12,-2 1,-17 5,-5 -2,-1 10,-4 1,-3 -3,-2 6,1 6,-4 -3,5 4,2 3,-3 1,2 -2,2 4,4 -5,11 1,3 -6,5 16,5 10,9 -3,11 -13,7 6,8 3,0 1,3 -3,1 0,6 -4,0 5,5 -4,3 -1,3 6,3 22,-4 7,3 9,-3 -1,-2 4,0 0,-2 5,0 -2,-1 4,-3 15,-1 -1,-7 -8,-1 7,-1 1,-4 2,-1 -1,-3 -5,-1 14,0 0,-5 -5,-2 8,5 -1,-3 3,2 1,-3 10,6 3,-3 0,4 5,1 -3,2 2,2 4,-1 -3,3 3,0 1,5 3,-1 -2,-2 4,1 4,-5 -2,-1 5,-1 -5,-2 6,1 3,-4 -5,-2 7,1 -5,-4 10,-1 0,-2 -4,-1 9,-4 0,-3 -9,1 9,-3 -3,-1 3,0 -1,-2 9,-2 1,-2 -3,-4 7,2 2,-1 -3,-2 5,3 15,-5 -24,-8 2,-1 -2,-2 20,7 -3,1 7,-1 2,-3 -3,-1 1,-1 7,2 4,-2 2,-7 -5,-1 5,0 -2,-1 3,-1 -11,-6 -12,-2 -13,-8 -51,0 -7,-7 -7,-1 -11,-8 -11,2 9,-3 -1,-3 -10,-8 -25,-10 3,-1 -6,-3 10,3 3,5 21,8 18,13 22,5 10,-3 -2,0 1,-4 -7,-3 -12,0 16,-2 -5,-5 4,-1 3,-6 14,-5 6,2 8,-5 -21,-6 -5,0 -10,-8 -5,3 2,6 -2,-1 13,7 3,-3 6,3 -12,0 4,4 -2,1 -10,-6 -1,1 -4,-2 -5,0 1,-2 -8,-4 -4,1 0,-2 -2,3 -4,-5 -7,-2 -6,-7 2,-2 -3,-2 5,-5 3,1 -1,2 1,-4 -9,-1 -2,2 -1,-3 -11,-1 -9,-4 0,4 -2,-6 2,-1 -1,-5 -6,-6 -5,4 3,4 -3,-2 4,-11 -7,-10 2,7 -6,6 4,6 -6,-2 2,-7 -2,1 2,-3 -7,2 2,4 -3,-4 9,-4 -2,-2 -5,4 7,-4 -2,-3 -2,2 4,-4 -8,3 10,-4 4,-8 -4,6 1,-4 -7,1 0,-2 5,0 0,-2 3,1 -3,-4 -7,1 4,-2 -4,-2 4,-1 -7,-1 -4,-6 -1,1 0,-2 -7,-1 -9,-9 -5,-1 0,-2 -1,2 0,-2 -6,-8 2,-12 10,-24 -4,-12 -5,-1 1,1 -7,7 0,4 -1,-1 0,4 -2,-1 -4,5 3,3 -4,0 2,8 -11,10 -11,-4 -2,5 -13,1 2,2 -8,-3 2,0 -2,4 -1,-3 -18,-1 2,-2 6,0 -3,-3 6,-3 -1,-2 -8,4 0,-3 -5,0 -9,6 -3,-3 -13,2 0,2 0,-2 -7,-3 2,1 -4,2 1,-3 -8,-6 -6,1 2,-2 -6,-3 -3,-6 -2,1 5,-12 -6,-27 4,-8 0,-3 -3,6 1,-3 14,-22 11,-6 16,4 8,-1 2,1 -1,2 5,4 3,13 15,5 12,0 1,-5 -7,-11 3,0 -4,-11 -1,5 -3,-4 2,-1 -2,-13 -4,-6 6,-1 25,2 13,-6 1,-7 -5,-25 14,-19 3,1 -1,1 6,-2 12,6 4,-1 10,-3 9,-10 -1,6 10,7 1,9 5,4 4,-1 0,-2 2,5 6,-1 14,9 4,-3 -7,-3 3,-8 -4,-6 4,-7 3,1 2,5 -4,10 14,4 -4,3 2,2 3,-5 10,-3 2,-5 15,1 9,-4 11,3 -4,1 19,1 -8,-2 1,-4 2,2 1,-4 2,2 3,-3 1,2 7,-4 -4,-6 -3,0 3,-2 9,2 11,-7 2,-3 -1,-8 2,4 3,-1 6,-5 1,-5 1,4 9,-2 0,2 12,-1 3,-1 -1,-3 2,3 8,-3 7,-8 1,2 2,-5 1,2 2,-1 4,-16 6,-4 1,-4 -11,-10 -6,-10 -5,-1 5,-1 9,6 4,-9 8,2 -2,-7 3,6 7,3 2,6 7,1 14,-6 1,-3 2,2 4,-2 -1,-4 3,-1 -3,-7 4,6 0,-2 7,3 15,-4 12,0 23,-16 13,-2 4,-10 1,-13 -2,-7 -18,-19 -7,-13 -5,1 -2,-40 -4,-4 -1,-11 -10,-13 0,-6 -6,-2 -2,-6 -9,2 -1,-2 -11,0 0,-2 -7,-4 -11,-4 -11,-9 -4,0 3,-2 -3,-5 2,-8 -2,-11 -8,-6 -9,-15 -9,-7 0,2 6,3 5,8 -5,4 0,-6 -6,-5 -5,-14 -12,-12 -17,-2 -13,3 -5,6 2,10 -2,-14 11,-9 -2,-4 5,-4 0,-5 -6,-9 -5,-2 -24,-5 -10,2 3,-5 -3,-12 -10,-2 -12,3 1,-11 3,-2 8,1 -1,-4 -3,-1 -3,3 -4,-1 5,-3 -7,-5 -3,-11 -11,-2 -5,-6 7,-8 7,-1 1,-4 -4,-2 4,-1 -14,-8 -3,-8 -3,-1 -3,3 -3,-2 5,-1 -8,-7 3,-4 -4,-1 4,0 4,-6 -6,1 -11,-4 -3,-8 -6,0 -5,3 3,1 2,-2 5,5 -11,-5 -4,2 2,4 10,1 -10,1 -5,-4 -2,1 4,3 -6,-2 -3,5 12,1 1,-3 1,5 -5,2 4,-2 -7,-2 -6,3 2,3 -7,2 -2,3 4,0 0,2 6,-5 2,3 -3,-2 -2,2 2,1 -5,2 5,2 -2,3 3,0 -2,2 2,3 -4,-3 0,6 3,1 -4,0 -1,4 10,-1 -3,4 -4,-3 -3,2 4,1 -3,2 3,2 -2,3 -5,0 0,2 -4,-2 1,-1 -3,1 7,5 -2,2 8,1 1,3 0,-5 -3,-2 5,3 -1,-6 1,9 7,0 -4,3 6,4 -5,4 4,9 0,6 3,-1 -4,4 4,3 -9,-2 -4,5 6,15 -3,15 3,2 8,16 6,20 -2,16 3,8 -1,6 8,29 -1,16 4,14 0,14 -2,11 -8,8 -30,16 -6,6 -4,6 1,4 -11,17 -9,21 -10,15 -9,6 2,3 -3,10 10,10 2,4 -1,4 0,-3 -1,1 -2,-3 -5,4 0,9 5,4 -2,2 4,4 -1,5 10,4 -1,3 3,1 0,5 6,3 6,9 -3,3 2,4 -2,6 2,2 -1,7 -8,11 2,3 3,-2 -3,3 -2,-1 -9,5 -8,-6 4,-6 -7,-2 -2,5 -1,-2 -4,4 -7,2 -2,-2 -3,4 0,-2 -3,1 -1,5 -12,9 3,-3 -2,-2 -4,2 -1,10 -15,14 2,1 -1,3 -8,-2 -23,7 -24,18 3,-2 -7,3 1,-1 -14,-5 -35,13 -8,6 -13,3 -16,13 -1,3 3,2 -2,1 2,6 -4,9 -14,15 -4,1 -2,4 2,0 -8,3 1,2 -3,-1 0,7 -10,7 0,4 -9,5 -9,12 -2,9 -6,3 -9,3 2,-14 14,-14 8,-14 2,1 8,-19 2,-2 1,2 7,-7 -5,-5 -3,6 -14,10 -2,11 -6,6 -4,-2 -11,8 7,-1 -1,2 2,4 -13,11 -15,28 -8,6 -17,5 0,4 -10,10 1,4 -6,5 0,2 3,-2 -2,4 7,0 -12,0 -6,7 -1,7 -4,5 2,9 -3,10 3,8 1,20 6,-1 -7,1 2,3 -2,2 2,1 -2,0 -5,11 16,-2 1,-2 -4,-4 5,4 -1,-5 -3,-1 3,0 3,7 -3,4 1,2 -6,3 3,2 -3,0 0,2 -2,-2 -4,1 0,2 3,-1 -2,1 0,3 -2,-3 -5,2 -2,3 1,4 -1,-3 -9,0 -3,1 5,1 -5,-1 0,3 -4,-1 -6,2 3,4 5,1 -9,-1 1,5 2,1 6,-3 -4,4 2,3 -9,-9 -2,3 3,3 -2,-1 2,4 -3,0 -6,5 2,2 8,-4 -6,2 1,3 -4,0 -5,-5 -6,4 6,4 -6,1 7,9 -2,0 -2,-4 0,7 0,-5 -4,-4 -4,3 2,2 -2,6 -9,-4 5,5 -16,7 -1,4 4,0 -3,2 2,0 -6,2 1,3 -3,-2 -3,1 -6,8 2,-9 -6,1 -1,4 1,0 -2,1 -1,-2 -6,2 8,-4 -5,-2 -25,10 2,4 2,-3 2,2 -3,1 -8,-2 -8,3 -22,-1 -6,3 1,2 -9,-1 2,1 -8,1 0,2 3,1 -13,-2 1,3 -6,-3 2,-2 -3,-1 5,0 -3,-4 -8,1 -2,-3 -17,-4 -1,1 7,3 -7,0 4,8 7,2 11,-1 -7,2 3,3 -27,-10 3,-2 -12,-7 5,-3 -23,-11 -2,-3 -14,-5 -1,-2 -21,-6 -3,2 -5,-4 -4,1 -6,-3 1,2 12,6 12,-1 -2,2 2,3 22,9 -1,4 3,2 -2,1 6,6 -12,-4 -2,2 3,1 -5,0 -2,-5 -11,5 -14,-3 4,4 -3,0 1,4 -4,5 3,3 -5,-3 0,-2 -10,-2 -12,6 5,3 8,-2 3,1 -4,1 2,0 -12,0 2,2 -6,0 -4,4 7,7 4,0 0,3 3,3 9,-2 8,4 11,1 -1,5 -4,1 5,3 -7,1 -8,-4 -4,2 1,-2 -24,2 -6,4 6,1 -16,3 29,8 7,0 -3,-3 2,-1 22,1 -7,1 -5,3 1,2 6,-4 11,-1 -13,3 1,2 -14,1 -5,4 -21,6 3,0 1,4 19,1 16,11 14,2 2,-3 4,2 -6,1 4,1 14,1 11,4 7,-2 -3,-2 7,2 7,-3 16,1 -2,-2 4,-1 70,-3 64,-12 -5,4 12,4 4,-1 -2,-2 28,7 9,0 -26,-7 -5,-3 2,-1 11,5 5,1 1,-2 7,4 10,2 -2,-2 2,0 10,4 -4,1 1,2 20,-10 8,6 3,-3 -2,-3 18,4 39,-8 18,0 8,-4 -9,-2 -2,-2 2,0 22,-2 18,3 17,-6 -4,-1 10,-6 -4,5 5,-1 -7,8 18,6 -20,-4 -4,1 4,3 17,2 13,-7 8,1 9,-3 28,0 4,0 -2,3 9,-4 2,2 -8,0 -3,4 6,1 12,-2 -3,-2 6,2 -3,-6 8,-4 -8,0 5,-3 -2,2 5,1 1,2 -3,4 1,2 16,5 -3,3 -6,-2 4,3 -1,2 7,0 -21,4 -4,4 5,3 -4,-1 -1,4 7,2 2,1 -4,1 5,2|-748,600 -1,-3 -7,0 -15,3 3,4 9,1 8,-2|-800,592 23,-1 1,-2 -5,-1 3,-1 -9,-3 6,0 9,-4 -2,-1 1,-4 -8,-2 -6,2 1,-3 -8,-1 -11,6 -17,5 4,3 8,-3 9,1 -3,3 5,0 -13,2 8,0 -4,2|-679,522 3,2 20,-7 3,-3 -2,-2 8,1 5,-3 -6,-2 -11,2 -6,3 -4,-1 -13,-7 -4,5 -11,-1 7,4 -1,4 5,10 4,-1|-605,547 4,-2 -1,-5 -13,-2 -3,3 1,3|-636,589 18,-1 9,-5 -27,-1 -10,5 -1,2|-782,612 2,-3 -3,-3 4,-3 -4,0 2,-2 -3,-1 -18,0 -2,2 3,0 -5,1 12,3 -27,-2 5,3 8,-1 -9,4 3,2 15,-5 -2,2 5,0 -11,3 16,0 1,2|-827,635 6,-4 7,2 17,-4 -2,-1 7,-3 -1,-2 -17,3 -29,1 12,3 -6,0 2,1 -2,1 -6,-2 1,2 -7,0 2,2|-735,649 10,-4 11,-1 3,-3 10,2 -2,-2 7,-2 -2,-2 13,0 5,-3 -21,-5 -3,3 -2,-3 2,-1 -6,1 -1,-4 -9,4 4,-4 -9,0 -14,2 -4,1 8,0 -18,4 23,3 -31,-1 -4,2 10,2 -12,-1 -7,4 20,1 -17,1 7,0 -5,1 2,2 16,-2 -13,3 18,2 -7,2|-754,615 8,-1 -2,-2 18,1 6,-1 -7,0 17,-2 -17,0 17,-4 -3,-1 6,-1 2,1 21,-2 17,4 28,-2 7,-3 -7,-2 8,-1 -8,0 1,-2 -22,0 -4,2 0,-2 -7,-1 -32,0 -1,3 -8,-3 -16,1 -7,5 2,5 -8,4 -17,-1 -13,4 8,3|-924,619 -7,-2 5,-1 -4,-1 1,-2 -11,-3 -4,2 2,2 -4,0 -6,-5 -5,2 1,-3 -7,-1 -4,2 -13,-1 -3,1 4,2 26,7|-866,608 11,-3 3,3 7,-1 -2,-5 -9,-2 -15,1 -33,-6 -11,3 26,4 -21,-1 -1,1 3,1 -4,0 -4,-2 -8,0 -17,1 20,3 -16,0 17,2 -13,0 3,3 12,-1 -8,1 1,1 23,-1 14,-6 15,0 1,2 -7,1 4,2 -7,2 11,4 3,-1 -1,-1 4,-3|-745,593 22,-2 -14,-9 -17,0 6,-2 -4,-4 -10,0 -3,13 7,0 -3,2 1,1|-780,557 18,-7 -11,-2 -18,3 -5,1 8,2 0,3 4,-1 -2,2|-916,581 14,3 12,-2 -3,-4 11,3 -3,3 5,0 10,-4 8,-7 4,2 -8,10 14,1 9,-4 8,-9 -1,-4 28,-8 0,-4 -10,2 -3,-3 -6,1 3,-2 -1,-1 8,2 3,-3 -9,-2 -18,0 -12,5 -7,-4 -16,-3 -29,-1 -5,6 -22,1 -6,5 45,2 -17,4 -31,-1 -5,3 24,4 -21,-1 -3,1 4,1 -10,1 6,4 -1,2 14,4 19,3 2,-3|-958,593 18,1 16,-6 -28,-7 -9,-3 -4,-6 -20,-3 -7,4 -15,3 17,14 -8,5 26,1|-444,412 -4,-1 2,-3 -9,-11 6,4 5,-1 -5,-3 7,-1 -1,-3 7,3 7,-1 -4,-5 3,-1 -3,-2 9,2 -7,-7 2,-1 6,4 -2,-4 0,-1 3,2 -1,-6 -2,-3 -4,0 0,4 -4,-2 2,5 -3,3 -2,-4 -10,-4 8,6 -7,-1 -4,0 2,3 -7,-2 -21,1 8,6 -6,0 3,1 3,4 3,-1 -2,3 4,1 -1,2 7,10 8,5|-240,669 34,-3 -50,-2 55,1 27,-4 -11,-2 -54,-3 38,0 7,-2 23,3 1,-4 -15,-7 28,7 17,-2 11,3 15,1 23,-3 -43,-7 7,-2 -5,-1 -29,-2 6,-2 0,-3 3,-2 -17,-4 1,-1 -6,-6 18,0 -9,-1 1,-1 16,-2 1,-3 -34,-1 9,-4 11,0 5,-4 0,-5 -22,0 10,0 1,-4 7,3 6,-4 -1,-2 -10,-1 -11,1 0,3 -3,-3 2,-2 14,-1 -1,-3 -15,-2 -25,5 6,-3 -10,-2 -10,1 6,-1 -8,-1 27,2 17,-4 -2,-6 -15,3 -4,4 -16,-2 14,1 2,-2 -4,-2 25,-5 -4,-3 6,1 2,-8 -7,0 0,3 -3,-4 -5,1 -9,6 -20,3 9,-1 1,-3 -21,-1 2,-2 -8,-2 20,0 -7,-3 1,-1 15,3 26,-3 -13,-2 -21,-9 -36,-5 -11,3 2,-3 -8,-3 -12,-10 -10,1 2,-3 -17,-4 -2,1 6,4 -7,1 3,-1 -3,-3 -3,1 2,-2 -15,-2 4,-2 -12,-2 8,-4 -12,-2 8,-1 1,-3 -7,-5 -6,1 4,-2 -2,-2 -9,0 7,-1 0,-6 -4,-1 2,-1 -5,-9 -8,1 7,-2 -2,-4 -8,0 1,3 -3,-2 -6,2 5,3 -10,0 1,5 -16,-4 -3,0 4,2 -5,1 -7,4 -1,2 4,2 -6,-1 1,2 -7,2 5,4 -5,-1 -9,7 0,2 10,2 -11,-1 2,3 7,2 4,-2 -1,2 -7,4 2,-4 -10,-3 -4,8 11,3 -10,-2 -7,1 1,3 -2,1 17,6 -19,-6 2,4 8,2 -10,1 -1,3 10,3 15,-2 -4,2 1,0 -11,1 -11,-3 5,6 12,-2 4,3 -18,-1 3,3 15,0 3,1 -4,0 1,3 7,0 -7,1 6,6 -15,0 -18,6 31,-3 -9,5 6,0 -16,1 1,3 9,1 -14,0 3,1 -4,5 -2,0 3,-4 -4,-3 -13,0 6,7 -6,-2 3,2 -3,1 7,3 -7,1 3,3 -7,1 2,2 -3,3 -8,0 8,3 -19,7 3,1 -2,2 -38,5 -30,-1 1,-2 -12,1 -9,2 11,2 -24,4 38,1 1,3 -25,-1 -9,2 3,1 -16,1 -5,1 0,2 55,6 9,7 5,1 -22,0 -3,1 2,1 20,5 12,-1 -2,2 2,1 13,-1 2,2 -1,3 7,1 30,-4 -21,5 38,3 7,-2 1,-4 4,2 0,4 28,-4 -11,4 7,1 42,-6 3,6 -9,2 33,0 -38,1 -3,1 3,1 46,2 18,-3 2,1 -7,2 8,1";
  const WHERE = {
    england: [52.3, -1.4],
    britain: [53.5, -2],
    scotland: [57, -4],
    wales: [52.3, -3.7],
    ireland: [53.2, -7.8],
    london: [51.5, -0.1],
    france: [46.6, 2.4],
    paris: [48.8, 2.3],
    spain: [40, -3.6],
    portugal: [39.5, -8],
    italy: [42.8, 12.6],
    rome: [41.9, 12.5],
    venice: [45.4, 12.3],
    greece: [39, 22],
    athens: [38, 23.7],
    crete: [35.2, 24.9],
    germany: [51, 10.3],
    berlin: [52.5, 13.4],
    austria: [47.5, 14],
    vienna: [48.2, 16.4],
    switzerland: [46.8, 8.2],
    netherlands: [52.2, 5.4],
    amsterdam: [52.4, 4.9],
    belgium: [50.6, 4.6],
    denmark: [56, 9.5],
    norway: [61.5, 9],
    sweden: [61, 15],
    finland: [63, 26],
    iceland: [65, -18.6],
    poland: [52, 19.3],
    hungary: [47.1, 19.3],
    czechoslovakia: [49.7, 15.7],
    romania: [45.8, 24.9],
    bulgaria: [42.7, 25.3],
    serbia: [44, 20.8],
    yugoslavia: [44, 18.5],
    ukraine: [49, 31.5],
    russia: [55.7, 40],
    moscow: [55.7, 37.6],
    siberia: [62, 100],
    soviet_union: [55.7, 40],
    turkey: [39, 34],
    istanbul: [41, 29],
    troy: [39.95, 26.2],
    syria: [35, 38.5],
    iraq: [33, 43.8],
    iran: [32.6, 54],
    persia: [32.6, 54],
    israel: [31.5, 34.9],
    palestine: [31.9, 35.1],
    jerusalem: [31.8, 35.2],
    arabia: [24, 45],
    saudi_arabia: [24, 45],
    mecca: [21.4, 39.8],
    dubai: [25.2, 55.3],
    yemen: [15.5, 47.5],
    afghanistan: [33.8, 66],
    kabul: [34.5, 69.2],
    pakistan: [30, 69.5],
    india: [22, 79],
    delhi: [28.6, 77.2],
    bombay: [19, 72.8],
    mumbai: [19, 72.8],
    calcutta: [22.6, 88.4],
    kolkata: [22.6, 88.4],
    bangalore: [13, 77.6],
    kerala: [10, 76.4],
    kashmir: [34.1, 74.8],
    bangladesh: [23.8, 90.3],
    sri_lanka: [7.7, 80.7],
    nepal: [28.2, 84],
    everest: [28, 86.9],
    tibet: [31, 88],
    bhutan: [27.4, 90.4],
    china: [34, 106],
    beijing: [39.9, 116.4],
    shanghai: [31.2, 121.5],
    hong_kong: [22.3, 114.2],
    mongolia: [46.8, 103],
    japan: [36.2, 138.6],
    tokyo: [35.7, 139.7],
    hiroshima: [34.4, 132.5],
    korea: [36.8, 127.8],
    north_korea: [39.8, 126.8],
    south_korea: [36.3, 127.9],
    vietnam: [15.5, 107.8],
    thailand: [15.5, 101],
    burma: [21, 96],
    myanmar: [21, 96],
    cambodia: [12.6, 105],
    malaysia: [4, 102.2],
    singapore: [1.35, 103.8],
    indonesia: [-4, 118],
    bali: [-8.4, 115.2],
    philippines: [13, 122],
    australia: [-25, 134],
    sydney: [-33.9, 151.2],
    new_zealand: [-41.5, 172.8],
    egypt: [27, 30],
    cairo: [30, 31.2],
    morocco: [32, -6.4],
    algeria: [30, 2.6],
    libya: [27, 17],
    sudan: [15.5, 30.2],
    ethiopia: [9, 39.6],
    somalia: [6, 46],
    kenya: [0.5, 37.9],
    uganda: [1.3, 32.4],
    rwanda: [-2, 29.9],
    tanzania: [-6.4, 34.9],
    congo: [-2, 23.6],
    nigeria: [9, 8],
    ghana: [7.9, -1.2],
    senegal: [14.4, -14.5],
    mali: [17, -4],
    sierra_leone: [8.5, -11.8],
    angola: [-12.3, 17.5],
    zimbabwe: [-19, 29.8],
    south_africa: [-30, 24],
    cape_town: [-33.9, 18.4],
    madagascar: [-19.5, 46.7],
    africa: [5, 20],
    america: [39.5, -98],
    usa: [39.5, -98],
    united_states: [39.5, -98],
    new_york: [40.7, -74],
    boston: [42.4, -71],
    chicago: [41.9, -87.6],
    california: [37, -120],
    los_angeles: [34, -118.2],
    san_francisco: [37.8, -122.4],
    oregon: [44, -120.5],
    portland: [45.5, -122.7],
    seattle: [47.6, -122.3],
    texas: [31.5, -99],
    new_orleans: [30, -90],
    florida: [28, -81.7],
    virginia: [37.5, -78.7],
    alaska: [64, -152],
    hawaii: [20.8, -156.9],
    canada: [56, -106],
    mexico: [23.6, -102.5],
    cuba: [21.8, -79],
    jamaica: [18.1, -77.3],
    haiti: [19, -72.4],
    caribbean: [17, -70],
    panama: [8.6, -80],
    colombia: [4.5, -73.5],
    venezuela: [7.5, -66],
    peru: [-9.5, -75],
    brazil: [-10, -52],
    amazon: [-4, -62],
    bolivia: [-16.7, -64.5],
    chile: [-33.5, -70.7],
    argentina: [-35, -65],
    buenos_aires: [-34.6, -58.4],
    antarctica: [-66, 0],
    south_pole: [-66, 0],
    arctic: [74, -40],
    north_pole: [78, -20],
    greenland: [70, -41],
    europe: [49, 13],
    asia: [40, 90],
  };
  const ALSO = {
    uk: "england",
    great_britain: "britain",
    united_kingdom: "britain",
    holland: "netherlands",
    the_us: "usa",
    us: "usa",
    the_states: "usa",
    states: "usa",
    nyc: "new_york",
    burma: "myanmar",
    ussr: "soviet_union",
    constantinople: "istanbul",
    saigon: "vietnam",
    middle_east: "iraq",
    madras: "bangalore",
    chennai: "bangalore",
    himalayas: "nepal",
  };
  const KX = 7.4,
    KY = 8.9,
    onMap = (lat, lon) => [lon * KX, -lat * KY];
  const place = (n) => {
    if (typeof n !== "string") return null;
    const k = n
      .toLowerCase()
      .trim()
      .replace(/^the\s+/, "")
      .replace(/[\s-]+/g, "_");
    const v = WHERE[k] || WHERE[ALSO[k]];
    return v ? Object.assign(onMap(...v), { said: n }) : null;
  };
  let lands = null;
  const LAND = () => {
    if (lands) return lands;
    lands = new Path2D();
    for (const r of WORLD.split("|")) {
      let x = 0,
        y = 0;
      const q = r.split(" ").map((v) => {
        const [a, b] = v.split(",").map(Number);
        x += a;
        y += b;
        return onMap(y / 8, x / 8);
      });
      for (const off of [-360, 0, 360]) {
        q.forEach((v, i) =>
          i ? lands.lineTo(v[0] + off * KX, v[1]) : lands.moveTo(v[0] + off * KX, v[1]),
        );
        lands.closePath();
      }
    }
    return lands;
  };
  // where to go, and where the camera is. Names it can't find are left out: a wrong pin is worse than none
  const trip = (from, to, t, D) => {
    const all = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]),
      P = [...all(from), ...all(to)].map(place).filter(Boolean).slice(0, 7);
    for (let i = 1; i < P.length; i++) {
      while (P[i][0] - P[i - 1][0] > 180 * KX) P[i][0] -= 360 * KX;
      while (P[i - 1][0] - P[i][0] > 180 * KX) P[i][0] += 360 * KX;
    }
    const n = P.length,
      sm = (x) => {
        x = Math.max(0, Math.min(1, x));
        return x * x * (3 - 2 * x);
      },
      xs = P.map((p) => p[0]),
      ys = P.map((p) => p[1]),
      mx = n ? (Math.min(...xs) + Math.max(...xs)) / 2 : 200,
      my = n ? (Math.min(...ys) + Math.max(...ys)) / 2 : -200;
    let x = mx,
      y = my,
      z = 0.8 + (0.06 * t) / D;
    if (n === 1) {
      const e = sm((t - 0.35) / 1.5);
      x = 150 + (mx - 150) * e;
      y = -190 + (my + 190) * e;
      z = Math.exp(Math.log(0.8) + (Math.log(3.1) - Math.log(0.8)) * e) * (1 + (0.03 * t) / D);
    } else if (n > 1)
      z =
        Math.min(
          3,
          1330 / Math.max(1, Math.max(...xs) - Math.min(...xs)),
          520 / Math.max(1, Math.max(...ys) - Math.min(...ys)),
        ) *
        (0.94 + 0.06 * sm(t / D));
    const leg = n > 1 ? (D - 1.9) / (n - 1) : 0,
      at = (i) => (n === 1 ? 1.75 : 0.45 + i * leg),
      X = (p) => [960 + (p[0] - x) * z, 490 + (p[1] - y) * z];
    const way = (i, u) => {
      const a = X(P[i]),
        b = X(P[i + 1]),
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - Math.min(170, l * 0.3)],
        v = 1 - u;
      return [
        v * v * a[0] + 2 * u * v * c[0] + u * u * b[0],
        v * v * a[1] + 2 * u * v * c[1] + u * u * b[1],
      ];
    };
    return { P, n, x, y, z, at, leg, X, way };
  };

  const read = B.readShot;
  B.readShot = (d, cast) => {
    const o = read(d, cast);
    if (d && typeof d === "object") {
      o.weather = d.weather;
      o.from = d.from;
      o.to = d.to;
    }
    return o;
  };
  S.map = (o, t, u, D) => {
    const g = B.g,
      m = trip(o.from, o.to, t, D),
      night = o.pal.star > 0.5,
      sea = night ? ["#1C0F57", "#2B1B7A"] : ["#2450C8", "#2F86F0"],
      land = night ? "#7A4FD0" : "#2CC7A8",
      lip = night ? "#A57BF0" : "#8DF0C8",
      low = night ? "#3E2590" : "#1B7FA8",
      c = g.createLinearGradient(0, 0, 0, 1080);
    c.addColorStop(0, sea[0]);
    c.addColorStop(1, sea[1]);
    g.fillStyle = c;
    g.fillRect(-10, -10, 1940, 1100);
    const L = LAND(),
      put = (dx, dy, f) => {
        g.save();
        g.translate(960 + dx, 490 + dy);
        g.scale(m.z, m.z);
        g.translate(-m.x, -m.y);
        f();
        g.restore();
      };
    g.lineJoin = "round";
    put(0, 0, () => {
      g.strokeStyle = "rgba(255,255,255,.10)";
      g.lineWidth = 46 / m.z;
      g.stroke(L);
      g.lineWidth = 22 / m.z;
      g.stroke(L);
    });
    put(0, 9, () => {
      g.fillStyle = low;
      g.fill(L);
    });
    put(0, 0, () => {
      g.fillStyle = land;
      g.fill(L);
      g.strokeStyle = lip;
      g.lineWidth = 3.5 / m.z;
      g.stroke(L);
    });
    const pin = (p, i) => {
      const k = pr(t, m.at(i) - 0.12, m.at(i) + 0.25);
      if (k <= 0) return;
      const [x, y] = m.X(p),
        e = B.back(k),
        q = ((t - m.at(i)) % 1.6) / 1.6;
      if (t > m.at(i))
        B.alpha(0.6 * (1 - q), () => {
          g.beginPath();
          g.ellipse(x, y, 20 + 70 * q, (20 + 70 * q) * 0.45, 0, 0, B.TAU);
          g.lineWidth = 6;
          g.strokeStyle = "#FFF6E6";
          g.stroke();
        });
      B.at(
        x,
        y - (1 - e) * 160,
        () => {
          const h = B.blob(
            [
              [0, 2],
              [-40, -62],
              [-34, -104],
              [0, -122],
              [34, -104],
              [40, -62],
            ],
            0.9,
          );
          B.form(h, "#FF5D73", { s: 14, r: 6 });
          B.fill(B.circ(0, -76, 17), "#FFF6E6");
        },
        0.95,
      );
      if (k >= 1 || m.n > 1) {
        const w = B.textW(p.said, 40, 600) + 44,
          s = B.back(pr(t, m.at(i) + 0.15, m.at(i) + 0.45));
        if (s > 0)
          B.at(
            x,
            y - 172,
            () => {
              B.fill(B.rrect(-w / 2, -32, w, 62, 31), "#2A1458");
              B.text(p.said, 0, 13, 40, "#FFD257", "center", 600);
            },
            s,
          );
      }
    };
    g.lineCap = "round";
    for (let i = 0; i < m.n - 1; i++) {
      const k = B.io(pr(t, m.at(i) + 0.3, m.at(i + 1)));
      if (k <= 0) continue;
      g.beginPath();
      for (let j = 0; j <= 40; j++) {
        const q = m.way(i, (j / 40) * k);
        g.lineTo(q[0], q[1]);
      }
      g.setLineDash([4, 26]);
      g.lineWidth = 13;
      g.strokeStyle = "#FFD257";
      g.stroke();
      g.setLineDash([]);
    }
    m.P.forEach(pin);
    const n = o.things[0];
    if (n) {
      let q;
      if (m.n === 1) {
        const [x, y] = m.X(m.P[0]),
          e = B.back(pr(t, 2.3, 2.7));
        if (e > 0) B.drawThing(n, x + 250, y + 40, 130 * e, t, {});
      } else if (m.n > 1) {
        let i = 0;
        while (i < m.n - 2 && t > m.at(i + 1) + 0.3) i++;
        q = m.way(i, B.io(pr(t, m.at(i) + 0.3, m.at(i + 1))));
        B.drawThing(n, q[0], q[1] - 34 + Math.sin(t * 5) * 6, 78, t, {});
      }
    }
  };
  // something big and dark standing behind somebody small. It's whoever or whatever comes second
  S.shadow = (o, t, u, D) => {
    const g = B.g,
      { pal, place } = o,
      gy = place.ground,
      cam = { x: lerp(-30, 30, u), y: 0, z: 1 + 0.07 * u },
      who = o.people[0],
      c = o.creatures[0],
      p2 = o.people[1],
      n = o.things[0],
      grow = lerp(0.72, 1, B.io(pr(t, 0.5, D * 0.6))),
      sway = Math.sin(t * 1.7) * 0.018;
    const W = 1700,
      H = 1300,
      off = S._sh || (S._sh = B.newCanvas(W, H)),
      k = off.getContext("2d"),
      beast = c && B.isBeast(c);
    k.setTransform(1, 0, 0, 1, 0, 0);
    k.clearRect(0, 0, W, H);
    const keep = B.g;
    B.g = k;
    k.setTransform(1, 0, 0, 1, W / 2, H - 40);
    const tt = t * 0.6;
    if (p2)
      B.drawPerson(Object.assign({}, p2, { doing: "cheer", face: "angry" }), 0, 0, 2.5, tt, {
        noShadow: 1,
      });
    else if (beast) {
      const K = B.CREATURES.beast[c.kind],
        z = Math.min(1350 / K.w, 1000 / K.h);
      B.drawBeast(Object.assign({}, c, { face: "angry" }), 60, 0, z, tt, {
        dir: -1,
        look: [-800, 300],
        noShadow: 1,
      });
    } else if (c)
      B.drawCreature(
        Object.assign({}, c, { face: "angry" }),
        0,
        -430,
        c.pic || B.CREATURES.kind[c.kind].pic ? 430 : 400,
        tt,
        { shadow: 0 },
      );
    else if (n) B.drawThing(n, 0, -460, 440, tt, {});
    B.g = keep;
    k.setTransform(1, 0, 0, 1, 0, 0);
    k.globalCompositeOperation = "source-atop";
    k.globalAlpha = 0.93;
    k.fillStyle = "#150836";
    k.fillRect(0, 0, W, H);
    k.globalAlpha = 1;
    k.globalCompositeOperation = "source-over";
    B.drawPlace(place, pal, t, cam, () =>
      B.layer(cam, 1, () => {
        B.alpha(0.94 * pr(t, 0.15, 0.7), () => {
          g.save();
          g.translate(1130, gy + 40);
          g.rotate(sway);
          g.scale(grow, grow);
          g.drawImage(off, -W / 2, -H + 40);
          g.restore();
        });
        if (who)
          B.drawPerson(
            who.turnsTo && u > 0.5 ? Object.assign({}, who, { face: who.turnsTo }) : who,
            480 + Math.sin(t * 34) * 3,
            gy + 40,
            1,
            t,
            { look: [1100, gy - 620], dir: 1 },
          );
      }),
    );
  };
})(typeof window !== "undefined" ? window : globalThis);
