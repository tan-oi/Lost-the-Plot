// folk.js: the people. They're the colour kit's own characters, cut out of paper. The colour kit's drawing runs in a box of its own in here.
// The rest of the paper kit doesn't know: it still asks for a body with B.figure and a close-up with B.bust, in its own units and its own poses.
(function (root) {
const B = root.B, BOX = {}; if (!B.figure) return;
(function (window) {
// paint.js: the only file that touches colour and canvas basics.
// Everything else asks it to: fill a shape, draw a line, write text.
(function (root) {
const B = root.B = root.B || {};
const TAU = Math.PI * 2;
B.W = 1920; B.H = 1080; B.TAU = TAU;
B.g = null;                       // current 2d context
B.newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ---- small maths
const cl = B.cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
B.lerp = (a, b, t) => a + (b - a) * t;
B.pr = (t, a, b) => cl((t - a) / (b - a));
B.out = x => 1 - Math.pow(1 - cl(x), 3);
B.io = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
B.sm = x => { x = cl(x); return x * x * (3 - 2 * x); };
B.back = x => { x = cl(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
B.hash = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
B.seed = s => { let v = (Math.abs(s | 0) % 2147483646) + 1; return () => (v = (v * 16807) % 2147483647) / 2147483647; };

// ---- colour
const memo = new Map();
const hex = c => { let v = memo.get(c); if (!v) { const s = c.length === 4 ? c.slice(1).split('').map(x => x + x).join('') : c.slice(1, 7); v = [0, 2, 4].map(i => parseInt(s.substr(i, 2), 16)); memo.set(c, v); } return v; };
const mm = new Map();
B.mix = (a, b, t) => { const k = a + b + t.toFixed(3); let r = mm.get(k); if (!r) { const x = hex(a), y = hex(b); r = '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); if (mm.size > 9000) mm.clear(); mm.set(k, r); } return r; };
B.rgba = (c, a) => { const x = hex(c); return `rgba(${x[0]},${x[1]},${x[2]},${a})`; };
B.INK = '#2A1458';

// ---- light. One light for the whole picture; places set it.
// x,y = direction the light comes FROM on screen. rim = colour of the lit edge. shade = what shadows lean towards.
B.light = { x: .75, y: -.66, rim: '#FFE7B8', shade: '#3A1C14', k: .42, amb: null, ak: 0 };
B.setLight = o => { B.light = Object.assign({ x: .75, y: -.66, rim: '#FFE7B8', shade: '#3A1C14', k: .42, amb: null, ak: 0 }, o); };
// ambient tint so a person in a night place looks like they're standing in it
B.amb = c => B.light.ak ? B.mix(c, B.light.amb, B.light.ak) : c;
// yellows and oranges go warm in the shade, never muddy
B.tones = c => { c = B.amb(c); const [r, g, b] = hex(c), warm = r > 195 && g > 95 && b < 150 && r - b > 70; return { b: c, s: warm ? B.mix(B.mix(c, '#D63A52', .4), B.light.shade, .1) : B.mix(c, B.light.shade, B.light.k), r: B.mix(c, B.light.rim, .72), l: B.mix(c, B.light.rim, .3) }; };

// ---- shapes (all Path2D, so they can be filled, clipped and shifted)
const P = () => new Path2D();
B.circ = (x, y, r) => { const p = P(); p.arc(x, y, Math.max(0, r), 0, TAU); return p; };
B.ell = (x, y, a, b, r = 0) => { const p = P(); p.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, TAU); return p; };
B.rrect = (x, y, w, h, r) => { const p = P(); p.roundRect(x, y, w, h, r); return p; };
B.poly = pts => { const p = P(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; };
// smooth closed curve through points
B.blob = (pts, k = 1) => { const p = P(), n = pts.length; p.moveTo(pts[0][0], pts[0][1]); for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], d = pts[(i + 2) % n], q = k / 6; p.bezierCurveTo(b[0] + (c[0] - a[0]) * q, b[1] + (c[1] - a[1]) * q, c[0] - (d[0] - b[0]) * q, c[1] - (d[1] - b[1]) * q, c[0], c[1]); } p.closePath(); return p; };
// cloud edge: round bumps bulging out between points (clockwise on screen). third value of a point = its own bulge
B.puff = (pts, bulge = .5) => { const p = P(), n = pts.length; p.moveTo(pts[0][0], pts[0][1]); for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], q = a[2] === undefined ? bulge : a[2]; if (!q) { p.lineTo(b[0], b[1]); continue; } const dx = b[0] - a[0], dy = b[1] - a[1], nx = dy * q, ny = -dx * q; p.bezierCurveTo(a[0] + nx * 1.33 + dx * .06, a[1] + ny * 1.33 + dy * .06, b[0] + nx * 1.33 - dx * .06, b[1] + ny * 1.33 - dy * .06, b[0], b[1]); } p.closePath(); return p; };
// a limb: bend from a to b through c, thick at one end, thin at the other
B.limb = (a, c, b, w0, w1) => { const L = [], R = [], n = 16; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, x = u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], y = u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]; let dx = 2 * u * (c[0] - a[0]) + 2 * t * (b[0] - c[0]), dy = 2 * u * (c[1] - a[1]) + 2 * t * (b[1] - c[1]); const l = Math.hypot(dx, dy) || 1, w = w0 + (w1 - w0) * t; dx /= l; dy /= l; L.push([x - dy * w, y + dx * w]); R.push([x + dy * w, y - dx * w]); if (i === n) L.e = Math.atan2(dy, dx); if (!i) L.s = Math.atan2(dy, dx); }
  const p = P(); p.arc(a[0], a[1], w0, L.s + Math.PI / 2, L.s + Math.PI * 1.5); R.forEach(q => p.lineTo(q[0], q[1])); p.arc(b[0], b[1], w1, L.e - Math.PI / 2, L.e + Math.PI / 2); L.reverse().forEach(q => p.lineTo(q[0], q[1])); p.closePath(); return p; };
B.bez = (a, c, b, t) => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; };
// a hill line filled down to the bottom
B.ground = (f, x0 = -400, x1 = 2320, y1 = 1700, st = 24) => { const p = P(); p.moveTo(x0, y1); for (let x = x0; x <= x1; x += st) p.lineTo(x, f(x)); p.lineTo(x1, y1); p.closePath(); return p; };

// ---- 1. fill a shape
B.fill = (p, c) => { B.g.fillStyle = c; B.g.fill(p); };
// fill with light: shadow on the side away from the light, bright edge on the side facing it
// o: s = shadow width, r = bright edge width, sc/rc = own colours
B.form = (p, c, o = {}) => {
  const g = B.g, T = typeof c === 'string' ? B.tones(c) : c, s = o.s === undefined ? 14 : o.s, r = o.r === undefined ? 5 : o.r;
  let [lx, ly] = B.lightHere();
  g.save();
  if (r) { g.fillStyle = o.rc || T.r; g.fill(p); g.clip(p); g.translate(-lx * r, -ly * r); g.fillStyle = s ? (o.sc || T.s) : T.b; g.fill(p); if (s) { g.clip(p); g.translate(lx * (r + s), ly * (r + s)); g.fillStyle = T.b; g.fill(p); } }
  else if (s) { g.fillStyle = o.sc || T.s; g.fill(p); g.clip(p); g.translate(lx * s, ly * s); g.fillStyle = T.b; g.fill(p); }
  else { g.fillStyle = T.b; g.fill(p); }
  g.restore();
};
// light direction in the current (rotated / flipped) drawing space
B.lightHere = () => { const m = B.g.getTransform(), d = m.a * m.d - m.b * m.c || 1, L = B.light; const x = (m.d * L.x - m.c * L.y) / d, y = (-m.b * L.x + m.a * L.y) / d, l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
B.inside = (p, fn) => { const g = B.g; g.save(); g.clip(p); fn(); g.restore(); };
B.at = (x, y, fn, sx = 1, sy = sx, r = 0) => { const g = B.g; g.save(); g.translate(x, y); if (r) g.rotate(r); if (sx !== 1 || sy !== 1) g.scale(sx, sy); fn(); g.restore(); };
B.alpha = (a, fn) => { const g = B.g, o = g.globalAlpha; g.globalAlpha = o * cl(a); fn(); g.globalAlpha = o; };
B.screen = fn => { const g = B.g; g.save(); g.globalCompositeOperation = 'screen'; fn(); g.restore(); };
const glows = new Map(); // each colour of glow is painted once, then stamped at any size
B.glow = (x, y, r, c, a = .6) => { let k = glows.get(c); if (!k) { k = B.newCanvas(256, 256); const h = k.getContext('2d'), q = h.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, B.rgba(c, 1)); q.addColorStop(.45, B.rgba(c, .35)); q.addColorStop(1, B.rgba(c, 0)); h.fillStyle = q; h.fillRect(0, 0, 256, 256); if (glows.size > 80) glows.clear(); glows.set(c, k); } const g = B.g, o = g.globalAlpha; g.globalAlpha = o * cl(a); g.drawImage(k, x - r, y - r, 2 * r, 2 * r); g.globalAlpha = o; };
B.skyFill = stops => { const g = B.g, q = g.createLinearGradient(0, 0, 0, 1080); stops.forEach(s => q.addColorStop(s[0], s[1])); g.fillStyle = q; g.fillRect(-1200, -1200, 4400, 3500); };

// ---- 2. draw a line
B.line = (pts, w, c, cap = 'round') => { const g = B.g; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.lineWidth = w; g.strokeStyle = c; g.lineCap = cap; g.lineJoin = 'round'; g.stroke(); };
B.stroke = (p, w, c, cap = 'round') => { const g = B.g; g.lineWidth = w; g.strokeStyle = c; g.lineCap = cap; g.lineJoin = 'round'; g.stroke(p); };
B.arc = (x, y, r, a, b, w, c) => { const g = B.g; g.beginPath(); g.arc(x, y, r, a, b); g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.stroke(); };
B.curve = (a, c, b, w, col) => { const g = B.g; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(c[0], c[1], b[0], b[1]); g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.stroke(); };
B.spark = (x, y, r, c) => { const p = P(); p.moveTo(x, y - r); p.quadraticCurveTo(x, y, x + r, y); p.quadraticCurveTo(x, y, x, y + r); p.quadraticCurveTo(x, y, x - r, y); p.quadraticCurveTo(x, y, x, y - r); B.fill(p, c); };

// ---- 3. write text
B.FONT = '"Baloo 2","Fredoka","Plot Words","Nunito","Arial Rounded MT Bold","Trebuchet MS","Segoe UI",sans-serif';
B.text = (s, x, y, size, c, al = 'center', wt = 700) => { const g = B.g; g.font = `${wt} ${size}px ${B.FONT}`; g.textAlign = al; g.textBaseline = 'alphabetic'; g.fillStyle = c; g.fillText(s, x, y); };
B.textW = (s, size, wt = 700) => { B.g.font = `${wt} ${size}px ${B.FONT}`; return B.g.measureText(s).width; };

// ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
B.seen = null;
B.mark = (x0, y0, x1, y1) => { if (!B.seen) return; const m = B.g.getTransform(), k = B.seen.k, q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]); B.seen.push([Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1]))]); };

// ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
B.seen = null;
B.mark = (x0, y0, x1, y1) => { if (!B.seen) return; const m = B.g.getTransform(), k = B.seen.k, q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]); B.seen.push([Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1]))]); };

// ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
B.seen = null;
B.mark = (x0, y0, x1, y1) => { if (!B.seen) return; const m = B.g.getTransform(), k = B.seen.k, q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]); B.seen.push([Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1]))]); };

// ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
B.seen = null;
B.mark = (x0, y0, x1, y1) => { if (!B.seen) return; const m = B.g.getTransform(), k = B.seen.k, q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]); B.seen.push([Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1]))]); };

// ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
B.seen = null;
B.mark = (x0, y0, x1, y1) => { if (!B.seen) return; const m = B.g.getTransform(), k = B.seen.k, q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]); B.seen.push([Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1]))]); };

// ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
B.seen = null;
B.mark = (x0, y0, x1, y1, big = 1) => { if (!B.seen) return; const m = B.g.getTransform(), k = B.seen.k, q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]); B.seen.push([Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])), big * Math.abs(m.d) / k]); }; // the last number: how near they are

// ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
B.seen = null;
B.mark = (x0, y0, x1, y1, big = 1) => { if (!B.seen) return; const m = B.g.getTransform(), k = B.seen.k, q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]); B.seen.push([Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])), big * Math.abs(m.d) / k]); }; // the last number: how near they are

// ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
B.seen = null;
B.mark = (x0, y0, x1, y1, big = 1) => { if (!B.seen) return; const m = B.g.getTransform(), k = B.seen.k, q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]); B.seen.push([Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])), big * Math.abs(m.d) / k]); }; // the last number: how near they are

// ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
B.seen = null;
B.mark = (x0, y0, x1, y1, big = 1) => { if (!B.seen) return; const m = B.g.getTransform(), k = B.seen.k, q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]); B.seen.push([Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])), big * Math.abs(m.d) / k]); }; // the last number: how near they are

// ---- where the faces are. While the camera is planning a move, every face says how much room it takes. The rest of the time this does nothing
B.seen = null;
B.mark = (x0, y0, x1, y1, big = 1) => { if (!B.seen) return; const m = B.g.getTransform(), k = B.seen.k, q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(p => [(m.a * p[0] + m.c * p[1] + m.e) / k, (m.b * p[0] + m.d * p[1] + m.f) / k]); B.seen.push([Math.min(...q.map(p => p[0])), Math.min(...q.map(p => p[1])), Math.max(...q.map(p => p[0])), Math.max(...q.map(p => p[1])), big * Math.abs(m.d) / k]); }; // the last number: how near they are

// ---- keeping pictures so a laptop doesn't redraw what hasn't changed
const kept = new Map();
// a still strip of scenery: drawn once, then stamped along the layer. key null = colours are changing, so draw it live
B.tile = (key, v, step, y0, h, fn) => { const a = Math.floor(v[0] / step), b = Math.floor(v[1] / step), Q = 1.25; if (!key) { for (let i = a; i <= b; i++) B.at(i * step, 0, () => fn(i)); return; }
  let c = kept.get(key); if (!c) { if (kept.size > 60) kept.clear(); c = B.newCanvas(Math.ceil((step + 40) * Q), Math.ceil(h * Q)); const g = B.g; B.g = c.getContext('2d'); B.g.setTransform(Q, 0, 0, Q, 20 * Q, -y0 * Q); fn(0); B.g = g; kept.set(key, c); }
  for (let i = a - 1; i <= b; i++) B.g.drawImage(c, i * step - 20, y0, step + 40, h); };
// somebody at the back of a crowd: redrawn about 14 times a second, not 60
B.sprite = (key, t, x0, y0, w, h, fn, age = .07) => { if (B.seen) { fn(); return; } if (B.seen) { fn(); return; } if (B.seen) { fn(); return; } if (B.seen) { fn(); return; } if (B.seen) { fn(); return; } if (B.seen) { fn(); return; } if (B.seen) { fn(); return; } if (B.seen) { fn(); return; } if (B.seen) { fn(); return; } if (B.seen) { fn(); return; } let k = kept.get(key); const Q = B.quality || 1; if (!k || t < k.t || k.q !== Q || k.x !== x0 || t - k.t > .4 || (t - k.t > age && B.left > 0)) { B.left--; if (!k || k.c.width !== Math.ceil(w * Q) || k.c.height !== Math.ceil(h * Q)) { if (kept.size > 90) kept.clear(); k = { c: B.newCanvas(Math.ceil(w * Q), Math.ceil(h * Q)) }; kept.set(key, k); } k.t = t; k.q = Q; k.x = x0; const g = B.g; B.g = k.c.getContext('2d'); B.g.setTransform(1, 0, 0, 1, 0, 0); B.g.clearRect(0, 0, k.c.width, k.c.height); B.g.setTransform(Q, 0, 0, Q, -x0 * Q, -y0 * Q); fn(); B.g = g; } B.g.drawImage(k.c, x0, y0, w, h); };
B.left = 4; // how many of these may be redrawn in one frame. The rest wait their turn
B.forget = () => kept.clear();

// ---- choosing: any wrong or missing option lands on something sensible
B.notes = [];
B.pick = (table, name, def, kind) => {
  if (name === undefined || name === null || name === '') return def;
  const c = B.closest(table, name, kind); if (c && c.how !== 'near') return c.key;
  const got = c ? c.key : def; const m = `${kind || 'option'} "${name}" isn't in the box, used "${got}"`; if (!B.notes.includes(m)) B.notes.push(m);
  return got;
};
// the nearest option to a word. how: 'exact', 'word' (another word for the same thing) or 'near' (looks or sounds like it). null = nothing close.
// The checker and the films both ask this, so they always agree.
B.closest = (table, name, kind) => {
  const has = q => Object.prototype.hasOwnProperty.call(table, q), al = B.alias[kind] || {}, word = q => has(q) ? q : Object.prototype.hasOwnProperty.call(al, q) && has(al[q]) ? al[q] : null;
  const k = String(name).toLowerCase().trim().replace(/[\s-]+/g, '_'); if (has(k)) return { key: k, how: 'exact' }; if (word(k)) return { key: word(k), how: 'word' };
  const near = Object.keys(table).find(q => k.length > 2 && (q.startsWith(k) || k.startsWith(q) || k.split('_').includes(q))); if (near) return { key: near, how: 'near' };
  const bits = k.split('_').filter(q => q.length > 2).reverse(); for (const b of bits) { const w = word(b) || word(b.replace(/s$/, '')); if (w) return { key: w, how: 'near' }; }
  let best = null, bd = Math.max(1, Math.floor(k.length / 3)) + 1; for (const q of [...Object.keys(table), ...Object.keys(al).filter(q => has(al[q]))]) { if (Math.abs(q.length - k.length) >= bd) continue; const d = steps(k, q); if (d < bd) { bd = d; best = q; } }
  return best && k.length > 2 ? { key: word(best), how: 'near' } : null;
};
// how many letters you'd have to change, or swap with their neighbour, to turn one word into the other
const steps = (a, b) => { let p = [...Array(b.length + 1).keys()], pp = p; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1); } pp = p; p = c; } return p[b.length]; };
B.alias = {};
})(typeof window !== 'undefined' ? window : globalThis);

// ---- here every shape is a piece of card laid on the ones before it: flat colour, a shadow on whatever lies under it, printed dots on its far side, and a cut edge that catches the light
{ const B = window.B, F = 9000, dots = new Map(); const blob = B.blob; B.blob = (pts, k = 1) => blob(pts, k * .74); // scissors turn in short steps
  const pat = (g, c, r) => { const k = c + r; let p = dots.get(k); if (!p) { p = B.newCanvas(9, 9); const q = p.getContext('2d'); q.fillStyle = c; for (const [x, y] of [[2.25, 2.25], [6.75, 6.75]]) { q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); } if (dots.size > 300) dots.clear(); dots.set(k, p); } return g.createPattern(p, 'repeat'); };
  const rest = (p, dx, dy) => { const m = new Path2D(); m.rect(-3000, -3000, 6000, 6000); m.addPath(p, { a: 1, b: 0, c: 0, d: 1, e: dx, f: dy }); return m; };
  B.form = (p, c, o = {}) => { const g = B.g, T = typeof c === 'string' ? B.tones(c) : c, s = o.s === undefined ? 14 : o.s, M = g.getTransform(), S = Math.hypot(M.a, M.b) || 1, det = M.a * M.d - M.b * M.c || 1, loc = (x, y) => [(M.d * x - M.c * y) / det, (-M.b * x + M.a * y) / det], h = (s < 5 ? 2.4 : s < 9 ? 4 : 6.5) * S;
    g.save(); g.globalCompositeOperation = 'source-atop'; g.setTransform(M.a, M.b, M.c, M.d, M.e - F, M.f); g.fillStyle = '#000'; for (const [a, d, b] of [[.34, h, h * 1.5], [.4, h * .4, h * .45]]) { g.shadowColor = `rgba(30,12,4,${a})`; g.shadowBlur = b; g.shadowOffsetX = F + d * .62; g.shadowOffsetY = d * .85; g.fill(p); } g.restore();
    g.fillStyle = T.b; g.fill(p); g.save(); g.clip(p);
    if (s >= 5) for (const [k, r] of [[2.3, 1.25], [1.45, 1.95], [.7, 2.75]]) { const [dx, dy] = loc(-.75 * s * k * S, -.6 * s * k * S); g.save(); g.clip(rest(p, dx, dy), 'evenodd'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = .62; g.fillStyle = pat(g, B.mix(T.b, T.s, .85), r); g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); }
    const e = Math.max(1.3, 1.15 * S * (s < 5 ? .7 : 1)), A = loc(e * .7, e), Z = loc(-e * .7, -e); g.globalAlpha = .5; g.fillStyle = '#FFF4DC'; g.fill(rest(p, A[0], A[1]), 'evenodd'); g.globalAlpha = .26; g.fillStyle = '#1a0a04'; g.fill(rest(p, Z[0], Z[1]), 'evenodd'); g.restore(); };
}

// people.js: one body, many options. Big head, small body, eyes that look AT things.
(function (root) {
const B = root.B, { mix, lerp, cl, hash, limb, blob, puff, circ, ell, form, fill, at, inside, line, curve } = B;
const S = B.PEOPLE = {}, pr = B.pr;

S.age = { kid: { body: .74, head: .95, arm: .92 }, teen: { body: .9, head: .97, arm: 1 }, adult: { body: 1, head: 1, arm: 1 }, old: { body: .93, head: 1, arm: 1, stoop: 13 } };
S.build = { regular: { sh: 56, wa: 52, hip: 52, lim: 1 }, thin: { sh: 48, wa: 41, hip: 43, lim: .86 }, broad: { sh: 71, wa: 58, hip: 54, lim: 1.16 }, round: { sh: 61, wa: 77, hip: 68, lim: 1.1 } };
// tall and short people. The same bones, longer or shorter, and no wider for it
S.height = { regular: 1, tall: { body: 1.4, wide: .8, head: .95, arm: .95 }, short: { body: .62, wide: 1.28, head: .96, arm: 1.03 } };
const shapes = new Map(), shape = p => { const h = S.height[p.height]; if (!h || h === 1) return [S.age[p.age], S.build[p.build]]; const k = p.age + p.build + p.height; let v = shapes.get(k); if (!v) { const a = S.age[p.age], b = S.build[p.build], m = p.age === 'kid' ? Math.sqrt(h.body) : h.body; v = [Object.assign({}, a, { body: a.body * m, head: a.head * h.head, arm: a.arm * h.arm }), { sh: b.sh * h.wide, wa: b.wa * h.wide, hip: b.hip * h.wide, lim: b.lim * h.wide }]; shapes.set(k, v); } return v; };
B.frame = p => shape(p)[0];
S.skin = { light: '#FFC79C', tan: '#F2A56B', brown: '#C97B4A', deep: '#9A5638', dark: '#74402F' };
S.hairColour = { black: '#2B1B4D', brown: '#6A3350', ginger: '#E0623C', blonde: '#F7BE4F', grey: '#A79CC9', white: '#EDE6FA', teal: '#18A7A8', pink: '#F0609A' };
S.colour = { teal: '#1CC9BE', red: '#FF5D73', yellow: '#FFC93C', orange: '#FF8F45', purple: '#8E6BE8', blue: '#3F8CFF', green: '#35C98A', pink: '#FF7DA8', white: '#F6EEFF', navy: '#3D2E8C', plum: '#5B2A7E', brown: '#8A4B48' };

// face: brows [inner lift, outer lift, arch], lids 0..1 (top, bottom), mouth name
S.face = {
  happy: { bi: 2, bo: 0, ar: 9, lt: 0, lb: 0, m: 'smile' }, calm: { bi: 0, bo: 0, ar: 7, lt: .16, lb: 0, m: 'soft' },
  delighted: { bi: 9, bo: 7, ar: 11, lt: 0, lb: 0, m: 'open' }, surprised: { bi: 17, bo: 13, ar: 12, lt: -.1, lb: 0, m: 'o' },
  worried: { bi: 13, bo: -6, ar: 3, lt: .1, lb: 0, sl: -.7, m: 'wobble' }, sad: { bi: 12, bo: -9, ar: 2, lt: .24, lb: 0, sl: -1, m: 'frown' },
  angry: { bi: -13, bo: 7, ar: 2, lt: .22, lb: .07, sl: 1.1, m: 'grit' }, thinking: { bi: -4, bo: 3, ar: 8, lt: .14, lb: 0, sl: .15, m: 'side', up: 1 },
  sly: { bi: -6, bo: 6, ar: 6, lt: .27, lb: .07, sl: .75, m: 'smirk' }, asleep: { bi: 0, bo: -3, ar: 6, lt: 1, lb: 0, m: 'soft' }, laughing: { bi: 6, bo: 3, ar: 11, lt: 0, lb: 0, m: 'big', squeeze: 1 }
};

// ---- hair. Each is ONE chunky piece at the front, sometimes one behind the head.
// fr(o) and bk(o) return a shape; x is the head-turn shift.
const H = S.hair = {
  none: {},
  short: { fr: x => puff([[-98, 12, 0], [-104, -34, .22], [-92, -86, .34], [-44, -122, .34], [22, -130, .34], [78, -100, .34], [102, -48, .24], [97, 6, 0], [86, -10, 0], [80 + x * .4, -38, -.12], [40 + x, -46, -.2], [-8 + x, -38, -.2], [-52 + x, -44, -.18], [-78 + x * .4, -34, 0], [-84, 0, 0]]) },
  swoop: { fr: x => blob([[-97, 14], [-108, -40], [-92, -96], [-40, -132], [34, -138], [92, -108], [108, -52], [96, 8], [86, -16], [76 + x * .5, -52], [30 + x, -44], [-26 + x, -34], [-66 + x * .6, -50], [-82, -18]], .95) },
  curly: { fr: x => puff([[-99, 22, .42], [-116, -26, .44], [-104, -78, .46], [-62, -118, .46], [-6, -134, .46], [52, -120, .46], [98, -82, .46], [114, -28, .44], [98, 22, 0], [86, -4, -.3], [70 + x * .6, -40, -.42], [28 + x, -48, -.42], [-14 + x, -44, -.42], [-56 + x * .7, -40, -.36], [-84, -4, 0]]), bk: () => puff([[-104, 40, .4], [-120, -20, .4], [-90, -90, .4], [0, -120, .4], [90, -90, .4], [120, -20, .4], [104, 40, .1]]) },
  afro: { even: 1, bk: () => puff([[-112, 44, .34], [-150, -8, .34], [-150, -76, .34], [-112, -132, .34], [-52, -164, .34], [16, -168, .34], [84, -148, .34], [134, -100, .34], [150, -36, .34], [126, 30, .2], [90, 60, 0], [-86, 60, 0]]), fr: x => puff([[-95, 0, 0], [-104, -50, .1], [-74, -104, .1], [0, -122, .1], [74, -104, .1], [104, -50, .1], [95, 0, 0], [82, -28, -.24], [46 + x, -62, -.24], [0 + x, -68, -.24], [-46 + x, -62, -.24], [-82, -28, 0]]) },
  bob: { bk: () => blob([[-104, 70], [-124, 10], [-112, -70], [-50, -126], [50, -126], [112, -70], [124, 10], [106, 74], [60, 86], [-60, 86]]), fr: x => blob([[-112, 62], [-122, 0], [-104, -76], [-44, -124], [40, -126], [104, -80], [122, 0], [112, 62], [90, 58], [86, 0], [70 + x * .6, -38], [14 + x, -46], [-46 + x, -42], [-82 + x * .2, -8], [-90, 56]], .9) },
  long: { bk: (x, w) => blob([[-106, 60], [-126, 0], [-112, -72], [-50, -126], [50, -126], [112, -72], [126, 0], [120, 90], [134 + w, 176], [92 + w, 196], [30 + w, 178], [-34 + w, 192], [-104 + w, 184], [-130 + w, 158]]), fr: x => blob([[-104, 66], [-119, 0], [-104, -76], [-44, -126], [44, -126], [104, -76], [119, 0], [106, 66], [94, 40], [86, -14], [48 + x, -68], [8 + x, -84], [-34 + x, -64], [-84, -10], [-93, 42]], .9) },
  bun: { bk: (x, w) => puff([[-46 + w * .3, -112, .42], [-50 + w * .3, -152, .42], [-10 + w * .3, -184, .42], [36 + w * .3, -168, .42], [48 + w * .3, -128, .3], [20, -100, 0]]), fr: x => blob([[-97, 14], [-107, -40], [-86, -96], [-36, -124], [36, -124], [86, -96], [107, -40], [97, 14], [86, -16], [60 + x * .6, -60], [6 + x, -74], [-50 + x * .8, -56], [-84, -14]], .95) },
  spiky: { fr: x => blob([[-97, 12], [-112, -28], [-126, -72], [-88, -86], [-84, -136], [-40, -116], [-14, -160], [22, -120], [66, -144], [76, -100], [122, -96], [106, -44], [97, 10], [86, -14], [66 + x * .6, -48], [44 + x, -36], [20 + x, -58], [-8 + x, -36], [-30 + x, -58], [-56 + x, -34], [-82, -16]], .5) },
  bald: { fr: () => null, side: 1 },
  balding: { side: 1, bk: () => puff([[-88, 58, .4], [-112, 28, .42], [-112, -8, .42], [-84, -34, 0], [84, -34, .42], [112, -8, .42], [112, 28, .4], [88, 58, 0]]) }
};
B.alias.hair = { ponytail: 'bun', wavy: 'curly', fringe: 'swoop', straight: 'long', shaved: 'bald', no_hair: 'bald', messy: 'spiky', big: 'afro' };
B.alias.face = { terrified: 'worried', frightened: 'worried', nervous: 'worried', anxious: 'worried', crying: 'sad', unhappy: 'sad', heartbroken: 'sad', furious: 'angry', annoyed: 'angry', joyful: 'delighted', amazed: 'surprised', astonished: 'surprised', puzzled: 'thinking', unsure: 'thinking', dead: 'asleep', bored: 'calm', serious: 'calm', suspicious: 'sly', evil: 'sly', laugh: 'laughing', grin: 'delighted', smile: 'happy', smiling: 'happy', scared: 'worried', afraid: 'worried', shocked: 'surprised', curious: 'thinking', confused: 'thinking', excited: 'delighted', neutral: 'calm', sleepy: 'asleep', sleeping: 'asleep', guilty: 'sly', mad: 'angry', upset: 'sad', proud: 'happy' };
B.alias.age = { child: 'kid', young: 'teen', girl: 'kid', boy: 'kid', elderly: 'old', grandma: 'old', grandpa: 'old', man: 'adult', woman: 'adult', baby: 'kid' };
B.alias.build = { fat: 'round', big: 'broad', strong: 'broad', slim: 'thin', skinny: 'thin', normal: 'regular', average: 'regular', medium: 'regular', chubby: 'round', small: 'thin' };
B.alias.skin = { fair: 'light', pale: 'light', white: 'light', wheat: 'tan', olive: 'tan', medium: 'brown', black: 'dark' };
B.alias.doing = { dance: 'cheer', danse: 'cheer', jump: 'cheer', celebrate: 'cheer', chase: 'run', escape: 'run', sleep: 'sit', kneel: 'sit', eat: 'hold', drink: 'hold', cry: 'stand', speak: 'talk', tell: 'talk', shout: 'talk', travel: 'walk', wander: 'walk', carry: 'hold', show: 'hold', tremble: 'shiver', shivering: 'shiver', cold: 'shiver', freezing: 'shiver', shaking: 'shiver', ill: 'shiver', sick: 'shiver', waving: 'wave', pointing: 'point', walking: 'walk', running: 'run', standing: 'stand', thinking: 'think', cheering: 'cheer', holding: 'hold', giving: 'give', paying: 'give', taking: 'take', sitting: 'sit', shrugging: 'shrug', looking_up: 'look_up', looking: 'look_up', listening: 'stand', talking: 'talk', explaining: 'talk', reading: 'read', idle: 'stand', nothing: 'stand', showing: 'hold', jumping: 'cheer', dancing: 'cheer' };

Object.assign(B.alias.doing, { sleep: 'lie_down', sleeping: 'lie_down', lie: 'lie_down', lying: 'lie_down', lying_down: 'lie_down', lay: 'lie_down', rest: 'lie_down', dead: 'lie_down', faint: 'fall', trip: 'fall', slip: 'fall', tumble: 'fall', collapse: 'fall', falling: 'fall', fall_down: 'fall', crying: 'cry', weep: 'cry', weeping: 'cry', sob: 'cry', fighting: 'fight', punch: 'fight', box: 'fight', wrestle: 'fight', battle: 'fight', argue: 'fight', hugging: 'hug', embrace: 'hug', cuddle: 'hug', swimming: 'swim', dive: 'swim', climbing: 'climb', riding: 'ride', cycle: 'ride', cycling: 'ride', bike: 'ride', gallop: 'ride' });

// ---- what they're doing. Hands are where the hands go, from the shoulders' midpoint. f = feet [x, lift].
// face: where a hand touches the face, from the middle of the head, so it fits every age. touch = how much it does, 0 to 1.
// duck: how far the head sinks between the shoulders. stretch: how much longer the arms may get, like in a cartoon.
const s = Math.sin, TURN = Math.PI * 4; // a new picture comes every 1/4 second, so a hand is on the other side each time
const D = S.doing = {
  stand: t => ({ L: [-71, 116 + s(t * 2)], R: [71, 116 + s(t * 2)] }),
  // walk and run are drawn from the side, see stride() below
  walk: () => ({ L: [-60, 108], R: [60, 108], gait: 'walk' }),
  run: () => ({ L: [-60, 90], R: [60, 90], gait: 'run' }),
  // the arm is up and the elbow stays put. Only the forearm swings
  wave: t => { const q = t * TURN; return { L: [-71, 116], R: [150, -30], raise: 1, swing: .5 + .24 * Math.cos(q), wR: .2 * Math.cos(q - .5), tilt: .03, open: 1, late: 1 }; },
  point: t => ({ L: [-71, 116], R: [156 + 4 * s(t * 3), 2 + 3 * s(t * 3)], point: 1, late: 1 }),
  think: t => ({ L: [44, 92], R: [30, -6 + 2 * s(t * 2)], face: { R: [30, 107 + 2 * s(t * 2)] }, touch: 1, elbowAt: [26, 72], eR: 1, front: 1, tilt: .07 }),
  cheer: t => ({ L: [-134 + 9 * s(t * 9), -112 + 5 * s(t * 9 + 1)], R: [134 - 9 * s(t * 9 + .7), -112 + 5 * s(t * 9 + 1.7)], stretch: .42, up: 10, bob: Math.abs(s(t * 5)) * 26, open: 1, late: 1, f: [[-32, 0], [32, 0]] }),
  hold: t => ({ L: [2, 66 + 2 * s(t * 2)], R: [70, 62 + 2 * s(t * 2)], front: 1, grip: [38, 50 + 2 * s(t * 2)] }),
  give: t => ({ L: [-70, 100], R: [136 + 5 * s(t * 2.4), 26], grip: [112 + 5 * s(t * 2.4), 22], one: 1, lean: .05 }),
  take: t => ({ L: [96, 52], R: [132, 34 + 3 * s(t * 2.6)], open: 1, lean: .07, front: 1, grip: [132, 14] }),
  shrug: t => { const u = .5 + .5 * s(t * 2.2); return { L: [-112, 48 - 12 * u], R: [112, 48 - 12 * u], open: 1, up: 9 * u, tilt: .06 }; },
  look_up: t => ({ L: [-71, 116], R: [71, 116], nod: -.6 }),
  talk: t => ({ L: [-104 + 6 * s(t * 3.1), 66 + 9 * s(t * 2.7)], R: [112 + 8 * s(t * 3.7), 40 + 14 * s(t * 2.9 + 1)], open: 1, talk: 1, eR: 1 }),
  read: t => ({ L: [-22, 56], R: [82, 56], front: 1, grip: [30, 58], nod: .45, read: 1 }),
  shiver: t => { const j = s(t * 41) * 2.6, q = s(t * 37 + 1) * 2.2; return { L: [46 + j, 52 + q], R: [-34 + j, 74 - q], front: 1, lean: .014 * s(t * 43), up: 7 + q, bob: q * .6 }; },
  sit: t => ({ L: [22, 92 + s(t * 2)], R: [92, 88 + s(t * 2)], sit: 1, front: 1 }),
  // both fists rub the eyes, then come down for a moment and we see the wet face. t goes from 0 to 1.5 and back
  cry: t => { const q = t * TURN, down = B.sm(pr(t, .8, 1.2)), sob = .5 + .5 * Math.cos(q); return { L: [-30, 58 - 3 * sob], R: [34, 54 - 3 * sob], face: { L: [-42 + 6 * Math.cos(q), 32 + 5 * Math.cos(q + .6)], R: [46 - 6 * Math.cos(q + .5), 32 + 5 * Math.cos(q + 1.1)] }, touch: 1 - down, duck: 13 + 5 * sob, late: 1, cry: 1, nod: .35, up: 12 + 9 * sob, bob: -3 * sob, tilt: .03 * Math.cos(t * 2), lean: .02 }; },
  // fight and hug take two. On their own they shadow-box, or hold themselves. See B.pairUp
  fight: t => { const a = B.sm(pr(t % 1.5, .1, .24)) - B.sm(pr(t % 1.5, .3, .55)), b = B.sm(pr(t % 1.5, .78, .94)) - B.sm(pr(t % 1.5, 1.02, 1.3)); return { L: [32 + 96 * a, 20 - 26 * a], R: [66 + 72 * b, 10 - 12 * b], front: 1, f: [[-46, 0], [44, 0]], lean: .06 + .05 * (a + b), bob: Math.abs(s(t * 6.3)) * 7 }; },
  hug: t => ({ L: [50, 58 + s(t * 2) * 2], R: [-38, 74 + s(t * 2) * 2], front: 1, tilt: .06 * s(t * 1.4) }),
  // these are drawn from the side, with the whole body free to turn. See RIG
  fall: () => ({ L: [-60, 108], R: [60, 108], rig: 1 }), lie_down: () => ({ L: [-60, 108], R: [60, 108], rig: 1 }), swim: () => ({ L: [-60, 108], R: [60, 108], rig: 1 }), climb: () => ({ L: [-60, 108], R: [60, 108], rig: 1 }), ride: () => ({ L: [-60, 108], R: [60, 108], rig: 1 })
};

S.defaults = { age: 'adult', build: 'regular', skin: 'tan', hair: 'short', hairColour: 'black', face: 'happy', doing: 'stand', top: 'teal', bottom: 'navy', extra: null };
S.extra = { glasses: 1, moustache: 1, beard: 1 };
// what they've got on. One for the body and one for the head. A jumper is what everybody wears unless the list says
S.wears = { jumper: 'body', dress: 'body', coat: 'body', suit: 'body', uniform: 'body', hoodie: 'body', hat: 'head', baseball_cap: 'head', crown: 'head' };
B.alias.wears = { sweater: 'jumper', shirt: 'jumper', tshirt: 'jumper', t_shirt: 'jumper', top: 'jumper', gown: 'dress', frock: 'dress', skirt: 'dress', saree: 'dress', sari: 'dress', jacket: 'coat', raincoat: 'coat', cloak: 'coat', cape: 'coat', robe: 'coat', lab_coat: 'coat', overcoat: 'coat', tuxedo: 'suit', tux: 'suit', tie: 'suit', blazer: 'suit', police: 'uniform', soldier: 'uniform', guard: 'uniform', nurse: 'uniform', school_uniform: 'uniform', sweatshirt: 'hoodie', hoody: 'hoodie', top_hat: 'hat', cowboy_hat: 'hat', sun_hat: 'hat', fedora: 'hat', helmet: 'baseball_cap', cap: 'baseball_cap', beanie: 'baseball_cap', tiara: 'crown' };
B.alias.height = { very_tall: 'tall', giant: 'tall', huge: 'tall', long: 'tall', small: 'short', tiny: 'short', little: 'short', very_short: 'short', normal: 'regular', average: 'regular', medium: 'regular' };
// fill gaps in a person's description. Same description always gives the same person.
B.person = (d, i = 0) => {
  d = d && typeof d === 'object' ? d : {}; const T = S, pk = (k, tb, df) => B.pick(tb, d[k] === '???' ? null : d[k], df, k); // a face can be ???
  const age = pk('age', T.age, 'adult'), sd = i * 7 + (String(d.who || '').length % 5);
  const hairDef = ['short', 'long', 'curly', 'bob', 'swoop', 'bun'][sd % 6];
  const hc = d.hairColour || d.hairColor || d.hair_colour, sk = Object.keys(T.skin), tp = ['teal', 'orange', 'pink', 'yellow', 'purple', 'green'];
  const ex = [].concat(d.extra || []).map(e => B.pick(T.extra, e, null, 'extra')).filter(Boolean);
  // clothes: "wears": "suit", or ["suit", "hat"]
  const on = { body: 'jumper', head: null }; for (const w of [].concat(d.wears || [], d.hat ? d.hat === true ? 'hat' : d.hat : [])) { const k = B.pick(T.wears, w, null, 'wears'); if (k) on[T.wears[k]] = k; }
  const tp0 = { suit: ['navy', 'plum', 'brown'][sd % 3], uniform: 'blue' }[on.body], own = d.top || d.colour || d.color;
  return Object.assign({ height: pk('height', T.height, 'regular'), body: on.body, hat: on.head, wears: [on.body, on.head].filter(k => k && k !== 'jumper') }, { who: d.who || 'someone', age, build: pk('build', T.build, 'regular'), skin: pk('skin', T.skin, sk[(1 + sd) % 4]), hair: pk('hair', T.hair, hairDef), hairColour: B.pick(T.hairColour, hc, age === 'old' ? 'grey' : 'black', 'hairColour'), face: pk('face', T.face, 'calm'), doing: pk('doing', T.doing, 'stand'), top: B.pick(T.colour, own, tp0 || tp[sd % 6], 'colour'), bottom: B.pick(T.colour, d.bottom, on.body === 'suit' ? B.pick(T.colour, own, tp0, 'colour') : 'navy', 'colour'), extra: ex, holds: d.holds || null, unknown: !!d.unknown || d.face === '???' });
};

for (const [k, c] of [['skin', '#33206B'], ['hairColour', '#2B1B1C'], ['colour', '#2B1B1C']]) Object.defineProperty(S[k], 'shadow', { value: c, enumerable: false }); // not on the menu
B.hide = p => Object.assign(p, { unknown: true, skin: 'shadow', hairColour: 'shadow', top: 'shadow', bottom: 'shadow', hair: 'bald', extra: [], build: 'regular', height: 'regular', body: 'jumper', hat: null, wears: [], age: p.age === 'kid' ? 'kid' : 'adult' });

function mouth(k, x, y, t, c, talk) {
  const g = B.g, dk = '#3A1814';
  if (talk) { const o = .25 + .75 * Math.abs(s(t * 9) * s(t * 5.3 + 1)); const p = ell(x, y + 3, 17 - 4 * o, 4 + 13 * o); fill(p, dk); inside(p, () => fill(ell(x, y + 6 + 13 * o, 12, 8), '#FF6F7E')); return; }
  if (k === 'smile') curve([x - 24, y - 3], [x, y + 21], [x + 24, y - 4], 7, dk);
  else if (k === 'soft') curve([x - 15, y + 2], [x, y + 11], [x + 15, y + 1], 7, dk);
  else if (k === 'open' || k === 'big') { const w = k === 'big' ? 33 : 27, h = k === 'big' ? 34 : 25, p = new Path2D(); p.moveTo(x - w, y - 6); p.quadraticCurveTo(x, y + 1, x + w, y - 6); p.bezierCurveTo(x + w * .95, y + h, x - w * .95, y + h, x - w, y - 6); p.closePath(); fill(p, dk); inside(p, () => { fill(ell(x, y + h * .72, w * .62, h * .42), '#FF6F7E'); fill(B.rrect(x - w * .72, y - 9, w * 1.44, 10, 4), '#FFF8EC'); }); }
  else if (k === 'o') { fill(ell(x, y + 5, 12, 15), dk); fill(ell(x, y + 13, 8, 5), '#FF6F7E'); }
  else if (k === 'frown') curve([x - 18, y + 12], [x, y - 5], [x + 18, y + 12], 7, dk);
  else if (k === 'wobble') { const p = new Path2D(); p.moveTo(x - 21, y + 7); p.quadraticCurveTo(x - 12, y - 5, x - 2, y + 4); p.quadraticCurveTo(x + 8, y + 12, x + 20, y + 3); B.stroke(p, 7, dk); }
  else if (k === 'grit') { const p = B.rrect(x - 23, y - 5, 46, 18, 9); fill(p, '#FFF8EC'); B.stroke(p, 6, dk); }
  else if (k === 'side') curve([x + 2, y + 6], [x + 14, y + 8], [x + 25, y - 1], 7, dk);
  else if (k === 'smirk') { curve([x - 18, y + 6], [x + 6, y + 12], [x + 24, y - 6], 7, dk); }
}

const skinTones = c => { const T = B.tones(c); return { b: T.b, s: mix(T.b, '#A3215E', .36), r: mix(T.b, B.light.rim, .8), l: mix(T.b, '#FFE3B0', .32) }; };
// ---- the head. (0,0) is its middle, about 100 tall each way. lx,ly = where they're looking, -1..1.
function head(p, t, lx, ly, sd, talk, pass) { if (B.seen && pass !== 'back') { const up = p.hat ? 212 : ['afro', 'bun', 'spiky', 'curly'].includes(p.hair) ? 160 : 118, sd = p.hat === 'hat' ? 168 : p.hair === 'afro' ? 158 : 122; B.mark(-sd, -up, sd, 106); }
  const skin = S.skin[p.skin], F = S.face[p.face], hair = H[p.hair], hc = S.hairColour[p.hairColour];
  const T = skinTones(skin), hT = B.tones(hc), x = lx * 24, y = ly * 11 + (F.up ? -4 : 0), w = s(t * 1.7 + sd) * 4, kid = p.age === 'kid';
  const hairTop = { b: hT.b, s: mix(hT.b, '#140C0C', .42), r: mix(hT.b, B.light.hair || B.light.rim, p.hairColour === 'white' || p.hairColour === 'grey' ? .85 : .8), l: mix(hT.b, { black: '#6A5450', brown: '#A8704A', ginger: '#FFB05C', blonde: '#FFEBA6', grey: '#EAE0FF', white: '#FFFFFF', teal: '#6FEBDD', pink: '#FFA3CB', shadow: '#4B35A0' }[p.hairColour], p.hairColour === 'black' ? .28 : .32) };
  const cut = p.hat && p.hat !== 'crown'; if (pass === 'back' && p.body === 'hoodie') hood(p, x); if (pass === 'back') { if (cut) { B.g.save(); B.g.clip(B.rrect(-400, -78, 800, 900, 0)); } if (hair.bk) form(hair.bk(x * .3, w), hair.even ? { b: hairTop.b, s: hairTop.s, r: hairTop.r } : { b: mix(hairTop.s, hT.b, .35), s: hairTop.s, r: hairTop.r }, { s: hair.even ? 26 : 12, r: 7 }); if (cut) B.g.restore(); return; }
  // ears: the far one tucks behind, the near one sits on the side of the head
  const near = lx >= 0 ? -1 : 1, ear = d => { const ex = d * 92 - lx * 11, ey = 14 - ly * 7; form(ell(ex, ey, 20, 26, d * -.12), T, { s: 7, r: 4 }); fill(ell(ex + d * 2, ey + 2, 9, 14, d * -.12), mix(T.b, '#B4483A', .3)); };
  ear(-near); if (Math.abs(lx) < .25) ear(near);
  const face = blob([[-91, -22], [-74, -82], [0, -106], [74, -82], [91, -22], [87, 34], [58, 80], [0, 97], [-58, 80], [-87, 34]], .98);
  form(face, { b: T.b, s: T.s, r: T.l }, { s: 26, r: 3.5 });
  inside(face, () => {
    // soft bright patch on the lit side, as in a painted face
    
    if (!p.unknown) fill(ell(-60 + x * .8, 47 + y * .6, 20, 12.5, -.06), mix(T.b, '#D2503C', .52)); if (!p.unknown) fill(ell(60 + x * .8, 47 + y * .6, 20, 12.5, .06), mix(T.b, '#D2503C', .52));
    if (p.age === 'old') { B.alpha(.75, () => { for (const d of [-1, 1]) curve([d * 24 + x * .9, 50 + y], [d * 38 + x * .9, 56 + y], [d * 42 + x * .8, 70 + y], 4, mix(T.b, '#6A2A1C', .38)); for (const d of [-1, 1]) curve([d * 24 + x, 34 + y], [d * 38 + x, 39 + y], [d * 54 + x, 32 + y], 4, mix(T.b, '#6A2A1C', .3)); }); }
    // shadow the hair throws on the forehead
    
  });
  if (Math.abs(lx) >= .25) ear(near);
  if (p.unknown) { B.qmark(0, 25, .92, t, 0); }
  else {
    // eyes
    const blinkT = (t * .9 + sd * 1.37) % 3.4, bl = !B.noBlink && blinkT < .13 ? Math.sin(blinkT / .13 * Math.PI) : 0;
    const ey = 9 + y; // far eye gets a touch narrower
    for (const d of [-1, 1]) {
      const far = d === Math.sign(lx) ? Math.abs(lx) : 0, ex = d * 39 + x * (1 - far * .22), rx = (kid ? 29 : 27) * (1 - far * .16), ry = kid ? 32 : 30;
      if (F.squeeze) { B.arc(ex, ey + 9, 19, Math.PI * 1.1, Math.PI * 1.9, 9, '#2B1B1C'); }
      else if (F.lt >= 1) { B.arc(ex, ey - 6, 19, Math.PI * .12, Math.PI * .88, 7, '#3A1814'); }
      else {
        const lid = F.lt, sl = F.sl || 0, N = 26, tops = [], bots = [], cut = [];
        // the lids shape the eye itself, so skin shows around it. sl tilts them: + is cross, - is sad
        for (let i = 0; i <= N; i++) { const u = -Math.cos(i / N * Math.PI), h = ry * Math.sqrt(1 - u * u), lt = lid > 0 ? ey - ry + ry * 2 * lid - u * d * sl * ry * .34 - (1 - u * u) * ry * .1 : -1e4, lb = F.lb > 0 ? ey + ry - ry * 2 * F.lb - (1 - u * u) * ry * .1 : 1e4, tp = Math.max(ey - h, lt), bt = Math.min(ey + h, lb); if (bt < tp) continue; tops.push([ex + u * rx, tp]); bots.unshift([ex + u * rx, bt]); if (lt > ey - h) cut.push([ex + u * rx, tp]); }
        const e = B.poly(tops.concat(bots));
        if (bl > .4) { B.arc(ex, ey - 6, 19, Math.PI * .12, Math.PI * .88, 7, '#3A1814'); }
        else {
          form(e, { b: '#F6EEDC', s: '#D9CBB0', r: '#F6EEDC' }, { s: 4, r: 0 }); inside(e, () => {
            
            const px = ex + cl(lx * 1.25, -1, 1) * (rx - 15), py = ey + cl(ly * 1.3 + (F.up ? -.35 : 0), -1, 1) * (ry - 17), pr = p.face === 'surprised' ? 12 : kid ? 17.5 : 16;
            fill(circ(px, py, pr), '#2B1B1C');  fill(circ(px + pr * .36, py - pr * .4, pr * .34), '#FFFFFF'); 
          });
          if (cut.length > 2) line(cut, 7, '#3A1814');
        }
      }
      // thick eyebrow: a fat tapered stroke
      const by = ey - 45 - (p.face === 'surprised' ? 4 : 0) + s(t * .8 + sd) * 1, bi = [ex - d * 21, by - F.bi + 3], bo = [ex + d * 25, by - F.bo + 6], bc = [ex + d * 3, by - F.ar - (F.bi + F.bo) / 2 - 3];
      fill(limb(bi, bc, bo, 7.6, 4.4), p.hairColour === 'white' || p.hairColour === 'grey' ? mix(hT.b, '#5A4A44', .5) : mix(hT.b, '#2B1B1C', .3));
    }
    // nose, mouth
    const nx = x * 1.42, ny = 33 + y * 1.3; fill(ell(nx, ny, 11, 8), mix(T.b, '#C04432', .42)); 
    if (p.extra.includes('beard')) { const q = blob([[-88, 16], [-76, 30], [-46 + x * .5, 44], [x, 40], [46 + x * .5, 44], [76, 30], [88, 16], [86, 62], [56, 104], [0, 122], [-56, 104], [-86, 62]], .9); form(q, hairTop, { s: 14, r: 5 }); fill(ell(x * 1.1, 72 + y, 32, 17), T.b); }
    mouth(F.m, x * 1.15, 60 + y * 1.1 + (p.extra.includes('moustache') || p.extra.includes('beard') ? 11 : 0), t, 0, talk && F.lt < 1);
    if (p.extra.includes('moustache') || p.extra.includes('beard')) { const m = x * 1.3, my = 42 + y * 1.2; form(blob([[m, my - 4], [m + 20, my - 10], [m + 44, my + 4], [m + 56, my - 6], [m + 46, my + 16], [m + 20, my + 14], [m, my + 6], [m - 20, my + 14], [m - 46, my + 16], [m - 56, my - 6], [m - 44, my + 4], [m - 20, my - 10]], .9), hairTop, { s: 4, r: 3 }); }
    if (p.extra.includes('glasses')) { for (const d of [-1, 1]) { const far = d === Math.sign(lx) ? Math.abs(lx) : 0, ex = d * 40 + x * (1 - far * .22); B.alpha(.16, () => fill(circ(ex, ey, 37), '#FFFFFF')); B.stroke(circ(ex, ey, 37), 6, '#3A2420'); } curve([-6 + x, ey - 4], [x, ey - 11], [6 + x, ey - 4], 6, '#3A2420'); }
  }
  // hair on top: one chunky piece, three flat tones. Under a hat only what sticks out shows
  if (cut) { B.g.save(); B.g.clip(B.rrect(-400, -84, 800, 900, 0)); }
  if (hair.fr) { const f = hair.fr(x * .55); if (f) {
    form(f, { b: hairTop.b, s: hairTop.s, r: hairTop.r }, { s: 20, r: 0 });
    inside(f, () => {
      const L = B.lightHere(), sg = L[0] > 0 ? 1 : -1;
      // big lighter mass on top
      const st = mix(hT.b, '#FFE9C8', .12); for (let i = -4; i < 5; i++) curve([i * 9 + x * .4, -134], [i * 19 + x * .5, -96 - Math.abs(i) * 2], [i * 27 + x * .6, -34 + Math.abs(i) * 5], 2.6, i % 2 ? st : hairTop.s);
    });
    // lit edge
    // two carved strands
  } }
  if (cut) B.g.restore(); if (p.hat) HATS[p.hat](p, x, t);
}
const fill2 = (p, c) => { B.g.fillStyle = c; B.g.fill(p, 'evenodd'); };

// a hand that's holding an edge. inw = which way the thing is from the palm
const palm = (x, y, inw, T, sz) => at(x, y, () => { for (const f of [-9, 1, 11]) form(limb([0, f], [12, f - 1], [25, f], 7.5, 6.5), T, { s: 3, r: 2 }); form(ell(-3, 1, 16, 20), T, { s: 6, r: 4 }); }, sz * inw, sz);
const thumb = (x, y, inw, T, sz) => at(x, y, () => { form(limb([-7, -3], [6, -13], [25, -9], 9, 7.5), T, { s: 4, r: 3 }); B.alpha(.5, () => fill(ell(26, -10, 4, 3.2, .1), mix(T.b, '#FFFFFF', .55))); }, sz * inw, sz);
function hand(x, y, a, T, sz, o, d = 1) {
  at(x, y, () => {
    if (o.point) { form(limb([4, -3], [24, -5], [42, -5], 7.5, 6), T, { s: 3, r: 3 }); }
    if (o.open) { for (const f of [-.62, -.1, .42]) form(limb([6, 0], [14 * Math.cos(f), 14 * Math.sin(f)], [31 * Math.cos(f), 31 * Math.sin(f)], 8.5, 7), T, { s: 3, r: 3 }); }
    form(limb([2, 4], [4, 14], [15, 20], 7.5, 6), T, { s: 3, r: 3 });
    form(ell(5, 0, 20, 18), T, { s: 6, r: 4 });
    if (!o.open) B.alpha(.55, () => { curve([13, -7], [20, -6], [22, -2], 3.5, T.s); curve([14, 3], [21, 4], [22, 7], 3.5, T.s); });
  }, sz, sz * -d, a);
}

// ---- walking and running. T = seconds for two steps, on = how much of that a foot is on the ground, A = half a step, up = how high it lifts
const GAIT = { walk: { T: 1.06, on: .6, A: 47, up: 17, bob: 5, lean: .05, arm: .4, bend: .1 }, run: { T: .62, on: .36, A: 60, up: 44, bob: 15, lean: .17, arm: .68, bend: 1.3 } };
const gaitOf = p => { const g = Object.assign({}, GAIT[p.doing] || GAIT.walk); if (p.age === 'old') { g.A *= .6; g.up *= .5; g.T *= 1.22; g.arm *= .5; g.bob *= .6; g.lean += .05; } if (p.age === 'kid') { g.T *= .84; g.bob *= 1.7; g.up *= 1.3; g.arm *= 1.25; } if (p.face === 'sad') { g.T *= 1.2; g.arm *= .45; g.lean += .05; g.up *= .7; } if (p.build === 'round') { g.bob *= 1.2; g.A *= .9; } return g; };
// how fast the ground has to go past so the feet don't slide, at size 1
B.pace = p => { if (p.doing === 'ride') return p.mount ? B.beastPace({ kind: p.mount.kind, doing: B.mountGait(p.mount) }) : 520; if (p.doing === 'swim') return 210; const g = gaitOf(p); return 2 * g.A * B.frame(p).body / (g.on * g.T); };
// one foot at a moment: x, lift, and how it's tilted. Heel lands first, then flat, then it peels off the toe
const step = (g, u) => { u = ((u % 1) + 1) % 1; if (u < g.on) { const q = u / g.on; return { x: g.A * (1 - 2 * q), y: 0, r: q < .16 ? -.34 * (1 - q / .16) : q > .62 ? .75 * B.sm((q - .62) / .38) : 0 }; } const q = (u - g.on) / (1 - g.on), e = B.sm(q); return { x: lerp(-g.A, g.A, e), y: g.up * Math.sin(Math.PI * Math.pow(q, .8)), r: lerp(.75, -.34, Math.min(1, q * 1.15)) }; };
// a leg or an arm with a real joint in it: where the middle bends to, given both ends and two bones. side = which way it bends
const joint = (a, b, l1, l2, side) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(l1 + l2 - .5, Math.hypot(dx, dy) || 1), q = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - q * q)), ux = dx / d, uy = dy / d; return [a[0] + ux * q + uy * h * side, a[1] + uy * q - ux * h * side]; };
const through = (a, m, b, k = .82) => [lerp((a[0] + b[0]) / 2, 2 * m[0] - (a[0] + b[0]) / 2, k), lerp((a[1] + b[1]) / 2, 2 * m[1] - (a[1] + b[1]) / 2, k)];
Object.assign(B, { joint, through }); // the animals' legs bend the same way

// a sleeve: a straight upper arm, a round elbow, a straight forearm. It is ONE outline, because the ink shows every overlap as a hole
const sleeve = (a, m, b, wa, wm, wb) => {
  const dir = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  const u = dir(a, m), v = dir(m, b), out = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : -1; // the side where the elbow sticks out
  const side = (d, k) => Math.atan2(-d[0] * out * k, d[1] * out * k), pts = [], put = (p, r, t) => pts.push([p[0] + r * Math.cos(t), p[1] + r * Math.sin(t)]);
  const round = (p, r, from, to) => { let d = (to - from) % B.TAU; if (d * out < 0) d += B.TAU * out; for (let i = 0; i <= 10; i++) put(p, r, from + d * i / 10); };
  round(a, wa, side(u, -1), side(u, 1)); round(m, wm, side(u, 1), side(v, 1)); round(b, wb, side(v, 1), side(v, -1));
  const inner = [-(u[1] + v[1]) * out, (u[0] + v[0]) * out], fold = Math.max(.02, 1 + u[0] * v[0] + u[1] * v[1]), far = Math.min(wm * Math.hypot(...inner) / fold, Math.hypot(m[0] - a[0], m[1] - a[1]) * .8, Math.hypot(b[0] - m[0], b[1] - m[1]) * .8), q = Math.hypot(...inner) || 1;
  pts.push([m[0] + inner[0] / q * far, m[1] + inner[1] / q * far]); return B.poly(pts);
};

// halfway between two poses, so arms swing instead of jumping
const blend = (a, b, k) => { const o = Object.assign({}, k < .5 ? a : b), v = (x, y) => (x || 0) + ((y || 0) - (x || 0)) * k, w = (x, y) => [v(x[0], y[0]), v(x[1], y[1])]; o.L = w(a.L, b.L); o.R = w(a.R, b.R); for (const q of ['bob', 'lean', 'tilt', 'nod', 'up', 'duck', 'touch', 'stretch']) o[q] = v(a[q], b[q]); o.face = Object.assign({}, a.face, b.face); const s0 = [[-27, 0], [27, 0]], fa = a.f || s0, fb = b.f || s0; if (a.f || b.f) o.f = [w(fa[0], fb[0]), w(fa[1], fb[1])]; if (a.grip && b.grip) o.grip = w(a.grip, b.grip); return o; };
// a little timetable of poses: [[0,'stand'],[1.2,'take']] at time t gives the pose now, the one before, and how far between
B.poseAt = (list, t, d = .28) => { let i = 0; while (i < list.length - 1 && t >= list[i + 1][0]) i++; return { doing: list[i][1], from: i ? list[i - 1][1] : null, k: i ? cl((t - list[i][0]) / d) : 1 }; };
// ================= clothes. Same light, same three tones, drawn over the same body =================
const cuff = (p, T) => ({ suit: { b: '#FFF6EA', s: '#D9C9E8', r: '#FFFFFF' }, uniform: { b: mix(T.b, '#FFD257', .72), s: T.s, r: T.r } })[p.body] || { b: mix(T.b, '#FFFFFF', .22), s: T.b, r: T.r };
// cloth that hangs from the waist over both legs, wherever they are. to = how far down: 0 the middle of the thigh, 1 the shin
const skirt = (T, { hip, wa, hipY, k, li, lg, t, side }, to, flare, open, plain) => {
  if (!lg || lg.length < 2) return null; const w = 25 * k * li, pt = q => [lerp(q[0][0], q[1][0], to), lerp(q[0][1], q[1][1], to)], P = lg.map(pt), M = lg.map(q => q[0]), a = P[0][0] <= P[1][0] ? 0 : 1, b = 1 - a, sw = s(t * 2.3) * 2.5 * k, hx1 = Math.min(P[a][0] - w - flare * k, -hip * .7) + sw - (side ? 5 * k : 0), hx2 = Math.max(P[b][0] + w + flare * k, P[a][0] + w + 12 * k) + sw * .6, y1 = Math.max(P[a][1], hipY + 14 * k), y2 = Math.max(P[b][1], hipY + 14 * k), m1 = Math.min(M[a][0] - w * 1.05, -hip * 1.02), m2 = Math.max(M[b][0] + w * 1.05, hip * 1.02);
  const p = new Path2D(); p.moveTo(-wa * .98, hipY - 34 * k); p.quadraticCurveTo(-hip * 1.1, hipY - 12 * k, m1, lerp(hipY, y1, .42)); p.quadraticCurveTo(hx1 + 2 * k, lerp(hipY, y1, .8), hx1, y1); const n = 4; for (let i = 0; i < n; i++) { const u = (i + 1) / n, v = (i + .5) / n; p.quadraticCurveTo(lerp(hx1, hx2, v), lerp(y1, y2, v) + (plain ? 3 : 15) * k, lerp(hx1, hx2, u), lerp(y1, y2, u)); } p.quadraticCurveTo(hx2 - 2 * k, lerp(hipY, y2, .8), m2, lerp(hipY, y2, .42)); p.quadraticCurveTo(hip * 1.1, hipY - 12 * k, wa * .98, hipY - 34 * k); p.closePath();
  form(p, T, { s: 16, r: 5 }); inside(p, () => { const d = mix(T.b, T.s, .7); if (!plain) for (const u of [.24, .5, .77]) curve([lerp(-hip * .7, hip * .7, u), hipY + 8 * k], [lerp(m1, m2, u), lerp(hipY, (y1 + y2) / 2, .5)], [lerp(hx1, hx2, u) + 2 * k, lerp(y1, y2, u) + 9 * k], 5 * k, d); if (open) open(hx1, hx2, y1, y2); }); return p;
};
const front = ({ sh, side, lxl }) => side ? sh * .46 : lxl * 7; // where the middle of the chest is, seen from here
const button = (x, y, r, c) => form(circ(x, y, r), c, { s: r * .6, r: 1.5 });
const OVER = {
  dress: (p, T, m) => { skirt(T, m, .95, 19, (a, b, y1, y2) => { const k = m.k; B.stroke(new Path2D(`M${a - 20} ${y1 - 14 * k}Q${(a + b) / 2} ${(y1 + y2) / 2 + 2 * k} ${b + 20} ${y2 - 14 * k}`), 7 * k, mix(T.b, '#FFFFFF', .5)); for (let i = 0; i < 9; i++) { const u = (i + .5) / 9; fill(circ(lerp(a, b, u), lerp(m.hipY, (y1 + y2) / 2, i % 2 ? .28 : .56) + 4 * k, 4.2 * k), mix(T.b, '#FFFFFF', .55)); } }); },
  coat: (p, T, m) => { const k = m.k, bot = B.tones(S.colour[p.bottom]); skirt(T, m, .9, 13, (a, b, y1, y2) => { const c = m.side ? lerp(a, b, .8) : (a + b) / 2, f = front(m); fill(B.poly([[f - 9 * k, m.hipY - 40 * k], [f + 9 * k, m.hipY - 40 * k], [c + 19 * k, y2 + 30 * k], [c - 19 * k, y1 + 30 * k]]), bot.s); for (const d of [-1, 1]) line([[f + d * 10 * k, m.hipY - 30 * k], [c + d * 21 * k, y1 + 24 * k]], 5 * k, d > 0 ? T.r : T.s); }, 1); },
  suit: (p, T, m) => { skirt(T, m, .1, 3, null, 1); }
};
Object.assign(OVER, { kurta: (p, T, m) => { skirt(T, m, .62, 5, null, 1); }, robe: (p, T, m) => { skirt(T, m, .99, 15, null, 1); }, sari: (p, T, m) => { skirt(T, m, 1, 9, (a, b, y1, y2) => { const k = m.k; B.stroke(new Path2D(`M${a - 20} ${y1 - 6 * k}Q${(a + b) / 2} ${(y1 + y2) / 2 + 10 * k} ${b + 20} ${y2 - 6 * k}`), 9 * k, '#E2B13B'); for (let i = 0; i < 4; i++) curve([lerp(-m.hip * .2, m.hip * .5, i / 3), m.hipY + 6 * k], [lerp(a, b, .4 + i * .1), (m.hipY + y1) / 2], [lerp(a, b, .38 + i * .13), y1 - 12 * k], 4 * k, mix(T.b, T.s, .7)); }, 1); } });
const DETAIL = { kurta: (p, T, m, torso) => { const { k, hipY, shY } = m, f = front(m), d = mix(T.b, T.s, .75); line([[f, shY + 8 * k], [f, shY + 66 * k]], 4 * k, d); for (const y of [26, 42, 58]) button(f, shY + y * k, 3.6 * k, mix(T.b, '#FFFFFF', .6)); B.stroke(new Path2D(`M${-30 * k} ${shY - 6 * k}Q0 ${shY + 20 * k} ${30 * k} ${shY - 6 * k}`), 11 * k, mix(T.b, '#FFFFFF', .28)); },
  robe: (p, T, m, torso) => { const { k, hipY, shY, wa } = m, f = front(m); inside(torso, () => { B.stroke(new Path2D(`M${-wa * 1.4} ${hipY - 32 * k}Q${f} ${hipY - 20 * k} ${wa * 1.4} ${hipY - 32 * k}`), 9 * k, '#CDB88A'); }); line([[f - 8 * k, hipY - 24 * k], [f - 12 * k, hipY + 26 * k]], 6 * k, '#CDB88A'); B.stroke(new Path2D(`M${-34 * k} ${shY - 6 * k}Q0 ${shY + 34 * k} ${34 * k} ${shY - 6 * k}`), 15 * k, mix(T.b, T.s, .6)); },
  sari: (p, T, m, torso) => { const { k, hipY, shY, sh, wa } = m; inside(torso, () => { fill(B.poly([[-sh * 1.2, shY - 20 * k], [-sh * .1, shY - 20 * k], [wa * 1.3, hipY - 26 * k], [wa * 1.3, hipY + 40 * k], [-wa * .4, hipY + 40 * k], [-sh * 1.2, shY + 60 * k]]), mix(T.b, T.s, .35)); line([[-sh * .12, shY - 20 * k], [wa * 1.28, hipY - 26 * k]], 9 * k, '#E2B13B'); }); },
  dress: (p, T, m, torso) => { const { k, hipY, shY, wa } = m, f = front(m), w = '#FFF6EA'; inside(torso, () => { B.stroke(new Path2D(`M${-wa * 1.3} ${hipY - 34 * k}Q${f} ${hipY - 22 * k} ${wa * 1.3} ${hipY - 34 * k}`), 13 * k, mix(T.b, T.s, .85)); }); form(blob([[f - 3 * k, hipY - 28 * k], [f - 20 * k, hipY - 40 * k], [f - 22 * k, hipY - 18 * k]], .7), mix(T.b, '#FFFFFF', .5), { s: 4, r: 2 }); form(blob([[f + 3 * k, hipY - 28 * k], [f + 20 * k, hipY - 40 * k], [f + 22 * k, hipY - 18 * k]], .7), mix(T.b, '#FFFFFF', .5), { s: 4, r: 2 }); button(f, hipY - 28 * k, 5.5 * k, w);
    for (const d of [-1, 1]) form(blob([[f * .5 + d * 2 * k, shY + 6 * k], [f * .5 + d * 14 * k, shY + 24 * k], [f * .5 + d * 34 * k, shY + 19 * k], [f * .5 + d * 40 * k, shY - 2 * k], [f * .5 + d * 22 * k, shY - 8 * k]], .9), w, { s: 6, r: 3 }); for (const y of [36, 54]) button(f, shY + y * k, 4.5 * k, w); },
  coat: (p, T, m, torso) => { const { k, hipY, shY, sh } = m, f = front(m), inn = B.tones(p.top === 'white' ? '#5DB4FB' : '#FFF0D6'), dk = mix(T.b, T.s, .8); inside(torso, () => { form(B.poly([[f - 25 * k, shY - 20 * k], [f + 25 * k, shY - 20 * k], [f + 9 * k, hipY + 30 * k], [f - 9 * k, hipY + 30 * k]]), inn, { s: 7, r: 0 }); line([[f + 10 * k, hipY + 24 * k], [f + 25 * k, shY + 26 * k]], 5 * k, T.r); line([[f - 10 * k, hipY + 24 * k], [f - 25 * k, shY + 26 * k]], 5 * k, dk); });
    for (const d of [-1, 1]) form(B.poly([[f * .6 + d * 16 * k, shY - 10 * k], [f * .6 + d * 45 * k, shY - 4 * k], [f + d * 47 * k, shY + 25 * k], [f + d * 34 * k, shY + 27 * k], [f + d * 37 * k, shY + 38 * k], [f + d * 12 * k, shY + 60 * k]]), { b: mix(T.b, '#FFFFFF', .13), s: T.s, r: T.r }, { s: 6, r: 3 }); for (const y of [74, 96]) button(f - 17 * k, shY + y * k, 5 * k, '#FFD98A'); if (!m.side || sh > 40) form(B.rrect(f + 19 * k, hipY - 24 * k, 25 * k, 9 * k, 3 * k), dk, { s: 2, r: 2 }); },
  suit: (p, T, m, torso) => { const { k, hipY, shY } = m, f = front(m), w = B.tones('#FFF6EA'), tie = B.tones(['red', 'pink', 'plum'].includes(p.top) ? '#FFC93C' : '#FF5D73'); inside(torso, () => { form(B.poly([[f - 30 * k, shY - 20 * k], [f + 30 * k, shY - 20 * k], [f + 3 * k, shY + 78 * k], [f - 3 * k, shY + 78 * k]]), w, { s: 7, r: 0 }); line([[f, shY + 74 * k], [f + 5 * k, hipY + 24 * k]], 4 * k, mix(T.b, T.s, .8)); });
    form(B.poly([[f - 9 * k, shY + 10 * k], [f + 9 * k, shY + 10 * k], [f + 6 * k, shY + 23 * k], [f - 6 * k, shY + 23 * k]]), tie, { s: 3, r: 2 }); form(B.poly([[f - 6 * k, shY + 22 * k], [f + 6 * k, shY + 22 * k], [f + 9 * k, shY + 60 * k], [f, shY + 73 * k], [f - 9 * k, shY + 60 * k]]), tie, { s: 4, r: 2 }); for (const d of [-1, 1]) form(B.poly([[f * .6 + d * 3 * k, shY + 10 * k], [f * .6 + d * 15 * k, shY - 10 * k], [f * .6 + d * 27 * k, shY + 3 * k], [f + d * 15 * k, shY + 21 * k]]), w, { s: 4, r: 2 });
    for (const d of [-1, 1]) form(B.poly([[f * .6 + d * 23 * k, shY - 6 * k], [f * .6 + d * 38 * k, shY - 3 * k], [f + d * 41 * k, shY + 22 * k], [f + d * 31 * k, shY + 25 * k], [f + d * 33 * k, shY + 34 * k], [f + d * 2 * k, shY + 80 * k]]), { b: mix(T.b, '#FFFFFF', .16), s: T.s, r: T.r }, { s: 5, r: 3 }); button(f + 2 * k, shY + 89 * k, 5 * k, mix(T.b, '#FFFFFF', .42)); if (!m.side) { form(B.poly([[f + 30 * k, shY + 47 * k], [f + 34 * k, shY + 38 * k], [f + 39 * k, shY + 45 * k], [f + 44 * k, shY + 39 * k], [f + 46 * k, shY + 47 * k]]), tie, { s: 0, r: 1 }); line([[f + 28 * k, shY + 48 * k], [f + 47 * k, shY + 48 * k]], 4 * k, mix(T.b, T.s, .8)); } },
  uniform: (p, T, m, torso) => { const { k, hipY, shY, sh, wa } = m, f = front(m), g = '#FFD257', d0 = mix(T.b, T.s, .8), l = { b: mix(T.b, '#FFFFFF', .16), s: T.s, r: T.r }; inside(torso, () => { slabs(-wa * 1.4, hipY - 24 * k, wa * 2.8, 17 * k, '#4A3428'); line([[f, shY], [f, hipY + 30 * k]], 4 * k, d0); }); form(B.rrect(f - 13 * k, hipY - 27 * k, 26 * k, 22 * k, 5 * k), g, { s: 4, r: 3 }); fill(B.rrect(f - 6 * k, hipY - 20 * k, 12 * k, 8 * k, 2 * k), '#4A3428');
    for (const y of [32, 52, 70]) button(f, shY + y * k, 4.5 * k, g); for (const d of m.side ? [-1] : [-1, 1]) { form(B.rrect(f + d * 29 * k - 13 * k, shY + 42 * k, 26 * k, 23 * k, 4 * k), l, { s: 4, r: 2 }); form(B.poly([[f + d * 29 * k - 15 * k, shY + 40 * k], [f + d * 29 * k + 15 * k, shY + 40 * k], [f + d * 29 * k, shY + 53 * k]]), l, { s: 3, r: 2 }); }
    { const X = f + (m.side ? 22 : 29) * k, Y = shY + 27 * k; fill(blob([...Array(10)].map((_, i) => { const a = i / 10 * B.TAU - Math.PI / 2, q = (i % 2 ? 5 : 11.5) * k; return [X + Math.cos(a) * q, Y + s(a) * q]; }), .3), g); }
    for (const d of m.side ? [.1] : [-1, 1]) form(B.rrect(d * sh * .74 - 17 * k, shY - 5 * k, 34 * k, 12 * k, 5 * k), g, { s: 3, r: 2 }); for (const d of [-1, 1]) form(B.poly([[f * .6 + d * 2 * k, shY + 14 * k], [f * .6 + d * 16 * k, shY - 10 * k], [f * .6 + d * 33 * k, shY], [f * .6 + d * 21 * k, shY + 24 * k]]), l, { s: 4, r: 3 }); },
  hoodie: (p, T, m, torso) => { const { k, hipY, shY } = m, f = front(m), l = { b: mix(T.b, '#FFFFFF', .12), s: T.s, r: T.r }, w = '#FFF6EA'; inside(torso, () => { form(blob([[f - 34 * k, hipY - 2 * k], [f - 31 * k, hipY - 26 * k], [f - 19 * k, hipY - 44 * k], [f + 19 * k, hipY - 44 * k], [f + 31 * k, hipY - 26 * k], [f + 34 * k, hipY - 2 * k]], .35), l, { s: 5, r: 3 }); });
    form(blob([[f * .4 - 46 * k, shY - 10 * k], [f * .4 - 34 * k, shY + 14 * k], [f * .6, shY + 30 * k], [f * .4 + 34 * k, shY + 14 * k], [f * .4 + 46 * k, shY - 10 * k], [f * .4, shY + 8 * k]], .9), l, { s: 6, r: 3 }); for (const d of [-1, 1]) { const q = [f * .7 + d * 13 * k, shY + 20 * k], e = [q[0] + d * 3 * k + s(m.t * 2.4 + d) * 2 * k, q[1] + (d > 0 ? 34 : 40) * k]; curve(q, [q[0] + d * 5 * k, (q[1] + e[1]) / 2], e, 4.5 * k, w); fill(circ(e[0], e[1], 4 * k), w); } }
};
const slabs = (x, y, w, h, c) => fill(B.rrect(x, y, w, h, 0), c);
const hood = (p, x) => { const T = B.tones(S.colour[p.top]), q = blob([[-96, 60], [-88, 104], [-40, 124], [40, 124], [88, 104], [96, 60], [60, 34], [-60, 34]], .9); at(-x * .5, 0, () => form(q, { b: mix(T.b, T.s, .35), s: T.s, r: T.r }, { s: 14, r: 6 })); };
const HATS = {
  turban: (p, x) => { const T = B.tones(S.colour[p.top] === S.colour.white ? '#C9A24B' : mix(S.colour[p.top], '#FFFFFF', .22)), u = x * .5; at(u, -72, () => { const q = blob([[-106, 26], [-124, -14], [-104, -66], [-48, -98], [24, -102], [90, -76], [122, -24], [108, 26], [60, 10], [0, 2], [-60, 10]], .95); form(q, T, { s: 26, r: 6 }); inside(q, () => { const d = mix(T.b, T.s, .8); for (let i = 0; i < 4; i++) { curve([-130, 14 - i * 24], [-10, -34 - i * 20], [126, -60 + i * 12], 4.5, d); } for (let i = 0; i < 3; i++) curve([124, 14 - i * 26], [20, -24 - i * 18], [-96, -66 + i * 8], 4.5, d); }); }); },
  helmet: (p, x) => { const T = B.tones('#7A8262'); at(x * .5, -70, () => { const q = blob([[-112, 18], [-112, -30], [-70, -84], [0, -98], [70, -84], [112, -30], [112, 18], [0, 8]], .9); form(q, T, { s: 24, r: 6 }); form(B.rrect(-132, 4, 264, 20, 10), { b: mix(T.b, T.s, .3), s: T.s, r: T.r }, { s: 6, r: 4 }); }); },
  soldier_hat: (p, x) => { const T = B.tones('#3A3038'); at(x * .5, -78, () => { form(B.poly([[-84, 12], [-94, -128], [94, -128], [84, 12]]), T, { s: 24, r: 6 }); form(B.rrect(-96, -8, 192, 24, 8), '#B4382C', { s: 6, r: 3 }); form(circ(6 + x * .3, -62, 20), '#D9B04E', { s: 6, r: 3 }); }); },
  hood: (p, x) => { const T = B.tones(mix(S.colour[p.top], '#000000', .2)); at(x * .3, 0, () => { const q = new Path2D(); q.moveTo(-104, 100); q.bezierCurveTo(-150, 20, -146, -110, -60, -138); q.bezierCurveTo(-20, -156, 30, -156, 64, -138); q.bezierCurveTo(146, -106, 150, 20, 104, 100); q.bezierCurveTo(112, 30, 104, -58, 0, -70); q.bezierCurveTo(-104, -58, -112, 30, -104, 100); q.closePath(); form(q, T, { s: 26, r: 6 }); }); },
  scarf: (p, x) => { const T = B.tones(S.colour[p.top]); at(x * .3, 0, () => { const q = new Path2D(); q.moveTo(-96, 128); q.bezierCurveTo(-138, 20, -134, -90, -56, -124); q.bezierCurveTo(-20, -140, 30, -140, 60, -124); q.bezierCurveTo(134, -90, 138, 20, 96, 128); q.bezierCurveTo(112, 30, 100, -48, 0, -58); q.bezierCurveTo(-100, -48, -112, 30, -96, 128); q.closePath(); form(q, T, { s: 22, r: 5 }); }); },
  space_helmet: (p, x) => { at(0, 0, () => { const g = B.g; g.save(); g.globalAlpha = .18; fill(circ(0, -14, 146), '#CFE6EE'); g.restore(); B.stroke(circ(0, -14, 146), 13, '#E9E4D6'); curve([-104, -66], [-70, -124], [-6, -136], 10, '#FFFFFF'); }); },
  hat: (p, x) => { const T = B.tones(S.colour[['brown', 'plum', 'navy'].find(c => c !== p.top)]), rb = S.colour[p.top], u = x * .55; at(u, -74, () => {
    const c = new Path2D(); c.moveTo(-82, 4); c.bezierCurveTo(-88, -60, -80, -104, -48, -108); c.bezierCurveTo(-22, -110, -14, -92, 4, -93); c.bezierCurveTo(22, -94, 34, -110, 54, -106); c.bezierCurveTo(82, -98, 88, -58, 82, 4); c.quadraticCurveTo(0, 26, -82, 4); c.closePath(); form(c, T, { s: 24, r: 6 }); inside(c, () => { B.stroke(new Path2D('M-100 -12Q0 14 100 -12'), 24, rb); B.stroke(new Path2D('M-100 -24Q0 2 100 -24'), 3, mix(rb, '#FFFFFF', .4)); });
    const b = new Path2D(); b.moveTo(-150, -4); b.bezierCurveTo(-120, -20, -84, -2, 0, 2); b.bezierCurveTo(84, -2, 120, -20, 150, -4); b.bezierCurveTo(140, 24, 70, 36, 0, 36); b.bezierCurveTo(-70, 36, -140, 24, -150, -4); b.closePath(); form(b, { b: mix(T.b, '#FFFFFF', .08), s: T.s, r: T.r }, { s: 11, r: 5 }); }, 1, 1, -.05); },
  baseball_cap: (p, x) => { const uni = p.body === 'uniform', c = uni ? S.colour[p.top] : S.colour[['red', 'blue', 'yellow'].find(q => q !== p.top)], T = B.tones(c), u = x * .55, d = x < 0 ? -1 : 1; at(u, -70, () => { B.g.scale(d, 1);
    const q = new Path2D(); q.moveTo(-101, 10); q.bezierCurveTo(-110, -56, -62, -82, 0, -82); q.bezierCurveTo(62, -82, 108, -56, 100, 8); q.quadraticCurveTo(0, 22, -101, 10); q.closePath(); form(q, T, { s: 24, r: 6 }); inside(q, () => { curve([-8, -84], [-46, -48], [-40, 20], 5, mix(T.b, T.s, .8)); curve([10, -84], [72, -52], [66, 20], 5, mix(T.b, T.s, .8)); if (uni) B.stroke(new Path2D('M-120 -6Q0 10 120 -8'), 22, '#4A3428'); }); form(circ(2, -84, 9), T, { s: 4, r: 3 });
    const v = new Path2D(); v.moveTo(-14, 10); v.bezierCurveTo(30, -4, 90, -6, 110, 0); v.bezierCurveTo(150, 8, 166, 22, 158, 30); v.bezierCurveTo(120, 24, 60, 26, 8, 32); v.bezierCurveTo(-12, 30, -20, 18, -14, 10); v.closePath(); form(v, uni ? B.tones('#4A3428') : { b: mix(T.b, T.s, .45), s: T.s, r: T.r }, { s: 8, r: 5 });
    if (uni) fill(blob([...Array(10)].map((_, i) => { const a = i / 10 * B.TAU - Math.PI / 2, m = i % 2 ? 9 : 20; return [30 + Math.cos(a) * m, -26 + s(a) * m]; }), .3), '#FFD257'); else form(ell(28, -34, 21, 19), '#FFF6EA', { s: 5, r: 2 }); }); },
  crown: (p, x, t) => { const T = { b: '#FFC93C', s: '#F0893A', r: '#FFF3B0' }, up = { afro: -34, curly: -10, bun: -8, spiky: -14, bald: 6 }[p.hair] || 0; at(x * .55, -98 + up, () => { const q = B.poly([[-68, 12], [-80, -56], [-42, -26], [-30, -78], [0, -34], [30, -78], [42, -26], [80, -56], [68, 12]]); form(q, { b: mix(T.b, T.s, .5), s: T.s, r: T.b }, { s: 0, r: 0 }); const c = new Path2D(); c.moveTo(-68, 10); c.lineTo(-80, -56); c.lineTo(-42, -24); c.lineTo(-30, -80); c.lineTo(0, -30); c.lineTo(30, -80); c.lineTo(42, -24); c.lineTo(80, -56); c.lineTo(68, 10); c.quadraticCurveTo(0, 28, -68, 10); c.closePath(); form(c, T, { s: 14, r: 5 }); inside(c, () => { B.stroke(new Path2D('M-90 -2Q0 18 90 -2'), 5, '#F0893A'); }); for (const [a, b, z] of [[-80, -58, 8], [-30, -82, 9], [30, -82, 9], [80, -58, 8]]) form(circ(a, b, z), T, { s: 4, r: 3 }); form(ell(0, 0, 11, 13), '#FF4F5E', { s: 5, r: 3 }); for (const d of [-1, 1]) form(circ(d * 38, -6, 8), '#1CC9BE', { s: 4, r: 2 }); const g = (t * .5) % 1; if (g < .25) B.spark(44, -52, 16 * s(g * 4 * Math.PI), '#FFFFFF'); }, 1, 1, -.04); }
};
// the jumper: one piece, with a hem and a collar
const trunk = (p, top, m) => { const { sh, wa, hip, hipY, shY, k, hx, lxl } = m; if (OVER[p.body]) OVER[p.body](p, top, m);
  const bl = wa - (sh + hip) / 2, torso = new Path2D(); torso.moveTo(-sh * .52, shY - 6); torso.bezierCurveTo(-sh * .95, shY - 4, -sh * 1.06, shY + 14 * k, -sh * 1.04, shY + 34 * k); torso.bezierCurveTo(-wa * 1.05 - bl * .25, shY + 62 * k, -wa * 1.06 - bl * .2, hipY - 26 * k, -hip * 1.05, hipY + 4 * k); torso.quadraticCurveTo(0, hipY + 20 * k, hip * 1.05, hipY + 4 * k); torso.bezierCurveTo(wa * 1.06 + bl * .3, hipY - 26 * k, wa * 1.05 + bl * .35, shY + 62 * k, sh * 1.04, shY + 34 * k); torso.bezierCurveTo(sh * 1.06, shY + 14 * k, sh * .95, shY - 4, sh * .52, shY - 6); torso.closePath();
  form(torso, top, { s: 17, r: 5 });
  inside(torso, () => { fill(ell(hx * .4 + lxl * 4, shY - 16 * k, 60 * k, 40 * k), mix(top.b, top.s, .75)); if (!OVER[p.body]) B.stroke(new Path2D(`M${-hip * 1.2} ${hipY - 5 * k}Q0 ${hipY + 11 * k} ${hip * 1.2} ${hipY - 5 * k}`), 6 * k, mix(top.b, top.s, .55)); });
  if (DETAIL[p.body]) { DETAIL[p.body](p, top, m, torso); return; }
  B.stroke(new Path2D(`M${-32 * k} ${shY - 4}Q0 ${shY + 27 * k} ${32 * k} ${shY - 4}`), 11 * k, mix(top.b, '#FFFFFF', .32));
};
// a face that fits, when the list didn't give one
const FEEL = { cry: 'sad', fight: 'angry', hug: 'happy', fall: 'surprised', ride: 'happy', swim: 'happy' };
// tears: they well up, roll down the cheeks and drip off. Drawn in the head's own space
const tears = (p, t, lx, ly) => { const x = lx * 24, y = ly * 11, W = { b: '#8DDCFF', s: '#4BA6F0', r: '#E4F8FF' }; for (const d of [-1, 1]) { const ex = d * 39 + x, sw = 1 + .16 * s(t * 5 + d); form(limb([ex + d * 9, 34 + y], [ex + d * 15, 52 + y], [ex + d * 13, 78 + y], 6.5 * sw, 8.5 * sw), W, { s: 3, r: 2.5 }); for (let i = 0; i < 2; i++) { const u = (t * 1.15 + i * .5 + (d > 0 ? .27 : 0)) % 1, X = ex + d * (13 + 46 * u), Y = 80 + y - 34 * s(Math.min(1, u * 2.2) * Math.PI) * (u < .46 ? 1 : 0) + 190 * u * u, z = (1 - u * .35) * Math.min(1, u * 6); if (z > .05) B.at(X, Y, () => { const q = new Path2D(); q.moveTo(0, -17); q.bezierCurveTo(4, -7, 10, -1, 10, 6); q.arc(0, 6, 10, 0, Math.PI); q.bezierCurveTo(-10, -1, -4, -7, 0, -17); form(q, W, { s: 4, r: 2.5 }); }, z, z, -d * .5 * (1 - u)); } } };

// ---- the side-on body, for anything where the feet leave the floor. Everything hangs off the hip:
// hip [x, y] (y up is minus, 0 is the ground), a = how far the back tips forward, ha = how far the head does, off = which way the neck points.
// legs and arms go [far, near]. A foot is { x, y, r } at the ankle, a hand is { x, y }. Knees and elbows find themselves.
const turn = (a, x, y) => { const c = Math.cos(a), q = s(a); return [x * c - y * q, x * q + y * c]; };
const within = (a, b, m) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); return d <= m ? b : [a[0] + dx / d * m, a[1] + dy / d * m]; };
// poses at times, and everything in between
const tween = (K, t) => { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; const a = K[i], b = K[Math.min(i + 1, K.length - 1)], u = a === b ? 0 : (b[2] || B.sm)((t - a[0]) / (b[0] - a[0])), m = (p, q) => typeof p === 'number' ? lerp(p, q, u) : Array.isArray(p) ? p.map((v, j) => m(v, q[j])) : Object.fromEntries(Object.keys(p).map(k => [k, m(p[k], q[k])])); return m(a[1], b[1]); };
const RIG = {
  // arms take turns over the top, legs flutter. The shot brings the water
  swim: (p, t) => { const f = t * 3.6, a = 1.3 + .05 * s(f), leg = d => ({ x: -146, y: -120 + 15 * s(t * 11 + d), r: a + .75 + .25 * s(t * 11 + d + .9), side: 1 }), arm = d => { const q = f + d, up = s(q) < 0 ? -s(q) : 0; return { x: 66 + 96 * Math.cos(q) * (1 - .12 * up), y: -168 + (78 - 4 * up) * s(q), side: s(q) < -.15 ? 1 : -1, a: q + 1.2 }; }; return { hip: [-50, -145 + 3 * s(f)], a, ha: .2 + .05 * s(f), off: .62, legs: [leg(Math.PI), leg(0)], arms: [arm(Math.PI), arm(0)], wet: 1 }; },
  // o.up = how high they've got. Hands and feet stay on their rung until it's their turn
  climb: (p, t, o) => { const g = 40, H = (o.up === undefined ? t * 46 : o.up) / B.frame(p).body, u = H / (2 * g), at1 = f => { const q = ((u + f) % 1 + 1) % 1, e = B.sm(pr(q, .6, 1)); return 2 * g * (e - q) + .6 * g; }, lift = f => s(pr(((u + f) % 1 + 1) % 1, .6, 1) * Math.PI), y = -122 - H;
    return { hip: [6, y + 3 * Math.cos(u * 4 * Math.PI)], a: -.1 + .03 * s(u * 2 * Math.PI), ha: .02, off: -.08, lookUp: 1, late: 1, legs: [{ x: 108, y: y + 46 - at1(0) - 5 * lift(0), r: -.1 }, { x: 88 - 18 * lift(.5), y: y + 46 - at1(.5) - 6 * lift(.5), r: -.06 + .3 * lift(.5) }], arms: [{ x: 126, y: y - 132 - at1(.5) }, { x: 97 - 12 * lift(0), y: y - 132 - at1(0) }],
      behind: () => { const D = B.tones('#C9774A'); form(B.rrect(120, -1500, 13, 1504, 5), D, { s: 5, r: 3 }); for (let i = 0; i < 34; i++) form(B.rrect(96, -(i * g) - 17, 32, 10, 4), '#E89A5C', { s: 4, r: 2 }); }, mid: () => form(B.rrect(90, -1500, 14, 1506, 5), '#E89A5C', { s: 6, r: 3 }) }; },
  // on a bicycle, or on whatever o.mount says. o.dist = how far they've gone
  ride: (p, t, o) => { if (o.mount) { const m = o.mount, b = m.beat; const e = m.x || 0; return { hip: [e, m.y - 24], a: .1 + .05 * s(b), ha: .03 * s(b + .6), off: .06, legs: [{ x: e + 26, y: m.y + 66, r: .12 }, { x: e + 22, y: m.y + 68 + 2 * s(b), r: .12 }], arms: [{ x: e + 74, y: m.y - 70 + 4 * s(b + .5), grip: 1 }, { x: e + 64, y: m.y - 64 + 4 * s(b + .5), grip: 1 }], behind: m.behind, mid: m.mid, front: m.front, bare: 1 }; }
    const d = (o.dist === undefined ? t * B.pace(p) : o.dist) / B.frame(p).body, w = d / 58, c = w / 2.3, pd = q => [-4 + 24 * Math.cos(c + q), -76 + 24 * s(c + q)], ft = q => { const v = pd(q); return { x: v[0] - 7, y: v[1] - 25, r: .12 + .22 * s(c + q - .5) }; }, f1 = pd(Math.PI), f0 = pd(0), fr = B.amb('#FF5D73'), T = B.tones('#FF5D73'), mt = B.tones('#8A847C'), dk = '#4A3428';
    const wheel = X => at(X, -58, () => { B.stroke(circ(0, 0, 52), 13, dk); B.arc(0, 0, 52, -1.4, -.1, 4, mix(dk, B.light.rim, .45)); B.stroke(circ(0, 0, 43), 4, '#CFC6B8'); for (let i = 0; i < 8; i++) { const a = w + i * Math.PI / 4; line([[Math.cos(a) * 6, s(a) * 6], [Math.cos(a) * 43, s(a) * 43]], 2.6, '#CFC6B8'); } form(circ(0, 0, 8), mt, { s: 3, r: 2 }); });
    const crank = (v, near) => { line([[-4, -76], v], 8, near ? mt.b : mt.s); form(B.rrect(v[0] - 15, v[1] - 4, 30, 9, 4), dk, { s: 2, r: 2 }); }, tube = (a, b, q = 11) => form(limb(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b, q * .55, q * .55), T, { s: 4, r: 2.5 });
    return { hip: [-36, -170 + 2 * s(c * 2)], a: .3 + .025 * s(c), ha: .03, off: .16, legs: [ft(Math.PI), ft(0)], arms: [{ x: 74, y: -197, grip: 1 }, { x: 66, y: -200, grip: 1 }], behind: () => { crank(f1, 0); }, mid: () => { wheel(-100); wheel(102); tube([-100, -58], [-4, -76]); tube([-100, -58], [-34, -138]); tube([-4, -76], [-36, -146], 12); tube([-30, -132], [64, -140], 13); tube([-4, -76], [66, -132], 13); tube([66, -150], [102, -58], 12); line([[-34, -136], [-38, -156]], 8, mt.b); form(blob([[-70, -160], [-60, -170], [-20, -166], [-8, -158], [-30, -152], [-62, -150]], .8), dk, { s: 4, r: 3 }); form(circ(-4, -76, 15), mt, { s: 5, r: 3 }); line([[66, -148], [62, -186]], 9, mt.b); curve([62, -186], [64, -202], [86, -198], 9, dk); form(circ(84, -164, 9), '#FFD257', { s: 3, r: 2 }); crank(f0, 1); }, bare: 1 }; },
  // feet go out from under them, down they come, and they sit there seeing stars. With nothing under them they just keep tumbling
  fall: (p, t, o) => { if (o.air) { const w = q => s(t * 7 + q); return { hip: [-6 + 10 * s(t * 1.3), -205 + 9 * s(t * 2.1)], a: -.75 + .22 * s(t * 1.7), ha: -.32 + .16 * s(t * 2.3), off: -.5, legs: [{ x: 62 + 14 * w(1), y: -250 + 26 * w(0), r: -.8 }, { x: 74 + 12 * w(3), y: -196 + 28 * w(2.2), r: -.7 }], arms: [{ x: -36 + 22 * w(1), y: -384 + 18 * w(.4), open: 1, side: 1 }, { x: -146 + 16 * w(2), y: -330 + 26 * w(2.6), open: 1, side: 1 }], air: 1, behind: () => { for (let i = 0; i < 6; i++) { const u = (t * 1.9 + hash(i, 3)) % 1, X = -190 + i * 74 + hash(i, 5) * 26; B.alpha(.5 * s(u * Math.PI), () => line([[X, 60 - u * 620], [X, -20 - u * 620 - 60 * hash(i, 7)]], 7, '#FFFFFF')); } } }; }
    const K = (hip, a, ha, off, F, N, HF, HN) => ({ hip, a, ha, off, legs: [{ x: F[0], y: F[1], r: F[2] }, { x: N[0], y: N[1], r: N[2] }], arms: [{ x: HF[0], y: HF[1] }, { x: HN[0], y: HN[1] }] }), wob = s(t * 15), q = t - .35;
    const P = tween([[0, K([0, -122], 0, 0, 0, [8, -21, 0], [-8, -21, 0], [48, -128], [-40, -124])], [.18, K([4, -120], .2, .12, .1, [10, -21, 0], [-10, -23, .15], [92, -196 + 12 * wob], [-84, -190])], [.42, K([-12, -116], -.34, -.2, -.25, [36, -30, -.4], [54, -46, -.55], [30, -300 - 12 * wob], [-104, -262 + 14 * wob])], [.66, K([-30, -86], -.78, -.42, -.55, [52, -112, -1], [66, -92, -.95], [-8, -262], [-134, -196])], [.84, K([-34, -33], -.5, .06, -.2, [62, -40, -1.15], [70, -28, -1.1], [-96, -40], [-122, -12]), x => x * x], [.97, K([-34, -50], -.42, -.1, -.25, [62, -52, -1.25], [72, -44, -1.2], [-92, -30], [-116, -16]), B.out], [1.12, K([-34, -33], -.34, .1, -.1, [66, -26, -1.05], [66, -21, -1.0], [-86, -12], [-112, -10]), x => x * x], [1.5, K([-34, -33], -.3, 0, -.12, [66, -26, -1.05], [66, -21, -1.0], [-86, -12], [-112, -10])]], q);
    const dz = pr(q, 1.05, 1.5); if (dz) { P.ha += .1 * s(t * 3.1) * dz; P.off += .05 * s(t * 3.1) * dz; } P.open = 1; P.face = q > .97 ? 'worried' : 'surprised'; const hit = pr(q, .84, 1.4);
    P.behind = () => { if (hit > 0 && hit < 1) for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1, e = B.out(hit); B.alpha(.7 * (1 - hit), () => fill(circ(-34 + d * (46 + (34 + i * 13) * e), -12 - (i % 3) * 13 * e, 9 + 15 * e), '#FFF3E0')); } }; P.over = (hx, hy) => { if (dz) for (let i = 0; i < 4; i++) { const a = t * 3.4 + i * B.TAU / 4, b = s(a); B.alpha(dz * (.55 + .45 * (b + 1) / 2), () => B.spark(hx + Math.cos(a) * 92, hy - 112 + b * 20, (15 + 5 * b) * dz, i % 2 ? '#FFD257' : '#FFFFFF')); } }; return P; },
  // flat on their back, one knee up, looking at the ceiling or fast asleep
  lie_down: (p, t, o) => { const b = s(t * 1.7), z = p.face === 'asleep', up = o.bed ? -104 : 0; return { hip: [96, -33 + up], a: -1.47, ha: -1.2 + .02 * b, off: -1.12, flat: 1, bed: o.bed, lookUp: !z, legs: [{ x: 190, y: -24 + up, r: -1.25 }, { x: 144, y: -21 + up, r: .06 * s(t * 3) * (z ? 0 : 1) }], arms: [{ x: -76, y: -26 + up, side: 1 }, { x: 44, y: -72 - 3 * b + up, side: 1 }], late: 1, over: (hx, hy) => { if (z) for (let i = 0; i < 3; i++) { const u = (t * .38 + i / 3) % 1, X = hx - 6 + u * 66 + 9 * s(u * 7), Y = hy - 104 - u * 118, q = 9 + u * 15; B.alpha(s(u * Math.PI), () => line([[X - q, Y - q], [X + q, Y - q], [X - q, Y + q], [X + q, Y + q]], 7, '#FFF6E6')); } },
    behind: o.bed && (() => { const wd = '#C9774A', wd2 = '#E89A5C', sh = B.tones('#FFF6E6'); for (const d of [-226, 236]) form(B.rrect(d - 9, -40, 18, 42, 6), wd, { s: 6, r: 3 }); form(B.rrect(-262, -210, 34, 178, 15), wd2, { s: 10, r: 5 }); form(B.rrect(236, -156, 30, 124, 13), wd2, { s: 9, r: 5 }); form(B.rrect(-240, -62, 490, 30, 10), wd, { s: 9, r: 4 }); form(B.rrect(-234, -106, 476, 50, 20), sh, { s: 13, r: 4 }); form(blob([[-232, -112], [-226, -146], [-170, -160], [-96, -148], [-74, -118], [-100, -100], [-206, -98]], .9), { b: '#FFFFFF', s: '#D9C9F2', r: '#FFFFFF' }, { s: 13, r: 4 }); }),
    front: o.bed && (() => { const c = B.amb('#5DB4FB'), q = new Path2D(); q.moveTo(74, -186 - 2 * b); q.bezierCurveTo(108, -196, 128, -206, 152, -196); q.bezierCurveTo(196, -178, 226, -156, 246, -138); q.quadraticCurveTo(254, -96, 248, -54); q.quadraticCurveTo(206, -42, 164, -54); q.quadraticCurveTo(122, -42, 84, -54); q.quadraticCurveTo(62, -112, 74, -186 - 2 * b); q.closePath(); form(q, '#5DB4FB', { s: 17, r: 5 }); B.inside(q, () => { for (const v of [112, 160, 208]) line([[v + 6, -230], [v, -40]], 6, mix(c, '#FFFFFF', .3)); for (const v of [-136, -92]) line([[50, v], [270, v + 6]], 6, mix(c, '#FFFFFF', .3)); fill(blob([[56, -196], [104, -204], [98, -120], [104, -44], [60, -44], [52, -120]], .5), '#FFF6E6'); }); }) }; }
};
B.rigs = k => !!RIG[k]; B.feel = p => p.face === 'calm' && FEEL[p.doing] || p.face;
const rigged = (p, x, y, z, t, o) => {
  if (p.mount && p.doing === 'ride' && !o.mount) o = Object.assign({}, o, { mount: B.saddle(p, t, o) });
  const [A, Bd] = shape(p), dir = o.dir || 1, sd = o.seed || 0, k = A.body, li = Bd.lim * (p.age === 'kid' ? .95 : 1), ak = k * A.arm, R = RIG[p.doing](p, t, o), skin = skinTones(S.skin[p.skin]), top = B.tones(S.colour[p.top]), bot = B.tones(S.colour[p.bottom]), shoe = B.tones('#4B352E'), hipY = -122 * k, shY = hipY - 112 * k;
  if (R.face && ['surprised', 'calm', 'happy'].includes(p.face)) p = Object.assign({}, p, { face: R.face });
  const farC = T => ({ b: mix(T.b, T.s, .6), s: T.s, r: mix(T.b, T.s, .35) }), plus = (a, b) => [a[0] + b[0], a[1] + b[1]], H = [R.hip[0] * k, R.hip[1] * k], neck = plus(H, turn(R.a, 0, -112 * k)), C = plus(neck, turn(R.off, 0, -103 * A.head));
  let lx = .72, ly = R.lookUp ? -.55 : 0; const HX = x + dir * C[0] * z, HY = y + C[1] * z; if (o.look && !R.lookUp) { const dx = o.look[0] - HX, dy = o.look[1] - HY, l = Math.hypot(dx, dy) || 1, m = Math.min(1, l / (190 * z)), q = turn(-R.ha, dx / l * m * dir, dy / l * m); lx = q[0]; ly = q[1]; } lx = R.flat ? (p.face === 'asleep' ? .25 : .45) : cl(Math.max(.55, lx), -1, 1); ly = cl(ly, -.6, .6);
  B.at(x, y, () => {
    if (!o.noShadow && !R.wet && !R.air) { const w = R.flat ? 196 : p.doing === 'ride' ? 150 : p.doing === 'climb' ? 62 : 104, X = R.flat ? 0 : p.doing === 'climb' ? 70 : 0; if (!o.mount) B.alpha(.32, () => fill(ell(X * k, 3, (R.bed ? 270 : w) * k, 12), B.light.shade === '#3A1C14' ? '#1E1210' : B.light.shade)); }
    const prop = f => f && (o.mount ? f() : at(0, 0, f, k)), sh = Bd.sh * k * .8, hip = Bd.hip * k * .84, wa = Bd.wa * k * .88, w = Bd.hip / 52;
    const lg = [], leg = near => { const f = R.legs[near], T = near ? bot : farC(bot), hp = plus(H, turn(R.a, (near ? -7 : 8) * k * w, -4 * k)), an = within(hp, [f.x * k, f.y * k], 101 * k), kn = joint(hp, an, 51 * k, 51 * k, f.side || 1), Q = through(hp, kn, an); lg.push([.34, .68].map(u => { const q = B.bez(hp, Q, an, u), v = turn(-R.a, q[0] - H[0], q[1] - H[1]); return [v[0], v[1] + hipY]; })); at(an[0], an[1], () => shoeAt(-2 * k, 21 * k, k, near ? shoe : farC(shoe)), 1, 1, f.r); form(limb(hp, through(hp, kn, an), an, 25 * k * li, 15.5 * k * li), T, { s: 9, r: 3 }); at(an[0], an[1], () => form(B.rrect(-17.5 * k * li, -8 * k, 35 * k * li, 13 * k, 5 * k), { b: mix(T.b, '#FFFFFF', .14), s: T.s, r: T.r }, { s: 6, r: 3 }), 1, 1, f.r * .6); };
    const arm = near => { const f = R.arms[near], T = near ? top : farC(top), HT = near ? skin : { b: mix(skin.b, skin.s, .6), s: skin.s, r: mix(skin.b, skin.s, .3) }, S0 = plus(H, turn(R.a, (near ? -9 : 13) * k, -85 * k)), h = within(S0, [f.x * k, f.y * k], 116 * ak), e = joint(S0, h, 60 * ak, 57 * ak, f.side || -1), Q = through(S0, e, h, .74), ang = Math.atan2(h[1] - Q[1], h[0] - Q[0]), hs = 1.0 * ak * (li * .5 + .5);
      at(h[0], h[1], () => { if (f.open || R.open) for (const v of [-.6, -.08, .44]) form(limb([5, 0], [14 * Math.cos(v), 14 * s(v)], [29 * Math.cos(v), 29 * s(v)], 8.5, 7), HT, { s: 3, r: 3 }); form(limb([0, 1], [9, 3], [15, 0], 12.5, 11.5), HT, { s: 5, r: 3 }); form(limb([2, -6], [8, -13], [15, -11], 6, 5), HT, { s: 2, r: 2 }); }, hs, hs, ang);
      const cu = B.bez(S0, Q, h, .93); form(limb(S0, Q, cu, 21 * k * li, 14 * k * li), T, { s: 7, r: 4 }); at(cu[0], cu[1], () => form(B.rrect(-4 * k, -16 * k * li, 13 * k, 32 * k * li, 6 * k), cuff(p, T), { s: 5, r: 2 }), 1, 1, ang); };
    const hd = pass => at(C[0], C[1], () => head(p, t, lx, ly, sd, o.talk, pass), A.head, A.head, R.ha + lx * .03);
    if (R.bed) prop(R.behind); if (R.flat && p.hair === 'long') at(C[0], C[1], () => { B.g.scale(1, .62); head(p, t, 0, 0, sd, 0, 'back'); }, A.head, A.head, 1.36); else hd('back'); if (!R.bed) prop(R.behind); leg(0); arm(0); prop(R.mid); leg(1);
    form(limb(plus(C, turn(R.ha, 0, 76 * A.head)), neck, plus(H, turn(R.a, 0, -96 * k)), 25 * k, 27 * k), { b: skin.s, s: mix(skin.s, '#5A1A5A', .2), r: skin.s }, { s: 8, r: 0 });
    at(H[0], H[1], () => { B.g.translate(0, -hipY); trunk(p, top, { sh, wa, hip, hipY, shY, k, hx: 0, lxl: lx, li, lg, side: 1, t }); }, 1, 1, R.a);
    if (R.late) { hd(); arm(1); } else { arm(1); hd(); } prop(R.front); if (R.over) R.over(C[0], C[1]);
  }, z * dir, z);
  B.lastThumbs = B.lastArms = null; return { head: [HX, HY], hand: [HX, HY] };
};
B.gaitT = (p, doing) => gaitOf(Object.assign({}, p, { doing })).T;
// ---- the whole person. (x,y) = the ground between their feet, z = size (1 is about 470 tall).
// o: look [x,y] on the picture = the thing their eyes are on. t = seconds. dir 1 faces right, -1 left.
B.drawPerson = (p, x, y, z, t, o = {}) => {
  if (p.face === 'calm' && FEEL[p.doing]) p = Object.assign({}, p, { face: FEEL[p.doing] }); if (RIG[p.doing]) return rigged(p, x, y, z, t, o);
  const [A, Bd] = shape(p), pose = o.from && o.k < 1 ? blend(D[o.from](t), D[p.doing](t), B.sm(o.k)) : D[p.doing](t), dir = o.dir || 1, sd = o.seed || 0, G = pose.gait && !(o.from && o.k < 1) ? gaitOf(p) : null, gu = G ? t / G.T + sd * .13 : 0, side = !!G, k = A.body, li = Bd.lim * (p.age === 'kid' ? .95 : 1);
  if (o.pose) Object.assign(pose, o.pose);
  const skin = skinTones(S.skin[p.skin]), top = B.tones(S.colour[p.top]), bot = B.tones(S.colour[p.bottom]), shoe = B.tones('#4B352E');
  const br = s(t * 2.1 + sd) * 2, sit = pose.sit ? 30 * k : 0, bob = G ? G.bob * (p.doing === 'run' ? Math.abs(s((gu + .07) * B.TAU)) : .5 - .5 * Math.cos((gu * 2 - .22) * B.TAU)) * A.body : pose.bob || 0; if (G) { pose.lean = G.lean; pose.tilt = 0; }
  const hipY = -122 * k + sit, shY = hipY - 112 * k - br, hx = (pose.lean || 0) * 150 + (A.stoop || 0), hdY = shY - 103 * A.head - br * .5 - (p.build === 'broad' ? 3 : 0) + (pose.duck || 0);
  // where the eyes point, worked out from the real position of the head on the picture
  let lx = .45 * dir, ly = 0;
  const HX = x + dir * hx * z, HY = y + (hdY - bob) * z;
  if (o.look) { const dx = o.look[0] - HX, dy = o.look[1] - HY, l = Math.hypot(dx, dy) || 1, m = Math.min(1, l / (190 * z)); lx = dx / l * m; ly = dy / l * m; }
  if (side) { lx = dir * cl(Math.max(.72, lx * dir), -1, 1); ly = cl(ly, -.5, .5); } // eyes on the road
  ly = cl(ly + (pose.nod || 0), -1, 1);
  const lxl = lx * dir;                         // in the person's own (maybe flipped) space
  B.at(x, y, () => {
    if (!o.noShadow) B.alpha(.32, () => fill(ell(0, 3, 92 * k * (Bd.hip / 52), 13), B.light.shade === '#3A1C14' ? '#1E1210' : B.light.shade));
    B.g.translate(0, -bob);
    const sh = Bd.sh * k * (side ? .8 : 1), hip = Bd.hip * k * (side ? .84 : 1), wa = Bd.wa * k * (side ? .88 : 1);
    const farC = T => ({ b: mix(T.b, T.s, .6), s: T.s, r: mix(T.b, T.s, .35) });
    B.at(hx, hdY, () => head(p, t, lxl, ly, sd, 0, 'back'), A.head, A.head, (pose.tilt || 0) + lxl * .035 + (pose.lean || 0) * .5);
    // legs, from the side: the far one first and a bit darker
    const lg = [], hang = (a, c, b) => lg.push([B.bez(a, c, b, .34), B.bez(a, c, b, .68)].map(q => [q[0] - hx * .5, q[1]]));
    if (side) for (const near of [0, 1]) {
      const f = step(G, gu + (near ? 0 : .5)), w = Bd.hip / 52, fx = f.x * k + (near ? -3 : 7) * k, fy = -f.y * k + bob, C = near ? bot : farC(bot), hp = [(near ? -7 : 8) * k * w + hx * .12, hipY - 4], piv = f.r > 0 ? 27 * k : -16 * k; // rolls over the toe or the heel
      const c = Math.cos(f.r), q = s(f.r), an = [fx + piv + (2 * k - piv) * c + 21 * k * q, fy + (2 * k - piv) * q - 21 * k * c], kn = joint(hp, an, 51 * k, 51 * k, 1);
      B.g.save(); B.g.translate(fx + piv, fy); B.g.rotate(f.r); B.g.translate(-piv, 0); shoeAt(0, 0, k, near ? shoe : farC(shoe)); B.g.restore(); hang(hp, through(hp, kn, an), an);
      form(limb(hp, through(hp, kn, an), an, 25 * k * li, 15.5 * k * li), C, { s: 9, r: 3 }); at(an[0], an[1], () => form(B.rrect(-17.5 * k * li, -8 * k, 35 * k * li, 13 * k, 5 * k), { b: mix(C.b, '#FFFFFF', .14), s: C.s, r: C.r }, { s: 6, r: 3 }), 1, 1, f.r * .6);
    }
    // legs
    const ft = pose.f || [[-27, 0], [27, 0]];
    if (sit) { // on a round stool: thighs come forward, knees bend, feet flat on the floor
      const sy = hipY + 20 * k, w = 23 * k * li, far = { b: mix(bot.b, bot.s, .55), s: bot.s, r: mix(bot.b, bot.s, .3) };
      if (!o.noStool) { form(B.rrect(-hip - 10 * k, sy + 4, hip * 2 + 4 * k, -sy - 4, 12 * k), '#A9764A', { s: 14, r: 4 }); for (const q of [.4, .72]) curve([-hip - 8 * k, sy - sy * q], [-8 * k, sy - sy * q + 10 * k], [hip - 8 * k, sy - sy * q], 5 * k, mix(B.amb('#A9764A'), '#8E2A5E', .35)); form(B.rrect(-hip - 18 * k, sy - 6 * k, hip * 2 + 20 * k, 20 * k, 10 * k), '#C99A66', { s: 6, r: 4 }); }
      const leg = (hx0, kx, T, up) => { const ky = hipY - 2 * k - up; hang([hx0, hipY], [kx * 1.25, ky - 26 * k], [kx + 4 * k, -21 * k]); shoeAt(kx + 7 * k, -up * .4, k, shoe); form(limb([kx - 2 * k, ky + 6 * k], [kx + 7 * k, ky * .5], [kx + 2 * k, -21 * k - up * .4], w * .82, w * .66), T, { s: 8, r: 3 }); form(B.rrect(kx + 2 * k - w * .74, -25 * k - up * .4, w * 1.48, 13 * k, 5 * k), { b: mix(T.b, '#FFFFFF', .14), s: T.s, r: T.r }, { s: 6, r: 3 }); form(limb([hx0, hipY + 1 * k], [(hx0 + kx) / 2, hipY - 9 * k], [kx, ky], w * 1.16, w * .95), T, { s: 10, r: 4 }); };
      leg(hip * .35, hip * .35 + 84 * k, far, 7 * k); leg(-hip * .42, -hip * .42 + 92 * k, bot, 0); }
    else if (!side) [0, 1].forEach(i => { const f = ft[i], d = i ? 1 : -1, fx = f[0] * k * (Bd.hip / 52), fy = -f[1] * k + (bob && !pose.f ? 0 : 0); shoeAt(fx + 4, fy, k, shoe); hang([d * hip * .46, hipY - 6], [(d * hip * .5 + fx) / 2, (hipY + fy) / 2], [fx, fy - 21 * k]); form(limb([d * hip * .46, hipY - 6], [(d * hip * .5 + fx) / 2 + (f[1] ? 14 : 0), (hipY + fy) / 2], [fx, fy - 21 * k], 27 * k * li, 16.5 * k * li), bot, { s: 9, r: 3 }); form(B.rrect(fx - 18.5 * k * li, fy - 25 * k, 37 * k * li, 13 * k, 5 * k), { b: mix(bot.b, '#FFFFFF', .14), s: bot.s, r: bot.r }, { s: 6, r: 3 }); });
    B.g.save(); B.g.translate(hx * .5, 0);
    // arms
    const up = pose.up || 0, headTurn = (pose.tilt || 0) + lxl * .035 + (pose.lean || 0) * .5, SL = [-sh * .86, shY + 24 * k - up], SR = [sh * .86, shY + 24 * k - up], ak = k * A.arm;
    const thumbs = [], grab = {};
    const arm = (S0, h, d, a, opt, eb) => {
      const H1 = [h[0] * ak * (Bd.sh / 56) ** .5, shY + 6 + h[1] * ak - up], G = grab[d < 0 ? 'L' : 'R'], waves = d > 0 && pose.swing !== undefined, placed = waves || (d > 0 && pose.elbowAt && !G), elbow = [0, 0]; let grips = 0;
      if (waves) { const w = lerp(ak, 1, .25), l = lerp(72, 82, pose.raise) * w, lean = lerp(2.9, pose.swing, pose.raise); elbow[0] = lerp(S0[0] + 16 * w, Math.max(S0[0] + 56 * w, 92 * A.head), pose.raise); elbow[1] = S0[1] + lerp(54, -8, pose.raise) * w; H1[0] = elbow[0] + s(lean) * l; H1[1] = elbow[1] - Math.cos(lean) * l; }
      const onFace = !G && pose.touch > 0 && pose.face && pose.face[d < 0 ? 'L' : 'R'], stretch = 1 + (pose.stretch || 0);
      if (onFace) { const [u, v] = turn(headTurn, onFace[0] * A.head, onFace[1] * A.head); H1[0] = lerp(H1[0], hx * (pose.cry ? 1 : .5) + u, pose.touch); H1[1] = lerp(H1[1], hdY + v, pose.touch); }
      // an arm is only so long. A bit longer when it crosses the body, because the shoulder comes along
      if (!G && !waves && !(pose.touch > .5 && onFace)) { const near = within(S0, H1, (h[0] * d < 0 ? 150 : 116) * ak * stretch); H1[0] = near[0]; H1[1] = near[1]; }
      if (G) { H1[0] = lerp(H1[0], G.x, G.w); H1[1] = lerp(H1[1], G.y, G.w); const ex = H1[0] - S0[0], ey = H1[1] - S0[1], q = Math.hypot(ex, ey), M = 150 * ak; if (q > M) { H1[0] = S0[0] + ex / q * M; H1[1] = S0[1] + ey / q * M; } grips = G.hold && G.w > .97 && q < M + 14 ? G.inw : 0; if (G.w > .3 && !grips && !G.hold) opt = G.fist ? {} : { open: 1 }; }
      const mx = (S0[0] + H1[0]) / 2, my = (S0[1] + H1[1]) / 2, dx = H1[0] - S0[0], dy = H1[1] - S0[1], l = Math.hypot(dx, dy), L = 112 * ak * stretch, bend = Math.sqrt(Math.max(0, L * L - l * l)) * .5 + 6;
      let nx = -dy / (l || 1), ny = dx / (l || 1); if (eb ? ny < 0 : (nx * d < 0 && Math.abs(nx) > .25) || (Math.abs(nx) <= .25 && ny < 0)) { nx = -nx; ny = -ny; }
      if (!waves && placed) { elbow[0] = S0[0] + pose.elbowAt[0] * ak; elbow[1] = S0[1] + pose.elbowAt[1] * ak; }
      // the elbow: a pose can say where it is, or it follows from how long the arm is
      const E = placed ? elbow : [mx + nx * bend * .92, my + ny * bend * .92], ang = Math.atan2(H1[1] - E[1], H1[0] - E[0]);
      const hs = 1.02 * lerp(ak, 1, .3) * (li * .5 + .5), held = (T, k2, dy2) => hand(H1[0] + Math.cos(ang) * 7, H1[1] + Math.sin(ang) * 7 + dy2, ang + (a || 0), T, hs * k2, opt, d);
      if (grips) { palm(H1[0] - grips * 5, H1[1], grips, skin, hs); thumbs.push([H1[0] - grips * 5, H1[1], grips, hs]); }
      else { if (onFace) B.alpha(pose.touch * .75, () => held({ b: skin.s, s: skin.s, r: skin.s }, 1.24, 2)); held(skin, 1, 0); } // skin on skin: a darker edge, or the hand disappears in the face
      const cu = [lerp(E[0], H1[0], .86), lerp(E[1], H1[1], .86)], w = n => n * k * li;
      form(sleeve(S0, E, cu, w(22), w(18), w(14.5)), top, { s: 7, r: 4 });
      at(cu[0], cu[1], () => form(B.rrect(-4 * k, -16.5 * k * li, 13 * k, 33 * k * li, 6 * k), cuff(p, top), { s: 5, r: 2 }), 1, 1, ang);
      return H1;
    };
    // holding: palm and fingers go behind the thing, the thing is drawn, then the thumbs go over it
    const hd = o.held, back0 = hx * .5; let item = null, frontArms = pose.front;
    if (hd) { const g0 = pose.grip || [38, 58], hw = B.gripWidth(hd.n) * hd.s / 100, one = pose.one, gx = one ? g0[0] * ak + hw : g0[0] * ak * (p.doing === 'read' ? .4 : .25), gy = shY + 14 + Math.max(g0[1] * ak, B.gripHeight(hd.n) * hd.s / 100); frontArms = 1; const hy2 = gy + 5 + (hd.n.face ? B.gripHeight(hd.n) * hd.s / 100 * .5 : 0); if (!one) grab.L = { x: gx - hw, y: hy2, w: 1, inw: 1, hold: 1 }; grab.R = one ? { x: gx - hw, y: hy2, w: 1, inw: 1, hold: 1 } : { x: gx + hw, y: hy2, w: 1, inw: -1, hold: 1 }; item = () => B.at(gx, gy, () => B.drawThing(hd.n, 0, 0, hd.s, t, { stiff: 1 }), dir, 1); }
    if (o.reach) for (const sd2 of ['left', 'right']) { const q = o.reach[sd2]; if (!q || q.w <= 0) continue; frontArms = 1; grab[(sd2 === 'left') === (dir > 0) ? 'L' : 'R'] = { x: (q.x - x) * dir / z - back0, y: (q.y - y) / z + bob, w: q.w, inw: q.inw * dir, hold: q.hold, fist: q.fist, after: q.after }; }
    // swinging arms: the far one behind the body, the near one in front, always opposite to the legs
    const swing = side && !hd && !o.reach, sway = near => { const a = -Math.cos((gu + (near ? 0 : .5)) * B.TAU + .25) * G.arm, up1 = 55 * ak, up2 = 50 * ak, sx = (near ? -9 : 13) * k, sy = shY + 27 * k, run = p.doing === 'run', th = a + (run ? -.22 : 0), el = G.bend + (run ? a * .35 : B.sm(cl((a / G.arm + .5) / 1.5)) * .3), e = [sx + s(th) * up1, sy + Math.cos(th) * up1], h = [e[0] + s(th + el) * up2, e[1] + Math.cos(th + el) * up2], S0 = [sx, sy], C = through(S0, e, h, .74), ang = Math.atan2(h[1] - e[1], h[0] - e[0]), T = near ? top : farC(top), hs = 1.0 * ak * (li * .5 + .5), HT = near ? skin : { b: mix(skin.b, skin.s, .6), s: skin.s, r: mix(skin.b, skin.s, .3) }; at(h[0], h[1], () => { form(limb([0, 1], [9, 3], [15, 0], 12.5, 11.5), HT, { s: 5, r: 3 }); form(limb([2, -6], [8, -13], [15, -11], 6, 5), HT, { s: 2, r: 2 }); }, hs, hs, ang - (run ? .25 : .12)); // a loose hand, thumb to the front
      const cu = B.bez(S0, C, h, .93); form(limb(S0, C, cu, 21 * k * li, 14 * k * li), T, { s: 7, r: 4 }); at(cu[0], cu[1], () => form(B.rrect(-4 * k, -16 * k * li, 13 * k, 32 * k * li, 6 * k), cuff(p, T), { s: 5, r: 2 }), 1, 1, ang); };
    if (swing) sway(0);
    const useL = !swing && frontArms && (grab.L || (pose.front && ['think', 'take', 'hold', 'read', 'sit', 'shiver', 'fight', 'hug'].includes(p.doing))), useR = !swing && frontArms && (grab.R || pose.front);
    if (!swing && !useL && !(pose.late && (pose.cry || p.doing === 'cheer'))) arm(SL, pose.L, -1, 0, { open: pose.open && pose.L[1] < 90 && p.doing !== 'wave' }, pose.eR && pose.L[1] < 90);
    if (!swing && !useR && !pose.late) arm(SR, pose.R, 1, pose.wR, { open: pose.open, point: pose.point }, pose.eR);
    // neck
    form(limb([hx * .4, hdY + 78], [hx * .3, shY - 8], [0, shY + 16], 25 * k, 27 * k), { b: skin.s, s: mix(skin.s, '#5A1A5A', .2), r: skin.s }, { s: 8, r: 0 });
    // top
    trunk(p, top, { sh, wa, hip, hipY, shY, k, hx, lxl, li, lg, side, t });
    if (swing) sway(1);
    const wait = []; for (const [use, q, go] of [[useR, 'R', () => arm(SR, pose.R, 1, pose.wR, { open: pose.open }, 1)], [useL, 'L', () => arm(SL, pose.L, -1, 0, { open: p.doing === 'take' }, 1)]]) if (use) grab[q] && grab[q].after ? wait.push(go) : go();
    B.lastArms = wait.length ? () => B.at(x, y, () => { B.g.translate(back0, -bob); wait.forEach(q => q()); }, z * dir, z) : null;
    const over = () => thumbs.forEach(q => thumb(q[0], q[1], q[2], skin, q[3])); if (item) { item(); over(); }
    B.lastThumbs = item ? null : () => B.at(x, y, () => { B.g.translate(back0, -bob); over(); }, z * dir, z);
    B.g.restore();
    // head on top of everything
    const shut = p.face + '_shut', faceNow = pose.cry && pose.touch > .35 && S.face[shut] ? Object.assign({}, p, { face: shut }) : p; // the eyes close while the fists rub them
    B.at(hx, hdY, () => head(faceNow, t, lxl, ly, sd, pose.talk || o.talk), A.head, A.head, (pose.tilt || 0) + lxl * .035 + s(t * 1.3 + sd) * .012 + (pose.lean || 0) * .5);
    if (pose.late) { B.g.translate(hx * .5, 0); if (pose.cry) B.g.translate(-hx * .5, 0); if (p.doing === 'cheer') arm(SL, pose.L, -1, 0, { open: 1 }); if (!pose.cry) arm(SR, pose.R, 1, pose.wR, { open: pose.open, point: pose.point }, pose.eR); }
    if ((pose.cry || p.tears) && !p.unknown) B.at(hx, hdY, () => tears(p, t, lxl, ly), A.head, A.head, (pose.tilt || 0) + lxl * .035 + (pose.lean || 0) * .5); if (pose.cry) { arm(SL, pose.L, -1, 0, {}); arm(SR, pose.R, 1, 0, {}); }
    if (p.doing === 'think' && !hd) { B.g.translate(hx * .5, 0); arm(SR, pose.R, 1, 0, {}, 1); }
  }, z * dir, z);
  return { head: [HX, HY], hand: [x + dir * (pose.grip || pose.R)[0] * k * z, y + (shY + 6 + (pose.grip || pose.R)[1] * k - bob) * z] };
};
// ---- two people really touching. pa stands on the left, pb on the right, cx is the middle between them.
// Whoever is reaching is drawn last, and a hand that goes round somebody's back is drawn over both.
const spot = (p, x, y, z, dir, ps) => { const [A, Bd] = shape(p), k = A.body, hx = (ps.lean || 0) * 150 + (A.stoop || 0), sy = -234 * k - (ps.bob || 0); return { k, x, dir, w: Math.max(Bd.sh * 1.04, Bd.wa * 1.06, Bd.hip) * k * z, head: [x + dir * (hx + 0) * z, y + (sy - 103 * A.head) * z], r: 91 * A.head * z, sh: q => [x + dir * (hx * .5 + q * Bd.sh * .86 * k) * z, y + (sy + 24 * k) * z], at: (u, v) => [x + dir * (hx * .5 + u * k) * z, y + (sy + v * k) * z] }; };
B.pairs = { fight: 1, hug: 1 };
const HITS = [[.6, 0, 0], [1.12, 0, 1], [2.1, 1, 0], [2.62, 1, 1]]; // when, who throws it, 0 = into the guard 1 = on the cheek
B.pairWidth = (kind, pa, pb, z) => { const [a, a2] = shape(pa), [b, b2] = shape(pb); if (kind === 'fight') return (184 * (a.head + b.head) / 2 + 92 * Math.min(a.body * a.arm, b.body * b.arm)) * z; const wa = Math.max(a2.sh, a2.wa) * a.body, wb = Math.max(b2.sh, b2.wa) * b.body; return ((wa + wb) * 1.02 + (Math.abs(a.body - b.body) > .12 ? 34 : 62)) * z; };
B.drawPair = (kind, pa, pb, cx, y, z, t, o = {}) => {
  const W = B.pairWidth(kind, pa, pb, z), P = [pa, pb], dirs = [1, -1], small = B.frame(pa).body < B.frame(pb).body ? 0 : 1, sd = [o.seed || 1, (o.seed || 1) + 3];
  if (kind === 'hug') {
    const sq = .5 + .5 * s(t * 2.1), sway = s(t * 1.25), inn = B.sm(pr(t, .1, .75)), dh = B.frame(P[1 - small]).body - B.frame(P[small]).body, X = i => cx + (i ? 1 : -1) * (W / 2 + (1 - inn) * 70 * z);
    const ps = [0, 1].map(i => ({ lean: (-.02 + .02 * sq + (i !== small ? dh * .42 : 0)) * inn, tilt: (i !== small && dh > .12 ? .14 : -.07 - .03 * sq) * inn, bob: 0, up: 3 * sq })), Q = [0, 1].map(i => spot(P[i], X(i), y, z, dirs[i], ps[i]));
    const hands = i => { const q = Q[1 - i], lo = i === 1 ? 1 : 0, pat = i ? 0 : 5 * Math.max(0, s(t * 5)), near = q.at(20, i !== small && dh > .12 ? 30 : lo ? 88 : 62), far = q.at(-26, (i !== small && dh > .12 ? 44 : lo ? 92 : 40) - pat); const [L, R] = [{ x: near[0], y: near[1], w: inn, inw: 1 }, { x: far[0], y: far[1], w: inn, inw: 1, after: inn > .5 }]; return i ? { left: R, right: L } : { left: L, right: R }; };
    B.g.save(); B.g.translate(cx, y); B.g.rotate(.022 * sway * inn); B.g.translate(-cx, -y); const late = [];
    for (const i of [1 - small, small]) { const f = P[i].face; B.drawPerson(Object.assign({}, P[i], { doing: 'hug', face: ['calm', 'happy'].includes(f) ? 'happy' : f }), X(i), y, z, t, { seed: sd[i], look: inn < .6 || !['calm', 'happy', 'delighted'].includes(f) ? Q[1 - i].head : [Q[1 - i].head[0], Q[1 - i].head[1] + 60 * z], dir: dirs[i], pose: ps[i], reach: hands(i) }); if (i !== small && dh > .2) B.lastArms && B.lastArms(); else late.push(B.lastArms); }
    // the arms that go round: under the chins, over the backs
    late.forEach(f => f && f()); B.g.restore(); return;
  }
  const T = 5.2, q = t % T, g = B.sm(pr(q, 3.1, 3.4)) * (1 - B.sm(pr(q, 4.75, 5.05))), push = s(q * 5.2) * g, hop = Math.abs(s(t * 6.4)) * 6 * (1 - g);
  const kick = [0, 0], jab = [[0, 0, 0], [0, 0, 0]]; // how hard each was just hit, and how far each fist is out: [front hand, back hand, winding up]
  for (const [th, who, hard] of HITS) { if (q > th) kick[1 - who] += (hard ? 1 : .4) * Math.exp(-(q - th) * 5.5) * B.sm(pr(q, th, th + .05)); const wind = B.sm(pr(q, th - .34, th - .13)) * (1 - pr(q, th - .13, th)), out = Math.pow(pr(q, th - .13, th), 2) * (1 - B.sm(pr(q, th + .1, th + .38))); jab[who][hard] = Math.max(jab[who][hard], out); jab[who][2] = Math.max(jab[who][2], wind * (hard ? 1 : .6)); }
  const lunge = i => 30 * jab[i][1] + 14 * jab[i][0], X = i => cx + (i ? 1 : -1) * (W / 2 - 10 * z * g - lunge(i) * z), ps = [0, 1].map(i => ({ lean: .06 + .07 * Math.max(jab[i][0], jab[i][1]) - .05 * jab[i][2] - .19 * kick[i] + g * (.05 + (i ? -.05 : .05) * push), tilt: -.16 * kick[i], bob: hop * (i ? .8 : 1), f: [[-48 - lunge(i) * .9, 0], [42 + lunge(i) * .3, 16 * s(Math.min(1, lunge(i) / 30) * Math.PI)]] })), Q = [0, 1].map(i => spot(P[i], X(i), y, z, dirs[i], ps[i]));
  const mid = [(X(0) + X(1)) / 2 + push * 9 * z, (Q[0].sh(1)[1] + Q[1].sh(1)[1]) / 2 + 34 * z], mixp = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const guard = (i, n) => Q[i].at(n ? 62 : 92, (n ? 8 : -8) + 4 * s(t * 6.4 + n * 2)), hands = i => { const u = 1 - i, d = dirs[i], ck = [Q[u].head[0] - d * Q[u].r * .93, Q[u].head[1] + Q[u].r * .42], gd = guard(u, 0), back = Q[i].at(66, 26); let F = mixp(mixp(mixp(guard(i, 0), back, jab[i][2]), [gd[0] - d * 26 * z, gd[1] + 4 * z], jab[i][0]), ck, jab[i][1]), N = guard(i, 1); F = mixp(F, Q[u].at(48, 12), g); N = mixp(N, [mid[0] - d * 9 * z, mid[1]], g); return [{ x: F[0], y: F[1], w: 1, inw: 1, fist: g < .5, after: g > .5 && i === 1 }, { x: N[0], y: N[1], w: 1, inw: 1, fist: 1 }]; };
  const HD = [hands(0), hands(1)], att = q > 1.6 && q < 3.1 ? 1 : 0, late = [];
  const burst = () => { for (const [th, who, hard] of HITS) { const u = pr(q, th, th + .3); if (u <= 0 || u >= 1) continue; const h = HD[who][0], d = dirs[who], c = [h.x + d * (hard ? 40 : 26) * z, h.y]; B.alpha(1 - u * u, () => at(c[0], c[1], () => { const n = hard ? 9 : 7, R = hard ? 1 : .7; if (u < .45) { fill(B.poly([...Array(n * 2)].map((_, j) => { const a = j / n * Math.PI + .2, m = (j % 2 ? 26 : 56) * R * (.6 + u); return [Math.cos(a) * m, s(a) * m]; })), '#FFF3C4'); } for (let j = 0; j < n; j++) { const a = j / n * B.TAU + .4, m = (52 + 74 * B.out(u)) * R; line([[Math.cos(a) * m, s(a) * m], [Math.cos(a) * (m + 26 * (1 - u)), s(a) * (m + 26 * (1 - u))]], 8, j % 2 ? '#FFD257' : '#FFFFFF'); } }, z)); } };
  for (const i of [1 - att, att]) { if (i === att) burst(); const [F, N] = HD[i], f = P[i].face; B.drawPerson(Object.assign({}, P[i], { doing: 'fight', face: ['calm', 'angry'].includes(f) ? kick[i] > .3 ? 'worried' : 'angry' : f }), X(i), y, z, t, { seed: sd[i], look: Q[1 - i].head, dir: dirs[i], pose: ps[i], reach: i ? { left: F, right: N } : { left: N, right: F } }); late.push(B.lastArms); }
  late.forEach(f => f && f());
};
function shoeAt(x, y, k, T) { const p = new Path2D(); p.moveTo(x - 24 * k, y); p.bezierCurveTo(x - 27 * k, y - 26 * k, x - 6 * k, y - 32 * k, x + 8 * k, y - 25 * k); p.bezierCurveTo(x + 22 * k, y - 23 * k, x + 38 * k, y - 18 * k, x + 36 * k, y); p.closePath(); form(p, T, { s: 6, r: 3 }); fill(B.rrect(x - 26 * k, y - 5 * k, 64 * k, 8 * k, 4 * k), B.mix(T.b, '#FFFFFF', .72)); }
B.drawHead = (p, x, y, z, t, lx, ly) => B.at(x, y, () => { head(p, t, lx, ly, 0, 0, 'back'); head(p, t, lx, ly, 0); }, z);
})(typeof window !== 'undefined' ? window : globalThis);

})(BOX);
const K = BOX.B, S = K.PEOPLE, P = B.PEOPLE, { cl, lerp } = B, U = 3.1, sin = Math.sin, cos = Math.cos; K.noBlink = true;
// ---- printed colours: the same people, in the inks this kit uses
Object.assign(S.colour, B.PAPER); Object.assign(S.hairColour, { black: '#32262A', brown: '#6B4230', ginger: '#B9552E', blonde: '#D3A854', grey: '#9A948C', white: '#E4DDCE' });
Object.assign(S.skin, { light: '#EDBE97', tan: '#D99F6C', brown: '#B8764B', deep: '#8D5538', dark: '#694331' });
Object.assign(S.face, { scared: { bi: 17, bo: 1, ar: 6, lt: -.1, lb: 0, sl: -.8, m: 'o' }, crying: S.face.sad, tired: { bi: 5, bo: -7, ar: 3, lt: .46, lb: .06, sl: -.6, m: 'frown' }, pain: { bi: -9, bo: 4, ar: 2, lt: 1, lb: .1, sl: .9, m: 'grit' }, busy: { bi: -2, bo: 1, ar: 7, lt: .4, lb: 0, m: 'soft' }, dead: S.face.asleep });
for (const k of Object.keys(S.face)) S.face[k + '_shut'] = Object.assign({}, S.face[k], { lt: 1 });
const HAIR = { side: 'swoop', wild: 'long', waves: 'long', plait: 'long' }, WEAR = { shirt: 'jumper', rags: 'jumper', white_coat: 'coat', dress: 'dress', suit: 'suit', uniform: 'uniform', kurta: 'kurta', robe: 'robe', sari: 'sari', armour: 'uniform', space_suit: 'jumper' };
const folk = new Map(), conv = p => { const id = p.id + (p.unknown ? '?' : ''); let q = folk.get(id); if (!q) { q = { age: p.age, build: p.build, height: 'regular', body: WEAR[p.wears] || 'jumper', hat: p.hat || null, wears: [], who: p.who, skin: p.skin, hair: HAIR[p.hair] || p.hair, hairColour: p.hairColour, top: p.top, bottom: p.bottom, extra: [...new Set((p.extra || []).map(e => e === 'long_beard' ? 'beard' : e))].filter(e => S.extra[e]), face: 'calm', doing: 'stand', mask: p.mask }; if (!S.hair[q.hair]) q.hair = 'short'; if (p.unknown) Object.assign(q, { hair: 'bald', hat: null, extra: [], body: 'jumper' }); folk.set(id, q); } return q; };
// ---- how big they are, in this kit's units, so chairs, saddles and other people's hands find them
const size = p => { const A = K.frame(conv(p)), b = S.build[p.build] || S.build.regular, k = A.body; return { k, A, b, hip: 122 * k * U, sh: 210 * k * U, head: (234 * k + 103 * A.head) * U, sit: 92 * k * U }; };
B.dims = p => { const z = size(p), sn = z.sit - 60, th = z.hip - 44 - sn, T = z.sh - z.hip + 52; return { k: z.k, hs: z.A.head * .62 * U, hd: -(z.head - z.hip - T - 174), sh: z.b.sh * z.k * U, waist: z.b.wa * z.k * U, hip: z.b.hip * z.k * U * .8, T, ua: 56 * z.k * z.A.arm * U, fa: 56 * z.k * z.A.arm * U - 40, th, sn, aw: 17 * z.k * U * z.b.lim, lw: 22 * z.k * U * z.b.lim }; };
B.tall = p => { const z = size(p); return z.head + 122 * z.A.head * U; };
const UP = { hat: 60, crown: 70, baseball_cap: 24, turban: 52, soldier_hat: 100, helmet: 30, hood: 24, space_helmet: 30 }, HUP = { bun: 62, curly: 20 };
// ---- poses. Some are the colour kit's own. The rest come from this kit's joints: a shoulder, an elbow and an angle each
const OWN = { stand: 'stand', walk: 'walk', run: 'run', march: 'walk', carry: 'walk', point: 'point', talk: 'talk', give: 'give', hold: 'hold', look_up: 'look_up', cheer: 'cheer', hands_up: 'cheer', wave: 'wave', raise_hand: 'wave', sit: 'sit', hide_face: 'cry', crouch: 'sit', kneel: 'sit' }, SITS = { sit: 1, work: 1, write: 1, row: 1, crouch: 1, kneel: 1, brush_to_lips: 1, ride: 1 };
// hands that touch the face: where, from the middle of the head, and where that hand is when it's down
const TOUCH = { hold_cheek: { R: [70, 92], open: 1 }, drink: { R: [34, 92], rest: [92, 52] }, eat: { R: [34, 88], rest: [92, 52] }, brush_to_lips: { R: [30, 84], rest: [92, 52] } };
const L1 = 57, handAt = (d, sh, a, f) => [d * sh * .86 + sin(a) * L1 + sin(f) * L1, 18 + cos(a) * L1 + cos(f) * L1];
const tri = (t, len) => { const u = (t / len) % 2; return (u < 1 ? u : 2 - u) * len; }, r2 = (v, k = 20) => Math.round(v * k) / k;
const SHADE = { rim: '#F6E6C8', shade: '#2A1712', k: .46 };
// one wash of the same warm ink over everything, so they belong to the room they're in
const finish = g => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .08; g.fillStyle = '#C99655'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); };
const onto = (g, fn) => { const G = K.g; K.g = g; K.quality = 1; K.setLight(SHADE); try { return fn(); } finally { K.g = G; } };

B.figure = (p, x, y, s, o = {}) => {
  const q0 = conv(p), Z = size(p), f = o.flip ? -1 : 1, z = s * (o.zoom || 1), doing = P.doing[o.doing] ? o.doing : 'stand', J = Object.assign({}, P.doing[doing], o.pose), t0 = B.step(o.t || 0) + (o.phase || 0), walk = !!J.walk || (o.side && doing === 'walk'), sits = !!SITS[doing], lie = !!J.lie, fall = !!J.fall, k = Z.k, sh = Z.b.sh * k, ak = k * Z.A.arm;
  const crying = doing === 'stand' && (o.face || p.face) === 'crying' && !p.unknown && !o.pose && !o.reach && !o.noArms && !o.side && !p.holds; // somebody who cries wipes their eyes
  let kd = OWN[doing] || (sits ? 'sit' : 'stand'); const joints = !walk && (!OWN[doing] || (o.pose && (o.pose.ub !== undefined || o.pose.ua !== undefined))), face0 = p.unknown ? 'calm' : o.face || p.face || 'calm', face = (S.face[face0] ? face0 : 'calm') + (o.blink > .5 && !/asleep|dead|pain/.test(face0) ? '_shut' : '');
  // time goes round in short loops, so a body is painted once and used again
  let t, n; if (walk) { const T = K.gaitT(q0, kd), N = Math.max(6, Math.round(T * 12)); n = ((Math.floor(t0 * 12) % N) + N) % N; t = n / N * T; } else { t = r2(tri(Math.abs(t0), 1.5), 8); n = t; }
  const pose = {}; let lean = J.lean || 0, tilt = (o.tilt || 0) + ((J.bow || 0) - (J.up || 0)) * .5 + (o.nod || 0) * .4, nod = ((J.bow || 0) - (J.up || 0)) * 2.4;
  if (joints) { let { ua = -.19, fa = .1, ub = .19, fb = -.05 } = J; if (J.sway) { ub += sin(t0 * 2.2) * .1; fb += sin(t0 * 2.2 + .6) * .1; } if (doing === 'work' || doing === 'write') fb += sin(t0 * 7) * .06; if (J.row) { const a = sin(t0 * 2.6); ua = ub = .95 + a * .35; fa = fb = 1.35 + a * .3; lean = -.1 + a * .16; } if (doing === 'pray') { ua = .1; fa = 2.2; ub = -.1; fb = -2.2; }
    [ua, fa, ub, fb] = [ua, fa, ub, fb].map(v => r2(v, 14)); pose.L = handAt(-1, Z.b.sh, ua, fa); pose.R = handAt(1, Z.b.sh, ub, fb); if (!['hold_cheek', 'brush_to_lips', 'drink', 'eat', 'pray', 'hand_on_heart'].includes(doing)) for (const [h, d] of [[pose.L, -1], [pose.R, 1]]) if (h[1] < 22 && h[0] * d < 122) h[0] = d * 122; pose.open = 1; pose.front = 0; pose.late = pose.R[1] < 26 ? 1 : 0; if (pose.L[1] < 26 && pose.R[1] < 26) { kd = sits ? kd : 'cheer'; pose.late = 1; } if (pose.L[0] > -20 && !pose.late) pose.front = 1; if (!sits && kd !== 'cheer') kd = pose.front ? 'hold' : pose.late ? 'point' : 'stand'; pose.point = 0; pose.bob = 0; pose.f = null; }
  const touch = TOUCH[doing]; if (touch) { pose.face = { R: touch.R }; pose.touch = r2(J.touch ?? 1, 8); pose.R = touch.rest || pose.R; pose.open = touch.open || 0; pose.eR = 1; pose.late = 1; if (!sits) kd = 'point'; }
  if (joints) pose.stretch = 0; if (doing === 'hand_on_heart') { Object.assign(pose, { R: [-14, 44], front: 1, late: 0, eR: 1, L: [-71, 116] }); kd = 'point'; } if (doing === 'hands_up') Object.assign(pose, { bob: 0, f: null }); if (doing === 'raise_hand') Object.assign(pose, { swing: .2, wR: 0 });
  if (crying) kd = 'cry';
  if (J.hop) pose.bob = Math.abs(sin(t * 4.2)) * 20 * (o.hop ?? 1);
  if (o.pose && o.pose.ta !== undefined && !sits && !walk) { const { ta = 0, sa = ta, tb = 0, sb = tb } = J, ft = (d, a, c) => [d * 24 + (sin(a) * 52 + sin(c) * 48) * .8, Math.max(0, 100 - (cos(a) * 52 + cos(c) * 48))]; pose.f = [ft(-1, r2(ta, 12), r2(sa, 12)), ft(1, r2(tb, 12), r2(sb, 12))]; const m = Math.min(pose.f[0][1], pose.f[1][1]); pose.f.forEach(v => v[1] -= m); }
  if (lean) pose.lean = r2(cl(lean, -.3, .34), 30); pose.tilt = r2(tilt, 30); pose.nod = r2(nod, 6); if (o.noArms) { pose.L = [-Z.b.sh * .7, 96]; pose.R = [Z.b.sh * .7, 96]; }
  const toLocal = w => ({ x: r2((w[0] - x) / (s * f), .12), y: r2((w[1] - y) / s, .12), w: 1, inw: 0, fist: !w[3] }); let reach = null; if (o.reach && (o.reach[0] || o.reach[1])) { reach = {}; if (o.reach[0]) reach.left = toLocal(o.reach[0]); if (o.reach[1]) reach.right = toLocal(o.reach[1]); } else if (J.load) { const hy = -Z.head - 96 * Z.A.head * U; reach = { left: { x: -70 * U, y: hy, w: 1, inw: 0 }, right: { x: 70 * U, y: hy, w: 1, inw: 0 } }; }
  if (reach && !walk && kd !== 'sit') kd = 'take';
  const side = o.side && !walk, look = o.look || p.look, lk = look ? [r2(look[0], 5), r2(look[1], 5)] : side ? [.9, 0] : [(o.turn ?? .6) * .7, 0], crate = (doing === 'crouch' || doing === 'kneel') && !o.noLegs, tear = face0 === 'crying';
  const key = ['kf', p.id + (p.unknown ? '?' : ''), kd, face, n, walk ? 'w' : '', JSON.stringify([pose, reach, lk]), crate ? 'c' : '', o.noLegs ? 'n' : '', tear ? 't' : ''].join('|');
  const drop = sits && doing !== 'sit' && doing !== 'work' && doing !== 'write' && doing !== 'row' && !crate ? 0 : 0, box = [-760, -1840, 1520, 1960];
  const pc = B.piece(key, box[0], box[1], box[2], box[3], (g, S1) => { onto(g, () => K.drawPerson(Object.assign({}, q0, { doing: kd, face, tears: tear }), 0, 0, U, t, { look: [lk[0] * 700, -Z.head + lk[1] * 640], dir: 1, noShadow: 1, pose: Object.keys(pose).length ? pose : null, reach, noStool: !crate, seed: p.vary || 0 })); if (o.noLegs) { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(-900, -(sits ? Z.sit : Z.hip) + 70, 1800, 1200); g.restore(); } finish(g, S1); }, { z, tex: 'rough', texAmt: .9, edge: 2.6 });
  const L = o.lift === 0 ? 0 : 13, spin = lie ? -Math.PI / 2 : fall ? t0 * (o.spin ?? 1.1) : 0;
  if (spin) { const c = fall ? -Z.head * .6 : 0; B.at(x, y + (fall ? c * s : 0), () => B.put(pc, 0, -c * 1, { lift: L }), s * f, s, spin * f); } else B.put(pc, x, y + drop, { sx: s * f, sy: s, lift: L });
  // where everything ended up, for whoever has to put something in a hand
  const N = S.doing[kd](t), R = reach && reach.right ? [reach.right.x / U, reach.right.y / U + (234 * k)] : pose.R || (N.grip && kd === 'hold' ? [N.grip[0] + 34, N.grip[1]] : N.R), Lh = reach && reach.left ? [reach.left.x / U, reach.left.y / U + 234 * k] : pose.L || N.L, base = (sits ? Z.sit : Z.hip) / U + 112 * k, ln = (pose.lean || 0) * 75, H = (h, abs) => [x + (h[0] * (abs ? 1 : ak) + (abs ? 0 : ln)) * U * s * f, y + (-base + 6 + h[1] * (abs ? 1 : ak)) * U * s];
  const out = { hand: H(R, reach && reach.right), hand2: H(Lh, reach && reach.left), head: [x + ln * 2 * U * s * f, y - (sits ? Z.head - Z.hip + Z.sit : Z.head) * s] }; out.top = out.head[1] - 122 * Z.A.head * U * s; out.mouth = [out.head[0], out.head[1] + 60 * s];
  if (touch) out.hand = [lerp(out.hand[0], out.head[0] + touch.R[0] * Z.A.head * U * s * f, pose.touch), lerp(out.hand[1], out.head[1] + touch.R[1] * Z.A.head * U * s, pose.touch)];
  if (lie) out.head = [x - Z.head * s * f, y]; if (doing === 'toast' && B.goblet) B.at(out.hand[0], out.hand[1], () => B.goblet(0, 0, z), s * f, s);
  if (B.seen && !lie && !fall) { const m = B.g.getTransform(), dev = v => (m.b * x + m.d * v + m.f) / B.quality; B.seen.push([dev(out.top - (UP[p.hat] || HUP[q0.hair] || 0) * U * s * .9), dev(y), p.who]); } return out;
};
// ---- close up: the same person, nearer. x, y is the middle of the head
const BU = 1.5, bustPiece = (p, o, z, only) => { const q0 = conv(p), Z = size(p), a = o.arms || {}, face0 = p.unknown ? 'calm' : o.face || 'calm', face = (S.face[face0] ? face0 : 'calm') + (o.blink > .5 && !/asleep|dead|pain/.test(face0) ? '_shut' : ''), t = r2(tri(Math.abs(B.step(o.t || 0)), 1.5), 6), hd = Z.head / U, tear = face0 === 'crying';
  const lk0 = o.look || [0, 0], lk = [r2(cl(lk0[0] * .8 + (o.side ? .9 : (o.turn || 0) * .55), -1, 1), 6), r2(cl(lk0[1] + (o.down || 0) * .5, -1, 1), 6)], pose = { tilt: 0 }, ak = Z.k * Z.A.arm, sh = 234 * Z.k; let kd = 'stand';
  const T = w => [w[0] / BU / ak, (w[1] / BU - (hd - sh) - 6) / ak]; if (a.A) pose.L = T(a.A); if (a.B) pose.R = T(a.B); if (a.ub !== undefined && !a.B) { pose.R = handAt(1, Z.b.sh, a.ub, a.fb ?? a.ub); } if (a.ua !== undefined && !a.A) pose.L = handAt(-1, Z.b.sh, a.ua, a.fa ?? a.ua); if (a.open) pose.open = 1; if (a.front) { kd = 'hold'; } if (pose.R && pose.R[1] < 24) { pose.late = 1; kd = 'point'; pose.point = 0; pose.open = 1; if (!pose.L) pose.L = [-71, 116]; }
  if (tear && kd === 'stand' && !pose.L && !pose.R && !o.side && !only) { kd = 'cry'; delete pose.tilt; }
  for (const e of ['L', 'R']) if (pose[e]) pose[e] = pose[e].map(v => Math.round(v / 3) * 3);
  return B.piece(['kb', p.id, kd, face, t, JSON.stringify([lk, pose]), only || '', tear ? 't' : ''].join('|'), -460, -400, 920, only ? 640 : 1300, (g, S1) => { g.save(); if (only) { g.beginPath(); g.rect(-460, -400, 920, 400 + 96 * BU); g.clip(); } onto(g, () => K.drawPerson(Object.assign({}, q0, { doing: kd, face, tears: tear }), 0, hd * BU, BU, t, { look: [lk[0] * 420, lk[1] * 360], dir: 1, noShadow: 1, pose, seed: p.vary || 0 })); g.restore(); finish(g, S1); }, { z, tex: 'rough', texAmt: .9, edge: 2.8 }); };
B.bust = (p, x, y, s, o = {}) => { if (UP[p.hat]) { y += 34 * s; s *= .86; } const f = o.flip ? -1 : 1, z = s * (o.zoom || 1), br = o.breathe || 0, own = o.side ? 0 : (p.v2 % 2 ? 1 : -1) * .02, pc = bustPiece(p, o, z); B.put(pc, x, y + br * s, { sx: s * f, sy: s, r: ((o.tilt || 0) * .7 + own) * f, lift: o.lift === 0 ? 0 : (o.lift ?? 26) }); if (o.arms && o.arms.tool) B.at(x, y, () => o.arms.tool([0, 0]), s * f, s); };
B.drawHead = (p, x, y, s, o = {}) => { const f = o.flip ? -1 : 1; B.put(bustPiece(p, o, s * (o.zoom || 1), 1), x, y, { sx: s * f, sy: s, r: (o.tilt || 0) * f, lift: o.lift ?? 10 }); };
// ---- two people really holding on to each other. The colour kit already knows how
const pair = (kind, a, b, x, y, s, t, T) => { const n = Math.floor((t % T) * 12), A = Object.assign({}, conv(a), { face: S.face[a.face] ? a.face : 'calm', doing: kind }), Z = Object.assign({}, conv(b), { face: S.face[b.face] ? b.face : 'calm', doing: kind }), pc = B.piece(['kp', kind, a.id, b.id, a.face, b.face, n].join('|'), -1250, -1850, 2500, 1960, (g, S1) => { onto(g, () => K.drawPair(kind, A, Z, 0, 0, U, n / 12, { seed: 1 })); finish(g, S1); }, { z: s, tex: 'rough', texAmt: .9, edge: 2.6 }); B.put(pc, x, y, { s, lift: 14 }); };
B.gaitTime = (p, doing) => K.gaitT(conv(p), OWN[doing]);
B.folkPairs = { hug: (a, b, x, y, s, t) => pair('hug', a, b, x, y, s, 1 + tri(t, 2), 1e9), fight: (a, b, x, y, s, t) => pair('fight', a, b, x, y, s, t, 5.2) }; B.HITS = [.6, 1.12, 2.1, 2.62];
B.COLOR_KIT = K;
})(typeof window !== 'undefined' ? window : globalThis);
