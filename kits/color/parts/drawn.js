// drawn.js: lets a film bring its own pictures. The same file works in both kits, loaded right after pictures.js.
// A film may have "drawn": { "wooden boat": "<path .../><circle .../>" }. Those names then work anywhere a thing's name works,
// and they win over the sticker with the same name.
// Drawings are only shapes, never code. checkDrawing() rebuilds each one from scratch, so nothing else can get through.
(function (root) {
  const B = (root.B = root.B || {});
  const num = (v) => (v === undefined || v === "" || !isFinite(v) ? null : +v),
    r1 = (v) => Math.round(v * 10) / 10;
  const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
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
  // what came back from the model -> { ok, fix: [what to tell it], pic }
  B.checkDrawing = (text) => {
    const fix = [],
      bad = (s) => {
        if (!fix.includes(s)) fix.push(s);
      },
      no = () => ({ ok: false, fix: fix.slice(0, 6), pic: null });
    let s = String(text && typeof text === "object" ? text.b || text.svg || "" : text || "");
    if (s.length > 20000) {
      bad("too long. Use at most 60 shapes");
      return no();
    }
    const in1 = s.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
    if (in1) s = in1[1];
    s = s.replace(/<!--[\s\S]*?-->/g, "");
    const out = [],
      stack = [{}],
      cols = new Set();
    let X0 = 1e9,
      Y0 = 1e9,
      X1 = -1e9,
      Y1 = -1e9,
      first = null;
    for (const [, end, tag0, at] of s.matchAll(
      /<(\/?)([a-z]+)((?:\s+[\w:-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*\/?>/gi,
    )) {
      const tag = tag0.toLowerCase(),
        self = !end;
      if (tag === "g") {
        if (end) {
          if (stack.length > 1) stack.pop();
        } else stack.push({ ...stack[stack.length - 1] });
      }
      if (end) continue;
      const a = {};
      for (const m of at.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g))
        a[m[1].toLowerCase()] = (m[2] ?? m[3]).trim();
      if (a.transform) bad('no "transform". Write the final coordinates in the shapes');
      if (a.style || a.class) bad('no "style" or "class". Use fill="#hex"');
      const up = stack[stack.length - 1];
      for (const k of ["fill", "stroke", "stroke-width", "opacity"])
        if (a[k] === undefined && up[k] !== undefined) a[k] = up[k];
      if (tag === "g") {
        for (const k of ["fill", "stroke", "stroke-width", "opacity"])
          if (a[k] !== undefined) up[k] = a[k];
        continue;
      }
      let el = null,
        box = null;
      const n = (k) => num(a[k]);
      if (tag === "path") {
        const w = a.d && walk(a.d);
        if (!w) {
          bad('one path is broken. Check its "d"');
          continue;
        }
        box = w;
        el = `<path d="${a.d.replace(/\s+/g, " ")}"`;
      } else if (tag === "circle" || tag === "ellipse") {
        const cx = n("cx") ?? 0,
          cy = n("cy") ?? 0,
          rx = n("rx") ?? n("r"),
          ry = n("ry") ?? n("r") ?? rx;
        if (!(rx > 0) || !(ry > 0)) {
          bad(`one ${tag} has no size`);
          continue;
        }
        box = [
          [cx - rx, cy - ry],
          [cx + rx, cy + ry],
        ];
        el = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"`;
      } else if (tag === "rect") {
        const x = n("x") ?? 0,
          y = n("y") ?? 0,
          w = n("width"),
          h = n("height");
        if (!(w > 0) || !(h > 0)) {
          bad("one rect has no size");
          continue;
        }
        const r = Math.min(n("rx") ?? n("ry") ?? 0, w / 2, h / 2);
        box = [
          [x, y],
          [x + w, y + h],
        ];
        el =
          r > 0
            ? `<path d="M${r1(x + r)} ${y}H${r1(x + w - r)}A${r} ${r} 0 0 1 ${x + w} ${r1(y + r)}V${r1(y + h - r)}A${r} ${r} 0 0 1 ${r1(x + w - r)} ${y + h}H${r1(x + r)}A${r} ${r} 0 0 1 ${x} ${r1(y + h - r)}V${r1(y + r)}A${r} ${r} 0 0 1 ${r1(x + r)} ${y}Z"`
            : `<path d="M${x} ${y}H${x + w}V${y + h}H${x}Z"`;
      } else if (tag === "polygon" || tag === "polyline") {
        const p = (a.points || "").match(/[-+]?(?:\d*\.\d+|\d+\.?)/g) || [];
        if (p.length < 4 || p.length % 2) {
          bad(`one ${tag} is broken`);
          continue;
        }
        box = [];
        for (let i = 0; i < p.length; i += 2) box.push([+p[i], +p[i + 1]]);
        el = `<path d="M${box.map((q) => q.join(" ")).join("L")}${tag === "polygon" ? "Z" : ""}"`;
      } else if (tag === "line") {
        const p = ["x1", "y1", "x2", "y2"].map((k) => n(k) ?? 0);
        box = [
          [p[0], p[1]],
          [p[2], p[3]],
        ];
        a.fill = "none";
        el = `<path d="M${p[0]} ${p[1]}L${p[2]} ${p[3]}"`;
      } else {
        bad(
          tag === "text"
            ? "no words or letters in the drawing"
            : `<${tag}> isn't allowed. Only path, circle, ellipse, rect, polygon and line`,
        );
        continue;
      }
      let f = a.fill === undefined ? "#222222" : a.fill,
        st = a.stroke && a.stroke !== "none" ? a.stroke : null;
      for (const c of [f, st])
        if (c && c !== "none" && !HEX.test(c)) {
          bad(`"${String(c).slice(0, 30)}" isn't a colour we can use. Only #hex, no gradients`);
          f = "#777777";
          st = null;
        }
      if (f === "none" && !st) continue;
      if (f !== "none") cols.add(f.toLowerCase());
      if (st) cols.add(st.toLowerCase());
      const sw = st ? Math.max(0.1, n("stroke-width") ?? 1) : 0,
        op = Math.max(0, Math.min(1, n("opacity") ?? n("fill-opacity") ?? 1));
      let x0 = 1e9,
        y0 = 1e9,
        x1 = -1e9,
        y1 = -1e9;
      for (const [x, y] of box) {
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
      }
      const e = sw / 2;
      X0 = Math.min(X0, x0 - e);
      Y0 = Math.min(Y0, y0 - e);
      X1 = Math.max(X1, x1 + e);
      Y1 = Math.max(Y1, y1 + e);
      if (!first) first = { box: [x0, y0, x1, y1], full: tag === "rect" };
      out.push(
        `${el} fill="${f}"${f !== "none" && a["fill-rule"] === "evenodd" ? ' fill-rule="evenodd"' : ""}${st ? ` stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"` : ""}${op < 1 ? ` opacity="${op}"` : ""}/>`,
      );
    }
    if (!out.length) {
      bad("there are no shapes in it. Send only SVG shapes");
      return no();
    }
    if (out.length < 6) bad(`only ${out.length} shapes, too plain. Use 12 to 40`);
    if (out.length > 90) bad(`${out.length} shapes is too many. Use 12 to 40`);
    if (cols.size < 3) bad("use more colours: light, middle and dark for every material");
    const w = X1 - X0,
      h = Y1 - Y0;
    if (
      first.full &&
      first.box[2] - first.box[0] > w * 0.97 &&
      first.box[3] - first.box[1] > h * 0.97 &&
      out.length > 3
    )
      bad("no background. Draw only the thing itself");
    if (fix.length) return no();
    const side = Math.max(w, h) * 1.06;
    return {
      ok: true,
      fix: [],
      pic: {
        b: out.join(""),
        box: [r1(X0 + w / 2 - side / 2), r1(Y0 + h / 2 - side / 2), r1(side)],
        low: r1(Y1),
      },
    };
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
