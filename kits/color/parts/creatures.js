// creatures.js: small friendly blobs that can stand for anything: a colour, a germ, a coin, a bit of air.
(function (root) {
  const B = root.B,
    { mix, cl, blob, puff, circ, ell, form, fill, at, inside, limb, curve } = B;
  const s = Math.sin;
  const C = (B.CREATURES = {});
  C.colour = {
    red: "#FF4F5E",
    orange: "#FF8F3C",
    yellow: "#FFD23F",
    green: "#3BD08A",
    blue: "#3D8BFF",
    indigo: "#5B55E8",
    violet: "#B062F2",
    pink: "#FF7DA8",
    teal: "#1CC9BE",
    white: "#FFF6E4",
    gold: "#FFC93C",
    grey: "#A9A0D6",
    brown: "#A5614A",
    black: "#3A2570",
  };
  B.alias.creatureColour = {
    purple: "violet",
    cyan: "teal",
    golden: "gold",
    silver: "grey",
    gray: "grey",
    lime: "green",
    navy: "indigo",
  };

  // every kind: a shape about 100 across from the middle. eye = where the face sits, z = eye size
  C.kind = {
    blob: {
      col: "pink",
      eye: [0, -14],
      shape: () => {
        const p = new Path2D();
        p.moveTo(-92, 78);
        p.bezierCurveTo(-108, -58, -62, -106, 0, -106);
        p.bezierCurveTo(62, -106, 108, -58, 92, 78);
        p.quadraticCurveTo(80, 98, 58, 84);
        p.quadraticCurveTo(38, 74, 20, 88);
        p.quadraticCurveTo(0, 100, -20, 88);
        p.quadraticCurveTo(-38, 74, -58, 84);
        p.quadraticCurveTo(-80, 98, -92, 78);
        p.closePath();
        return p;
      },
      top: "antennae",
    },
    colour: {
      col: "blue",
      eye: [0, 4],
      shape: (t) => {
        const w = s(t * 3.1) * 7,
          p = new Path2D();
        p.moveTo(-88, 14);
        p.bezierCurveTo(-90, -40, -62, -74, -28, -86);
        p.bezierCurveTo(-20, -104, -22, -120, -34 + w, -138);
        p.bezierCurveTo(-4 + w * 0.4, -134, 10, -116, 14, -96);
        p.bezierCurveTo(22, -108, 26, -114, 40 + w, -124);
        p.bezierCurveTo(48 + w * 0.4, -106, 46, -92, 42, -80);
        p.bezierCurveTo(74, -62, 90, -30, 88, 14);
        p.bezierCurveTo(86, 62, 48, 92, 0, 92);
        p.bezierCurveTo(-48, 92, -86, 62, -88, 14);
        p.closePath();
        return p;
      },
      glow: 1,
      shine: 1,
      halo: 1,
    },
    germ: {
      col: "green",
      eye: [0, -4],
      shape: () =>
        blob(
          [...Array(9)].map((_, i) => {
            const a = (i / 9) * B.TAU,
              r = 84 + 9 * (i % 2);
            return [Math.cos(a) * r, Math.sin(a) * r];
          }),
        ),
      spikes: 1,
      spots: 1,
    },
    // one of the body's own cells: big, soft, never quite the same shape twice, with its middle showing through
    cell: {
      col: "white",
      eye: [4, -30],
      shape: (t) =>
        blob(
          [...Array(12)].map((_, i) => {
            const a = (i / 12) * B.TAU,
              r = 99 + 5 * s(a * 2 + t * 1.6) + 4 * s(a * 3 - t * 2.1) + 2.5 * s(a * 5 + t);
            return [Math.cos(a) * r * 1.04, Math.sin(a) * r * 0.97];
          }),
        ),
      middle: 1,
    },
    coin: { col: "gold", eye: [0, -6], shape: () => circ(0, 0, 94), coin: 1 },
    air: { col: "teal", eye: [0, 0], shape: () => circ(0, 0, 92), clear: 1 },
    star: {
      col: "yellow",
      eye: [0, 4],
      shape: () =>
        blob(
          [...Array(10)].map((_, i) => {
            const a = (i / 10) * B.TAU - Math.PI / 2,
              r = i % 2 ? 68 : 118;
            return [Math.cos(a) * r, Math.sin(a) * r];
          }),
          0.8,
        ),
      glow: 1,
    },
    fluff: {
      col: "white",
      eye: [0, 4],
      shape: () =>
        puff(
          [
            [-70, 70, 0],
            [-96, 20, 0.4],
            [-70, -44, 0.4],
            [-10, -80, 0.4],
            [56, -56, 0.4],
            [94, 10, 0.4],
            [70, 70, 0.4],
            [0, 84, 0.3],
          ].map((q, i) => (i ? q : [-70, 70, 0.4])),
          0.4,
        ),
    },
    letter: { col: "white", eye: [0, 6], shape: () => B.rrect(-108, -72, 216, 146, 16), flap: 1 },
    block: {
      col: "orange",
      eye: [0, -8],
      shape: () => B.rrect(-86, -86, 172, 172, 34),
      top: "leaf",
    },
  };
  B.alias.kind = {
    envelope: "letter",
    message: "letter",
    mail: "letter",
    note: "letter",
    book: "letter",
    page: "letter",
    color: "colour",
    light: "colour",
    ray: "colour",
    drop: "colour",
    virus: "germ",
    bacteria: "germ",
    microbe: "germ",
    bug: "germ",
    white_cell: "cell",
    white_blood_cell: "cell",
    blood_cell: "cell",
    immune_cell: "cell",
    guard: "cell",
    defender: "cell",
    money: "coin",
    rupee: "coin",
    bubble: "air",
    molecule: "air",
    particle: "air",
    atom: "air",
    gas: "air",
    cloud: "fluff",
    wool: "fluff",
    box: "block",
    brick: "block",
    critter: "blob",
    monster: "blob",
    animal: "blob",
  };
  C.doing = {
    chase: 1,
    multiply: 1,
    sit: 1,
    float: 1,
    hop: 1,
    bounce: 1,
    run: 1,
    sleep: 1,
    wobble: 1,
  };
  B.alias.creatureDoing = {
    jump: "hop",
    jumping: "hop",
    bouncing: "bounce",
    fly: "float",
    flying: "float",
    floating: "float",
    sleeping: "sleep",
    dance: "wobble",
    dancing: "wobble",
    scatter: "bounce",
    still: "stand",
    gallop: "run",
    trot: "walk",
    walking: "walk",
    graze: "eat",
    eating: "eat",
    swim: "float",
    swimming: "float",
    nap: "sleep",
    leap: "hop",
    standing: "stand",
    sitting: "sit",
    running: "run",
    chasing: "chase",
    hunt: "chase",
    attack: "chase",
    copy: "multiply",
    split: "multiply",
    grow: "multiply",
    spread: "multiply",
  };

  B.creature = (d, i = 0) => {
    d = typeof d === "string" ? { kind: d } : d && typeof d === "object" ? d : {};
    // "creature: red" should work too
    let kind = d.kind || d.what || d.is,
      col = d.colour || d.color;
    if (kind && !col && C.colour[String(kind).toLowerCase()]) {
      col = kind;
      kind = "colour";
    }
    if (!kind && col) kind = "colour"; // a creature with only a colour IS that colour
    kind = B.pick(C.kind, kind, "blob", "kind");
    const df =
      kind === "blob" ? ["pink", "orange", "yellow", "teal", "violet"][i % 5] : C.kind[kind].col;
    const beast = !!C.kind[kind].beast;
    let act = B.pick(C.doing, d.doing, beast ? "stand" : "sit", "creatureDoing");
    if (!beast && BLOB[act]) act = BLOB[act]; // a blob can't walk
    return {
      creature: true,
      plain: !col,
      who: d.who || kind,
      kind,
      colour: B.pick(C.colour, col, df, "creatureColour"),
      face: B.pick(B.PEOPLE.face, d.face === "???" ? null : d.face, "happy", "face"),
      doing: act,
      unknown: !!d.unknown || d.face === "???",
    };
  };

  // eyes that look at things, shared by creatures and things. gap = half distance between them.
  B.eyes = (x, y, gap, r, lx, ly, t, sd, face = "happy", mouthS = 1, c = B.INK, mo = [0, 0]) => {
    const F = B.PEOPLE.face[face] || B.PEOPLE.face.happy,
      bt = (t * 0.8 + sd * 1.7) % 3.1,
      bl = !B.noBlink && bt < 0.12;
    x += lx * r * 0.5;
    y += ly * r * 0.32;
    for (const d of [-1, 1]) {
      const ex = x + d * gap,
        ey = y;
      if (F.squeeze) {
        B.arc(ex, ey + r * 0.25, r * 0.68, Math.PI * 1.1, Math.PI * 1.9, r * 0.26, c);
        continue;
      }
      if (F.lt >= 1 || bl) {
        B.arc(ex, ey - r * 0.2, r * 0.68, Math.PI * 0.12, Math.PI * 0.88, r * 0.24, c);
        continue;
      }
      const e = circ(ex, ey, r);
      fill(e, "#FFFFFF");
      const pr = r * (face === "surprised" ? 0.44 : 0.56),
        px = ex + cl(lx * 1.2, -1, 1) * (r - pr) * 0.92,
        py = ey + cl(ly * 1.2 + (F.up ? -0.3 : 0), -1, 1) * (r - pr) * 0.92;
      inside(e, () => {
        fill(circ(px, py, pr), c);
        fill(circ(px + pr * 0.36, py - pr * 0.4, pr * 0.36), "#FFFFFF");
        fill(circ(px - pr * 0.36, py + pr * 0.42, pr * 0.17), "#FFFFFF");
        if (F.lt > 0.1 || F.bi < -5) {
          B.g.save();
          B.g.translate(ex, ey - r);
          B.g.rotate(d * (F.bi - F.bo) * -0.018);
          fill(
            B.rrect(-r * 1.6, -r * 2, r * 3.2, r * 2 + r * 2 * Math.max(F.lt, 0.2), 0),
            B.eyeLid || c,
          );
          B.g.restore();
        }
      });
      if (F.bi > 8 && F.m !== "open")
        curve(
          [ex - d * r * 0.7, ey - r * 1.35 - F.bi * r * 0.012],
          [ex, ey - r * 1.6],
          [ex + d * r * 0.75, ey - r * 1.25 - F.bo * r * 0.012],
          r * 0.22,
          c,
        );
    }
    const mx = x + lx * r * 0.25 + mo[0],
      my = y + r * 0.95 + mo[1],
      w = r * 0.55 * mouthS,
      lw = r * 0.22;
    if (F.m === "o") fill(ell(mx, my + r * 0.2, r * 0.22, r * 0.3), c);
    else if (F.m === "open" || F.m === "big") {
      const p = new Path2D();
      const W = r * 0.78 * mouthS,
        H0 = my - r * 0.16;
      p.moveTo(mx - W, H0);
      p.quadraticCurveTo(mx, H0 + W * 0.22, mx + W, H0);
      p.bezierCurveTo(mx + W * 0.95, H0 + W * 1.5, mx - W * 0.95, H0 + W * 1.5, mx - W, H0);
      p.closePath();
      fill(p, c);
      inside(p, () => fill(ell(mx, H0 + W * 1.08, W * 0.62, W * 0.42), "#FF6F7E"));
    } else if (F.m === "frown" || F.m === "wobble" || F.m === "grit")
      B.arc(mx, my + r * 0.5, w * 0.8, Math.PI * 1.2, Math.PI * 1.8, lw, c);
    else B.arc(mx, my - r * 0.22, w * 0.8, Math.PI * 0.16, Math.PI * 0.84, lw, c);
  };

  // (x,y) = its middle, r = its size (100 = drawn at full size)
  B.drawCreature = (c, x, y, r, t, o = {}) => {
    if (B.isBeast(c)) return beastIn(c, x, y, r, t, o);
    if (B.seen)
      B.mark(
        x - r * 1.15,
        y - r * (c.kind === "blob" ? 1.6 : 1.2),
        x + r * 1.15,
        y + r * 1.1,
        r / 100,
      );
    const K = C.kind[c.kind],
      z = r / 100,
      sd = o.seed || 0,
      base = C.colour[c.colour],
      T = K.glow
        ? { b: base, s: mix(base, "#4A2AB0", 0.3), r: mix(base, "#FFFFFF", 0.7) }
        : B.tones(base);
    if (c.kind === "cell") T.s = mix(base, "#8E6BE8", 0.42);
    let dy = 0,
      sq = 1,
      rot = 0;
    const ph = t + sd * 0.37;
    if (!o.still) {
      if (c.doing === "float") {
        dy = s(ph * 1.7) * 12;
        rot = s(ph * 1.1) * 0.08;
      } else if (c.doing === "hop" || c.doing === "run") {
        const u = (ph * (c.doing === "run" ? 2.6 : 1.7)) % 1;
        dy = -s(u * Math.PI) * (c.doing === "run" ? 34 : 60);
        sq = 1 + 0.13 * Math.cos(u * B.TAU);
        rot = c.doing === "run" ? 0.12 : 0;
      } else if (c.doing === "bounce") {
        dy = s(ph * 9) * 7;
        sq = 1 + 0.1 * s(ph * 18);
        rot = s(ph * 7) * 0.14;
      } else if (c.doing === "wobble") {
        rot = s(ph * 5) * 0.16;
        sq = 1 + 0.05 * s(ph * 10);
      } else sq = 1 + 0.018 * s(ph * 2.4);
    }
    let lx = 0.3,
      ly = 0;
    if (o.look) {
      const dx = o.look[0] - x,
        dyy = o.look[1] - (y + dy * z),
        l = Math.hypot(dx, dyy) || 1,
        m = Math.min(1, l / (r * 1.6));
      lx = (dx / l) * m;
      ly = (dyy / l) * m;
    }
    if (o.shadow) B.alpha(0.3, () => fill(ell(x, o.shadow, r * 0.85, r * 0.14), "#1B0B47"));
    if (K.glow && !o.flat) B.screen(() => B.glow(x, y + dy * z, r * 1.9, base, 0.5));
    at(
      x,
      y + dy * z,
      () => {
        if (o.rot) B.g.rotate(o.rot);
        if (K.pic && !c.unknown) {
          B.drawPic(K.pic);
          return;
        }
        const lit = B.INK,
          sh = K.shape(ph);
        if (K.halo)
          for (let i = 2; i > 0; i--)
            B.alpha(0.15, () =>
              fill(circ(0, 2, 92 + i * 24 + 5 * s(ph * 3 + i)), mix(base, "#FFFFFF", 0.25)),
            );
        if (K.top === "antennae")
          for (const d of sd % 3 === 2 ? [0.3] : [-1, 1]) {
            const tx = d * 52 + s(ph * 6 + d) * 5;
            B.line(
              [
                [d * 28, -92],
                [tx, -150],
              ],
              9,
              T.s,
            );
            form(circ(tx, -154, 15), mix(base, "#FFF3B0", 0.7), { s: 5, r: 3 });
          }
        if (K.top === "leaf") {
          B.line(
            [
              [0, -80],
              [4, -116],
            ],
            9,
            T.s,
          );
          form(
            blob([
              [4, -112],
              [34, -146],
              [64, -134],
              [40, -108],
            ]),
            "#3BD08A",
            { s: 5, r: 3 },
          );
        }
        if (K.spikes)
          for (let i = 0; i < 9; i++) {
            const a = (i / 9) * B.TAU + 0.35 + s(ph * 2 + i) * 0.06;
            B.line(
              [
                [Math.cos(a) * 74, Math.sin(a) * 74],
                [Math.cos(a) * 112, Math.sin(a) * 112],
              ],
              13,
              T.s,
            );
            form(circ(Math.cos(a) * 116, Math.sin(a) * 116, 14), T, { s: 5, r: 3 });
          }
        if (K.clear) {
          B.alpha(0.4, () => fill(sh, mix(base, "#FFFFFF", 0.35)));
          inside(sh, () => {
            B.alpha(0.35, () => {
              fill(ell(-34, 26, 80, 84), base);
            });
          });
          B.stroke(circ(0, 0, 89), 7, B.rgba(mix(base, "#FFFFFF", 0.72), 0.95));
          B.arc(0, 0, 70, -1.35, -0.5, 10, "#FFFFFF");
          B.arc(0, 0, 70, -0.26, -0.14, 10, "#FFFFFF");
        } else {
          form(sh, T, { s: 26, r: 7 });
          if (K.coin) {
            B.stroke(circ(0, 0, 74), 8, T.s);
            inside(sh, () =>
              B.alpha(0.35, () =>
                at(((ph * 60) % 420) - 210, 0, () =>
                  fill(
                    B.poly([
                      [-14, -120],
                      [22, -120],
                      [-20, 120],
                      [-56, 120],
                    ]),
                    "#FFFFFF",
                  ),
                ),
              ),
            );
          }
          if (K.middle)
            inside(sh, () => {
              const m = mix(base, "#9A5BE0", 0.5),
                w = s(ph * 1.6) * 4;
              B.g.translate(0, 16);
              fill(
                puff(
                  [
                    [-52 + w, 52, 0.4],
                    [-44 + w, 22, 0.4],
                    [-4 + w, 20, 0.4],
                    [40 + w, 16, 0.4],
                    [58 + w, 44, 0.4],
                    [30 + w, 72, 0.4],
                    [-20 + w, 76, 0.4],
                  ],
                  0.4,
                ),
                mix(base, "#9A5BE0", 0.34),
              );
              for (const q of [
                [-26, 50, 17],
                [10, 46, 20],
                [40, 48, 13],
              ])
                fill(circ(q[0] + w, q[1], q[2]), m);
              for (const q of [
                [-76, -34, 6],
                [-70, -10, 4],
                [74, 8, 6],
                [66, -52, 5],
              ])
                fill(circ(...q), T.s);
            });
          if (K.flap)
            inside(sh, () => {
              fill(
                B.poly([
                  [-114, -84],
                  [114, -84],
                  [0, -8],
                ]),
                mix(base, "#FF9AB0", 0.3),
              );
              B.stroke(new Path2D("M-112 -78L0 -6L112 -78"), 7, T.s);
            });
          if (K.spots)
            inside(sh, () => {
              for (const q of [
                [-50, 44, 13],
                [54, 36, 10],
                [20, 66, 8],
                [-20, -66, 9],
              ])
                fill(circ(...q), T.s);
            });
          if (K.shine) B.alpha(0.75, () => fill(ell(56, -38, 7, 15, -0.7), "#FFFFFF"));
          if (c.kind === "blob")
            inside(sh, () =>
              B.alpha(0.5, () => fill(ell(18, 56, 46, 38), mix(base, "#FFF3D0", 0.5))),
            );
        }
        if (c.unknown) {
          B.qmark(0, 14, 0.9, t, sd);
          return;
        }
        B.eyeLid = T.s;
        const [ex, ey] = K.eye;
        for (const d of [-1, 1])
          B.alpha(0.75, () =>
            fill(
              ell(ex + d * 60 + lx * 10, ey + 24, 13, 8),
              mix(base, "#FF3F6A", c.colour === "red" ? 0.0 : 0.55),
            ),
          );
        B.eyes(
          ex,
          ey,
          31,
          26,
          lx,
          ly,
          t,
          sd,
          c.face === "calm" && c.doing === "sleep"
            ? "asleep"
            : c.doing === "sleep"
              ? "asleep"
              : c.face,
        );
      },
      z * sq,
      z * (2 - sq),
      rot,
    );
  };
  // ================= animals, with whole bodies =================
  // Seen from the side, like somebody walking past, with the face turned towards us. Same units as a person: 470 is a grown-up.
  // H = how high the hips are, L = hips to shoulders, legs = thickness top and bottom, head = where it sits and how big, h and w = room they need
  const lerp = B.lerp,
    sm = B.sm,
    cream = "#FFF3DE",
    dark = "#3A2570";
  const turn = (a, x, y) => {
    const c = Math.cos(a),
      q = s(a);
    return [x * c - y * q, x * q + y * c];
  };
  const far = (T) => ({ b: mix(T.b, T.s, 0.62), s: T.s, r: mix(T.b, T.s, 0.35) }),
    cheeks = (x, y, g, base, k = 1) => {
      for (const d of [-1, 1])
        B.alpha(0.75, () => fill(ell(x + d * g, y, 13 * k, 8 * k), mix(base, "#FF3F6A", 0.5)));
    };
  // f: the face this frame. mo = how far the mouth sits from where a creature's would be
  const face = (f, x, y, gap, r, mo, mouth = 1) => {
      B.eyeLid = f.T.s;
      B.eyes(x + f.lx * 7, y + f.ly * 3, gap, r, f.lx, f.ly, f.t, f.sd, f.face, mouth, B.INK, mo);
    },
    glad = (f) => ["happy", "delighted", "laughing"].includes(f.face);
  const tongue = (f, x, y, k = 1) => {
    if (glad(f))
      form(
        limb([x, y], [x + 1, y + 10 * k], [x + 1, y + (16 + 3 * s(f.t * 9)) * k], 9 * k, 8 * k),
        "#FF7D90",
        { s: 4, r: 2 },
      );
  };
  const nose = (x, y, a, b, c = dark) => {
    form(
      blob([
        [x - a, y - b * 0.5],
        [x, y - b],
        [x + a, y - b * 0.5],
        [x + a * 0.5, y + b * 0.7],
        [x, y + b],
        [x - a * 0.5, y + b * 0.7],
      ]),
      c,
      { s: 3, r: 2 },
    );
    B.alpha(0.75, () => fill(ell(x + a * 0.28, y - b * 0.45, a * 0.24, b * 0.18, -0.2), "#FFFFFF"));
  };
  const BEAST = (C.beast = {
    dog: {
      base: "#C9794A",
      H: 92,
      L: 106,
      legs: [25, 14],
      foot: "paw",
      A: 37,
      T: 0.62,
      head: [84, -160, 0.8],
      h: 236,
      w: 300,
      sits: 1,
      body: [
        [-78, -104],
        [-52, -134],
        [0, -132],
        [48, -142],
        [82, -122],
        [84, -84],
        [52, -62],
        [0, -70],
        [-44, -62],
        [-76, -74],
      ],
      mark: (g, T) => {
        fill(
          blob([
            [40, -70],
            [66, -128],
            [100, -120],
            [96, -60],
            [40, -50],
          ]),
          B.amb(cream),
        );
        fill(
          blob([
            [-60, -140],
            [-10, -146],
            [2, -112],
            [-34, -96],
            [-66, -112],
          ]),
          T.s,
        );
      },
      tail: (g) => {
        const w = s(g.t * (glad(g) ? 13 : 5)) * (glad(g) ? 0.34 : 0.14);
        at(
          -70,
          -112,
          () => {
            form(limb([0, 0], [-34, -14], [-42, -58], 14, 8), g.T, { s: 6, r: 3 });
            form(circ(-42, -60, 9), cream, { s: 3, r: 2 });
          },
          1,
          1,
          w - (g.run ? 0.5 : 0),
        );
      },
      top: (g) => {
        const f = g.f,
          m = f.lx * 7;
        for (const d of [1])
          form(
            blob([
              [50, -66],
              [84, -64],
              [108 + g.flap * 8, -14 - g.flap * 16],
              [98 + g.flap * 8, 28 - g.flap * 16],
              [76, 20],
              [60, -18],
            ]),
            far(B.tones(f.dk)),
            { s: 9, r: 3 },
          );
        const sk = blob([
          [-80, -8],
          [-66, -64],
          [0, -88],
          [66, -64],
          [82, -6],
          [68, 54],
          [0, 80],
          [-66, 54],
        ]);
        form(sk, g.T, { s: 20, r: 6 });
        inside(sk, () => {
          fill(
            blob([
              [2 + m, -96],
              [24 + m, -96],
              [34 + m, -20],
              [92, 22],
              [80, 90],
              [-26 + m, 90],
              [-40 + m, 30],
              [-4 + m, -20],
            ]),
            B.amb(cream),
          );
          fill(
            blob(
              [
                [-80, -60],
                [-40, -76],
                [-8, -50],
                [-10, 2],
                [-42, 14],
                [-80, -4],
              ],
              0.9,
            ),
            mix(g.T.b, B.amb(f.dk), 0.45),
          );
        });
        form(
          blob([
            [-6 + m, 24],
            [30 + m, 4],
            [74 + m, 12],
            [92 + m, 36],
            [72 + m, 60],
            [30 + m, 66],
            [-2 + m, 52],
          ]),
          cream,
          { s: 9, r: 4 },
        );
        cheeks(16 + m, 26, 66, g.T.b);
        if (f.q) return;
        tongue(f, 40 + m * 2.2, 36);
        face(f, 8, -16, 34, 24, [32, 26]);
        nose(60 + m, 14, 17, 12);
      },
      ear: (g) =>
        form(
          blob([
            [-58, -70],
            [-86, -58],
            [-112 - g.flap * 12, -4 - g.flap * 22],
            [-104 - g.flap * 12, 48 - g.flap * 26],
            [-78 - g.flap * 6, 54 - g.flap * 20],
            [-62, 12],
          ]),
          g.f.dk,
          { s: 10, r: 4 },
        ),
      neck: (g) => {
        form(B.rrect(-34, -13, 72, 25, 12), "#FF5D73", { s: 7, r: 3 });
        form(circ(26, 16, 11), "#FFD257", { s: 4, r: 2 });
      },
      at: [70, -112, 0.32],
      dk: "#7A4038",
    },
    cat: {
      base: "#FF9F4A",
      H: 66,
      L: 92,
      legs: [21, 11.5],
      foot: "paw",
      A: 27,
      T: 0.64,
      head: [68, -122, 0.74],
      h: 200,
      w: 260,
      sits: 1,
      body: [
        [-66, -76],
        [-44, -102],
        [0, -98],
        [40, -108],
        [68, -92],
        [70, -62],
        [42, -42],
        [0, -48],
        [-38, -42],
        [-64, -52],
      ],
      mark: (g, T) => {
        for (const x of [-44, -22, 0, 22])
          curve([x - 4, -112], [x + 7, -94], [x, -78], 8, mix(T.b, B.amb("#B8453A"), 0.55));
        fill(
          blob([
            [34, -56],
            [56, -96],
            [84, -90],
            [80, -40],
            [34, -34],
          ]),
          B.amb(cream),
        );
      },
      tail: (g) => {
        const w = s(g.t * 2.3),
          q = s(g.t * 2.3 - 1);
        at(
          -58,
          -84,
          () => {
            const p = [
                [0, 0],
                [-44, 6],
                [-46 + w * 6, -44],
              ],
              e = [-22 + q * 20, -96 + w * 5];
            form(limb(p[0], p[1], p[2], 11, 9.5), g.T, { s: 5, r: 3 });
            form(limb(p[2], [-47 + w * 12, -80], e, 9.5, 8), g.T, { s: 5, r: 3 });
            form(circ(e[0], e[1], 9), cream, { s: 3, r: 2 });
          },
          1,
          1,
          g.run ? -0.5 : 0,
        );
      },
      top: (g) => {
        const f = g.f,
          m = f.lx * 8,
          st = mix(g.T.b, B.amb("#B8453A"), 0.55);
        for (const d of [-1, 1]) {
          const e = B.poly([
            [d * 74, -34],
            [d * 68 + g.flap * 4, -112],
            [d * 18, -68],
          ]);
          form(e, d > 0 ? far(g.T) : g.T, { s: 8, r: 4 });
          at(d * 53, -66, () =>
            fill(
              B.poly([
                [d * 13, 18],
                [d * 10 + g.flap * 3, -26],
                [d * -17, 2],
              ]),
              "#FF9AA8",
            ),
          );
        }
        const sk = blob([
          [-84, 4],
          [-74, -46],
          [-34, -70],
          [34, -70],
          [74, -46],
          [86, 4],
          [62, 52],
          [0, 70],
          [-62, 52],
        ]);
        form(sk, g.T, { s: 18, r: 6 });
        inside(sk, () => {
          for (const [x, l] of [
            [-18, 24],
            [4, 32],
            [26, 24],
          ])
            B.line(
              [
                [x + m * 0.6, -76],
                [x + m * 0.6, -74 + l],
              ],
              9,
              st,
            );
          for (const d of [-1, 1])
            for (const y of [4, 24])
              B.line(
                [
                  [d * 92, y - 4],
                  [d * 70 + (d < 0 ? -4 : 6), y],
                ],
                8,
                st,
              );
        });
        form(
          puff(
            [
              [-10 + m, 26, 0.1],
              [16 + m, 16, 0.1],
              [44 + m, 26, 0.5],
              [36 + m, 50, 0.3],
              [16 + m, 50, 0.3],
              [-4 + m, 50, 0.5],
            ],
            0.4,
          ),
          cream,
          { s: 7, r: 3 },
        );
        cheeks(10 + m, 24, 60, g.T.b);
        if (f.q) return;
        face(f, 6, -8, 35, 25, [10, 20], 0.8);
        nose(17 + m, 22, 9, 6.5, "#FF6F7E");
        for (const d of [-1, 1])
          for (const y of [0, 1])
            curve(
              [16 + m + d * 34, 34 + y * 9],
              [16 + m + d * 62, 28 + y * 13],
              [16 + m + d * 82, 30 + y * 18 + 2 * s(f.t * 3)],
              3,
              "#FFFFFF",
            );
      },
      dk: "#B8453A",
    },
    lion: {
      base: "#FFBE4F",
      H: 126,
      L: 172,
      legs: [38, 22],
      foot: "paw",
      A: 56,
      T: 0.98,
      head: [120, -226, 0.98],
      h: 350,
      w: 440,
      sits: 1,
      chin: 122,
      seat: -172,
      seatX: -30,
      body: [
        [-124, -146],
        [-90, -182],
        [0, -178],
        [76, -194],
        [126, -172],
        [130, -118],
        [84, -82],
        [0, -92],
        [-70, -84],
        [-118, -104],
      ],
      mark: (g, T) =>
        fill(
          blob([
            [-60, -96],
            [0, -104],
            [80, -98],
            [120, -80],
            [60, -60],
            [-60, -64],
          ]),
          mix(T.b, B.amb(cream), 0.6),
        ),
      tail: (g) => {
        const w = s(g.t * 1.9);
        at(-116, -150, () => {
          const e = [-86, -26 + w * 26];
          form(limb([0, 0], [-58, 52 + w * 14], e, 12, 7), g.T, { s: 5, r: 3 });
          form(
            puff(
              [
                [e[0] + 8, e[1] + 12],
                [e[0] - 16, e[1] + 10],
                [e[0] - 32, e[1] - 16],
                [e[0] - 14, e[1] - 38],
                [e[0] + 14, e[1] - 18],
              ],
              0.4,
            ),
            "#D9603F",
            { s: 7, r: 3 },
          );
        });
      },
      top: (g) => {
        const f = g.f,
          m = f.lx * 8,
          N = 13;
        const ring = (r, k, c, o) =>
          form(
            puff(
              [...Array(N)].map((_, i) => {
                const a = (i / N) * B.TAU,
                  q = r + 5 * s(g.t * 2.2 + i * 1.7) + g.flap * 6 * -Math.cos(a);
                return [Math.cos(a) * q - 6, s(a) * q * 1.02 + 2];
              }),
              k,
            ),
            c,
            o,
          );
        ring(108, 0.42, "#C24F3C", { s: 20, r: 6 });
        ring(88, 0.4, "#E57A45", { s: 13, r: 4 });
        for (const d of [-1, 1]) {
          form(circ(d * 58, -62, 22), g.T, { s: 7, r: 4 });
          fill(circ(d * 58 + 2, -59, 11), "#FF9A7A");
        }
        form(
          blob([
            [-74, 0],
            [-62, -54],
            [0, -74],
            [62, -54],
            [76, 0],
            [58, 52],
            [0, 72],
            [-58, 52],
          ]),
          g.T,
          { s: 17, r: 6 },
        );
        form(
          puff(
            [
              [-14 + m, 26, 0.1],
              [18 + m, 12, 0.1],
              [52 + m, 26, 0.5],
              [44 + m, 56, 0.3],
              [18 + m, 58, 0.3],
              [-8 + m, 56, 0.5],
            ],
            0.4,
          ),
          cream,
          { s: 9, r: 4 },
        );
        cheeks(10 + m, 24, 58, g.T.b);
        if (f.q) return;
        for (const d of [-1, 1])
          for (const [x, y] of [
            [20, 32],
            [28, 40],
            [18, 45],
          ])
            fill(circ(18 + m + d * x, y, 2.6), "#C98A5C");
        face(f, 6, -14, 31, 22, [13, 26]);
        nose(19 + m, 20, 17, 11, "#8A3B4E");
      },
      dk: "#C24F3C",
    },
    cow: {
      base: "#FFF6EA",
      H: 128,
      L: 196,
      legs: [35, 19],
      foot: "hoof",
      A: 50,
      T: 1.2,
      head: [152, -250, 0.95],
      h: 350,
      w: 520,
      seat: -206,
      seatX: -24,
      body: [
        [-136, -156],
        [-120, -206],
        [-40, -212],
        [60, -214],
        [122, -206],
        [140, -160],
        [120, -104],
        [60, -84],
        [-30, -80],
        [-108, -96],
      ],
      mark: (g, T) => {
        const c = B.amb("#5A3A7A"),
          c2 = mix(c, B.light.shade, 0.3);
        for (const q of [
          [
            [-110, -222],
            [-50, -222],
            [-34, -176],
            [-70, -146],
            [-120, -164],
          ],
          [
            [20, -226],
            [84, -222],
            [92, -176],
            [50, -150],
            [14, -178],
          ],
          [
            [-34, -120],
            [6, -128],
            [22, -98],
            [-8, -70],
            [-42, -84],
          ],
        ]) {
          fill(blob(q), c);
          B.alpha(0.35, () =>
            inside(blob(q), () => fill(ell(q[0][0] - 10, q[2][1] + 40, 90, 34), c2)),
          );
        }
      },
      under: (g) =>
        form(
          blob([
            [-70, -92],
            [-30, -92],
            [-32, -66],
            [-50, -58],
            [-68, -68],
          ]),
          "#FF9AA8",
          { s: 6, r: 3 },
        ),
      tail: (g) => {
        const w = s(g.t * 2.1) * 16;
        at(-130, -184, () => {
          form(limb([0, 0], [-26, 34], [-26 + w, 92], 8, 5), far(g.T), { s: 3, r: 2 });
          form(
            blob([
              [-32 + w, 84],
              [-20 + w, 84],
              [-14 + w * 1.2, 118],
              [-28 + w * 1.3, 136],
              [-42 + w * 1.2, 114],
            ]),
            "#5A3A7A",
            { s: 5, r: 3 },
          );
        });
      },
      top: (g) => {
        const f = g.f,
          m = f.lx * 7,
          bl = "#5A3A7A";
        for (const d of [-1, 1]) {
          form(
            blob([
              [d * 52, -40],
              [d * 92, -52 - g.flap * 12],
              [d * 122, -30 - g.flap * 16],
              [d * 96, -10],
              [d * 56, -14],
            ]),
            d < 0 ? bl : far(g.T),
            { s: 7, r: 3 },
          );
          fill(ell(d * 90, -30 - g.flap * 11, 17, 8, d * 0.15), "#FF9AA8");
          form(limb([d * 34, -62], [d * 62, -76], [d * 56, -106], 12, 4), "#FFE3B0", {
            s: 5,
            r: 3,
          });
        }
        const sk = blob([
          [-58, -34],
          [-34, -70],
          [32, -72],
          [60, -38],
          [62, 14],
          [48, 50],
          [-36, 50],
          [-56, 14],
        ]);
        form(sk, g.T, { s: 16, r: 5 });
        inside(sk, () => {
          const p = blob([
            [-74, -80],
            [-16, -84],
            [-4, -36],
            [-14, 6],
            [-46, 18],
            [-76, 0],
          ]);
          fill(p, B.amb(bl));
        });
        form(
          puff(
            [
              [-12, -66, 0.3],
              [-18, -84, 0.5],
              [10, -92, 0.5],
              [30, -76, 0.4],
              [14, -60, 0.2],
            ],
            0.4,
          ),
          g.T,
          { s: 6, r: 4 },
        );
        form(
          blob([
            [-46 + m, 44],
            [-28 + m, 18],
            [16 + m, 10],
            [60 + m, 20],
            [76 + m, 46],
            [56 + m, 74],
            [14 + m, 82],
            [-30 + m, 72],
          ]),
          "#FFA6AE",
          { s: 12, r: 5 },
        );
        if (f.q) return;
        for (const x of [2, 36]) fill(ell(x + m, 32, 6, 8, 0.1), "#B8506E");
        face(f, 6, -16, 33, 23, [12, 42]);
      },
      neck: (g) => {
        B.arc(0, -52, 62, 0.72, 2.5, 13, B.amb("#FF5D73"));
        form(
          B.poly([
            [-14, 6],
            [14, 6],
            [21, 36],
            [-21, 36],
          ]),
          "#FFD257",
          { s: 7, r: 3 },
        );
        fill(ell(0, 37, 8, 7), B.amb("#B8753A"));
      },
      at: [140, -158, 0.2],
      dk: "#5A3A7A",
    },
    horse: {
      base: "#B5623F",
      H: 186,
      L: 184,
      legs: [35, 15],
      foot: "hoof",
      A: 80,
      T: 1,
      head: [172, -404, 1.14],
      h: 550,
      w: 560,
      seat: -256,
      seatX: -28,
      body: [
        [-128, -214],
        [-104, -264],
        [-20, -256],
        [60, -272],
        [118, -262],
        [138, -212],
        [112, -158],
        [40, -140],
        [-50, -142],
        [-110, -166],
      ],
      long: { from: [84, -232], w: [58, 38], to: [-30, 14] },
      mark: (g, T) => {
        B.alpha(0.5, () =>
          fill(
            blob([
              [-60, -168],
              [20, -166],
              [100, -176],
              [60, -140],
              [-60, -140],
            ]),
            mix(T.b, B.amb(cream), 0.35),
          ),
        );
      },
      tail: (g) => {
        const w = s(g.t * 2.4),
          r = g.run ? 1 : 0;
        at(-122, -246, () => {
          form(
            blob([
              [4, -10],
              [-26 - r * 26, -4 - r * 12],
              [-52 - r * 58, 36 - r * 34 + w * 6],
              [-54 + w * 14 - r * 86, 110 - r * 74],
              [-34 + w * 20 - r * 92, 146 - r * 84],
              [-14 + w * 10 - r * 50, 104 - r * 66],
              [-6 - r * 14, 44 - r * 22],
            ]),
            "#4A2A66",
            { s: 13, r: 5 },
          );
          curve(
            [-12, 4],
            [-34 - r * 46, 40 - r * 28],
            [-32 + w * 16 - r * 74, 112 - r * 74],
            5,
            B.amb("#7A4F9A"),
          );
        });
      },
      mane: (g, a, b) => {
        const n = 6,
          L = [],
          R = [];
        for (let i = 0; i <= n; i++) {
          const u = i / n,
            x = lerp(a[0], b[0], u),
            y = lerp(a[1], b[1], u),
            v = s(g.t * 3 + i * 1.1) * 5;
          R.push([x + 16, y - 2, 0]);
          L.push([x - 40 - 16 * s(u * Math.PI) - g.flap * 10 + v, y + 8, 0.42]);
        }
        form(puff([...L, ...R.reverse()], 0.35), "#4A2A66", { s: 13, r: 5 });
      },
      top: (g) => {
        const f = g.f,
          m = f.lx * 5;
        for (const d of [1, -1]) {
          const e = blob([
            [d * 20 - 14, -64],
            [d * 24 - 26, -96],
            [d * 20 - 6 + g.flap * -4, -130],
            [d * 22 + 8, -98],
            [d * 20 + 10, -66],
          ]);
          form(e, d > 0 ? far(g.T) : g.T, { s: 6, r: 4 });
          if (d < 0)
            fill(
              blob([
                [-29, -74],
                [-36, -94],
                [-27, -116],
                [-21, -96],
              ]),
              "#FFA08A",
            );
        }
        const sk = blob([
          [-54, -20],
          [-44, -64],
          [0, -84],
          [42, -68],
          [62, -24],
          [88, 26],
          [104, 62],
          [88, 96],
          [44, 100],
          [6, 68],
          [-34, 30],
        ]);
        form(sk, g.T, { s: 17, r: 6 });
        inside(sk, () => {
          fill(
            blob([
              [14 + m, -92],
              [34 + m, -88],
              [36 + m, -30],
              [72, 20],
              [58, 34],
              [26 + m, -14],
              [12 + m, -50],
            ]),
            B.amb(cream),
          );
          fill(
            blob([
              [36, 72],
              [56, 42],
              [92, 34],
              [120, 60],
              [100, 116],
              [40, 116],
            ]),
            mix(g.T.b, B.amb("#FFC9A8"), 0.62),
          );
        });
        cheeks(2 + m, 18, 42, g.T.b, 0.9);
        form(
          puff(
            [
              [-26, -72, 0.4],
              [-6, -92, 0.5],
              [24, -84, 0.5],
              [22, -52, 0.4],
              [4 + 3 * s(g.t * 3), -34, 0.4],
              [-12, -52, 0.3],
            ],
            0.4,
          ),
          "#4A2A66",
          { s: 7, r: 4 },
        );
        if (f.q) return;
        fill(ell(86, 54, 6, 8, 0.5), mix(g.T.s, "#3A1A4A", 0.5));
        face(f, 4, -16, 32, 23, [60, 66], 0.85);
      },
      dk: "#4A2A66",
    },
    elephant: {
      base: "#A79CDD",
      H: 176,
      L: 214,
      legs: [54, 39],
      foot: "pad",
      A: 66,
      T: 1.35,
      head: [160, -352, 1.3],
      h: 520,
      w: 700,
      chin: 124,
      seat: -334,
      seatX: 10,
      body: [
        [-172, -222],
        [-150, -304],
        [-50, -344],
        [60, -338],
        [146, -318],
        [168, -240],
        [140, -140],
        [60, -108],
        [-60, -106],
        [-150, -140],
      ],
      mark: (g, T) => {
        B.alpha(0.5, () =>
          fill(
            blob([
              [-120, -130],
              [0, -140],
              [130, -146],
              [80, -90],
              [-80, -90],
            ]),
            mix(T.b, "#FFFFFF", 0.3),
          ),
        );
        for (const [x, y] of [
          [-96, -270],
          [-70, -250],
          [-104, -236],
          [20, -300],
          [44, -286],
        ])
          curve([x, y], [x + 9, y + 5], [x + 18, y], 5, T.s);
      },
      tail: (g) => {
        const w = s(g.t * 2) * 12;
        at(-164, -262, () => {
          form(limb([0, 0], [-26, 26], [-24 + w, 82], 9, 5), far(g.T), { s: 3, r: 2 });
          form(
            blob([
              [-30 + w, 78],
              [-18 + w, 78],
              [-14 + w, 104],
              [-26 + w * 1.2, 114],
              [-36 + w, 102],
            ]),
            dark,
            { s: 4, r: 2 },
          );
        });
      },
      top: (g) => {
        const f = g.f,
          m = f.lx * 5,
          fl = 0.12 * s(g.t * 2.2) + g.flap * 0.3;
        const ear = (d, T) =>
          at(
            d * 48,
            -26,
            () => {
              form(
                blob([
                  [0, -44],
                  [d * 44, -74],
                  [d * 98, -52],
                  [d * 112, 6],
                  [d * 84, 66],
                  [d * 40, 72],
                  [0, 30],
                ]),
                T,
                { s: 14, r: 5 },
              );
              fill(
                blob([
                  [d * 14, -30],
                  [d * 48, -52],
                  [d * 84, -36],
                  [d * 92, 6],
                  [d * 70, 46],
                  [d * 40, 48],
                  [d * 14, 18],
                ]),
                mix(T.b, B.amb("#FF9AB8"), 0.5),
              );
            },
            1 - Math.abs(fl),
            1,
            d * fl * 0.5,
          );
        ear(1, far(g.T));
        ear(-1, g.T);
        form(
          blob([
            [-68, -14],
            [-56, -66],
            [0, -88],
            [58, -66],
            [72, -14],
            [58, 36],
            [0, 58],
            [-54, 38],
          ]),
          g.T,
          { s: 18, r: 6 },
        );
        cheeks(6 + m, 18, 54, g.T.b);
        const sw = s(g.t * 1.6),
          tr = g.trunk || 0,
          a = [26 + m, 2],
          b = [58 + m + sw * 5, 84 - tr * 34],
          c = [40 + m + sw * 16 + tr * 66, 150 - tr * 150];
        form(limb([-4 + m, 40], [2 + m, 62], [22 + m, 64], 8, 4), "#FFF6E6", { s: 4, r: 3 });
        form(limb([48 + m, 40], [58 + m, 62], [76 + m, 60], 8, 4), "#FFF6E6", { s: 4, r: 3 });
        const trk = limb(a, b, c, 29, 13);
        form(trk, g.T, { s: 11, r: 5 });
        inside(trk, () => {
          for (const u of [0.24, 0.38, 0.52, 0.66, 0.8]) {
            const q = B.bez(a, b, c, u);
            curve([q[0] - 26, q[1] - 2], [q[0], q[1] + 7], [q[0] + 26, q[1] - 2], 4, g.T.s);
          }
        });
        if (f.q) return;
        face(f, 4, -16, 35, 21, [-24, 24], 0.75);
      },
      dk: dark,
    },
    // the two without legs to speak of are drawn whole, further down
    bird: { base: "#3D9BFF", h: 128, w: 170, A: 0, T: 0.5, head: [14, -84, 0.62] },
    fish: { base: "#FF6B8E", h: 120, w: 200, A: 0, T: 1, head: [30, -62, 0.62] },
  });
  for (const k of Object.keys(BEAST))
    C.kind[k] = {
      col: {
        dog: "brown",
        cat: "orange",
        lion: "gold",
        cow: "white",
        horse: "brown",
        elephant: "grey",
        bird: "blue",
        fish: "pink",
      }[k],
      eye: [0, 0],
      shape: () => circ(0, 0, 90),
      beast: 1,
    };
  Object.assign(B.alias.kind, {
    puppy: "dog",
    pup: "dog",
    doggy: "dog",
    hound: "dog",
    kitten: "cat",
    kitty: "cat",
    pony: "horse",
    foal: "horse",
    stallion: "horse",
    mare: "horse",
    calf: "cow",
    cattle: "cow",
    lioness: "lion",
    cub: "lion",
    birdie: "bird",
    sparrow: "bird",
    songbird: "bird",
    goldfish: "fish",
    baby_elephant: "elephant",
  });
  // animals stand, walk, eat and swim. Blobs do the nearest thing they can
  Object.assign(C.doing, { stand: 1, walk: 1, eat: 1 });
  const BLOB = { stand: "sit", walk: "hop", eat: "chase" };
  B.isBeast = (c) => !!(c && C.kind[c.kind] && C.kind[c.kind].beast);
  B.beastPace = (c) => {
    const K = BEAST[c.kind];
    if (c.kind === "bird") return c.doing === "float" ? 330 : 120;
    if (c.kind === "fish") return 190;
    return c.doing === "run" ? (K.A * 2.7) / (0.42 * K.T * 0.74) : (2 * K.A) / (0.62 * K.T);
  };
  // (x,y) = the ground under its middle. z = the size a person would get. o: look, dir, seed, dist = how far it has gone, noShadow, own = already in place (carrying somebody)
  B.drawBeast = (c, x, y, z, t, o = {}) => {
    if (c.unknown && !o.hid) {
      const L = B.light;
      B.light = Object.assign({}, L, {
        amb: mix("#5B46A8", L.amb || "#5B46A8", L.ak * 0.8),
        ak: 0.94,
      });
      try {
        B.drawBeast(c, x, y, z, t, Object.assign({}, o, { hid: 1 }));
      } finally {
        B.light = L;
      }
      return;
    } // a ??? keeps its shape and loses its colours
    const K = BEAST[c.kind],
      dir = o.dir || 1,
      sd = o.seed || 0,
      hex = c.unknown ? "#6A55B8" : c.plain ? K.base : C.colour[c.colour],
      T = B.tones(hex),
      ph = t + sd * 0.63,
      doing =
        c.doing === "wobble" || c.doing === "multiply"
          ? "stand"
          : c.doing === "chase"
            ? "run"
            : c.doing === "bounce"
              ? "hop"
              : c.doing,
      go = doing === "walk" || doing === "run",
      run = doing === "run";
    const d = o.dist === undefined ? ph * B.beastPace(Object.assign({}, c, { doing })) : o.dist,
      Fc = doing === "sleep" ? "asleep" : c.face,
      f = {
        T,
        t: ph,
        sd,
        face: Fc,
        dk: c.unknown ? "#4A3A9A" : c.plain ? K.dk : mix(hex, "#5A1A5A", 0.5),
        lx: 0.6,
        ly: 0,
        q: c.unknown,
      },
      g = { T, t: ph, face: Fc, f, flap: 0, run: run || doing === "float" };
    const aim = (hx, hy) => {
      if (!o.look) return;
      const dx = (o.look[0] - (x + dir * hx * z)) * dir,
        dy = o.look[1] - (y + hy * z),
        l = Math.hypot(dx, dy) || 1,
        m = Math.min(1, l / (190 * z));
      f.lx = cl(Math.max((dx / l) * m, 0.3), -1, 1);
      f.ly = cl((dy / l) * m, -0.7, 0.7);
    };
    const shadow = (w, k = 1) => {
        if (!o.noShadow)
          B.alpha(0.32 * k, () =>
            fill(ell(0, 3, w, 12), B.light.shade === "#3A1A86" ? "#1B0B47" : B.light.shade),
          );
      },
      zs = (hx, hy, k) => {
        for (let i = 0; i < 3; i++) {
          const u = (ph * 0.38 + i / 3) % 1,
            X = hx + 34 * k + u * 60 + 9 * s(u * 7),
            Y = hy - 70 * k - u * 90,
            q = 7 + u * 12;
          B.alpha(s(u * Math.PI), () =>
            B.line(
              [
                [X - q, Y - q],
                [X + q, Y - q],
                [X - q, Y + q],
                [X + q, Y + q],
              ],
              6,
              "#FFF6E6",
            ),
          );
        }
      },
      body = (fn) => (o.own ? fn() : at(x, y, fn, z * dir, z));
    if (c.kind === "fish")
      return body(() => {
        if (B.seen) B.mark(-112, -128, 100, 8);
        const sp = doing === "run" ? 2 : 1,
          w = s(ph * 6 * sp),
          yy = -62 + (doing === "hop" ? -Math.abs(s(ph * 3.4)) * 60 : 7 * s(ph * 1.9));
        aim(40, yy);
        at(
          0,
          yy,
          () => {
            const fin = B.tones(c.plain && !c.unknown ? "#FFD23F" : mix(hex, "#FFF3B0", 0.55));
            at(
              -66,
              2,
              () =>
                form(
                  blob(
                    [
                      [10, -8],
                      [-26, -44],
                      [-54, -48],
                      [-40, -4],
                      [-54, 44],
                      [-24, 42],
                      [10, 10],
                    ],
                    0.8,
                  ),
                  fin,
                  { s: 9, r: 4 },
                ),
              0.82 + 0.3 * w,
              1,
            );
            form(
              blob(
                [
                  [-34, -36],
                  [-18, -70],
                  [24, -72],
                  [44, -40],
                  [10, -30],
                ],
                0.8,
              ),
              fin,
              { s: 8, r: 4 },
            );
            form(
              blob(
                [
                  [-20, 34],
                  [-22, 62],
                  [8, 58],
                  [16, 36],
                ],
                0.8,
              ),
              far(fin),
              { s: 6, r: 3 },
            );
            const p = blob([
              [-74, 0],
              [-40, -34],
              [16, -50],
              [66, -34],
              [88, 2],
              [64, 38],
              [14, 50],
              [-40, 34],
            ]);
            form(p, T, { s: 17, r: 6 });
            inside(p, () => {
              B.alpha(0.6, () => fill(ell(16, 46, 72, 24), mix(T.b, "#FFFFFF", 0.55)));
              for (const X of [-46, -14])
                B.stroke(
                  new Path2D(`M${X} -56Q${X + 20} 0 ${X} 56`),
                  13,
                  mix(T.b, "#FFFFFF", 0.72),
                );
            });
            at(
              4,
              12,
              () =>
                form(
                  blob(
                    [
                      [0, -10],
                      [-32, 2],
                      [-36, 24],
                      [-8, 18],
                    ],
                    0.9,
                  ),
                  fin,
                  { s: 6, r: 3 },
                ),
              1,
              1,
              0.25 * s(ph * 5),
            );
            cheeks(48, 16, 30, T.b, 0.7);
            if (c.unknown) {
              B.qmark(36, 6, 0.55, t, sd);
              return;
            }
            face(f, 34, -10, 20, 18, [16, 6], 0.8);
            if (!o.noBubbles)
              for (let i = 0; i < 3; i++) {
                const u = (ph * 0.45 + i / 3) % 1;
                B.alpha(s(u * Math.PI) * 0.8, () =>
                  B.stroke(circ(100 + 9 * s(u * 9 + i), 0 - u * 96, 5 + i * 2), 3, "#FFFFFF"),
                );
              }
          },
          1,
          1,
          -0.05 + 0.04 * w,
        );
        if (doing === "sleep") zs(40, yy, 0.6);
      });
    if (c.kind === "bird")
      return body(() => {
        if (B.seen) B.mark(-92, -178, 86, 4);
        const fly = doing === "float" || run,
          hp = doing === "walk" || doing === "hop" ? (d / 46) % 1 : 0,
          up = fly ? 20 + 8 * s(ph * 2) - 7 * s(ph * 15) : s(hp * Math.PI) * 26,
          eat = doing === "eat" ? sm(cl(s(ph * 2.4) * 2)) : 0,
          fp = fly ? s(ph * 15) : 0.12 * s(ph * 2);
        if (!fly) shadow(38 * (1 - up / 80));
        aim(14, -84 - up);
        const wing = (T, k) => {
          if (fly)
            at(
              -14,
              -80,
              () => {
                const v = fp;
                form(
                  blob(
                    [
                      [18, 6],
                      [2, -20 - 40 * v],
                      [-34, -44 - 58 * v],
                      [-70, -34 - 66 * v],
                      [-58, -8 - 30 * v],
                      [-30, 10],
                    ],
                    0.9,
                  ),
                  T,
                  { s: 9, r: 4 },
                );
                form(
                  blob(
                    [
                      [8, 4],
                      [-6, -12 - 22 * v],
                      [-34, -20 - 34 * v],
                      [-30, 4],
                    ],
                    0.9,
                  ),
                  { b: mix(T.b, "#FFFFFF", 0.22), s: T.b, r: T.r },
                  { s: 4, r: 2 },
                );
              },
              k,
              k,
            );
          else
            at(
              -6,
              -74,
              () => {
                form(
                  blob(
                    [
                      [14, -10],
                      [-14, -18],
                      [-50, 0],
                      [-62, 22],
                      [-28, 26],
                      [8, 16],
                    ],
                    0.9,
                  ),
                  { b: mix(T.b, T.s, 0.35), s: T.s, r: T.r },
                  { s: 8, r: 4 },
                );
                for (const q of [0, 1])
                  curve([-44 + q * 18, 12 + q * 3], [-34 + q * 18, 17], [-22 + q * 18, 13], 4, T.s);
              },
              1,
              1,
              fp * 0.5,
            );
        };
        at(0, -up, () => {
          const leg = B.amb("#FF8F3C");
          at(0, doing === "sleep" ? 14 : 0, () => {
            for (const [X, near] of [
              [-10, 0],
              [10, 1],
            ]) {
              const fx = fly ? X - 22 : X + 2;
              if (doing !== "sleep") {
                B.line(
                  [
                    [X, -30],
                    [fx, fly ? -14 : -5],
                  ],
                  6,
                  near ? leg : mix(leg, T.s, 0.4),
                );
                if (!fly)
                  for (const q of [-9, 3, 13])
                    B.line(
                      [
                        [fx, -5],
                        [fx + q, -1],
                      ],
                      5,
                      near ? leg : mix(leg, T.s, 0.4),
                    );
              }
            }
            at(
              0,
              -56,
              () => {
                B.g.translate(0, 56);
                at(
                  -46,
                  -66,
                  () =>
                    form(
                      blob(
                        [
                          [8, -12],
                          [-34, -30],
                          [-52, -20],
                          [-46, 4],
                          [-20, 14],
                          [8, 12],
                        ],
                        0.8,
                      ),
                      { b: mix(T.b, T.s, 0.5), s: T.s, r: T.r },
                      { s: 6, r: 3 },
                    ),
                  1,
                  1,
                  0.1 * s(ph * 4),
                );
                if (fly) wing(far(T), 0.92);
                form(limb([-2 + 6, -118], [-14, -142], [-30 + 4 * s(ph * 3), -138], 7, 4), T, {
                  s: 3,
                  r: 2,
                });
                form(limb([8, -120], [4, -148], [-10 + 4 * s(ph * 3 + 1), -154], 7, 4), T, {
                  s: 3,
                  r: 2,
                });
                const p = blob([
                  [-52, -58],
                  [-36, -96],
                  [4, -124],
                  [44, -108],
                  [56, -72],
                  [44, -36],
                  [4, -20],
                  [-34, -30],
                ]);
                form(p, T, { s: 16, r: 5 });
                inside(p, () =>
                  fill(
                    blob([
                      [4, -62],
                      [34, -72],
                      [66, -56],
                      [48, -8],
                      [0, -8],
                      [-10, -34],
                    ]),
                    B.amb(cream),
                  ),
                );
                wing(T, 1);
                cheeks(24, -66, 28, T.b, 0.65);
                if (c.unknown) {
                  B.qmark(18, -72, 0.5, t, sd);
                  return;
                }
                const op = ["open", "big"].includes((B.PEOPLE.face[Fc] || {}).m)
                  ? 6 + 3 * s(ph * 9)
                  : 1.5;
                form(
                  blob(
                    [
                      [34, -76],
                      [58, -84],
                      [84, -72],
                      [58, -68],
                    ],
                    0.6,
                  ),
                  "#FFB23F",
                  { s: 4, r: 3 },
                );
                form(
                  blob(
                    [
                      [36, -70],
                      [58, -66],
                      [74, -66 + op],
                      [50, -60 + op],
                    ],
                    0.6,
                  ),
                  "#FF8F3C",
                  { s: 3, r: 2 },
                );
                B.eyeLid = T.s;
                const m0 = B.PEOPLE.face[Fc];
                B.eyes(
                  17 + f.lx * 4,
                  -90 + f.ly * 2,
                  18,
                  17,
                  f.lx,
                  f.ly,
                  ph,
                  sd,
                  Fc,
                  0,
                  B.INK,
                  [0, 999],
                );
              },
              1,
              1,
              eat * 0.85 + (fly ? -0.12 : 0),
            );
          });
        });
        if (doing === "sleep") zs(20, -90, 0.5);
      });
    // ---- four legs. First where everything is this frame, then draw it back to front
    const { H, L, A } = K,
      fh = K.foot === "pad" ? 24 : K.foot === "hoof" ? 21 : 15,
      hx = -L / 2,
      sx = L / 2;
    let a = 0,
      dy = 0,
      dx = 0,
      hd = [0, 0, 0],
      tuck = 0,
      lie = 0,
      sit = 0;
    const F = [
      [-12, 0, 0],
      [12, 0, 0],
      [-4, 0, 0],
      [6, 0, 0],
    ].map((q) => q.slice()); // far hind, far front, near hind, near front
    const br = s(ph * 2.1);
    if (go || doing === "float") {
      const air = doing === "float",
        AA = run ? A * 1.35 : A,
        du = run ? 0.42 : 0.62,
        n = air ? ph * 0.9 : d / ((2 * AA) / du),
        off = run ? [0, 0.5, 0.1, 0.6] : [0.5, 0.75, 0, 0.25];
      off.forEach((q, i) => {
        const u = (((n - q) % 1) + 1) % 1;
        if (u < du) F[i] = [AA * (1 - (2 * u) / du), air ? -14 : 0, 0];
        else {
          const v = (u - du) / (1 - du);
          F[i] = [
            -AA + 2 * AA * sm(v),
            -(run ? 0.34 : 0.2) * H * s(v * Math.PI) - (air ? 14 : 0),
            0.75 * s(v * Math.PI) * (1 - v),
          ];
        }
      });
      const w = n * B.TAU;
      if (run) {
        dy = -H * 0.09 * (1 + s(w + 1));
        a = 0.075 * s(w + 2.4);
        hd = [6, 7 * s(w + 0.6), 0.06 * s(w + 0.4)];
        g.flap = 0.5 + 0.5 * s(w - 0.6);
      } else if (air) {
        dy = -26 + 10 * s(ph * 1.7);
        a = 0.06 * s(ph * 1.1);
        hd = [0, 5 * s(ph * 1.7 - 0.8), 0.05 * s(ph * 1.3)];
        g.flap = 0.4 + 0.3 * s(ph * 1.7);
      } else {
        dy = -H * 0.022 * (1 + Math.cos(w * 2));
        a = 0.016 * s(w * 2);
        hd = [2 + 3 * s(w * 2 + 1), 4 * s(w * 2 + 0.7), 0.03 * s(w * 2 + 0.3)];
        g.flap = 0.1 + 0.12 * s(w * 2);
      }
    } else if (doing === "hop") {
      const u = (ph / 1.05) % 1,
        j = B.pr(u, 0.24, 0.8),
        up = j > 0 && j < 1 ? s(j * Math.PI) : 0,
        cr =
          u < 0.24 ? s((u / 0.24) * Math.PI) : u > 0.8 ? s(((u - 0.8) / 0.2) * Math.PI) * 0.8 : 0;
      dy = -up * H * 0.95 + cr * H * 0.2;
      a = up ? lerp(-0.24, 0.2, j) : 0;
      hd = [0, cr * 10, up ? lerp(0.1, -0.1, j) : 0.05 * cr];
      g.flap = up ? cl(0.9 * (j * 1.6 - 0.3)) : 0;
      tuck = up;
      F.forEach((q, i) => {
        const fr = i % 2;
        q[1] = -up * H * (0.95 + 0.16);
        q[0] += fr ? up * A * 0.5 : -up * A * 0.5;
        q[2] = fr ? 0.2 * up : 0.5 * up;
      });
      g.up = up;
    } else if (doing === "sleep" || (doing === "sit" && !K.sits)) {
      lie = 1;
      dy =
        H - (K.kindH || 0) - Math.abs(Math.max(...K.body.map((q) => q[1])) + H) * 1 - 4 + br * 1.5;
      hd =
        doing === "sleep"
          ? [K.long ? 40 : 16, K.long ? 118 : K.foot === "pad" ? 62 : 26 + br, K.long ? 0.5 : 0.1]
          : [0, 0, 0.02 * br];
    } else if (doing === "sit") {
      sit = 1;
      a = -0.62;
      dy = H * 0.3;
      dx = -L * 0.06;
      hd = [-L * 0.06, -2 + br, 0.02 * br];
    } else if (doing === "eat") {
      a = 0.06;
      const n = s(ph * 5);
      hd = K.long
        ? [66, 250 + 5 * n, 0.55 + 0.04 * n]
        : K.foot === "pad"
          ? [10, 16, 0.1]
          : [26, -K.head[1] - (K.chin || 92) * K.head[2] + 3 * n, 0.3 + 0.04 * n];
      g.trunk = K.foot === "pad" ? 0.5 + 0.5 * s(ph * 1.5) : 0;
    } else {
      dy = br * 0.8;
      hd = [0, 1.6 * s(ph * 2.1 - 0.6), 0.025 * s(ph * 0.9)];
      g.flap = Math.max(0, s(ph * 1.3) * 3 - 2.4);
    }
    if (doing === "wobble" || c.doing === "wobble") {
      a += 0.05 * s(ph * 5);
      hd[2] += 0.08 * s(ph * 5 + 1);
    }
    const P = (px, py) => {
        const q = turn(a, px, py + H);
        return [q[0] + dx, q[1] - H + dy];
      },
      hipJ = P(hx, -H - 4),
      shJ = P(sx, -H - 2),
      hs = K.head[2],
      hb = P(sx, -H),
      HX = hb[0] + (K.head[0] - sx) + hd[0],
      HY = hb[1] + (K.head[1] + H) + hd[1];
    aim(HX, HY);
    body(() => {
      if (doing !== "float") {
        const u = g.up || 0;
        shadow(K.w * 0.36 * (1 - 0.35 * u), 1 - 0.4 * u);
      }
      const [w0, w1] = K.legs,
        l1 = (H - fh) * 0.56,
        bodyAt = (fn) =>
          at(
            dx,
            dy - H,
            () => {
              B.g.translate(0, H);
              fn();
            },
            1,
            1,
            a,
          ),
        foot = (T0, near) => {
          const b = w1;
          if (K.foot === "paw") {
            const Q =
              c.plain && c.kind !== "lion" && !c.unknown
                ? near
                  ? B.tones(cream)
                  : far(B.tones(cream))
                : T0;
            form(
              blob(
                [
                  [-b * 1.05, -3],
                  [-b * 0.6, -b * 0.95],
                  [b * 0.7, -b * 0.95],
                  [b * 1.75, -b * 0.1],
                  [b * 1.8, fh],
                  [-b, fh],
                ],
                0.7,
              ),
              Q,
              { s: 5, r: 3 },
            );
            for (const q of [0.75, 1.25])
              B.line(
                [
                  [b * q, fh - 7],
                  [b * q, fh - 2],
                ],
                2.6,
                Q.s,
              );
          } else if (K.foot === "hoof")
            form(
              blob(
                [
                  [-b * 0.95, -5],
                  [b * 0.95, -5],
                  [b * 1.35, fh],
                  [-b * 1.05, fh],
                ],
                0.25,
              ),
              near ? dark : far(B.tones(dark)),
              { s: 5, r: 3 },
            );
          else {
            form(B.rrect(-b * 1.02, -10, b * 2.1, fh + 10, 13), T0, { s: 9, r: 4 });
            for (const q of [-0.1, 0.42, 0.86])
              fill(ell(b * q, fh - 6, 7, 7), mix(T0.b, "#FFFFFF", 0.62));
          }
        };
      const leg = (i) => {
        const near = i > 1,
          fr = i % 2,
          T0 = near ? T : far(T),
          J = P(fr ? sx - (near ? 6 : -12) : hx + (near ? 4 : 20), -H - (fr ? 0 : 6));
        if (lie || (sit && !fr)) {
          if (fr) {
            const e = [J[0] + w0 * 2.5, -fh],
              q = [J[0] - w0 * 0.3, -fh * 1.2];
            at(e[0], e[1], () => foot(T0, near));
            form(limb([J[0], J[1] + w0 * 0.5], q, e, w0 * 0.9, w1), T0, { s: 8, r: 3 });
          } else {
            const e = [J[0] + w0 * (sit ? 1.6 : 2.1), -fh];
            at(e[0], e[1], () => foot(T0, near));
            if (near || sit)
              form(
                blob(
                  [
                    [J[0] - w0 * 1.3, -4],
                    [J[0] - w0 * 1.35, J[1]],
                    [J[0] - w0 * 0.2, J[1] - w0 * 0.95],
                    [J[0] + w0 * 1.15, J[1]],
                    [J[0] + w0 * 1.5, -fh * 1.4],
                    [J[0] + w0 * 1.1, -3],
                  ],
                  0.95,
                ),
                T0,
                { s: 11, r: 4 },
              );
          }
          return;
        }
        const q = F[i],
          bx = (fr ? sx : hx) + (near ? 0 : 10),
          an0 = [sit ? J[0] + (near ? 8 : 22) : bx + q[0], q[1] - fh],
          mx = l1 * 2 - 1,
          ex = an0[0] - J[0],
          ey = an0[1] - J[1],
          l = Math.hypot(ex, ey),
          an = l > mx ? [J[0] + (ex / l) * mx, J[1] + (ey / l) * mx] : an0,
          kn = B.joint(J, an, l1, l1, fr ? 1 : -1),
          Q = B.through(J, kn, an, 0.7);
        at(an[0], an[1], () => foot(T0, near), 1, 1, q[2] + (l > mx ? 0.12 : 0));
        form(limb(J, Q, an, w0, w1), T0, { s: K.foot === "pad" ? 13 : 9, r: 4 });
      };
      bodyAt(() => K.tail(g));
      leg(0);
      leg(1);
      if (K.under && !lie) bodyAt(() => K.under(g));
      bodyAt(() => {
        const p = blob(K.body);
        form(p, T, { s: 24, r: 7 });
        if (!c.unknown) inside(p, () => K.mark(g, T));
      });
      if (o.saddle) bodyAt(o.saddle);
      leg(2);
      leg(3);
      if (K.neck && !c.unknown && !K.long && !(doing === "eat"))
        bodyAt(() => at(K.at[0], K.at[1], () => K.neck(g), 1, 1, K.at[2]));
      if (K.long) {
        const n0 = P(...K.long.from),
          n1 = [
            HX + turn(hd[2], K.long.to[0] * hs, K.long.to[1] * hs)[0],
            HY + turn(hd[2], K.long.to[0] * hs, K.long.to[1] * hs)[1],
          ],
          m = [
            (n0[0] + n1[0]) / 2 + (doing === "eat" || doing === "sleep" ? 16 : -10),
            (n0[1] + n1[1]) / 2 + (doing === "eat" ? -30 : 0),
          ];
        if (K.mane) K.mane(g, [n0[0] - 34, n0[1] - 46], [n1[0] - 16, n1[1] - 40]);
        form(limb(n0, m, n1, K.long.w[0], K.long.w[1]), T, { s: 17, r: 5 });
      }
      at(
        HX,
        HY,
        () => {
          if (B.seen) {
            const q = K.chin || 104;
            B.mark(
              -q * (K.foot === "pad" ? 1.35 : 1),
              -q - (c.kind === "horse" || c.kind === "cat" ? 22 : 0),
              q * (K.foot === "pad" ? 1.35 : 1),
              q,
            );
          }
          K.top(g);
          if (K.ear) K.ear(g);
          if (c.unknown) B.qmark(10, 4, 0.75, t, sd);
        },
        hs,
        hs,
        hd[2] + f.lx * 0.02,
      );
      if (doing === "sleep") zs(HX, HY - 20 * hs, hs);
    });
  };
  // a horse gallops under its rider, the rest take their time
  B.mountGait = (c) =>
    ["walk", "run"].includes(c.doing) ? c.doing : c.kind === "horse" ? "run" : "walk";
  // what B.drawPerson needs to sit somebody on its back
  B.saddle = (p, t, o) => {
    const m = Object.assign({}, p.mount, { doing: B.mountGait(p.mount) }),
      K = BEAST[m.kind],
      k = B.frame(p).body,
      run = m.doing === "run",
      d = o.dist === undefined ? t * B.beastPace(m) : o.dist,
      w = (d / (2 * (run ? (K.A * 1.35) / 0.42 : K.A / 0.62))) * B.TAU,
      dy = run ? -K.H * 0.09 * (1 + s(w + 1)) : -K.H * 0.022 * (1 + Math.cos(w * 2)),
      hy = K.seat + dy;
    return {
      x: K.seatX / k,
      y: hy / k,
      beat: run ? w : w * 2,
      mid: () =>
        B.drawBeast(m, 0, 0, 1, t, {
          own: 1,
          dist: d,
          seed: o.seed,
          saddle: () => {
            const c = B.amb("#FF5D73"),
              x = K.seatX,
              y = K.seat,
              q = blob(
                [
                  [x - 62, y - 2],
                  [x, y - 8],
                  [x + 62, y - 4],
                  [x + 54, y + 50],
                  [x, y + 56],
                  [x - 54, y + 50],
                ],
                0.5,
              );
            form(q, "#FF5D73", { s: 12, r: 4 });
            inside(q, () => {
              B.line(
                [
                  [x - 80, y + 38],
                  [x + 80, y + 39],
                ],
                8,
                B.amb("#FFD257"),
              );
              fill(circ(x - 34, y + 20, 8), B.mix(c, "#FFFFFF", 0.5));
            });
          },
        }),
    };
  };
  // its face, close up. r = half the head
  B.beastFace = (c, x, y, r, t, o) => {
    const K = BEAST[c.kind],
      z = r / ((K.chin || 96) * K.head[2]),
      d = o.dir || 1;
    B.drawBeast(
      Object.assign({}, c, {
        doing:
          ["float", "sleep"].includes(c.doing) && c.kind !== "fish"
            ? c.doing === "sleep"
              ? "stand"
              : "float"
            : "stand",
        face: c.doing === "sleep" ? "asleep" : c.face,
      }),
      x - d * K.head[0] * z,
      y - K.head[1] * z,
      z,
      t,
      { seed: o.seed, look: o.look, dir: d, noShadow: 1 },
    );
  };
  // how it goes when a shot treats it like any creature: the whole animal, fitted into the space, r = half the space
  const beastIn = (c, x, y, r, t, o) => {
    if (c.doing === "bounce") c = Object.assign({}, c, { doing: "float" });
    const K = BEAST[c.kind],
      z =
        ((2.15 * r) / Math.max(K.h, K.w * 0.82)) *
        (o.real ? cl(Math.pow(K.h / 350, 0.5), 0.74, 1.2) : 1),
      fl = c.doing === "float" || !o.shadow;
    const lift = c.kind === "fish" || c.kind === "bird" ? 0.5 * K.h * z : K.h * z * 0.47;
    at(x, y + lift, () => {
      if (o.rot) {
        B.g.translate(0, -lift);
        B.g.rotate(o.rot);
        B.g.translate(0, lift);
      }
      B.drawBeast(c, 0, 0, z, t, {
        seed: o.seed,
        dir: o.dir || (o.look && o.look[0] < x - 40 ? -1 : 1),
        look: o.look && [o.look[0] - x, o.look[1] - y - lift],
        noShadow: fl,
      });
    });
  };
})(typeof window !== "undefined" ? window : globalThis);
