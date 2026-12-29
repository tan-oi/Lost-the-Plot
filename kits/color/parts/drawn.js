// drawn.js: lets a film bring its own pictures. The same file works in both kits, loaded right after pictures.js.
// A film may have "drawn": { "wooden boat": "<path .../><circle .../>" }. Those names then work anywhere a thing's name works,
// and they win over the sticker with the same name.
// Drawings are only shapes, never code. checkDrawing() rebuilds each one from scratch, so nothing else can get through.
(function (root) {
  const B = (root.B = root.B || {});
  const num = (v) => (v === undefined || v === "" || !isFinite(v) ? null : +v),
    r1 = (v) => Math.round(v * 10) / 10;
  // walks a path, so we know it's a real one and how big it is
  const NEED = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
  const walk = (d) => {
    const out = [],
      seg = d.match(/[a-z][^a-z]*/gi) || [];
    let x = 0,
      y = 0,
      sx = 0,
      sy = 0;
    if (!/^\s*m/i.test(d) || /[^\d\s,.\-+eMmLlHhVvCcSsQqTtAaZz]/.test(d)) return null;
    for (const s of seg) {
      const c = s[0],
        k = c.toLowerCase(),
        rel = c === k,
        n = NEED[k],
        raw = s.slice(1);
      if (n === undefined) return null;
      let v;
      if (k === "a") {
        v = [];
        const re = /\s*,?\s*([-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?)/iy;
        const fl = /\s*,?\s*([01])/y;
        let p = 0,
          i = 0;
        while (p < raw.length && raw.slice(p).trim()) {
          const e = i % 7 === 3 || i % 7 === 4 ? fl : re;
          e.lastIndex = p;
          const m = e.exec(raw);
          if (!m) return null;
          v.push(+m[1]);
          p = e.lastIndex;
          i++;
        }
      } else v = (raw.match(/[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/gi) || []).map(Number);
      if (k === "z") {
        x = sx;
        y = sy;
        continue;
      }
      if (!v.length || v.length % n) return null;
      for (let i = 0; i < v.length; i += n) {
        const a = v.slice(i, i + n);
        if (k === "h") x = rel ? x + a[0] : a[0];
        else if (k === "v") y = rel ? y + a[0] : a[0];
        else {
          const p = k === "a" ? a.slice(5) : a;
          for (let j = 0; j < p.length; j += 2)
            out.push([rel ? x + p[j] : p[j], rel ? y + p[j + 1] : p[j + 1]]);
          [x, y] = out[out.length - 1];
          if (k === "m" && !i) {
            sx = x;
            sy = y;
          }
        }
        out.push([x, y]);
      }
    }
    return out.length > 1 ? out : null;
  };
  // Every colour becomes [plain #hex, how solid it is]: "tan", "rgb(1, 2, 3)", "#11223344". Null: we can't read it, like a gradient.
  // prettier-ignore
  const NAMES = Object.fromEntries("alicebluef0f8ff antiquewhitefaebd7 aqua00ffff aquamarine7fffd4 azuref0ffff beigef5f5dc bisqueffe4c4 black000000 blanchedalmondffebcd blue0000ff blueviolet8a2be2 browna52a2a burlywooddeb887 cadetblue5f9ea0 chartreuse7fff00 chocolated2691e coralff7f50 cornflowerblue6495ed cornsilkfff8dc crimsondc143c cyan00ffff darkblue00008b darkcyan008b8b darkgoldenrodb8860b darkgraya9a9a9 darkgreen006400 darkgreya9a9a9 darkkhakibdb76b darkmagenta8b008b darkolivegreen556b2f darkorangeff8c00 darkorchid9932cc darkred8b0000 darksalmone9967a darkseagreen8fbc8f darkslateblue483d8b darkslategray2f4f4f darkslategrey2f4f4f darkturquoise00ced1 darkviolet9400d3 deeppinkff1493 deepskyblue00bfff dimgray696969 dimgrey696969 dodgerblue1e90ff firebrickb22222 floralwhitefffaf0 forestgreen228b22 fuchsiaff00ff gainsborodcdcdc ghostwhitef8f8ff goldffd700 goldenroddaa520 gray808080 green008000 greenyellowadff2f grey808080 honeydewf0fff0 hotpinkff69b4 indianredcd5c5c indigo4b0082 ivoryfffff0 khakif0e68c lavendere6e6fa lavenderblushfff0f5 lawngreen7cfc00 lemonchiffonfffacd lightblueadd8e6 lightcoralf08080 lightcyane0ffff lightgoldenrodyellowfafad2 lightgrayd3d3d3 lightgreen90ee90 lightgreyd3d3d3 lightpinkffb6c1 lightsalmonffa07a lightseagreen20b2aa lightskyblue87cefa lightslategray778899 lightslategrey778899 lightsteelblueb0c4de lightyellowffffe0 lime00ff00 limegreen32cd32 linenfaf0e6 magentaff00ff maroon800000 mediumaquamarine66cdaa mediumblue0000cd mediumorchidba55d3 mediumpurple9370db mediumseagreen3cb371 mediumslateblue7b68ee mediumspringgreen00fa9a mediumturquoise48d1cc mediumvioletredc71585 midnightblue191970 mintcreamf5fffa mistyroseffe4e1 moccasinffe4b5 navajowhiteffdead navy000080 oldlacefdf5e6 olive808000 olivedrab6b8e23 orangeffa500 orangeredff4500 orchidda70d6 palegoldenrodeee8aa palegreen98fb98 paleturquoiseafeeee palevioletreddb7093 papayawhipffefd5 peachpuffffdab9 perucd853f pinkffc0cb plumdda0dd powderblueb0e0e6 purple800080 rebeccapurple663399 redff0000 rosybrownbc8f8f royalblue4169e1 saddlebrown8b4513 salmonfa8072 sandybrownf4a460 seagreen2e8b57 seashellfff5ee siennaa0522d silverc0c0c0 skyblue87ceeb slateblue6a5acd slategray708090 slategrey708090 snowfffafa springgreen00ff7f steelblue4682b4 tand2b48c teal008080 thistled8bfd8 tomatoff6347 turquoise40e0d0 violetee82ee wheatf5deb3 whiteffffff whitesmokef5f5f5 yellowffff00 yellowgreen9acd32".split(" ").map((q) => [q.slice(0, -6), "#" + q.slice(-6)]));
  const CLEAR = ["none", 1];
  const colour = (text) => {
    const c = text.toLowerCase().trim();
    if (c === "none" || c === "transparent") return CLEAR;
    if (Object.hasOwn(NAMES, c)) return [NAMES[c], 1];
    let m = c.match(/^#([0-9a-f]{3})([0-9a-f])?$/);
    if (m) return ["#" + m[1], m[2] ? parseInt(m[2], 16) / 15 : 1];
    m = c.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/);
    if (m) return ["#" + m[1], m[2] ? parseInt(m[2], 16) / 255 : 1];
    m = c.match(/^rgba?\(([\d.%\s,/]+)\)$/);
    const p = m ? m[1].split(/[\s,/]+/).filter(Boolean) : [];
    const part = (q, full) =>
      Math.max(0, Math.min(full, q.endsWith("%") ? (parseFloat(q) / 100) * full : parseFloat(q)));
    if (p.length < 3 || p.length > 4 || p.some((q) => isNaN(part(q, 1)))) return null;
    const rgb = p.slice(0, 3).map((q) => Math.round(part(q, 255)));
    return [
      "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join(""),
      p[3] ? part(p[3], 1) : 1,
    ];
  };

  // One tag -> its corners and the start of a new, clean tag. A text instead: what is wrong with it.
  const SHAPES = {
    path: (a) => {
      const box = a.d && walk(a.d);
      return box ? { box, el: `<path d="${a.d.replace(/\s+/g, " ")}"` } : 'its "d" is broken';
    },
    ellipse: (a, n) => {
      const cx = n("cx") ?? 0,
        cy = n("cy") ?? 0,
        rx = n("rx") ?? n("r"),
        ry = n("ry") ?? n("r") ?? rx;
      if (!(rx > 0) || !(ry > 0)) return "it has no size";
      const box = [
        [cx - rx, cy - ry],
        [cx + rx, cy + ry],
      ];
      return { box, el: `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"` };
    },
    rect: (a, n) => {
      const x = n("x") ?? 0,
        y = n("y") ?? 0,
        w = n("width"),
        h = n("height");
      if (!(w > 0) || !(h > 0)) return "it has no size";
      const r = Math.max(0, Math.min(n("rx") ?? n("ry") ?? 0, w / 2, h / 2));
      const box = [
        [x, y],
        [x + w, y + h],
      ];
      const el =
        r > 0
          ? `<path d="M${r1(x + r)} ${y}H${r1(x + w - r)}A${r} ${r} 0 0 1 ${x + w} ${r1(y + r)}V${r1(y + h - r)}A${r} ${r} 0 0 1 ${r1(x + w - r)} ${y + h}H${r1(x + r)}A${r} ${r} 0 0 1 ${x} ${r1(y + h - r)}V${r1(y + r)}A${r} ${r} 0 0 1 ${r1(x + r)} ${y}Z"`
          : `<path d="M${x} ${y}H${x + w}V${y + h}H${x}Z"`;
      return { box, el, isPage: w >= 380 && h >= 380 };
    },
    polygon: (a, n, tag) => {
      const p = (a.points || "").match(/[-+]?(?:\d*\.\d+|\d+\.?)/g) || [];
      if (p.length < 4 || p.length % 2) return 'its "points" are broken';
      const box = [];
      for (let i = 0; i < p.length; i += 2) box.push([+p[i], +p[i + 1]]);
      const end = tag === "polygon" ? "Z" : "";
      return { box, el: `<path d="M${box.map((q) => q.join(" ")).join("L")}${end}"` };
    },
    line: (a, n) => {
      const p = ["x1", "y1", "x2", "y2"].map((k) => n(k) ?? 0);
      a.fill = "none";
      const box = [
        [p[0], p[1]],
        [p[2], p[3]],
      ];
      return { box, el: `<path d="M${p[0]} ${p[1]}L${p[2]} ${p[3]}"` };
    },
  };
  SHAPES.circle = SHAPES.ellipse;
  SHAPES.polyline = SHAPES.polygon;

  // Between these tags there is nothing that we can see.
  const UNSEEN =
    /<(title|desc|defs|metadata|style|script|symbol|clipPath|mask|pattern)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
  const TAG = /<(\/?)([a-z]+)((?:\s+[\w:-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*\/?>/gi;
  const PASSED_ON = ["fill", "stroke", "stroke-width", "opacity"]; // from a <g> to the shapes in it

  // What came back from the model -> { ok, fix: [what to tell it], pic }
  // Small mistakes get repaired, and a broken shape is left out. It only says no when there is nothing good to show.
  B.checkDrawing = (text) => {
    const no = (...fix) => ({ ok: false, fix, pic: null });
    let s = String(text && typeof text === "object" ? text.b || text.svg || "" : text || "");
    if (s.length > 60000) return no("too long. Use at most 60 shapes");
    const in1 = s.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
    if (in1) s = in1[1];
    s = s.replace(/<!--[\s\S]*?-->/g, "").replace(UNSEEN, "");

    const out = [],
      broken = [],
      groups = [{}],
      cols = new Set();
    let X0 = 1e9,
      Y0 = 1e9,
      X1 = -1e9,
      Y1 = -1e9;
    for (const [, end, tag0, at] of s.matchAll(TAG)) {
      const tag = tag0.toLowerCase();
      if (end) {
        if (tag === "g" && groups.length > 1) groups.pop();
        continue;
      }
      const a = {};
      for (const m of at.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g))
        a[m[1].toLowerCase()] = (m[2] ?? m[3]).trim();
      for (const [, k, v] of (a.style || "").matchAll(/([\w-]+)\s*:\s*([^;]+)/g))
        a[k.toLowerCase()] = v.trim();
      if (a.transform) return no('no "transform". Write the final coordinates in the shapes');
      if (tag === "text" || tag === "tspan") return no("no words or letters in the drawing");

      const up = groups[groups.length - 1];
      for (const k of PASSED_ON) if (a[k] === undefined && up[k] !== undefined) a[k] = up[k];
      if (tag === "g") groups.push(Object.fromEntries(PASSED_ON.map((k) => [k, a[k]])));
      if (!Object.hasOwn(SHAPES, tag)) continue;

      const n = (k) => num(a[k]);
      const shape = SHAPES[tag](a, n, tag);
      if (typeof shape === "string") {
        broken.push(`one ${tag} is broken: ${shape}`);
        continue;
      }
      // A first rectangle as big as the page is only a background.
      if (shape.isPage && !out.length) continue;
      const fill = colour(a.fill || "#222222"),
        line = colour(a.stroke || "none");
      if (!fill || !line) {
        const wrong = String(fill ? a.stroke : a.fill).slice(0, 30);
        broken.push(`"${wrong}" isn't a colour we can use. Only #hex, no gradients`);
        continue;
      }
      const f = fill[0],
        st = line[0] === "none" ? null : line[0];
      const seen = n("opacity") ?? n("fill-opacity") ?? 1;
      const op = Math.max(0, Math.min(1, seen)) * (f === "none" ? line[1] : fill[1]);
      if ((f === "none" && !st) || op < 0.01) continue;
      if (f !== "none") cols.add(f);
      if (st) cols.add(st);

      const sw = st ? Math.max(0.1, n("stroke-width") ?? 1) : 0;
      for (const [x, y] of shape.box) {
        X0 = Math.min(X0, x - sw / 2);
        Y0 = Math.min(Y0, y - sw / 2);
        X1 = Math.max(X1, x + sw / 2);
        Y1 = Math.max(Y1, y + sw / 2);
      }
      out.push(
        `${shape.el} fill="${f}"${f !== "none" && a["fill-rule"] === "evenodd" ? ' fill-rule="evenodd"' : ""}${st ? ` stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"` : ""}${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`,
      );
    }

    const why = [...new Set(broken)].slice(0, 4);
    if (!out.length) return no(...why, "there are no shapes in it. Send only SVG shapes");
    if (broken.length > out.length) return no(...why, `${broken.length} shapes are broken`);
    if (out.length < 4) return no(...why, `only ${out.length} shapes, too plain. Use 12 to 40`);
    if (cols.size < 2) return no("use more colours: light, middle and dark for every material");
    const w = X1 - X0,
      h = Y1 - Y0,
      side = Math.max(w, h) * 1.06;
    const box = [r1(X0 + w / 2 - side / 2), r1(Y0 + h / 2 - side / 2), r1(side)];
    return { ok: true, fix: [], pic: { b: out.join(""), box, low: r1(Y1) } };
  };
  // somebody holds it, or it goes from one person to the other in "two together". Then it has to fit in a hand
  const all = (v) => (v === undefined || v === null ? [] : Array.isArray(v) ? v : [v]),
    nameOf = (v) => (v && typeof v === "object" ? v.what : v);
  const inHand = (film, n) => {
    const people = (s) => all(s.people !== undefined ? s.people : s.person),
      holds = (p) => p && same(nameOf(p.holds), n);
    return (
      Object.values(film.cast || {}).some(holds) ||
      all(film.shots).some(
        (s) =>
          s &&
          (people(s).some(holds) ||
            (/^two[\s_-]together$/i.test(s.shot) &&
              people(s).length === 2 &&
              all(s.things !== undefined ? s.things : s.thing).some((t) => same(nameOf(t), n)))),
      )
    );
  };
  // a film's own drawings, ready to use. Call it before the film is built. Bad ones are left out, so the sticker is used instead
  B.useDrawings = (film) => {
    const done = [];
    for (const [name, v] of Object.entries((film && film.drawn) || {})) {
      const c = B.checkDrawing(v);
      if (!c.ok) continue;
      const big = (v && typeof v === "object" ? v.big !== false : true) && !inHand(film, name);
      if (B.replacePic && B.replacePic(name, { ...c.pic, ...(big ? { g: 1 } : {}) }))
        done.push(name);
    }
    return done;
  };

  // ---- the four steps around it. Plain functions, they run on the server too
  const SAID = new Set([
    "says",
    "say",
    "name",
    "title",
    "forgot",
    "lines",
    "words",
    "mid",
    "still",
    "credit",
    "draw",
    "drawn",
    "cast",
  ]);
  const same = (a, b) => typeof a === "string" && a.toLowerCase().trim() === b.toLowerCase().trim();
  const swap = (v, from, to) =>
    Array.isArray(v)
      ? v.map((q) => swap(q, from, to))
      : v && typeof v === "object"
        ? Object.fromEntries(
            Object.entries(v).map(([k, q]) => [
              k,
              SAID.has(k) && k !== "cast" ? q : swap(q, from, to),
            ]),
          )
        : same(v, from)
          ? to
          : v;
  const uses = (v, n) =>
    Array.isArray(v)
      ? v.some((q) => uses(q, n))
      : v && typeof v === "object"
        ? Object.entries(v).some(([k, q]) => !(SAID.has(k) && k !== "cast") && uses(q, n))
        : same(v, n);
  const isMap = (v) => v && typeof v === "object" && !Array.isArray(v);
  // 1. mistakes in the film's "draw": { "sack of dry fruits": "peanuts" }  (what to draw : the sticker to use if that fails)
  B.checkDraw = (film) => {
    const d = film && film.draw,
      fix = [];
    if (d === undefined) return fix;
    if (!isMap(d)) return ['"draw" should look like { "sack of dry fruits": "peanuts" }'];
    const ks = Object.keys(d);
    if (ks.length > 6) fix.push(`"draw" has ${ks.length} things. Keep the 6 that matter most`);
    for (const k of ks) {
      if (typeof d[k] !== "string" || !d[k].trim())
        fix.push(
          `"draw": "${k}" needs the closest picture we already have, for if the drawing fails`,
        );
      if (!uses(film, k))
        fix.push(`"draw" has "${k}", but no shot uses it. Use exactly the same name in the shot`);
    }
    return fix;
  };
  // 2. the same film with only stickers. Give THIS one to the kit's normal check
  B.withStickers = (film, keep = []) => {
    let f = film;
    for (const [k, v] of Object.entries(isMap(film && film.draw) ? film.draw : {}))
      if (!keep.includes(k) && typeof v === "string") f = swap(f, k, v);
    return f;
  };
  // 3. what the drawing agent has to draw: [{ name, line }], with the words it appears next to
  B.drawList = (film) =>
    Object.keys(isMap(film && film.draw) ? film.draw : {})
      .slice(0, 6)
      .map((name) => {
        const s = (film.shots || film.scenes || []).find((q) => uses(q, name)) || {};
        return {
          name,
          line: (typeof s.says === "string"
            ? s.says
            : Array.isArray(s.say)
              ? s.say.map((q) => q[2]).join(" ")
              : ""
          ).replace(/\*/g, ""),
        };
      });
  // 4. drawings = { name: "<path .../>..." }. Good ones go into the film for good, the rest become their sticker
  B.finishDrawings = (film, drawings) => {
    const drawn = {};
    for (const k of Object.keys(isMap(film.draw) ? film.draw : {})) {
      const c = B.checkDrawing(drawings && drawings[k]);
      if (c.ok) drawn[k] = c.pic.b;
    }
    const { draw, ...out } = B.withStickers(film, Object.keys(drawn));
    return Object.keys(drawn).length ? { ...out, drawn } : out;
  };
})(typeof window !== "undefined" ? window : globalThis);
