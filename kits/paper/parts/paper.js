// paper.js: the material. Real sheets with fibres, scissor cuts, torn edges, printed dots, and shadows that come from how high a piece lies.
// Every piece is painted once, kept, and then moved about like a cut-out on a table.
(function (root) {
const B = root.B = root.B || {}, TAU = B.TAU = Math.PI * 2;
B.newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const cl = B.cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = B.lerp = (a, b, u) => a + (b - a) * u;
B.pr = (t, a, b) => cl((t - a) / ((b - a) || 1e-6)); B.sm = u => u * u * (3 - 2 * u); B.out = u => 1 - (1 - u) ** 3; B.in = u => u * u * u; B.io = u => u < .5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2; B.back = u => { u = cl(u); return 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; };
B.hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
B.rng = seed => { let a = typeof seed === 'number' ? (seed * 7919 + 13) >>> 0 : B.hash(seed); return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
B.wob = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7 + 7.3) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; }; // -1..1, the same every time
const hex = B.hex = c => { if (Array.isArray(c)) return c; c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(q => q + q).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
const rgb = B.rgb = (c, a = 1) => { c = hex(c); return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`; };
B.mix = (a, b, u) => { a = hex(a); b = hex(b); return '#' + a.map((v, i) => Math.round(lerp(v, b[i], u)).toString(16).padStart(2, '0')).join(''); };
B.tone = v => { v = Math.round(cl(v) * 255); return `rgb(${v},${v},${v})`; };

// ---- shapes. A list of [x, y] or [x, y, 1] for a sharp corner, joined by a smooth line, then cut with slightly unsteady scissors
B.curve = (pts, open) => { const p = new Path2D(), n = pts.length, P = i => open ? pts[cl(i, 0, n - 1)] : pts[(i + n) % n]; p.moveTo(pts[0][0], pts[0][1]); for (let i = 0; i < (open ? n - 1 : n); i++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), k = 1 / 6, s = b[2] ? [0, 0] : [(c[0] - a[0]) * k, (c[1] - a[1]) * k], e = c[2] ? [0, 0] : [(d[0] - b[0]) * k, (d[1] - b[1]) * k]; p.bezierCurveTo(b[0] + s[0], b[1] + s[1], c[0] - e[0], c[1] - e[1], c[0], c[1]); } if (!open) p.closePath(); return p; };
B.poly = pts => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; };
B.circ = (x, y, r, ry) => { const p = new Path2D(); p.ellipse(x, y, Math.abs(r), Math.abs(ry === undefined ? r : ry), 0, 0, TAU); return p; };
B.rect = (x, y, w, h) => { const p = new Path2D(); p.rect(x, y, w, h); return p; };
// a straight-sided piece cut by hand: corners a little off, long sides not quite straight
B.snip = (pts, seed = 1, amt = 2.2) => { const out = []; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 170)); for (let k = 0; k < n; k++) { const u = k / n; out.push([lerp(a[0], b[0], u) + B.wob(seed + i * 9 + k, 1) * amt, lerp(a[1], b[1], u) + B.wob(seed + i * 9 + k, 2) * amt]); } }); return B.poly(out); };
B.box = (x, y, w, h, seed, amt) => B.snip([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], seed, amt);
// a torn line from a to b
B.ragged = (a, b, seed, rough = 9, step = 9) => { const r = B.rng(seed), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(l / step)), nx = -(b[1] - a[1]) / (l || 1), ny = (b[0] - a[0]) / (l || 1), f1 = 2 + r() * 3, f2 = 7 + r() * 6, p1 = r() * 9, p2 = r() * 9; const o = []; for (let i = 0; i < n; i++) { const u = i / n, d = (Math.sin(u * f1 * 3 + p1) * .55 + Math.sin(u * f2 * 4 + p2) * .3 + (r() - .5) * .75) * rough; o.push([lerp(a[0], b[0], u) + nx * d, lerp(a[1], b[1], u) + ny * d]); } return o; };
// a long tear, the way a sheet really gives: it wanders, with small bites
B.tearLine = (a, b, seed, rough = 40) => { const r = B.rng(seed), P = [1.3, 2.9, 5.3, 11, 23, 47].map((f, i) => [f * (.8 + r() * .4), r() * 9, [1, .6, .42, .22, .13, .08][i]]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(l / 5), o = []; for (let i = 0; i <= n; i++) { const u = i / n; let d = (r() - .5) * .1; for (const [f, p, w] of P) { const s = Math.sin(u * f * 6.283 + p); d += w * (s > 0 ? Math.sqrt(s) : -((-s) ** 1.6)); } o.push([lerp(a[0], b[0], u) - (b[1] - a[1]) / l * d * rough, lerp(a[1], b[1], u) + (b[0] - a[0]) / l * d * rough]); } return o; };
B.tornPts = (pts, seed, rough, step) => pts.flatMap((a, i) => B.ragged(a, pts[(i + 1) % pts.length], seed + '/' + i, rough, step));
// fill a torn sheet: the white inside of the paper shows along the tear
B.tornFill = (g, pts, col, seed, o = {}) => { const rough = o.rough ?? 8, rim = o.rim ?? 7, cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length; g.fillStyle = o.core || '#F3ECDD'; g.fill(B.poly(B.tornPts(pts, seed, rough, o.step))); const ins = pts.map(p => { const dx = cx - p[0], dy = cy - p[1], l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * rim * 1.3, p[1] + dy / l * rim * 1.3]; }); const q = B.poly(B.tornPts(ins, seed + 'in', rough * .8, o.step)); g.fillStyle = col; g.fill(q); return q; };

// ---- soft-edged tone, the way an old photo falls into shadow. It works everywhere, also where a page can't blur
B.soft = (g, path, col, blur, S = 1) => { const F = 6000; g.save(); g.shadowColor = col; g.shadowBlur = blur * S * 2; g.shadowOffsetX = F * S; g.shadowOffsetY = 0; g.translate(-F, 0); g.fillStyle = '#000'; g.fill(path); g.restore(); };
B.strokeSoft = (g, path, col, w, blur, S = 1) => { const F = 6000; g.save(); g.shadowColor = col; g.shadowBlur = blur * S * 2; g.shadowOffsetX = F * S; g.translate(-F, 0); g.strokeStyle = '#000'; g.lineWidth = w; g.lineCap = 'round'; g.stroke(path); g.restore(); };
B.line = (g, path, col, w, cap = 'round') => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.stroke(path); };

// ---- the sheets themselves
const sheets = {};
const makeSheet = kind => {
  const n = 512, c = B.newCanvas(n, n), g = c.getContext('2d'), r = B.rng('sheet' + kind), D = g.createImageData(n, n), a = D.data;
  const K = { card: [.05, .055], news: [.075, .06], old: [.07, .11], rough: [.11, .1] }[kind] || [.05, .05];
  // slow unevenness, wrapping at the edges
  const low = []; for (const [m, w] of [[4, 1], [9, .6], [23, .5], [61, .35]]) { const v = Array.from({ length: m * m }, () => r() * 2 - 1); low.push([m, w, v]); }
  const lo = (x, y) => { let s = 0; for (const [m, w, v] of low) { const fx = x / n * m, fy = y / n * m, ix = fx | 0, iy = fy | 0, ux = B.sm(fx - ix), uy = B.sm(fy - iy), q = (i, j) => v[(j % m) * m + i % m]; s += w * lerp(lerp(q(ix, iy), q(ix + 1, iy), ux), lerp(q(ix, iy + 1), q(ix + 1, iy + 1), ux), uy); } return s; };
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) { const v = 255 * cl(.965 + lo(x, y) * K[1] * .42 + (r() - .5) * K[0] * 1.3, 0, 1); a[i] = v; a[i + 1] = v * (kind === 'old' ? .992 : 1); a[i + 2] = v * (kind === 'old' ? .965 : 1); a[i + 3] = 255; } g.putImageData(D, 0, 0);
  // fibres
  const nf = { card: 900, news: 700, old: 520, rough: 1500 }[kind] || 600; g.lineCap = 'round';
  for (let i = 0; i < nf; i++) { const x = r() * n, y = r() * n, l = 6 + r() * 22, an = r() * TAU, bend = (r() - .5) * 14, dark = r() < .52; g.strokeStyle = dark ? `rgba(60,45,30,${.05 + r() * .1})` : `rgba(255,255,255,${.12 + r() * .22})`; g.lineWidth = .5 + r() * .7; for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { const X = x + ox, Y = y + oy; if (X < -40 || Y < -40 || X > n + 40 || Y > n + 40) continue; g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + Math.cos(an) * l / 2 - Math.sin(an) * bend, Y + Math.sin(an) * l / 2 + Math.cos(an) * bend, X + Math.cos(an) * l, Y + Math.sin(an) * l); g.stroke(); } }
  if (kind === 'old' || kind === 'news') for (let i = 0; i < (kind === 'old' ? 60 : 130); i++) { const x = 20 + r() * (n - 40), y = 20 + r() * (n - 40); g.fillStyle = `rgba(90,60,30,${.06 + r() * .16})`; g.fill(B.circ(x, y, .6 + r() * (kind === 'old' ? 2.6 : 1))); }
  return c;
};
B.sheet = kind => sheets[kind] || (sheets[kind] = makeSheet(kind));
// lay a texture over whatever is already painted (only where there's paint)
B.texture = (g, w, h, kind = 'card', seed = 0, S = 1, amt = 1) => { const p = g.createPattern(B.sheet(kind), 'repeat'), r = B.rng('tx' + seed); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; const M = B.newCanvas(w, h), m = M.getContext('2d'); m.drawImage(g.canvas, 0, 0); m.globalCompositeOperation = 'multiply'; m.globalAlpha = amt; const k = Math.max(.55, S), ox = r() * 512, oy = r() * 512; m.setTransform(k, 0, 0, k, -ox * k, -oy * k); m.fillStyle = m.createPattern(B.sheet(kind), 'repeat'); m.fillRect(0, 0, w / k + 1024, h / k + 1024); g.drawImage(M, 0, 0); g.restore(); };

// ---- printing: a grey picture becomes ink dots on coloured paper, like a photo in an old newspaper
B.print = (g, w, h, paint, o = {}) => {
  const S = o.S || 1, c = B.newCanvas(w, h), q = c.getContext('2d'); q.setTransform(g.getTransform()); paint(q);
  const D = q.getImageData(0, 0, c.width, c.height), a = D.data, ink = hex(o.ink || '#1E1A1C'), pap = hex(o.paper || '#EFE3CC'), pitch = (o.pitch || 7) * S, an = o.angle ?? .72, co = Math.cos(an) * TAU / pitch, si = Math.sin(an) * TAU / pitch, dots = pitch > 3.1 ? (o.dots ?? .72) : 0, W = c.width, H = c.height, gain = o.contrast || 1.12;
  const T = B._cos || (B._cos = Float32Array.from({ length: 1024 }, (_, i) => Math.cos(i / 1024 * TAU))), ci = v => T[((v * 162.9747) | 0) & 1023];
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const al = a[i + 3]; if (!al) continue; let L = a[i] / 255; L = cl((L - .5) * gain + .5); let k = 1 - L; if (dots) { const s = .5 + (ci(x * co + y * si + 6e3) + ci(-x * si + y * co + 6e3)) * .25; let d = (k * 1.06 - s) * 3.4 + .5; d = d < 0 ? 0 : d > 1 ? 1 : d; k = k * (1 - dots) + d * dots; } a[i] = pap[0] + (ink[0] - pap[0]) * k; a[i + 1] = pap[1] + (ink[1] - pap[1]) * k; a[i + 2] = pap[2] + (ink[2] - pap[2]) * k; }
  q.setTransform(1, 0, 0, 1, 0, 0); q.putImageData(D, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore();
};

// ---- a piece: painted once, with its cut edge, then kept
const kept = new Map(); let bytes = 0; B.quality = 1; B.pieces = kept;
B.forget = () => { kept.clear(); bytes = 0; };
// x0, y0, w, h = the space it needs in its own units. paint(g, S) draws it
B.piece = (key, x0, y0, w, h, paint, o = {}) => {
  const z = o.z || 1, S0 = B.quality * z, S = Math.min(Math.pow(1.25, Math.ceil(Math.log(S0) / Math.log(1.25) - .02)), 4), k = key + '@' + S.toFixed(3); let p = kept.get(k); if (p) { p.used = B.clock = (B.clock || 0) + 1; return p; }
  const W = Math.ceil(w * S), H = Math.ceil(h * S), c = B.newCanvas(W, H), g = c.getContext('2d'); g.setTransform(S, 0, 0, S, -x0 * S, -y0 * S); paint(g, S, W, H);
  if (o.tex !== false) B.texture(g, W, H, o.tex || 'card', key, S, o.texAmt ?? 1);
  if (o.edge !== false) { // paper has thickness: light catches one side of the cut, the other side is dark
    const e = Math.max(.8, (o.edge || 1.5) * S), rim = (col, dx, dy, al) => { const m = B.newCanvas(W, H), q = m.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'destination-out'; q.drawImage(c, dx * e, dy * e); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = al; g.drawImage(m, 0, 0); g.restore(); };
    rim('#FFF9EC', .75, 1, .55); rim('#1a0f0a', -.75, -1, .34);
  }
  p = { c, x0, y0, w, h, S, sh: {}, used: 0, size: W * H * 4 }; kept.set(k, p); bytes += p.size;
  if (bytes > (B.room || 7e8)) { const all = [...kept].sort((a, b) => a[1].used - b[1].used); for (const [q, v] of all) { if (bytes < (B.room || 7e8) * .6) break; if (v === p) continue; kept.delete(q); bytes -= v.size; } }
  p.used = B.clock = (B.clock || 0) + 1; return p;
};
B.LIGHT = [.62, .79]; // where shadows fall: down and to the right
// the piece's shadow, blurred by how high it lies. Small canvas, since it's soft anyway
const shade = (p, blur) => { const b = blur < 4 ? 3 : blur < 9 ? 7 : blur < 20 ? 15 : blur < 38 ? 30 : 55; if (p.sh[b]) return p.sh[b]; const k = p.S * Math.min(1, 7 / b), pad = b * 2.4, W = Math.ceil((p.w + pad * 2) * k), H = Math.ceil((p.h + pad * 2) * k), c = B.newCanvas(W, H), g = c.getContext('2d'), F = W + 50; g.shadowColor = '#000'; g.shadowBlur = b * k * 2; g.shadowOffsetX = F; g.drawImage(p.c, pad * k - F, pad * k, p.w * k, p.h * k); return p.sh[b] = { c, pad }; };
B.shadowInk = '#160B08';
// put a piece down. lift = how far above the paper it lies, in pixels. 0 = glued flat
B.put = (p, x, y, o = {}) => {
  const g = B.g, r = o.r || 0, sx = o.sx ?? o.s ?? 1, sy = o.sy ?? o.s ?? 1, lift = o.lift ?? 8, a = o.a ?? 1; if (a <= 0) return; const go = (dx, dy, f) => { g.save(); g.translate(x + dx, y + dy); if (r) g.rotate(r); if (o.skew) g.transform(1, 0, o.skew, 1, 0, 0); g.scale(sx, sy); f(); g.restore(); };
  if (lift > 0 && o.shadow !== 0) { const s = o.shadow ?? 1, cast = (l, al) => { const q = shade(p, l * .8 / Math.max(.3, Math.abs(sy))); g.globalAlpha = al * a * s; go(B.LIGHT[0] * l, B.LIGHT[1] * l, () => g.drawImage(q.c, p.x0 - q.pad, p.y0 - q.pad, p.w + q.pad * 2, p.h + q.pad * 2)); }; if (!p.tinted) p.tinted = 1; if (lift > 5) cast(lift, .42); cast(Math.min(4.5, lift * .5), .5); }
  g.globalAlpha = a; if (o.mode) g.globalCompositeOperation = o.mode; go(0, 0, () => g.drawImage(p.c, p.x0, p.y0, p.w, p.h)); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
};
B.at = (x, y, fn, sx = 1, sy = sx, r = 0) => { const g = B.g; g.save(); g.translate(x, y); if (r) g.rotate(r); if (sx !== 1 || sy !== 1) g.scale(sx, sy); fn(g); g.restore(); };

// ---- light on the table
B.blend = (mode, fn, a = 1) => { const g = B.g; g.save(); g.globalCompositeOperation = mode; g.globalAlpha = a; fn(g); g.restore(); };
B.glow = (x, y, r, col, a = 1, ry) => { const g = B.g; g.save(); g.translate(x, y); if (ry) g.scale(1, ry / r); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, rgb(col, a)); q.addColorStop(.25, rgb(col, a * .55)); q.addColorStop(.6, rgb(col, a * .14)); q.addColorStop(1, rgb(col, 0)); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
// the whole picture gets one light: a pool of it, and darker corners
B.lamp = (l) => B.blend('multiply', g => { const q = g.createRadialGradient(l.x, l.y, l.r0 || 0, l.x, l.y, l.r); q.addColorStop(0, l.in || '#ffffff'); q.addColorStop(.45, B.mix(l.in || '#ffffff', l.out, .42)); q.addColorStop(1, l.out); g.fillStyle = q; g.fillRect(-60, -60, 2040, 1200); });

// ---- stop motion: pieces move twelve times a second. The camera glides
B.STEP = 12; B.step = t => Math.floor(t * B.STEP + 1e-6) / B.STEP;
B.jit = (id, t, k = 1) => { const n = Math.floor(t * 6); return [B.wob(n + id * 17, 1) * .8 * k, B.wob(n + id * 17, 2) * .8 * k, B.wob(n + id * 17, 3) * .0035 * k]; };

// ---- choosing: any wrong or missing name lands on something sensible
B.notes = []; B.alias = {};
B.pick = (table, name, def, kind) => { if (name === undefined || name === null || name === '') return def; const c = B.closest(table, name, kind); if (c && c.how !== 'near') return c.key; const got = c ? c.key : def, m = `${kind || 'option'} "${name}" isn't in the box, used "${got}"`; if (!B.notes.includes(m)) B.notes.push(m); return got; };
B.closest = (table, name, kind) => {
  const has = q => Object.prototype.hasOwnProperty.call(table, q), al = B.alias[kind] || {}, word = q => has(q) ? q : Object.prototype.hasOwnProperty.call(al, q) && has(al[q]) ? al[q] : null;
  const k = String(name).toLowerCase().trim().replace(/[\s-]+/g, '_'); if (has(k)) return { key: k, how: 'exact' }; if (word(k)) return { key: word(k), how: 'word' };
  const near = Object.keys(table).find(q => k.length > 2 && (q.startsWith(k) || k.startsWith(q) || k.split('_').includes(q))); if (near) return { key: near, how: 'near' };
  const bits = k.split('_').filter(q => q.length > 2).reverse(); for (const b of bits) { const w = word(b) || word(b.replace(/s$/, '')); if (w) return { key: w, how: 'near' }; }
  let best = null, bd = Math.max(1, Math.floor(k.length / 3)) + 1; for (const q of [...Object.keys(table), ...Object.keys(al).filter(q => has(al[q]))]) { if (Math.abs(q.length - k.length) >= bd) continue; const d = steps(k, q); if (d < bd) { bd = d; best = q; } }
  if (best && kind === 'thing' && best[0] !== k[0]) return null; // a brain is not a train
  return best && k.length > 2 ? { key: word(best), how: 'near' } : null;
};
const steps = (a, b) => { let p = [...Array(b.length + 1).keys()], pp = p; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1); } pp = p; p = c; } return p[b.length]; }; B.steps = steps;
})(typeof window !== 'undefined' ? window : globalThis);
