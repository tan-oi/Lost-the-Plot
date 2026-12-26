// things.js: sun, moon, tree, book, money, cup, house. Each can have a face, eyes included.
(function (root) {
  const B = root.B,
    { mix, blob, puff, circ, ell, rrect, form, fill, at, inside, line, curve, limb, poly } = B;
  const s = Math.sin,
    T = (B.THINGS = {});
  // the rupee sign, drawn, so it never depends on a font
  B.rupee = (x, y, z, c, w = 9) =>
    at(
      x,
      y,
      () => {
        line(
          [
            [-24, -34],
            [26, -34],
          ],
          w,
          c,
        );
        line(
          [
            [-24, -14],
            [26, -14],
          ],
          w,
          c,
        );
        const p = new Path2D("M-22 -34H-6C24 -34 24 6 -6 6H-22L16 40");
        B.stroke(p, w, c);
      },
      z,
    );
  // numbers, drawn too
  B.num = (str, x, y, h, c) => {
    String(str)
      .split("")
      .forEach((d, i) => {
        const X = x + i * h * 0.66,
          w = h * 0.17;
        if (d === "1") {
          line(
            [
              [X - h * 0.13, y - h * 0.3],
              [X + h * 0.02, y - h * 0.42],
              [X + h * 0.02, y + h * 0.42],
            ],
            w,
            c,
          );
        } else if (d === "0") B.stroke(ell(X, y, h * 0.22, h * 0.42), w, c);
        else B.text(d, X, y + h * 0.42, h * 1.15, c);
      });
  };

  const def = {
    sun: { col: "yellow", face: 1, size: 150, sky: 1 },
    moon: { col: "white", face: 1, size: 140, sky: 1 },
    tree: { col: "green", size: 260 },
    book: { col: "red", size: 150, small: 1 },
    money: { col: "orange", size: 150, small: 1 },
    cup: { col: "orange", face: 1, size: 110, small: 1 },
    letter: { col: "red", size: 140, small: 1 },
    house: { col: "pink", size: 260 },
    thermometer: { col: "red", face: 1, size: 240 },
    brain: { col: "pink", face: 1, size: 250 },
  };
  T.def = def;
  B.alias.thing = {
    flower: "tree",
    phone: "book",
    newspaper: "book",
    page: "book",
    diary: "book",
    map: "book",
    bottle: "cup",
    bowl: "cup",
    drink: "cup",
    water: "cup",
    food: "cup",
    wallet: "money",
    gold: "money",
    mansion: "house",
    castle: "house",
    hut: "house",
    school: "house",
    door: "house",
    lamp: "sun",
    fire: "sun",
    temperature: "thermometer",
    fever: "thermometer",
    heat: "thermometer",
    mind: "brain",
    head: "brain",
    note: "money",
    rupee: "money",
    cash: "money",
    bill: "money",
    banknote: "money",
    coin: "money",
    paper: "money",
    "10_rupee_note": "money",
    star: "sun",
    sunlight: "sun",
    light: "sun",
    plant: "tree",
    forest: "tree",
    mug: "cup",
    tea: "cup",
    chai: "cup",
    coffee: "cup",
    glass: "cup",
    home: "house",
    building: "house",
    shop: "house",
    novel: "book",
    envelope: "letter",
    message: "letter",
    postcard: "letter",
    mail: "letter",
  };
  T.state = { normal: 1, white: 1, red: 1, plain: 1, coin: 1, open: 1, hot: 1 };
  B.alias.state = {
    fever: "hot",
    warm: "hot",
    heated: "hot",
    cool: "normal",
    cold: "normal",
    paper: "plain",
    blank: "plain",
    just_paper: "plain",
    reddish: "red",
    sunset: "red",
    pale: "white",
    closed: "normal",
    ordinary: "normal",
  };
  B.thing = (d) => {
    if (d === undefined || d === null || d === "") return null;
    const o = typeof d === "string" ? { what: d } : typeof d === "object" ? d : {};
    const raw = o.what || o.kind || o.is;
    const what = B.pick(def, raw, null, "thing");
    if (!what) return null; // nothing like it: show the place and the words, never the wrong thing
    let st = Array.isArray(o.state) ? o.state[0] : o.state;
    const st2 =
      Array.isArray(o.state) && o.state.length > 1
        ? B.pick(T.state, o.state[1], "normal", "state")
        : null;
    if (!st && String(raw).toLowerCase() === "paper") st = "plain";
    if (!st && String(raw).toLowerCase() === "coin") st = "coin";
    const k = def[what];
    return {
      thing: true,
      what,
      stateTo: st2,
      u: 0,
      state: st === "coin" ? "coin" : B.pick(T.state, st, "normal", "state"),
      colour: B.pick(B.CREATURES.colour, o.colour || o.color, k.col, "creatureColour"),
      face:
        o.face === false || o.face === "none"
          ? null
          : o.face
            ? B.pick(B.PEOPLE.face, o.face === true ? "happy" : o.face, "happy", "face")
            : k.face
              ? "happy"
              : null,
      amount: String(o.amount || 10).slice(0, 4),
      unknown: !!o.unknown,
      becomes: o.becomes || null,
    };
  };
  // how far from the middle hands go when somebody holds it, and how tall it is, at size 100
  B.gripWidth = (n) =>
    n.what === "money"
      ? n.state === "coin"
        ? 86
        : 150
      : n.what === "letter"
        ? 104
        : n.what === "book"
          ? n.state === "open"
            ? 100
            : 70
          : { sun: 98, moon: 98, tree: 40, cup: 74, house: 90 }[n.what] || 80;
  B.gripHeight = (n) =>
    n.what === "letter"
      ? 70
      : n.what === "money" && n.state !== "coin"
        ? 78
        : n.what === "book" && n.state === "open"
          ? 70
          : 95;
  const look = (o, x, y, r) => {
    if (!o.look) return [0.2, 0.1];
    const dx = o.look[0] - x,
      dy = o.look[1] - y,
      l = Math.hypot(dx, dy) || 1,
      m = Math.min(1, l / (r * 1.4));
    return [(dx / l) * m, (dy / l) * m];
  };
  const cheeks = (x, y, g, c, a = 0.7) =>
    B.alpha(a, () => {
      for (const d of [-1, 1]) fill(ell(x + d * g, y, g * 0.22, g * 0.13), c);
    });

  // how hot a thing is right now, 0..1
  const heat = (n) => {
    const a = n.state === "hot" ? 1 : 0;
    return n.stateTo ? B.lerp(a, n.stateTo === "hot" ? 1 : 0, n.u || 0) : a;
  };
  const draw = {
    thermometer: (n, t, o, L) => {
      // stands on (0,100). The red climbs when it's hot
      const h = heat(n),
        j = h * s(t * 31) * 1.6,
        hot = B.CREATURES.colour[n.colour] || "#FF4F5E",
        c = h < 0.5 ? mix("#2FC4D6", "#FFC93C", h * 2) : mix("#FFC93C", hot, h * 2 - 1),
        K = B.tones(c),
        G = { b: "#F3ECFF", s: "#B9A6E8", r: "#FFFFFF" };
      if (h > 0.05) B.screen(() => B.glow(0, 20, 190 + 10 * s(t * 5), "#FF6A3C", 0.5 * h));
      if (o.floor) B.alpha(0.3, () => fill(ell(0, 100, 62, 10), "#1B0B47"));
      at(j, 0, () => {
        const p = new Path2D();
        p.moveTo(-32, -1.9);
        p.lineTo(-31, -112);
        p.arc(0, -112, 31, Math.PI, 0);
        p.lineTo(32, -1.9);
        p.arc(0, 44, 56, -0.96, Math.PI + 0.96);
        p.closePath();
        form(p, G, { s: 13, r: 5 });
        form(
          rrect(-13, -122, 26, 150, 13),
          { b: "#D9CCF5", s: "#B9A6E8", r: "#D9CCF5" },
          { s: 4, r: 0 },
        );
        const top = B.lerp(-22, -108, h) + s(t * 3) * 1.5;
        form(rrect(-13, top, 26, 60 - top, 13), K, { s: 6, r: 3 });
        form(circ(0, 44, 44), K, { s: 14, r: 5 });
        for (let i = 0; i < 5; i++)
          line(
            [
              [17, -106 + i * 22],
              [i % 2 ? 23 : 27, -106 + i * 22],
            ],
            5,
            "#8E6BE8",
          );
        if (n.face) {
          cheeks(0, 58, 27, "#FF9AA8", 0.6);
          B.eyeLid = K.s;
          B.eyes(0, 40, 17, 14, L[0], L[1], t, 6, n.face);
        }
        if (h > 0.3)
          for (const d of [-1, 1])
            for (let i = 0; i < 2; i++) {
              const u = (t * 0.7 + i * 0.5 + (d > 0 ? 0.25 : 0)) % 1;
              B.alpha(s(u * Math.PI) * 0.8 * h, () => {
                const X = d * (58 + i * 16),
                  y = -52 - u * 46,
                  q = new Path2D();
                q.moveTo(X, y);
                q.bezierCurveTo(X + 11, y - 11, X - 11, y - 22, X, y - 33);
                B.stroke(q, 7, "#FFC05E");
              });
            }
      });
    },
    brain: (n, t, o, L) => {
      // it runs the heat: a dial sits in front and the needle swings over
      const h = heat(n),
        K = B.tones(mix(B.CREATURES.colour[n.colour] || "#FF7DA8", "#FF5A3C", h * 0.55)),
        dk = mix(K.b, "#8A1450", 0.45),
        w = s(t * 2.2) * 2;
      if (h > 0.05) B.screen(() => B.glow(0, -10, 230 + 14 * s(t * 5), "#FF7A3C", 0.55 * h));
      form(limb([26, 40], [34, 76], [22, 104], 21, 15), { b: K.s, s: dk, r: K.b }, { s: 7, r: 3 });
      const back = ell(66, 50, 44, 27, -0.25);
      form(back, { b: K.s, s: dk, r: K.b }, { s: 10, r: 4 });
      inside(back, () => {
        for (const q of [44, 58, 70]) curve([30, q - 4], [70, q + 8], [112, q - 16], 4, dk);
      });
      const p = puff(
        [
          [-104, 30, 0.42],
          [-122, -8, 0.42],
          [-104, -50, 0.42],
          [-66, -84 + w, 0.42],
          [-16, -98 + w, 0.42],
          [36, -92 + w, 0.42],
          [82, -66, 0.42],
          [112, -28, 0.42],
          [112, 14, 0.42],
          [78, 44, 0.36],
          [28, 52, 0.36],
          [-28, 58, 0.36],
          [-72, 54, 0.36],
        ],
        0.4,
      );
      form(p, K, { s: 26, r: 7 });
      inside(p, () => {
        for (const q of [
          "M-96 -52C-70 -34 -84 -14 -60 -12",
          "M-52 -100C-56 -70 -24 -74 -30 -52",
          "M6 -112C-2 -84 26 -84 16 -60",
          "M58 -92C40 -72 66 -62 50 -44",
          "M126 -40C96 -46 100 -22 78 -26",
          "M118 22C96 8 88 30 70 18",
          "M-126 22C-104 12 -100 34 -84 26",
        ])
          B.stroke(new Path2D(q), 9, K.s);
      });
      if (n.face) {
        cheeks(-8, 14, 62, "#FF3F62", 0.45);
        B.eyeLid = K.s;
        B.eyes(-8, -16, 31, 26, L[0], L[1], t, 5, n.face);
      }
      if (n.state === "hot" || n.stateTo)
        at(-6, 88, () => {
          // the dial
          form(circ(0, 0, 47), { b: "#FFF6E6", s: "#D9BFE8", r: "#FFFFFF" }, { s: 9, r: 4 });
          const g = ["#35B8E8", "#3BD08A", "#FFC93C", "#FF8F3C", "#FF4F5E"],
            a0 = Math.PI * 0.86,
            st = (Math.PI * 1.28) / 5;
          g.forEach((c, i) => {
            B.g.beginPath();
            B.g.arc(0, 0, 33, a0 + i * st + 0.04, a0 + (i + 1) * st - 0.04);
            B.g.lineWidth = 12;
            B.g.strokeStyle = c;
            B.g.lineCap = "butt";
            B.g.stroke();
          });
          const a = a0 + st * B.lerp(0.7, 4.45, B.back(h)) + s(t * 23) * 0.035 * h;
          line(
            [
              [0, 0],
              [Math.cos(a) * 31, Math.sin(a) * 31],
            ],
            8,
            B.INK,
          );
          fill(circ(0, 0, 9), B.INK);
        });
    },
    // u = state change 0..1
    sun: (n, t, o, L) => {
      const cs = (q) =>
          q === "white"
            ? ["#FFF7E3", "#FFFFFF", "#FFE9B0", "#FF8A2C"]
            : q === "red"
              ? ["#FF5B45", "#FF8A4C", "#FF7A4F", "#B01E5E"]
              : ["#FFD23F", "#FFE47A", "#FFB02E", "#FF8A2C"],
        c0 = cs(n.state),
        c1 = n.stateTo ? cs(n.stateTo) : c0,
        [core, hot, ray, low] = c0.map((q, i) => mix(q, c1[i], n.stateTo ? n.u || 0 : 0));
      B.screen(() => B.glow(0, 0, 330 + 8 * s(t * 2), ray, 0.55));
      for (let i = 3; i > 0; i--)
        B.alpha(0.1, () => fill(circ(0, 0, 100 + i * 34 + 4 * s(t * 1.8 + i)), ray));
      B.g.save();
      B.g.rotate(t * 0.12);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * B.TAU,
          l = (i % 2 ? 142 : 164) + 5 * s(t * 3 + i * 2);
        B.g.save();
        B.g.rotate(a);
        fill(
          blob(
            [
              [108, -15],
              [l, 0],
              [108, 15],
            ],
            0.5,
          ),
          ray,
        );
        B.g.restore();
      }
      B.g.restore();
      form(circ(0, 0, 100), { b: core, s: mix(core, low, 0.5), r: hot }, { s: 20, r: 8 });
      B.alpha(0.6, () => fill(ell(34, -46, 28, 17, 0.6), hot));
      if (n.face) {
        cheeks(0, 24, 62, "#FF6B5E");
        B.eyeLid = mix(core, "#FF8A2C", 0.5);
        B.eyes(0, -6, 34, 24, L[0], L[1], t, 3, n.face);
      }
    },
    moon: (n, t, o, L) => {
      for (let i = 4; i > 0; i--)
        B.alpha(0.07, () => fill(circ(0, 0, 100 + i * 32 + 3 * s(t * 2 + i)), "#FFF0D8"));
      const p = circ(0, 0, 100);
      form(p, { b: "#CFC3F7", s: "#9C8BDD", r: "#FFFBEF" }, { s: 34, r: 7 });
      inside(p, () => {
        for (const [x, y, r] of [
          [-52, -48, 16],
          [30, -74, 10],
          [66, 34, 18],
          [-70, 26, 11],
          [6, 78, 15],
          [74, -30, 8],
        ]) {
          fill(circ(x, y, r), "#8878CC");
          fill(circ(x - r * 0.14, y + r * 0.16, r * 0.84), "#A999E4");
        }
      });
      if (n.face) {
        cheeks(0, 28, 60, "#FF8FB0");
        B.eyeLid = "#9C8BDD";
        B.eyes(0, 0, 34, 24, L[0], L[1], t, 5, n.face);
      }
    },
    tree: (n, t, o, L) => {
      // stands on (0,100)
      const c = B.CREATURES.colour[n.colour] || "#3BD08A",
        tr = "#7A3F6E";
      B.g.translate(0, 100);
      B.g.rotate(0.012 * s(t * 1.4));
      B.alpha(0.3, () => fill(ell(0, 2, 74, 11), "#1B0B47"));
      form(limb([0, 0], [4, -50], [0, -110], 17, 11), tr, { s: 9, r: 3 });
      form(limb([0, -58], [22, -72], [36, -98], 8, 6), tr, { s: 4, r: 2 });
      form(limb([-2, -70], [-18, -82], [-28, -102], 7, 5), tr, { s: 4, r: 2 });
      const cr = puff([
          [-60, -92, 0.4],
          [-92, -134, 0.4],
          [-76, -188, 0.4],
          [-28, -222, 0.4],
          [34, -220, 0.4],
          [80, -184, 0.4],
          [92, -130, 0.4],
          [58, -90, 0.4],
          [0, -80, 0.35],
        ]),
        Tn = B.tones(c);
      form(cr, Tn, { s: 30, r: 7 });
      inside(cr, () => {
        fill(
          puff([
            [-30, -170, 0.4],
            [-6, -204, 0.4],
            [40, -206, 0.4],
            [70, -172, 0.4],
            [50, -144, 0.4],
            [4, -142, 0.4],
          ]),
          Tn.l,
        );
        for (const [x, y] of [
          [-48, -128],
          [18, -116],
          [52, -132],
          [-20, -156],
        ])
          curve([x - 11, y], [x, y + 9], [x + 11, y], 5, Tn.s);
      });
      for (const [x, y] of [
        [-56, -160],
        [8, -128],
        [44, -190],
      ])
        form(circ(x, y, 9), "#FF5D73", { s: 4, r: 3 });
      if (n.face) B.eyes(0, -146, 28, 20, L[0], L[1], t, 7, n.face);
    },
    book: (n, t, o, L) => {
      const c = B.CREATURES.colour[n.colour] || "#FF5D73",
        K = B.tones(c);
      if (n.state === "open") {
        for (const d of [-1, 1]) {
          form(
            poly([
              [0, -52],
              [d * 104, -66],
              [d * 104, 62],
              [0, 76],
            ]),
            K,
            { s: 8, r: 4 },
          );
          const f = 4 * s(t * 2);
          form(
            blob(
              [
                [0, -50],
                [d * 50, -72 + f],
                [d * 95, -60],
                [d * 95, 48],
                [d * 50, 40 + f],
                [0, 62],
              ],
              0.4,
            ),
            { b: "#FFF3DC", s: "#E3C8DC", r: "#FFFFFF" },
            { s: d > 0 ? 3 : 14, r: 2 },
          );
          for (let i = 0; i < 4; i++)
            line(
              [
                [d * 18, -26 + i * 19],
                [d * (74 - (i % 2) * 16), -34 + i * 19],
              ],
              6,
              "#C9A7D6",
            );
        }
        line(
          [
            [0, -50],
            [0, 72],
          ],
          5,
          "#B98AC4",
        );
        return;
      }
      B.g.rotate(-0.06);
      form(
        rrect(-72, -92, 146, 188, 14),
        { b: K.s, s: mix(K.s, "#1A0B3E", 0.3), r: K.s },
        { s: 6, r: 0 },
      );
      form(
        rrect(-60, -86, 138, 172, 8),
        { b: "#FFF3DC", s: "#D9BFDB", r: "#FFFFFF" },
        { s: 10, r: 0 },
      );
      for (let i = 0; i < 4; i++)
        line(
          [
            [72 - i * 0.5, -78 + i * 2],
            [72, 78],
          ],
          1.5,
          "#D9BFDB",
        );
      form(rrect(-76, -96, 142, 184, 14), K, { s: 12, r: 6 });
      fill(rrect(-76, -96, 24, 184, 10), K.s);
      form(rrect(-34, -66, 80, 46, 10), "#FFD257", { s: 5, r: 3 });
      line(
        [
          [-18, -50],
          [30, -50],
        ],
        6,
        "#5B2A7E",
      );
      line(
        [
          [-8, -36],
          [20, -36],
        ],
        6,
        "#5B2A7E",
      );
      fill(
        poly([
          [34, 84],
          [54, 84],
          [54, 128],
          [44, 116],
          [34, 128],
        ]),
        "#1CC9BE",
      );
      if (n.face) {
        cheeks(6, 38, 40, "#FFB0B8");
        B.eyes(6, 18, 24, 18, L[0], L[1], t, 6, n.face);
      } else B.spark(6, 30, 26, "#FFD257");
    },
    letter: (n, t, o, L) => {
      // an envelope with a seal. open = the page is sticking out
      const c = B.CREATURES.colour[n.colour] || "#FF4F5E",
        pg = { b: "#FFF6E4", s: "#E3C8DC", r: "#FFFFFF" },
        K = B.tones(c);
      if (!o.stiff) B.g.rotate(-0.05 + 0.02 * s(t * 2));
      if (n.state === "open") {
        form(
          poly([
            [-106, -20],
            [0, -104],
            [106, -20],
          ]),
          { b: "#E3C8DC", s: "#C9A7D6", r: "#FFF6E4" },
          { s: 8, r: 3 },
        );
        form(rrect(-86, -124, 172, 150, 8), pg, { s: 8, r: 3 });
        for (let i = 0; i < 4; i++)
          line(
            [
              [-64, -98 + i * 22],
              [i === 3 ? 10 : 64, -98 + i * 22],
            ],
            6,
            "#C9A7D6",
          );
      }
      const b0 = rrect(-108, -72, 216, 146, 14);
      form(b0, pg, { s: 14, r: 5 });
      inside(b0, () => {
        line(
          [
            [-108, 78],
            [-14, 2],
          ],
          6,
          "#D9BFDB",
        );
        line(
          [
            [108, 78],
            [14, 2],
          ],
          6,
          "#D9BFDB",
        );
        if (n.state !== "open") {
          form(
            poly([
              [-114, -80],
              [114, -80],
              [8, 22],
              [-8, 22],
            ]),
            { b: "#FFEBD0", s: "#E3C8DC", r: "#FFFFFF" },
            { s: 9, r: 0 },
          );
          B.stroke(new Path2D("M-110 -76L-8 20Q0 26 8 20L110 -76"), 6, "#D9BFDB");
        }
      });
      if (n.face) {
        cheeks(0, 40, 44, "#FF8FA0");
        B.eyes(0, 18, 26, 19, L[0], L[1], t, 7, n.face);
        return;
      }
      const w = circ(0, 16, 25);
      form(w, K, { s: 8, r: 4 });
      const h = new Path2D("M0 28C-20 14 -12 2 0 11C12 2 20 14 0 28Z");
      fill(h, mix(K.b, "#FFFFFF", 0.6));
    },
    money: (n, t, o, L) => {
      if (n.state === "coin") {
        const c = circ(0, 0, 90);
        form(circ(5, 7, 90), { b: "#D9862A", s: "#A85A2A", r: "#D9862A" }, { s: 6, r: 0 });
        form(c, { b: "#FFC93C", s: "#F09A2E", r: "#FFF3B0" }, { s: 18, r: 7 });
        B.stroke(circ(0, 0, 68), 8, "#E8942E");
        B.rupee(0, 0, 1.0, "#A8522A", 13);
        return;
      }
      // a note: gently waving sheet. plain = the same sheet with nothing printed on it
      const w = 158,
        h = 78,
        wv = o.stiff ? 0 : 7,
        ed = (y0, u) => y0 + wv * s(u * 5 + t * 2.4),
        N = 14,
        sheet = (m, dy = 0) => {
          const p = new Path2D();
          for (let i = 0; i <= N; i++) {
            const u = i / N,
              x = -w + m + (2 * w - 2 * m) * u;
            i ? p.lineTo(x, ed(-h + m + dy, u)) : p.moveTo(x, ed(-h + m + dy, u));
          }
          for (let i = N; i >= 0; i--) {
            const u = i / N;
            p.lineTo(-w + m + (2 * w - 2 * m) * u, ed(h - m + dy, u));
          }
          p.closePath();
          return p;
        };
      const c = B.CREATURES.colour[n.colour] || "#FF8F45",
        p0 = n.state === "plain" ? 1 : 0,
        plain =
          o.plain !== undefined
            ? o.plain
            : n.stateTo
              ? B.lerp(p0, n.stateTo === "plain" ? 1 : 0, n.u)
              : p0,
        pb = "#FFF3DC",
        body = mix(mix(c, "#FFE3B8", 0.42), pb, plain),
        dk = mix(c, "#8A2C4C", 0.5);
      form(
        sheet(0),
        { b: body, s: mix(body, "#A2499C", 0.34), r: mix(body, "#FFFFFF", 0.75) },
        { s: 11, r: 5 },
      );
      if (plain > 0)
        B.alpha(plain, () => {
          inside(sheet(0), () => {
            for (let i = 0; i < 4; i++)
              line(
                [
                  [-118, ed(-40 + i * 26, 0.15)],
                  [i === 3 ? 20 : 112, ed(-40 + i * 26, 0.75)],
                ],
                5,
                "#E8D2DC",
              );
          });
        });
      if (plain < 1)
        B.alpha(1 - plain, () =>
          inside(sheet(0), () => {
            B.stroke(sheet(13), 5, dk);
            fill(circ(0, ed(0, 0.5), 54), mix(c, "#FFF0CC", 0.72));
            B.stroke(circ(0, ed(0, 0.5), 54), 5, dk);
            for (let i = 0; i < 16; i++) {
              const a = (i / 16) * B.TAU + t * 0.15;
              line(
                [
                  [Math.cos(a) * 44, ed(0, 0.5) + Math.sin(a) * 44],
                  [Math.cos(a) * 49, ed(0, 0.5) + Math.sin(a) * 49],
                ],
                4,
                dk,
              );
            }
            if (!n.face) {
              B.rupee(-17, ed(0, 0.5), 0.46, dk, 13);
              B.num(n.amount, 7, ed(-1, 0.5), 33, dk);
            }
            for (const d of [-1, 1]) {
              const u = d < 0 ? 0.13 : 0.87;
              for (let j = 0; j < 3; j++)
                fill(
                  blob([
                    [d * 118, ed(-14 - j * 1, u)],
                    [d * (118 + 15 - j * 3), ed(-2, u)],
                    [d * 118, ed(12 + j, u)],
                    [d * (118 - 15 + j * 3), ed(-2, u)],
                  ]),
                  j % 2 ? mix(c, "#FFF0CC", 0.75) : dk,
                );
              B.num(n.amount, d * 118 - 6, ed(d < 0 ? 44 : -46, u), 22, dk);
              for (let j = 0; j < 4; j++)
                curve(
                  [d * 74, ed(-46 + j * 30, u)],
                  [d * 86, ed(-38 + j * 30, u)],
                  [d * 78, ed(-28 + j * 30, u)],
                  4,
                  mix(c, dk, 0.4),
                );
            }
          }),
        );
      if (n.face) {
        const y = ed(0, 0.5);
        cheeks(0, y + 18, 40, "#FF6B5E");
        B.eyes(0, y - 8, 22, 17, L[0], L[1], t, 9, n.face);
      }
    },
    cup: (n, t, o, L) => {
      const c = B.CREATURES.colour[n.colour] || "#FF8F45",
        K = B.tones(c);
      for (let i = 0; i < 3; i++) {
        const u = (t * 0.35 + i / 3) % 1;
        B.alpha(0.5 * s(u * Math.PI), () => {
          const X = -26 + i * 26,
            y = -92 - u * 86;
          const p = new Path2D();
          p.moveTo(X, y);
          p.bezierCurveTo(X + 20, y - 16, X - 20, y - 32, X, y - 48);
          B.stroke(p, 9, "#FFF3F9");
        });
      }
      B.stroke(ell(76, 6, 34, 40), 21, K.s);
      B.stroke(ell(75, 4, 34, 40), 12, K.b);
      const p = new Path2D();
      p.moveTo(-82, -74);
      p.lineTo(-68, 66);
      p.quadraticCurveTo(-64, 92, -36, 92);
      p.lineTo(36, 92);
      p.quadraticCurveTo(64, 92, 68, 66);
      p.lineTo(82, -74);
      p.closePath();
      form(p, K, { s: 22, r: 7 });
      form(
        ell(0, -74, 82, 20),
        { b: mix(K.b, "#FFFFFF", 0.45), s: mix(K.b, "#FFFFFF", 0.45), r: K.r },
        { s: 0, r: 3 },
      );
      fill(ell(0, -72, 69, 14), "#6A2A3E");
      fill(ell(10, -70, 48, 8), "#94453F");
      if (n.face) {
        cheeks(0, 30, 44, "#FF4F6A");
        B.eyeLid = K.s;
        B.eyes(0, 6, 28, 20, L[0], L[1], t, 8, n.face);
      }
    },
    house: (n, t, o, L) => {
      // stands on (0,100)
      const c = B.CREATURES.colour[n.colour] || "#FF7DA8",
        K = B.tones(c),
        rf = B.tones("#6A3CC0"),
        lit = o.night === false ? "#8DE8F2" : "#FFD257";
      B.alpha(0.3, () => fill(ell(0, 102, 128, 13), "#1B0B47"));
      form(rrect(38, -112, 28, 62, 4), rf, { s: 8, r: 3 });
      for (let i = 0; i < 3; i++) {
        const u = (t * 0.22 + i / 3) % 1;
        B.alpha(0.5 * (1 - u), () =>
          fill(circ(54 + s(u * 5) * 12, -124 - u * 90, 9 + u * 17), "#E9DAFF"),
        );
      }
      form(rrect(-94, -30, 188, 132, 8), K, { s: 26, r: 5 });
      form(
        poly([
          [-120, -20],
          [-14, -112],
          [14, -112],
          [120, -20],
        ]),
        rf,
        { s: 14, r: 7 },
      );
      inside(
        poly([
          [-120, -20],
          [-14, -112],
          [14, -112],
          [120, -20],
        ]),
        () => {
          for (let r = 0; r < 4; r++)
            for (let i = -6; i < 7; i++)
              B.arc(i * 24 + (r % 2) * 12, -92 + r * 23, 12, 0, Math.PI, 3, rf.s);
        },
      );
      form(rrect(-20, 30, 44, 72, 20), "#5B2A7E", { s: 7, r: 3 });
      fill(circ(14, 70, 4), "#FFD257");
      for (const x of [-72, 42]) {
        form(
          rrect(x, 0, 36, 40, 8),
          { b: lit, s: mix(lit, "#FF8F45", 0.4), r: "#FFF6D0" },
          { s: 6, r: 3 },
        );
        line(
          [
            [x + 18, 2],
            [x + 18, 38],
          ],
          4,
          K.s,
        );
        line(
          [
            [x + 2, 20],
            [x + 34, 20],
          ],
          4,
          K.s,
        );
        fill(rrect(x - 5, 40, 46, 9, 4), mix(K.b, "#FFFFFF", 0.35));
      }
      if (n.face) {
        B.eyes(0, -58, 24, 17, L[0], L[1], t, 4, n.face);
      }
    },
  };
  // (x,y) = middle, r = size (100 = full size). Trees and houses stand on y + r.
  B.drawThing = (n, x, y, r, t, o = {}) => {
    if (B.seen) B.mark(x - r, y - r, x + r, y + r, 99);
    if (B.seen) B.mark(x - r, y - r, x + r, y + r, 99);
    if (B.seen) B.mark(x - r, y - r, x + r, y + r, 99);
    if (B.seen) B.mark(x - r, y - r, x + r, y + r, 99);
    if (B.seen) B.mark(x - r, y - r, x + r, y + r, 99);
    if (B.seen) B.mark(x - r, y - r, x + r, y + r);
    if (B.seen) B.mark(x - r, y - r, x + r, y + r);
    if (B.seen) B.mark(x - r, y - r, x + r, y + r);
    if (B.seen) B.mark(x - r, y - r, x + r, y + r);
    if (B.seen) B.mark(x - r, y - r, x + r, y + r);
    const L = look(o, x, y, r);
    if (n.unknown || o.unknown) {
      // the thing the teller left out: a dark shape with ??? on it
      at(
        x,
        y,
        () => {
          const bob = 1 + 0.02 * s(t * 3);
          B.g.scale(bob, bob);
          B.screen(() => B.glow(0, 0, 210, "#8E6BE8", 0.4));
          const p = puff(
            [...Array(9)].map((_, i) => {
              const a = (i / 9) * B.TAU;
              return [Math.cos(a) * 98, Math.sin(a) * 98];
            }),
            0.34,
          );
          form(p, { b: "#2A1458", s: "#1A0B3E", r: "#8E6BE8" }, { s: 16, r: 6 });
          B.qmark(0, 6, 1, t, 0);
        },
        r / 100,
      );
      return;
    }
    if (def[n.what].pic) {
      at(
        x,
        y,
        () => {
          if (!def[n.what].small) {
            B.alpha(0.3, () => fill(ell(0, 100, 84, 12), "#1B0B47"));
          } else if (!o.stiff) B.g.rotate(0.05 * s(t * 1.7));
          B.drawPic(def[n.what].pic);
          if (n.face) B.eyes(0, 0, 26, 20, L[0], L[1], t, 3, n.face);
        },
        r / 100,
        (r / 100) * (1 + 0.012 * s(t * 2.3)),
        o.rot || 0,
      );
      return;
    }
    at(x, y, () => draw[n.what](n, t, o, L), r / 100, r / 100, o.rot || 0);
  };
})(typeof window !== "undefined" ? window : globalThis);
