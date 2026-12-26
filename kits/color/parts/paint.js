// paint.js: the only file that touches colour and canvas basics.
// Everything else asks it to: fill a shape, draw a line, write text.
(function (root) {
  const B = (root.B = root.B || {});
  const TAU = Math.PI * 2;
  B.W = 1920;
  B.H = 1080;
  B.TAU = TAU;
  B.g = null; // current 2d context
  B.newCanvas = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  };

  // ---- small maths
  const cl = (B.cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)));
  B.lerp = (a, b, t) => a + (b - a) * t;
  B.pr = (t, a, b) => cl((t - a) / (b - a));
  B.out = (x) => 1 - Math.pow(1 - cl(x), 3);
  B.io = (x) => {
    x = cl(x);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };
  B.sm = (x) => {
    x = cl(x);
    return x * x * (3 - 2 * x);
  };
  B.back = (x) => {
    x = cl(x);
    const c = 1.7;
    return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
  };
  B.hash = (a, b = 0) => {
    const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  B.seed = (s) => {
    let v = (Math.abs(s | 0) % 2147483646) + 1;
    return () => (v = (v * 16807) % 2147483647) / 2147483647;
  };

  // ---- colour
  const memo = new Map();
  const hex = (c) => {
    let v = memo.get(c);
    if (!v) {
      const s =
        c.length === 4
          ? c
              .slice(1)
              .split("")
              .map((x) => x + x)
              .join("")
          : c.slice(1, 7);
      v = [0, 2, 4].map((i) => parseInt(s.substr(i, 2), 16));
      memo.set(c, v);
    }
    return v;
  };
  const mm = new Map();
  B.mix = (a, b, t) => {
    const k = a + b + t.toFixed(3);
    let r = mm.get(k);
    if (!r) {
      const x = hex(a),
        y = hex(b);
      r =
        "#" +
        x
          .map((v, i) =>
            Math.round(v + (y[i] - v) * t)
              .toString(16)
              .padStart(2, "0"),
          )
          .join("");
      if (mm.size > 9000) mm.clear();
      mm.set(k, r);
    }
    return r;
  };
  B.rgba = (c, a) => {
    const x = hex(c);
    return `rgba(${x[0]},${x[1]},${x[2]},${a})`;
  };
  B.INK = "#2A1458";

  // ---- light. One light for the whole picture; places set it.
  // x,y = direction the light comes FROM on screen. rim = colour of the lit edge. shade = what shadows lean towards.
  B.light = { x: 0.75, y: -0.66, rim: "#FFE7B8", shade: "#3A1A86", k: 0.42, amb: null, ak: 0 };
  B.setLight = (o) => {
    B.light = Object.assign(
      { x: 0.75, y: -0.66, rim: "#FFE7B8", shade: "#3A1A86", k: 0.42, amb: null, ak: 0 },
      o,
    );
  };
  // ambient tint so a person in a night place looks like they're standing in it
  B.amb = (c) => (B.light.ak ? B.mix(c, B.light.amb, B.light.ak) : c);
  // yellows and oranges go warm in the shade, never muddy
  B.tones = (c) => {
    c = B.amb(c);
    const [r, g, b] = hex(c),
      warm = r > 195 && g > 95 && b < 150 && r - b > 70;
    return {
      b: c,
      s: warm
        ? B.mix(B.mix(c, "#D63A52", 0.4), B.light.shade, 0.1)
        : B.mix(c, B.light.shade, B.light.k),
      r: B.mix(c, B.light.rim, 0.72),
      l: B.mix(c, B.light.rim, 0.3),
    };
  };

  // ---- shapes (all Path2D, so they can be filled, clipped and shifted)
  const P = () => new Path2D();
  B.circ = (x, y, r) => {
    const p = P();
    p.arc(x, y, Math.max(0, r), 0, TAU);
    return p;
  };
  B.ell = (x, y, a, b, r = 0) => {
    const p = P();
    p.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, TAU);
    return p;
  };
  B.rrect = (x, y, w, h, r) => {
    const p = P();
    p.roundRect(x, y, w, h, r);
    return p;
  };
  B.poly = (pts) => {
    const p = P();
    pts.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])));
    p.closePath();
    return p;
  };
  // smooth closed curve through points
  B.blob = (pts, k = 1) => {
    const p = P(),
      n = pts.length;
    p.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n; i++) {
      const a = pts[(i + n - 1) % n],
        b = pts[i],
        c = pts[(i + 1) % n],
        d = pts[(i + 2) % n],
        q = k / 6;
      p.bezierCurveTo(
        b[0] + (c[0] - a[0]) * q,
        b[1] + (c[1] - a[1]) * q,
        c[0] - (d[0] - b[0]) * q,
        c[1] - (d[1] - b[1]) * q,
        c[0],
        c[1],
      );
    }
    p.closePath();
    return p;
  };
  // cloud edge: round bumps bulging out between points (clockwise on screen). third value of a point = its own bulge
  B.puff = (pts, bulge = 0.5) => {
    const p = P(),
      n = pts.length;
    p.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n; i++) {
      const a = pts[i],
        b = pts[(i + 1) % n],
        q = a[2] === undefined ? bulge : a[2];
      if (!q) {
        p.lineTo(b[0], b[1]);
        continue;
      }
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        nx = dy * q,
        ny = -dx * q;
      p.bezierCurveTo(
        a[0] + nx * 1.33 + dx * 0.06,
        a[1] + ny * 1.33 + dy * 0.06,
        b[0] + nx * 1.33 - dx * 0.06,
        b[1] + ny * 1.33 - dy * 0.06,
        b[0],
        b[1],
      );
    }
    p.closePath();
    return p;
  };
  // a limb: bend from a to b through c, thick at one end, thin at the other
  B.limb = (a, c, b, w0, w1) => {
    const L = [],
      R = [],
      n = 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        u = 1 - t,
        x = u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
        y = u * u * a[1] + 2 * u * t * c[1] + t * t * b[1];
      let dx = 2 * u * (c[0] - a[0]) + 2 * t * (b[0] - c[0]),
        dy = 2 * u * (c[1] - a[1]) + 2 * t * (b[1] - c[1]);
      const l = Math.hypot(dx, dy) || 1,
        w = w0 + (w1 - w0) * t;
      dx /= l;
      dy /= l;
      L.push([x - dy * w, y + dx * w]);
      R.push([x + dy * w, y - dx * w]);
      if (i === n) L.e = Math.atan2(dy, dx);
      if (!i) L.s = Math.atan2(dy, dx);
    }
    const p = P();
    p.arc(a[0], a[1], w0, L.s + Math.PI / 2, L.s + Math.PI * 1.5);
    R.forEach((q) => p.lineTo(q[0], q[1]));
    p.arc(b[0], b[1], w1, L.e - Math.PI / 2, L.e + Math.PI / 2);
    L.reverse().forEach((q) => p.lineTo(q[0], q[1]));
    p.closePath();
    return p;
  };
  B.bez = (a, c, b, t) => {
    const u = 1 - t;
    return [
      u * u * a[0] + 2 * u * t * c[0] + t * t * b[0],
      u * u * a[1] + 2 * u * t * c[1] + t * t * b[1],
    ];
  };
  // a hill line filled down to the bottom
  B.ground = (f, x0 = -400, x1 = 2320, y1 = 1700, st = 24) => {
    const p = P();
    p.moveTo(x0, y1);
    for (let x = x0; x <= x1; x += st) p.lineTo(x, f(x));
    p.lineTo(x1, y1);
    p.closePath();
    return p;
  };

  // ---- 1. fill a shape
  B.fill = (p, c) => {
    B.g.fillStyle = c;
    B.g.fill(p);
  };
  // fill with light: shadow on the side away from the light, bright edge on the side facing it
  // o: s = shadow width, r = bright edge width, sc/rc = own colours
  B.form = (p, c, o = {}) => {
    const g = B.g,
      T = typeof c === "string" ? B.tones(c) : c,
      s = o.s === undefined ? 14 : o.s,
      r = o.r === undefined ? 5 : o.r;
    let [lx, ly] = B.lightHere();
    g.save();
    if (r) {
      g.fillStyle = o.rc || T.r;
      g.fill(p);
      g.clip(p);
      g.translate(-lx * r, -ly * r);
      g.fillStyle = s ? o.sc || T.s : T.b;
      g.fill(p);
      if (s) {
        g.clip(p);
        g.translate(lx * (r + s), ly * (r + s));
        g.fillStyle = T.b;
        g.fill(p);
      }
    } else if (s) {
      g.fillStyle = o.sc || T.s;
      g.fill(p);
      g.clip(p);
      g.translate(lx * s, ly * s);
      g.fillStyle = T.b;
      g.fill(p);
    } else {
      g.fillStyle = T.b;
      g.fill(p);
    }
    g.restore();
  };
  // light direction in the current (rotated / flipped) drawing space
  B.lightHere = () => {
    const m = B.g.getTransform(),
      d = m.a * m.d - m.b * m.c || 1,
      L = B.light;
    const x = (m.d * L.x - m.c * L.y) / d,
      y = (-m.b * L.x + m.a * L.y) / d,
      l = Math.hypot(x, y) || 1;
    return [x / l, y / l];
  };
  B.inside = (p, fn) => {
    const g = B.g;
    g.save();
    g.clip(p);
    fn();
    g.restore();
  };
  B.at = (x, y, fn, sx = 1, sy = sx, r = 0) => {
    const g = B.g;
    g.save();
    g.translate(x, y);
    if (r) g.rotate(r);
    if (sx !== 1 || sy !== 1) g.scale(sx, sy);
    fn();
    g.restore();
  };
  B.alpha = (a, fn) => {
    const g = B.g,
      o = g.globalAlpha;
    g.globalAlpha = o * cl(a);
    fn();
    g.globalAlpha = o;
  };
  B.screen = (fn) => {
    const g = B.g;
    g.save();
    g.globalCompositeOperation = "screen";
    fn();
    g.restore();
  };
  const glows = new Map(); // each colour of glow is painted once, then stamped at any size
  B.glow = (x, y, r, c, a = 0.6) => {
    let k = glows.get(c);
    if (!k) {
      k = B.newCanvas(256, 256);
      const h = k.getContext("2d"),
        q = h.createRadialGradient(128, 128, 0, 128, 128, 128);
      q.addColorStop(0, B.rgba(c, 1));
      q.addColorStop(0.45, B.rgba(c, 0.35));
      q.addColorStop(1, B.rgba(c, 0));
      h.fillStyle = q;
      h.fillRect(0, 0, 256, 256);
      if (glows.size > 80) glows.clear();
      glows.set(c, k);
    }
    const g = B.g,
      o = g.globalAlpha;
    g.globalAlpha = o * cl(a);
    g.drawImage(k, x - r, y - r, 2 * r, 2 * r);
    g.globalAlpha = o;
  };
  B.skyFill = (stops) => {
    const g = B.g,
      q = g.createLinearGradient(0, 0, 0, 1080);
    stops.forEach((s) => q.addColorStop(s[0], s[1]));
    g.fillStyle = q;
    g.fillRect(-1200, -1200, 4400, 3500);
  };

  // ---- 2. draw a line
  B.line = (pts, w, c, cap = "round") => {
    const g = B.g;
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.lineWidth = w;
    g.strokeStyle = c;
    g.lineCap = cap;
    g.lineJoin = "round";
    g.stroke();
  };
  B.stroke = (p, w, c, cap = "round") => {
    const g = B.g;
    g.lineWidth = w;
    g.strokeStyle = c;
    g.lineCap = cap;
    g.lineJoin = "round";
    g.stroke(p);
  };
  B.arc = (x, y, r, a, b, w, c) => {
    const g = B.g;
    g.beginPath();
    g.arc(x, y, r, a, b);
    g.lineWidth = w;
    g.strokeStyle = c;
    g.lineCap = "round";
    g.stroke();
  };
  B.curve = (a, c, b, w, col) => {
    const g = B.g;
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.quadraticCurveTo(c[0], c[1], b[0], b[1]);
    g.lineWidth = w;
    g.strokeStyle = col;
    g.lineCap = "round";
    g.stroke();
  };
  B.spark = (x, y, r, c) => {
    const p = P();
    p.moveTo(x, y - r);
    p.quadraticCurveTo(x, y, x + r, y);
    p.quadraticCurveTo(x, y, x, y + r);
    p.quadraticCurveTo(x, y, x - r, y);
    p.quadraticCurveTo(x, y, x, y - r);
    B.fill(p, c);
  };

  // ---- 3. write text
  B.FONT =
    '"Baloo 2","Fredoka","Plot Words","Nunito","Arial Rounded MT Bold","Trebuchet MS","Segoe UI",sans-serif';
  B.text = (s, x, y, size, c, al = "center", wt = 700) => {
    const g = B.g;
    g.font = `${wt} ${size}px ${B.FONT}`;
    g.textAlign = al;
    g.textBaseline = "alphabetic";
    g.fillStyle = c;
    g.fillText(s, x, y);
  };
  B.textW = (s, size, wt = 700) => {
    B.g.font = `${wt} ${size}px ${B.FONT}`;
    return B.g.measureText(s).width;
  };

  // ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
  B.seen = null;
  B.mark = (x0, y0, x1, y1) => {
    if (!B.seen) return;
    const m = B.g.getTransform(),
      k = B.seen.k,
      q = [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ].map((p) => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]);
    B.seen.push([
      Math.min(...q.map((p) => p[0])),
      Math.min(...q.map((p) => p[1])),
      Math.max(...q.map((p) => p[0])),
      Math.max(...q.map((p) => p[1])),
    ]);
  };

  // ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
  B.seen = null;
  B.mark = (x0, y0, x1, y1) => {
    if (!B.seen) return;
    const m = B.g.getTransform(),
      k = B.seen.k,
      q = [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ].map((p) => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]);
    B.seen.push([
      Math.min(...q.map((p) => p[0])),
      Math.min(...q.map((p) => p[1])),
      Math.max(...q.map((p) => p[0])),
      Math.max(...q.map((p) => p[1])),
    ]);
  };

  // ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
  B.seen = null;
  B.mark = (x0, y0, x1, y1) => {
    if (!B.seen) return;
    const m = B.g.getTransform(),
      k = B.seen.k,
      q = [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ].map((p) => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]);
    B.seen.push([
      Math.min(...q.map((p) => p[0])),
      Math.min(...q.map((p) => p[1])),
      Math.max(...q.map((p) => p[0])),
      Math.max(...q.map((p) => p[1])),
    ]);
  };

  // ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
  B.seen = null;
  B.mark = (x0, y0, x1, y1) => {
    if (!B.seen) return;
    const m = B.g.getTransform(),
      k = B.seen.k,
      q = [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ].map((p) => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]);
    B.seen.push([
      Math.min(...q.map((p) => p[0])),
      Math.min(...q.map((p) => p[1])),
      Math.max(...q.map((p) => p[0])),
      Math.max(...q.map((p) => p[1])),
    ]);
  };

  // ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
  B.seen = null;
  B.mark = (x0, y0, x1, y1) => {
    if (!B.seen) return;
    const m = B.g.getTransform(),
      k = B.seen.k,
      q = [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ].map((p) => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]);
    B.seen.push([
      Math.min(...q.map((p) => p[0])),
      Math.min(...q.map((p) => p[1])),
      Math.max(...q.map((p) => p[0])),
      Math.max(...q.map((p) => p[1])),
    ]);
  };

  // ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
  B.seen = null;
  B.mark = (x0, y0, x1, y1, big = 1) => {
    if (!B.seen) return;
    const m = B.g.getTransform(),
      k = B.seen.k,
      q = [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ].map((p) => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]);
    B.seen.push([
      Math.min(...q.map((p) => p[0])),
      Math.min(...q.map((p) => p[1])),
      Math.max(...q.map((p) => p[0])),
      Math.max(...q.map((p) => p[1])),
      (big * Math.abs(m.d)) / k,
    ]);
  }; // the last number: how near they are

  // ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
  B.seen = null;
  B.mark = (x0, y0, x1, y1, big = 1) => {
    if (!B.seen) return;
    const m = B.g.getTransform(),
      k = B.seen.k,
      q = [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ].map((p) => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]);
    B.seen.push([
      Math.min(...q.map((p) => p[0])),
      Math.min(...q.map((p) => p[1])),
      Math.max(...q.map((p) => p[0])),
      Math.max(...q.map((p) => p[1])),
      (big * Math.abs(m.d)) / k,
    ]);
  }; // the last number: how near they are

  // ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
  B.seen = null;
  B.mark = (x0, y0, x1, y1, big = 1) => {
    if (!B.seen) return;
    const m = B.g.getTransform(),
      k = B.seen.k,
      q = [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ].map((p) => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]);
    B.seen.push([
      Math.min(...q.map((p) => p[0])),
      Math.min(...q.map((p) => p[1])),
      Math.max(...q.map((p) => p[0])),
      Math.max(...q.map((p) => p[1])),
      (big * Math.abs(m.d)) / k,
    ]);
  }; // the last number: how near they are

  // ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
  B.seen = null;
  B.mark = (x0, y0, x1, y1, big = 1) => {
    if (!B.seen) return;
    const m = B.g.getTransform(),
      k = B.seen.k,
      q = [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ].map((p) => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]);
    B.seen.push([
      Math.min(...q.map((p) => p[0])),
      Math.min(...q.map((p) => p[1])),
      Math.max(...q.map((p) => p[0])),
      Math.max(...q.map((p) => p[1])),
      (big * Math.abs(m.d)) / k,
    ]);
  }; // the last number: how near they are

  // ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
  B.seen = null;
  B.mark = (x0, y0, x1, y1, big = 1) => {
    if (!B.seen) return;
    const m = B.g.getTransform(),
      k = B.seen.k,
      q = [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ].map((p) => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]);
    B.seen.push([
      Math.min(...q.map((p) => p[0])),
      Math.min(...q.map((p) => p[1])),
      Math.max(...q.map((p) => p[0])),
      Math.max(...q.map((p) => p[1])),
      (big * Math.abs(m.d)) / k,
    ]);
  }; // the last number: how near they are

  // ---- keeping pictures so a laptop doesn't redraw what hasn't changed
  const kept = new Map();
  // a still strip of scenery: drawn once, then stamped along the layer. key null = colours are changing, so draw it live
  B.tile = (key, v, step, y0, h, fn) => {
    const a = Math.floor(v[0] / step),
      b = Math.floor(v[1] / step),
      Q = 1.25;
    if (!key) {
      for (let i = a; i <= b; i++) B.at(i * step, 0, () => fn(i));
      return;
    }
    let c = kept.get(key);
    if (!c) {
      if (kept.size > 60) kept.clear();
      c = B.newCanvas(Math.ceil((step + 40) * Q), Math.ceil(h * Q));
      const g = B.g;
      B.g = c.getContext("2d");
      B.g.setTransform(Q, 0, 0, Q, 20 * Q, -y0 * Q);
      fn(0);
      B.g = g;
      kept.set(key, c);
    }
    for (let i = a - 1; i <= b; i++) B.g.drawImage(c, i * step - 20, y0, step + 40, h);
  };
  // somebody at the back of a crowd: redrawn about 14 times a second, not 60
  B.sprite = (key, t, x0, y0, w, h, fn, age = 0.07) => {
    if (B.seen) {
      fn();
      return;
    }
    if (B.seen) {
      fn();
      return;
    }
    if (B.seen) {
      fn();
      return;
    }
    if (B.seen) {
      fn();
      return;
    }
    if (B.seen) {
      fn();
      return;
    }
    if (B.seen) {
      fn();
      return;
    }
    if (B.seen) {
      fn();
      return;
    }
    if (B.seen) {
      fn();
      return;
    }
    if (B.seen) {
      fn();
      return;
    }
    if (B.seen) {
      fn();
      return;
    }
    let k = kept.get(key);
    const Q = B.quality || 1;
    if (
      !k ||
      t < k.t ||
      k.q !== Q ||
      k.x !== x0 ||
      t - k.t > 0.4 ||
      (t - k.t > age && B.left > 0)
    ) {
      B.left--;
      if (!k || k.c.width !== Math.ceil(w * Q) || k.c.height !== Math.ceil(h * Q)) {
        if (kept.size > 90) kept.clear();
        k = { c: B.newCanvas(Math.ceil(w * Q), Math.ceil(h * Q)) };
        kept.set(key, k);
      }
      k.t = t;
      k.q = Q;
      k.x = x0;
      const g = B.g;
      B.g = k.c.getContext("2d");
      B.g.setTransform(1, 0, 0, 1, 0, 0);
      B.g.clearRect(0, 0, k.c.width, k.c.height);
      B.g.setTransform(Q, 0, 0, Q, -x0 * Q, -y0 * Q);
      fn();
      B.g = g;
    }
    B.g.drawImage(k.c, x0, y0, w, h);
  };
  B.left = 4; // how many of these may be redrawn in one frame. The rest wait their turn
  B.forget = () => kept.clear();

  // ---- choosing: any wrong or missing option lands on something sensible
  B.notes = [];
  B.pick = (table, name, def, kind) => {
    if (name === undefined || name === null || name === "") return def;
    const c = B.closest(table, name, kind);
    if (c && c.how !== "near") return c.key;
    const got = c ? c.key : def;
    const m = `${kind || "option"} "${name}" isn't in the box, used "${got}"`;
    if (!B.notes.includes(m)) B.notes.push(m);
    return got;
  };
  // the nearest option to a word. how: 'exact', 'word' (another word for the same thing) or 'near' (looks or sounds like it). null = nothing close.
  // The checker and the films both ask this, so they always agree.
  B.closest = (table, name, kind) => {
    const has = (q) => Object.prototype.hasOwnProperty.call(table, q),
      al = B.alias[kind] || {},
      word = (q) =>
        has(q) ? q : Object.prototype.hasOwnProperty.call(al, q) && has(al[q]) ? al[q] : null;
    const k = String(name)
      .toLowerCase()
      .trim()
      .replace(/[\s-]+/g, "_");
    if (has(k)) return { key: k, how: "exact" };
    if (word(k)) return { key: word(k), how: "word" };
    const near = Object.keys(table).find(
      (q) => k.length > 2 && (q.startsWith(k) || k.startsWith(q) || k.split("_").includes(q)),
    );
    if (near) return { key: near, how: "near" };
    const bits = k
      .split("_")
      .filter((q) => q.length > 2)
      .reverse();
    for (const b of bits) {
      const w = word(b) || word(b.replace(/s$/, ""));
      if (w) return { key: w, how: "near" };
    }
    let best = null,
      bd = Math.max(1, Math.floor(k.length / 3)) + 1;
    for (const q of [...Object.keys(table), ...Object.keys(al).filter((q) => has(al[q]))]) {
      if (Math.abs(q.length - k.length) >= bd) continue;
      const d = steps(k, q);
      if (d < bd) {
        bd = d;
        best = q;
      }
    }
    return best && k.length > 2 ? { key: word(best), how: "near" } : null;
  };
  // how many letters you'd have to change, or swap with their neighbour, to turn one word into the other
  const steps = (a, b) => {
    let p = [...Array(b.length + 1).keys()],
      pp = p;
    for (let i = 1; i <= a.length; i++) {
      const c = [i];
      for (let j = 1; j <= b.length; j++) {
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
          c[j] = Math.min(c[j], pp[j - 2] + 1);
      }
      pp = p;
      p = c;
    }
    return p[b.length];
  };
  B.alias = {};
})(typeof window !== "undefined" ? window : globalThis);
