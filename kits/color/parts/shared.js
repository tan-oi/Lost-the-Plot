// shared.js: places from the paper kit, worn by the colour kit. Nobody redraws them: same shapes, other colours.
// The paper kit runs in a box of its own in here, so the two never mix. What each place changes is in the list of kid(...) lines further down.
(function (root) {
  const B = root.B,
    BOX = {};
  (function (window) {
    // paper.js: the material. Real sheets with fibres, scissor cuts, torn edges, printed dots, and shadows that come from how high a piece lies.
    // Every piece is painted once, kept, and then moved about like a cut-out on a table.
    (function (root) {
      const B = (root.B = root.B || {}),
        TAU = (B.TAU = Math.PI * 2);
      B.newCanvas = (w, h) => {
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.ceil(w));
        c.height = Math.max(1, Math.ceil(h));
        return c;
      };
      const cl = (B.cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v)),
        lerp = (B.lerp = (a, b, u) => a + (b - a) * u);
      B.pr = (t, a, b) => cl((t - a) / (b - a || 1e-6));
      B.sm = (u) => u * u * (3 - 2 * u);
      B.out = (u) => 1 - (1 - u) ** 3;
      B.in = (u) => u * u * u;
      B.io = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
      B.back = (u) => {
        u = cl(u);
        return 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
      };
      B.hash = (s) => {
        let h = 2166136261;
        s = String(s);
        for (let i = 0; i < s.length; i++) {
          h ^= s.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        return h >>> 0;
      };
      B.rng = (seed) => {
        let a = typeof seed === "number" ? (seed * 7919 + 13) >>> 0 : B.hash(seed);
        return () => {
          a = (a + 0x6d2b79f5) | 0;
          let t = Math.imul(a ^ (a >>> 15), 1 | a);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      };
      B.wob = (i, k = 0) => {
        const v = Math.sin(i * 127.1 + k * 311.7 + 7.3) * 43758.5453;
        return (v - Math.floor(v)) * 2 - 1;
      }; // -1..1, the same every time
      const hex = (B.hex = (c) => {
        if (Array.isArray(c)) return c;
        c = c.replace("#", "");
        if (c.length === 3)
          c = c
            .split("")
            .map((q) => q + q)
            .join("");
        return [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16));
      });
      const rgb = (B.rgb = (c, a = 1) => {
        c = hex(c);
        return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
      });
      B.mix = (a, b, u) => {
        a = hex(a);
        b = hex(b);
        return (
          "#" +
          a
            .map((v, i) =>
              Math.round(lerp(v, b[i], u))
                .toString(16)
                .padStart(2, "0"),
            )
            .join("")
        );
      };
      B.tone = (v) => {
        v = Math.round(cl(v) * 255);
        return `rgb(${v},${v},${v})`;
      };

      // ---- shapes. A list of [x, y] or [x, y, 1] for a sharp corner, joined by a smooth line, then cut with slightly unsteady scissors
      B.curve = (pts, open) => {
        const p = new Path2D(),
          n = pts.length,
          P = (i) => (open ? pts[cl(i, 0, n - 1)] : pts[(i + n) % n]);
        p.moveTo(pts[0][0], pts[0][1]);
        for (let i = 0; i < (open ? n - 1 : n); i++) {
          const a = P(i - 1),
            b = P(i),
            c = P(i + 1),
            d = P(i + 2),
            k = 1 / 6,
            s = b[2] ? [0, 0] : [(c[0] - a[0]) * k, (c[1] - a[1]) * k],
            e = c[2] ? [0, 0] : [(d[0] - b[0]) * k, (d[1] - b[1]) * k];
          p.bezierCurveTo(b[0] + s[0], b[1] + s[1], c[0] - e[0], c[1] - e[1], c[0], c[1]);
        }
        if (!open) p.closePath();
        return p;
      };
      B.poly = (pts) => {
        const p = new Path2D();
        pts.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])));
        p.closePath();
        return p;
      };
      B.circ = (x, y, r, ry) => {
        const p = new Path2D();
        p.ellipse(x, y, Math.abs(r), Math.abs(ry === undefined ? r : ry), 0, 0, TAU);
        return p;
      };
      B.rect = (x, y, w, h) => {
        const p = new Path2D();
        p.rect(x, y, w, h);
        return p;
      };
      // a straight-sided piece cut by hand: corners a little off, long sides not quite straight
      B.snip = (pts, seed = 1, amt = 2.2) => {
        const out = [];
        pts.forEach((a, i) => {
          const b = pts[(i + 1) % pts.length],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]),
            n = Math.max(1, Math.round(l / 170));
          for (let k = 0; k < n; k++) {
            const u = k / n;
            out.push([
              lerp(a[0], b[0], u) + B.wob(seed + i * 9 + k, 1) * amt,
              lerp(a[1], b[1], u) + B.wob(seed + i * 9 + k, 2) * amt,
            ]);
          }
        });
        return B.poly(out);
      };
      B.box = (x, y, w, h, seed, amt) =>
        B.snip(
          [
            [x, y],
            [x + w, y],
            [x + w, y + h],
            [x, y + h],
          ],
          seed,
          amt,
        );
      // a torn line from a to b
      B.ragged = (a, b, seed, rough = 9, step = 9) => {
        const r = B.rng(seed),
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          n = Math.max(2, Math.round(l / step)),
          nx = -(b[1] - a[1]) / (l || 1),
          ny = (b[0] - a[0]) / (l || 1),
          f1 = 2 + r() * 3,
          f2 = 7 + r() * 6,
          p1 = r() * 9,
          p2 = r() * 9;
        const o = [];
        for (let i = 0; i < n; i++) {
          const u = i / n,
            d =
              (Math.sin(u * f1 * 3 + p1) * 0.55 +
                Math.sin(u * f2 * 4 + p2) * 0.3 +
                (r() - 0.5) * 0.75) *
              rough;
          o.push([lerp(a[0], b[0], u) + nx * d, lerp(a[1], b[1], u) + ny * d]);
        }
        return o;
      };
      // a long tear, the way a sheet really gives: it wanders, with small bites
      B.tearLine = (a, b, seed, rough = 40) => {
        const r = B.rng(seed),
          P = [1.3, 2.9, 5.3, 11, 23, 47].map((f, i) => [
            f * (0.8 + r() * 0.4),
            r() * 9,
            [1, 0.6, 0.42, 0.22, 0.13, 0.08][i],
          ]),
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          n = Math.round(l / 5),
          o = [];
        for (let i = 0; i <= n; i++) {
          const u = i / n;
          let d = (r() - 0.5) * 0.1;
          for (const [f, p, w] of P) {
            const s = Math.sin(u * f * 6.283 + p);
            d += w * (s > 0 ? Math.sqrt(s) : -((-s) ** 1.6));
          }
          o.push([
            lerp(a[0], b[0], u) - ((b[1] - a[1]) / l) * d * rough,
            lerp(a[1], b[1], u) + ((b[0] - a[0]) / l) * d * rough,
          ]);
        }
        return o;
      };
      B.tornPts = (pts, seed, rough, step) =>
        pts.flatMap((a, i) => B.ragged(a, pts[(i + 1) % pts.length], seed + "/" + i, rough, step));
      // fill a torn sheet: the white inside of the paper shows along the tear
      B.tornFill = (g, pts, col, seed, o = {}) => {
        const rough = o.rough ?? 8,
          rim = o.rim ?? 7,
          cx = pts.reduce((s, p) => s + p[0], 0) / pts.length,
          cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
        g.fillStyle = o.core || "#F3ECDD";
        g.fill(B.poly(B.tornPts(pts, seed, rough, o.step)));
        const ins = pts.map((p) => {
          const dx = cx - p[0],
            dy = cy - p[1],
            l = Math.hypot(dx, dy) || 1;
          return [p[0] + (dx / l) * rim * 1.3, p[1] + (dy / l) * rim * 1.3];
        });
        const q = B.poly(B.tornPts(ins, seed + "in", rough * 0.8, o.step));
        g.fillStyle = col;
        g.fill(q);
        return q;
      };

      // ---- soft-edged tone, the way an old photo falls into shadow. It works everywhere, also where a page can't blur
      B.soft = (g, path, col, blur, S = 1) => {
        const F = 6000;
        g.save();
        g.shadowColor = col;
        g.shadowBlur = blur * S * 2;
        g.shadowOffsetX = F * S;
        g.shadowOffsetY = 0;
        g.translate(-F, 0);
        g.fillStyle = "#000";
        g.fill(path);
        g.restore();
      };
      B.strokeSoft = (g, path, col, w, blur, S = 1) => {
        const F = 6000;
        g.save();
        g.shadowColor = col;
        g.shadowBlur = blur * S * 2;
        g.shadowOffsetX = F * S;
        g.translate(-F, 0);
        g.strokeStyle = "#000";
        g.lineWidth = w;
        g.lineCap = "round";
        g.stroke(path);
        g.restore();
      };
      B.line = (g, path, col, w, cap = "round") => {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.lineCap = cap;
        g.lineJoin = "round";
        g.stroke(path);
      };

      // ---- the sheets themselves
      const sheets = {};
      const makeSheet = (kind) => {
        const n = 512,
          c = B.newCanvas(n, n),
          g = c.getContext("2d"),
          r = B.rng("sheet" + kind),
          D = g.createImageData(n, n),
          a = D.data;
        const K = {
          card: [0.05, 0.055],
          news: [0.075, 0.06],
          old: [0.07, 0.11],
          rough: [0.11, 0.1],
        }[kind] || [0.05, 0.05];
        // slow unevenness, wrapping at the edges
        const low = [];
        for (const [m, w] of [
          [4, 1],
          [9, 0.6],
          [23, 0.5],
          [61, 0.35],
        ]) {
          const v = Array.from({ length: m * m }, () => r() * 2 - 1);
          low.push([m, w, v]);
        }
        const lo = (x, y) => {
          let s = 0;
          for (const [m, w, v] of low) {
            const fx = (x / n) * m,
              fy = (y / n) * m,
              ix = fx | 0,
              iy = fy | 0,
              ux = B.sm(fx - ix),
              uy = B.sm(fy - iy),
              q = (i, j) => v[(j % m) * m + (i % m)];
            s +=
              w *
              lerp(
                lerp(q(ix, iy), q(ix + 1, iy), ux),
                lerp(q(ix, iy + 1), q(ix + 1, iy + 1), ux),
                uy,
              );
          }
          return s;
        };
        for (let y = 0, i = 0; y < n; y++)
          for (let x = 0; x < n; x++, i += 4) {
            const v = 255 * cl(0.965 + lo(x, y) * K[1] * 0.42 + (r() - 0.5) * K[0] * 1.3, 0, 1);
            a[i] = v;
            a[i + 1] = v * (kind === "old" ? 0.992 : 1);
            a[i + 2] = v * (kind === "old" ? 0.965 : 1);
            a[i + 3] = 255;
          }
        g.putImageData(D, 0, 0);
        // fibres
        const nf = { card: 900, news: 700, old: 520, rough: 1500 }[kind] || 600;
        g.lineCap = "round";
        for (let i = 0; i < nf; i++) {
          const x = r() * n,
            y = r() * n,
            l = 6 + r() * 22,
            an = r() * TAU,
            bend = (r() - 0.5) * 14,
            dark = r() < 0.52;
          g.strokeStyle = dark
            ? `rgba(60,45,30,${0.05 + r() * 0.1})`
            : `rgba(255,255,255,${0.12 + r() * 0.22})`;
          g.lineWidth = 0.5 + r() * 0.7;
          for (const ox of [-n, 0, n])
            for (const oy of [-n, 0, n]) {
              const X = x + ox,
                Y = y + oy;
              if (X < -40 || Y < -40 || X > n + 40 || Y > n + 40) continue;
              g.beginPath();
              g.moveTo(X, Y);
              g.quadraticCurveTo(
                X + (Math.cos(an) * l) / 2 - Math.sin(an) * bend,
                Y + (Math.sin(an) * l) / 2 + Math.cos(an) * bend,
                X + Math.cos(an) * l,
                Y + Math.sin(an) * l,
              );
              g.stroke();
            }
        }
        if (kind === "old" || kind === "news")
          for (let i = 0; i < (kind === "old" ? 60 : 130); i++) {
            const x = 20 + r() * (n - 40),
              y = 20 + r() * (n - 40);
            g.fillStyle = `rgba(90,60,30,${0.06 + r() * 0.16})`;
            g.fill(B.circ(x, y, 0.6 + r() * (kind === "old" ? 2.6 : 1)));
          }
        return c;
      };
      B.sheet = (kind) => sheets[kind] || (sheets[kind] = makeSheet(kind));
      // lay a texture over whatever is already painted (only where there's paint)
      B.texture = (g, w, h, kind = "card", seed = 0, S = 1, amt = 1) => {
        const p = g.createPattern(B.sheet(kind), "repeat"),
          r = B.rng("tx" + seed);
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = "source-atop";
        const M = B.newCanvas(w, h),
          m = M.getContext("2d");
        m.drawImage(g.canvas, 0, 0);
        m.globalCompositeOperation = "multiply";
        m.globalAlpha = amt;
        const k = Math.max(0.55, S),
          ox = r() * 512,
          oy = r() * 512;
        m.setTransform(k, 0, 0, k, -ox * k, -oy * k);
        m.fillStyle = m.createPattern(B.sheet(kind), "repeat");
        m.fillRect(0, 0, w / k + 1024, h / k + 1024);
        g.drawImage(M, 0, 0);
        g.restore();
      };

      // ---- printing: a grey picture becomes ink dots on coloured paper, like a photo in an old newspaper
      B.print = (g, w, h, paint, o = {}) => {
        const S = o.S || 1,
          c = B.newCanvas(w, h),
          q = c.getContext("2d");
        q.setTransform(g.getTransform());
        paint(q);
        const D = q.getImageData(0, 0, c.width, c.height),
          a = D.data,
          ink = hex(o.ink || "#1E1A1C"),
          pap = hex(o.paper || "#EFE3CC"),
          pitch = (o.pitch || 7) * S,
          an = o.angle ?? 0.72,
          co = (Math.cos(an) * TAU) / pitch,
          si = (Math.sin(an) * TAU) / pitch,
          dots = pitch > 3.1 ? (o.dots ?? 0.72) : 0,
          W = c.width,
          H = c.height,
          gain = o.contrast || 1.12;
        const T =
            B._cos ||
            (B._cos = Float32Array.from({ length: 1024 }, (_, i) => Math.cos((i / 1024) * TAU))),
          ci = (v) => T[((v * 162.9747) | 0) & 1023];
        for (let y = 0, i = 0; y < H; y++)
          for (let x = 0; x < W; x++, i += 4) {
            const al = a[i + 3];
            if (!al) continue;
            let L = a[i] / 255;
            L = cl((L - 0.5) * gain + 0.5);
            let k = 1 - L;
            if (dots) {
              const s = 0.5 + (ci(x * co + y * si + 6e3) + ci(-x * si + y * co + 6e3)) * 0.25;
              let d = (k * 1.06 - s) * 3.4 + 0.5;
              d = d < 0 ? 0 : d > 1 ? 1 : d;
              k = k * (1 - dots) + d * dots;
            }
            a[i] = pap[0] + (ink[0] - pap[0]) * k;
            a[i + 1] = pap[1] + (ink[1] - pap[1]) * k;
            a[i + 2] = pap[2] + (ink[2] - pap[2]) * k;
          }
        q.setTransform(1, 0, 0, 1, 0, 0);
        q.putImageData(D, 0, 0);
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(c, 0, 0);
        g.restore();
      };

      // ---- a piece: painted once, with its cut edge, then kept
      const kept = new Map();
      let bytes = 0;
      B.quality = 1;
      B.pieces = kept;
      B.forget = () => {
        kept.clear();
        bytes = 0;
      };
      // x0, y0, w, h = the space it needs in its own units. paint(g, S) draws it
      B.piece = (key, x0, y0, w, h, paint, o = {}) => {
        const z = o.z || 1,
          S0 = B.quality * z,
          S = Math.min(Math.pow(1.25, Math.ceil(Math.log(S0) / Math.log(1.25) - 0.02)), 4),
          k = key + "@" + S.toFixed(3);
        let p = kept.get(k);
        if (p) {
          p.used = B.clock = (B.clock || 0) + 1;
          return p;
        }
        const W = Math.ceil(w * S),
          H = Math.ceil(h * S),
          c = B.newCanvas(W, H),
          g = c.getContext("2d");
        g.setTransform(S, 0, 0, S, -x0 * S, -y0 * S);
        paint(g, S, W, H);
        if (o.tex !== false) B.texture(g, W, H, o.tex || "card", key, S, o.texAmt ?? 1);
        if (o.edge !== false) {
          // paper has thickness: light catches one side of the cut, the other side is dark
          const e = Math.max(0.8, (o.edge || 1.5) * S),
            rim = (col, dx, dy, al) => {
              const m = B.newCanvas(W, H),
                q = m.getContext("2d");
              q.drawImage(c, 0, 0);
              q.globalCompositeOperation = "source-in";
              q.fillStyle = col;
              q.fillRect(0, 0, W, H);
              q.globalCompositeOperation = "destination-out";
              q.drawImage(c, dx * e, dy * e);
              g.save();
              g.setTransform(1, 0, 0, 1, 0, 0);
              g.globalCompositeOperation = "source-atop";
              g.globalAlpha = al;
              g.drawImage(m, 0, 0);
              g.restore();
            };
          rim("#FFF9EC", 0.75, 1, 0.55);
          rim("#1a0f0a", -0.75, -1, 0.34);
        }
        p = { c, x0, y0, w, h, S, sh: {}, used: 0, size: W * H * 4 };
        kept.set(k, p);
        bytes += p.size;
        if (bytes > (B.room || 7e8)) {
          const all = [...kept].sort((a, b) => a[1].used - b[1].used);
          for (const [q, v] of all) {
            if (bytes < (B.room || 7e8) * 0.6) break;
            if (v === p) continue;
            kept.delete(q);
            bytes -= v.size;
          }
        }
        p.used = B.clock = (B.clock || 0) + 1;
        return p;
      };
      B.LIGHT = [0.62, 0.79]; // where shadows fall: down and to the right
      // the piece's shadow, blurred by how high it lies. Small canvas, since it's soft anyway
      const shade = (p, blur) => {
        const b = blur < 4 ? 3 : blur < 9 ? 7 : blur < 20 ? 15 : blur < 38 ? 30 : 55;
        if (p.sh[b]) return p.sh[b];
        const k = p.S * Math.min(1, 7 / b),
          pad = b * 2.4,
          W = Math.ceil((p.w + pad * 2) * k),
          H = Math.ceil((p.h + pad * 2) * k),
          c = B.newCanvas(W, H),
          g = c.getContext("2d"),
          F = W + 50;
        g.shadowColor = "#000";
        g.shadowBlur = b * k * 2;
        g.shadowOffsetX = F;
        g.drawImage(p.c, pad * k - F, pad * k, p.w * k, p.h * k);
        return (p.sh[b] = { c, pad });
      };
      B.shadowInk = "#160B08";
      // put a piece down. lift = how far above the paper it lies, in pixels. 0 = glued flat
      B.put = (p, x, y, o = {}) => {
        const g = B.g,
          r = o.r || 0,
          sx = o.sx ?? o.s ?? 1,
          sy = o.sy ?? o.s ?? 1,
          lift = o.lift ?? 8,
          a = o.a ?? 1;
        if (a <= 0) return;
        const go = (dx, dy, f) => {
          g.save();
          g.translate(x + dx, y + dy);
          if (r) g.rotate(r);
          if (o.skew) g.transform(1, 0, o.skew, 1, 0, 0);
          g.scale(sx, sy);
          f();
          g.restore();
        };
        if (lift > 0 && o.shadow !== 0) {
          const s = o.shadow ?? 1,
            cast = (l, al) => {
              const q = shade(p, (l * 0.8) / Math.max(0.3, Math.abs(sy)));
              g.globalAlpha = al * a * s;
              go(B.LIGHT[0] * l, B.LIGHT[1] * l, () =>
                g.drawImage(q.c, p.x0 - q.pad, p.y0 - q.pad, p.w + q.pad * 2, p.h + q.pad * 2),
              );
            };
          if (!p.tinted) p.tinted = 1;
          if (lift > 5) cast(lift, 0.42);
          cast(Math.min(4.5, lift * 0.5), 0.5);
        }
        g.globalAlpha = a;
        if (o.mode) g.globalCompositeOperation = o.mode;
        go(0, 0, () => g.drawImage(p.c, p.x0, p.y0, p.w, p.h));
        g.globalAlpha = 1;
        g.globalCompositeOperation = "source-over";
      };
      B.at = (x, y, fn, sx = 1, sy = sx, r = 0) => {
        const g = B.g;
        g.save();
        g.translate(x, y);
        if (r) g.rotate(r);
        if (sx !== 1 || sy !== 1) g.scale(sx, sy);
        fn(g);
        g.restore();
      };

      // ---- light on the table
      B.blend = (mode, fn, a = 1) => {
        const g = B.g;
        g.save();
        g.globalCompositeOperation = mode;
        g.globalAlpha = a;
        fn(g);
        g.restore();
      };
      B.glow = (x, y, r, col, a = 1, ry) => {
        const g = B.g;
        g.save();
        g.translate(x, y);
        if (ry) g.scale(1, ry / r);
        const q = g.createRadialGradient(0, 0, 0, 0, 0, r);
        q.addColorStop(0, rgb(col, a));
        q.addColorStop(0.25, rgb(col, a * 0.55));
        q.addColorStop(0.6, rgb(col, a * 0.14));
        q.addColorStop(1, rgb(col, 0));
        g.fillStyle = q;
        g.fillRect(-r, -r, r * 2, r * 2);
        g.restore();
      };
      // the whole picture gets one light: a pool of it, and darker corners
      B.lamp = (l) =>
        B.blend("multiply", (g) => {
          const q = g.createRadialGradient(l.x, l.y, l.r0 || 0, l.x, l.y, l.r);
          q.addColorStop(0, l.in || "#ffffff");
          q.addColorStop(0.45, B.mix(l.in || "#ffffff", l.out, 0.42));
          q.addColorStop(1, l.out);
          g.fillStyle = q;
          g.fillRect(-60, -60, 2040, 1200);
        });

      // ---- stop motion: pieces move twelve times a second. The camera glides
      B.STEP = 12;
      B.step = (t) => Math.floor(t * B.STEP + 1e-6) / B.STEP;
      B.jit = (id, t, k = 1) => {
        const n = Math.floor(t * 6);
        return [
          B.wob(n + id * 17, 1) * 0.8 * k,
          B.wob(n + id * 17, 2) * 0.8 * k,
          B.wob(n + id * 17, 3) * 0.0035 * k,
        ];
      };

      // ---- choosing: any wrong or missing name lands on something sensible
      B.notes = [];
      B.alias = {};
      B.pick = (table, name, def, kind) => {
        if (name === undefined || name === null || name === "") return def;
        const c = B.closest(table, name, kind);
        if (c && c.how !== "near") return c.key;
        const got = c ? c.key : def,
          m = `${kind || "option"} "${name}" isn't in the box, used "${got}"`;
        if (!B.notes.includes(m)) B.notes.push(m);
        return got;
      };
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
        if (best && kind === "thing" && best[0] !== k[0]) return null; // a brain is not a train
        return best && k.length > 2 ? { key: word(best), how: "near" } : null;
      };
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
      B.steps = steps;
    })(typeof window !== "undefined" ? window : globalThis);

    // ---- take the paper off: no fibres, dots, cut edges or shadows. What was a soft tone becomes one flat shade, the way a cartoon does it
    {
      const K = window.B,
        cl = K.cl,
        SH = [42, 18, 112];
      K.texture = () => {};
      const fog = K.soft;
      K.soft = (g, p, col, blur, S) => {
        if (blur >= 34 && /rgba/.test(col)) return fog(g, p, col, blur, S);
        g.fillStyle = col;
        g.fill(p);
      };
      K.strokeSoft = (g, p, col, w) => {
        g.strokeStyle = col;
        g.lineWidth = w;
        g.lineCap = "round";
        g.stroke(p);
      };
      K.print = (g, w, h, paint, o = {}) => {
        const c = K.newCanvas(w, h),
          q = c.getContext("2d");
        q.setTransform(g.getTransform());
        paint(q);
        const D = q.getImageData(0, 0, c.width, c.height),
          a = D.data,
          P = K.rgb(o.paper || "#EFE3CC")
            .match(/\d+/g)
            .map(Number);
        for (let i = 0; i < a.length; i += 4) {
          if (!a[i + 3]) continue;
          const L = a[i] / 255,
            k = L > 0.68 ? 0 : L > 0.4 ? 0.2 : L > 0.17 ? 0.4 : 0.8;
          for (let j = 0; j < 3; j++) a[i + j] = P[j] + (SH[j] - P[j]) * k;
        }
        q.setTransform(1, 0, 0, 1, 0, 0);
        q.putImageData(D, 0, 0);
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(c, 0, 0);
        g.restore();
      };
      // the few colours that are written into a set get the light of the hour too. Lamps and lit windows stay warm
      const RAMP = {
        night: [[26, 10, 78], [206, 160, 255], 0.42],
        sunset: [[58, 16, 96], [255, 190, 150], 0.3],
        pale: [[84, 76, 142], [255, 250, 255], 0.5],
        day: [[52, 34, 140], [214, 196, 255], 0.5],
      };
      const tint = (c) => {
        const R = RAMP[K.hour],
          sun = K.hour === "day";
        const x = c.getContext("2d"),
          D = x.getImageData(0, 0, c.width, c.height),
          a = D.data;
        for (let i = 0; i < a.length; i += 4) {
          if (!a[i + 3]) continue;
          const r = a[i],
            g = a[i + 1],
            b = a[i + 2],
            L = (0.3 * r + 0.59 * g + 0.11 * b) / 255,
            lamp = K.hour === "pale" ? 0 : cl((r - b - 70) / 60) * cl((L - 0.68) / 0.12),
            k = sun
              ? 0.5 * cl(1 - (Math.max(r, g, b) - Math.min(r, g, b)) / 60) * cl((0.8 - L) / 0.4)
              : R[2] * (1 - lamp),
            l = Math.min(1, L * 1.15);
          a[i] = r + (R[0][0] + (R[1][0] - R[0][0]) * l - r) * k;
          a[i + 1] = g + (R[0][1] + (R[1][1] - R[0][1]) * l - g) * k;
          a[i + 2] = b + (R[0][2] + (R[1][2] - R[0][2]) * l - b) * k;
        }
        x.putImageData(D, 0, 0);
      };
      const piece = K.piece;
      K.piece = (key, x, y, w, h, p, o = {}) => {
        const q = piece(K.hour + key, x, y, w, h, p, { ...o, tex: false, edge: false });
        if (!q.worn) {
          q.worn = 1;
          if (/^set\w+-sky/.test(key) && K.sky) K.sky(q);
          else tint(q.c);
        }
        return q;
      };
      K.fade = 1;
      const put = K.put;
      K.put = (p, x, y, o = {}) => {
        put(p, x, y, { ...o, shadow: 0, a: (o.a ?? 1) * K.fade });
        K.g.globalAlpha = K.fade;
      };
      K.late =
        K.top3 =
        K.over =
          (fn) => {
            const g = K.g;
            g.save();
            g.globalCompositeOperation = "screen";
            fn(g);
            g.restore();
          };
      K.keepLate = (fn) => fn();
      K.room = 3e8;
    }
    // things.js: props, and big hands for the close-ups. Every one is here because a scene needed it.
    (function (root) {
      const B = root.B,
        P = B.PEOPLE,
        { cl, lerp, soft, strokeSoft, line, curve, circ, tone, mix, rgb, poly } = B;
      const print = (g, S, W, H, ink, paper, fn, o = {}) =>
        B.print(g, W, H, fn, {
          S,
          ink,
          paper,
          pitch: o.pitch || 7,
          contrast: o.contrast || 1.08,
          dots: o.dots ?? 0.6,
          angle: o.angle ?? 0.6,
        });
      const form = (q, S, a, v, shades) => {
        q.fillStyle = tone(v);
        q.fill(a);
        q.save();
        q.clip(a);
        for (const [p, t, b, al] of shades) {
          q.globalAlpha = al ?? 1;
          soft(q, p, tone(t), b, S);
        }
        q.globalAlpha = 1;
        q.restore();
      };
      B.form = form;
      B.inked = print;
      // a finger or a rope: a line with a width that changes
      const tube = (pts, ws) => {
        const n = 26,
          L = [],
          R = [],
          P2 = (i) => pts[cl(i, 0, pts.length - 1)],
          at = (u) => {
            const f = u * (pts.length - 1),
              i = Math.min(pts.length - 2, Math.floor(f)),
              k = f - i,
              a = P2(i - 1),
              b = P2(i),
              c = P2(i + 1),
              d = P2(i + 2),
              h = (j) =>
                0.5 *
                (2 * b[j] +
                  (c[j] - a[j]) * k +
                  (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k * k +
                  (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k ** 3);
            return [h(0), h(1)];
          };
        const W = (u) => {
          const f = u * (ws.length - 1),
            i = Math.min(ws.length - 2, Math.floor(f));
          return lerp(ws[i], ws[i + 1], f - i) / 2;
        };
        for (let i = 0; i <= n; i++) {
          const u = i / n,
            a = at(Math.max(0, u - 0.01)),
            b = at(Math.min(1, u + 0.01)),
            c = at(u),
            l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
            nx = -(b[1] - a[1]) / l,
            ny = (b[0] - a[0]) / l,
            w = W(u);
          L.push([c[0] + nx * w, c[1] + ny * w]);
          R.unshift([c[0] - nx * w, c[1] - ny * w]);
        }
        const e0 = at(0),
          e1 = at(1),
          w0 = W(0),
          w1 = W(1),
          d0 = Math.atan2(pts[0][1] - pts[1][1], pts[0][0] - pts[1][0]),
          d1 = Math.atan2(pts.at(-1)[1] - pts.at(-2)[1], pts.at(-1)[0] - pts.at(-2)[0]);
        const cap = (e, w, d) =>
          [-0.6, 0, 0.6].map((k) => [e[0] + Math.cos(d + k) * w, e[1] + Math.sin(d + k) * w]);
        return curve([...L, ...cap(e1, w1, d1).reverse(), ...R, ...cap(e0, w0, d0).reverse()]);
      };
      B.tube = tube;

      // ---- a big right hand holding a tool. The tool's tip is at 0,0 and it leans up to the right
      B.TOOLS = {
        brush: (g) => {
          const w = tube(
            [
              [62, -74],
              [250, -298],
              [330, -394],
            ],
            [15, 21, 9],
          );
          g.fillStyle = "#7C2F22";
          g.fill(w);
          line(
            g,
            curve(
              [
                [66, -84],
                [250, -304],
              ],
              true,
            ),
            "rgba(255,230,200,.5)",
            4,
          );
          g.fillStyle = "#C4A25A";
          g.fill(
            tube(
              [
                [34, -40],
                [66, -78],
              ],
              [13, 16],
            ),
          );
          line(
            g,
            poly([
              [44, -60],
              [52, -53],
            ]),
            "#7b6130",
            2,
          );
          g.fillStyle = "#3A2A20";
          g.fill(
            curve([
              [0, 0, 1],
              [10, -22],
              [31, -45, 1],
              [40, -37, 1],
              [20, -12],
            ]),
          );
        },
        quill: (g) => {
          g.fillStyle = "#EDE6D6";
          const f = curve([
            [60, -70, 1],
            [150, -230],
            [250, -400],
            [360, -520, 1],
            [372, -400],
            [330, -300],
            [220, -160],
          ]);
          g.fill(f);
          for (let i = 0; i < 16; i++) {
            const u = i / 16,
              x = lerp(110, 350, u),
              y = lerp(-140, -480, u);
            line(
              g,
              curve(
                [
                  [x, y],
                  [x + 34, y + 6 - u * 10],
                ],
                true,
              ),
              "rgba(90,70,50,.35)",
              2,
            );
            line(
              g,
              curve(
                [
                  [x, y],
                  [x - 6, y - 34],
                ],
                true,
              ),
              "rgba(90,70,50,.3)",
              2,
            );
          }
          line(
            g,
            curve(
              [
                [0, 0],
                [120, -150],
                [360, -515],
              ],
              true,
            ),
            "#B79E6E",
            5,
          );
          g.fillStyle = "#1b1412";
          g.fill(
            poly([
              [0, 0],
              [14, -26],
              [24, -18],
            ]),
          );
        },
        pencil: (g, col) => {
          g.fillStyle = "#B4382C";
          const d = [0.643, -0.766],
            n = [0.766, 0.643],
            q = (l, w) => [d[0] * l + n[0] * w, d[1] * l + n[1] * w];
          g.fill(poly([q(54, -12), q(480, -12), q(480, 12), q(54, 12)]));
          g.fillStyle = "#D0574A";
          g.fill(poly([q(54, -12), q(480, -12), q(480, -4), q(54, -4)]));
          g.fillStyle = "#E3C79A";
          g.fill(poly([q(20, -5), q(60, -12), q(54, 0), q(60, 12), q(20, 5)]));
          g.fillStyle = "#8E1F18";
          g.fill(poly([[0, 0], q(24, -6), q(24, 6)]));
          g.fillStyle = "#C9A04A";
          g.fill(poly([q(480, -13), q(510, -13), q(510, 13), q(480, 13)]));
          g.fillStyle = "#D78F86";
          g.fill(poly([q(510, -12), q(536, -10), q(536, 10), q(510, 12)]));
        },
      };
      // who: a person (skin and sleeve come from them), 'glove', or 'nobody' (dark paper)
      B.bigHand = (p, tool, o = {}) => {
        const no = !p,
          glove = p && p.mask,
          z = o.z || 1;
        return B.piece(
          "bighand" + (no ? "x" : p.id) + tool,
          -60,
          -560,
          1000,
          1000,
          (g, S, W, H) => {
            const [paper, ink] = no
                ? ["#2A2023", "#060304"]
                : glove
                  ? ["#54605C", "#10150f"]
                  : P.skin[p.skin],
              fem = p && p.body === "woman",
              k = fem ? 0.9 : 1,
              col = no ? "#1D1618" : B.PAPER[p.top],
              skinP = (f) => print(g, S, W, H, ink, paper, f, { pitch: 6.6 });
            const F = (pts, ws, dark = 0) => {
              const a = tube(
                pts,
                ws.map((w) => w * k),
              );
              skinP((q) => {
                q.fillStyle = tone(0.93 - dark);
                q.fill(a);
                q.save();
                q.clip(a);
                const under = tube(
                  pts.map(([x, y]) => [x + 6, y + 17]),
                  ws.map((w) => w * k * 0.8),
                );
                soft(q, under, tone(0.34 - dark * 0.3), 8, S);
                const over = tube(
                  pts.map(([x, y]) => [x - 3, y - 7]),
                  ws.map((w) => w * k * 0.42),
                );
                soft(q, over, tone(1 - dark), 6, S);
                q.restore();
                line(q, a, rgb("#000", 0.62), 2.6);
              });
              return a;
            };
            // sleeve and wrist behind everything
            const wrist = tube(
              [
                [330, -70],
                [470, 20],
                [660, 150],
              ],
              [118, 104, 122],
            );
            skinP((q) => {
              form(q, S, wrist, 0.88, [
                [
                  poly([
                    [260, 40],
                    [700, 330],
                    [560, 420],
                    [240, 120],
                  ]),
                  0.22,
                  24,
                ],
              ]);
              line(q, wrist, rgb("#000", 0.5), 2.6);
            });
            if (tool !== "none") B.TOOLS[tool](g);
            F(
              [
                [330, 0],
                [262, 38],
                [196, 34],
              ],
              [60, 56, 46],
              0.2,
            );
            F(
              [
                [330, -40],
                [240, 4],
                [164, 0],
              ],
              [62, 58, 46],
              0.12,
            ); // little finger and ring finger, folded
            F(
              [
                [330, -100],
                [226, -50],
                [122, -62],
                [96, -84],
              ],
              [64, 58, 48, 38],
              0.06,
            ); // middle finger under the tool
            const back = curve([
              [214, -196],
              [276, -232],
              [356, -210],
              [440, -130],
              [492, -30],
              [440, 62],
              [360, 70],
              [300, 40],
              [250, -20],
              [216, -90],
            ]);
            skinP((q) => {
              form(q, S, back, 0.93, [
                [
                  curve([
                    [300, 90],
                    [250, -10],
                    [360, -10],
                    [500, -20],
                    [500, 120],
                  ]),
                  0.3,
                  24,
                ],
                [circ(300, -180, 60, 30), 1, 18],
                [
                  curve([
                    [330, -196],
                    [372, -150],
                    [420, -90],
                  ]),
                  0.55,
                  14,
                  0.5,
                ],
              ]);
              for (const [a, b] of [
                [
                  [270, -196],
                  [360, -110],
                ],
                [
                  [312, -210],
                  [400, -120],
                ],
              ])
                strokeSoft(q, curve([a, b], true), rgb("#000", 0.22), 6, 5, S);
            });
            F(
              [
                [300, -204],
                [212, -222],
                [138, -168],
                [92, -112],
              ],
              [66, 58, 50, 38],
            ); // pointing finger along the top
            F(
              [
                [330, 0],
                [240, -34],
                [160, -76],
                [112, -96],
              ],
              [82, 64, 52, 44],
            ); // thumb across the front
            if (!no && !glove) {
              const nail = (x, y, r, c) =>
                B.atg(g, x, y, r, () => {
                  g.fillStyle = c || mix(paper, "#fff", 0.45);
                  g.fill(
                    curve([
                      [-13, -8],
                      [6, -9],
                      [15, 0],
                      [6, 9],
                      [-13, 8],
                    ]),
                  );
                  line(
                    g,
                    curve([
                      [-13, -8],
                      [6, -9],
                      [15, 0],
                      [6, 9],
                      [-13, 8],
                    ]),
                    rgb(ink, 0.5),
                    1.6,
                  );
                });
              nail(124, -100, 3.7, o.nail);
              nail(106, -132, 2.35, o.nail);
            }
            // the sleeve
            const sl = curve([
              [486, -90, 1],
              [610, 20],
              [940, 190, 1],
              [940, 440, 1],
              [560, 290],
              [404, 136, 1],
              [440, 20],
            ]);
            print(g, S, W, H, mix(col, "#120A0C", 0.72), col, (q) =>
              form(q, S, sl, 0.9, [
                [
                  poly([
                    [380, 150],
                    [560, 180],
                    [960, 380],
                    [960, 470],
                    [500, 330],
                  ]),
                  0.24,
                  30,
                ],
                [circ(640, 80, 120, 40), 1, 26],
              ]),
            );
            const cuff = curve([
              [486, -90, 1],
              [530, -50],
              [476, 60],
              [446, 152, 1],
              [396, 126, 1],
              [420, 20],
            ]);
            g.fillStyle = no
              ? "#2A2023"
              : p.wears === "uniform"
                ? "#C23B2C"
                : p.wears === "rags"
                  ? mix(col, "#000", 0.2)
                  : "#EFE6D2";
            g.fill(cuff);
            line(g, cuff, "rgba(30,15,10,.5)", 2);
          },
          { z, edge: 1.8 },
        );
      };
      B.atg = (g, x, y, r, f) => {
        g.save();
        g.translate(x, y);
        g.rotate(r);
        f();
        g.restore();
      };

      // ================= props. Each entry: { size, draw(g, S, W, H, o) } around 0,0, or a live one that moves
      const T = (B.THINGS = {});
      B.alias.thing = {};
      const def = (k, box, draw, o = {}) => {
        T[k] = { box, draw, ...o };
      };
      B.thingPiece = (k, o = {}) => {
        const d = T[k],
          key = "thing" + k + (o.key || "");
        return B.piece(
          key,
          d.box[0],
          d.box[1],
          d.box[2],
          d.box[3],
          (g, S, W, H) => d.draw(g, S, W, H, o),
          { z: o.z || 1, tex: d.tex || "card", edge: d.edge },
        );
      };
      // a watch face. n = how many numbers are painted, 0 to 12, may be in between
      const HAND = (i) => {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        return [Math.cos(a) * 236, Math.sin(a) * 236];
      };
      B.dialAt = HAND;
      def("watch", [-430, -480, 860, 960], (g, S, W, H, o) => {
        print(g, S, W, H, "#2A1A0C", "#C99B4A", (q) => {
          form(q, S, circ(0, -402, 62, 58), 0.85, [[circ(26, -390, 40), 0.3, 14]]);
          form(q, S, B.box(-34, -376, 68, 50, 2), 0.7, [[B.rect(6, -380, 50, 60), 0.25, 10]]);
          form(q, S, circ(0, 0, 352), 0.82, [
            [
              curve([
                [120, -340],
                [400, -100],
                [340, 300],
                [60, 380],
                [280, 120],
                [270, -120],
              ]),
              0.2,
              30,
            ],
            [circ(-200, -210, 90, 60), 1, 30],
          ]);
        });
        g.fillStyle = "rgba(20,10,5,.75)";
        g.fill(circ(0, 0, 306));
        g.fillStyle = o.dial || "#26231F";
        g.fill(circ(0, 2, 300));
        for (let i = 0; i < 60; i++) {
          const a = (i / 60) * Math.PI * 2;
          line(
            g,
            poly([
              [Math.cos(a) * 284, Math.sin(a) * 284],
              [Math.cos(a) * (i % 5 ? 276 : 268), Math.sin(a) * (i % 5 ? 276 : 268)],
            ]),
            "#CFC4A8",
            i % 5 ? 2 : 4,
          );
        }
      });
      // ink numerals drawn as strokes, so a brush can paint them in
      const DIGIT = {
        0: [
          [-14, 0],
          [-10, -26],
          [6, -32],
          [16, -12],
          [14, 16],
          [0, 32],
          [-12, 20],
          [-14, 0],
        ],
        1: [
          [-8, -20],
          [4, -32],
          [4, 32],
        ],
        2: [
          [-14, -18],
          [-2, -32],
          [14, -22],
          [10, -2],
          [-14, 30],
          [18, 30],
        ],
        3: [
          [-12, -28],
          [8, -30],
          [12, -14],
          [-2, -2],
          [14, 10],
          [8, 30],
          [-14, 26],
        ],
        4: [
          [6, 32],
          [6, -32],
          [-18, 12],
          [18, 12],
        ],
        5: [
          [14, -30],
          [-10, -30],
          [-12, -4],
          [8, -6],
          [16, 12],
          [4, 31],
          [-14, 26],
        ],
        6: [
          [10, -30],
          [-10, -8],
          [-12, 18],
          [2, 32],
          [14, 16],
          [2, 0],
          [-11, 12],
        ],
        7: [
          [-14, -30],
          [16, -30],
          [-2, 32],
        ],
        8: [
          [2, -2],
          [-12, -16],
          [0, -32],
          [12, -16],
          [-12, 14],
          [2, 32],
          [14, 14],
          [2, -2],
        ],
        9: [
          [11, -14],
          [-2, -2],
          [-13, -16],
          [0, -32],
          [12, -18],
          [8, 32],
        ],
      };
      B.strokePart = (pts, u, dense = 14) => {
        const out = [],
          n = (pts.length - 1) * dense,
          P2 = (i) => pts[cl(i, 0, pts.length - 1)];
        for (let j = 0; j <= n * cl(u); j++) {
          const f = j / dense,
            i = Math.min(pts.length - 2, Math.floor(f)),
            k = f - i,
            a = P2(i - 1),
            b = P2(i),
            c = P2(i + 1),
            d = P2(i + 2),
            h = (m) =>
              0.5 *
              (2 * b[m] +
                (c[m] - a[m]) * k +
                (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * k * k +
                (3 * b[m] - a[m] - 3 * c[m] + d[m]) * k ** 3);
          out.push([h(0), h(1)]);
        }
        return out;
      };
      const drawLine = (g, pts, col, w) => {
        if (pts.length < 2) return;
        g.beginPath();
        pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
        g.strokeStyle = col;
        g.lineWidth = w;
        g.lineCap = g.lineJoin = "round";
        g.stroke();
      };
      B.drawLine = drawLine;
      // numbers painted so far. Returns where the brush is, in dial units
      B.numbers = (n, col = "#D9F2C4", glow) => {
        const g = B.g;
        let tip = [0, 0];
        for (let i = 1; i <= Math.min(12, Math.ceil(n)); i++) {
          const [x, y] = HAND(i),
            u = cl(n - i + 1),
            ds = String(i).split(""),
            w = 34;
          ds.forEach((d, j) => {
            const X = x + (j - (ds.length - 1) / 2) * w,
              uu = cl(u * ds.length - j),
              z = 1.12,
              pts = B.strokePart(DIGIT[d], uu).map((q) => [X + q[0] * z, y + q[1] * z]);
            if (glow) {
              g.save();
              g.shadowColor = glow;
              g.shadowBlur = 30;
              drawLine(g, pts, glow, 8);
              g.restore();
            }
            drawLine(g, pts, col, 9);
            if (uu > 0 && pts.length) tip = pts.at(-1);
          });
        }
        return tip;
      };
      B.watchHands = (g, h, m, col = "#D9F2C4") => {
        for (const [a, l, w] of [
          [h, 130, 15],
          [m, 190, 10],
        ]) {
          g.save();
          g.rotate(a);
          g.fillStyle = "rgba(0,0,0,.45)";
          g.fill(
            poly([
              [-w + 5, 24 + 6],
              [w + 5, 24 + 6],
              [w * 0.5 + 5, -l + 6],
              [5, -l - 18],
              [-w * 0.5 + 5, -l + 6],
            ]),
          );
          g.fillStyle = col;
          g.fill(
            poly([
              [-w, 24],
              [w, 24],
              [w * 0.5, -l],
              [0, -l - 24],
              [-w * 0.5, -l],
            ]),
          );
          g.restore();
        }
        g.fillStyle = "#C99B4A";
        g.fill(circ(0, 0, 14));
      };
      def("paint_jar", [-190, -230, 380, 460], (g, S, W, H, o) => {
        print(g, S, W, H, "#2B2A22", "#CFCBB8", (q) => {
          const a = curve([
            [-120, -120, 1],
            [120, -120, 1],
            [130, -90],
            [150, -40],
            [150, 170],
            [120, 200],
            [-120, 200],
            [-150, 170],
            [-150, -40],
            [-130, -90],
          ]);
          form(q, S, a, 0.86, [
            [B.rect(70, -140, 130, 380), 0.3, 26],
            [B.rect(-130, -40, 26, 200), 1, 10],
          ]);
          form(q, S, B.box(-128, -158, 256, 44, 4), 0.7, [[B.rect(50, -170, 120, 70), 0.22, 16]]);
        });
        g.fillStyle = "#7FBF7A";
        const lq = curve([
          [-128, -20, 1],
          [-60, -30],
          [0, -18],
          [70, -28],
          [128, -20, 1],
          [132, 160],
          [104, 184],
          [-104, 184],
          [-132, 160],
        ]);
        g.save();
        g.fill(lq);
        g.clip(lq);
        soft(g, B.rect(60, -40, 120, 260), "rgba(20,60,30,.7)", 24, S);
        soft(g, circ(-70, 30, 26, 70), "rgba(235,255,215,.9)", 14, S);
        g.restore();
        g.fillStyle = "#A8E08F";
        g.fill(
          curve([
            [-128, -20],
            [-60, -30],
            [0, -18],
            [70, -28],
            [128, -20],
            [60, -6],
            [-50, -2],
          ]),
        );
      });
      B.toothPath = () =>
        curve([
          [-42, -56],
          [-16, -46],
          [0, -52],
          [20, -46],
          [44, -56],
          [58, -20],
          [46, 26],
          [36, 84],
          [22, 92],
          [12, 40],
          [0, 28],
          [-12, 42],
          [-20, 92],
          [-36, 86],
          [-46, 28],
          [-58, -18],
        ]);
      def(
        "tooth",
        [-80, -80, 160, 200],
        (g, S, W, H) => {
          const a = B.toothPath();
          print(g, S, W, H, "#4A3428", "#F4EBD5", (q) => {
            form(q, S, a, 0.96, [
              [
                curve([
                  [20, -80],
                  [90, -60],
                  [70, 100],
                  [16, 110],
                  [30, 20],
                ]),
                0.36,
                12,
              ],
              [circ(-22, -26, 14, 18), 1, 8],
              [
                curve([
                  [-50, 30],
                  [-10, 34],
                  [50, 30],
                  [40, 110],
                  [-40, 110],
                ]),
                0.6,
                14,
                0.6,
              ],
            ]);
          });
          g.fillStyle = "rgba(150,40,30,.55)";
          g.save();
          g.clip(a);
          soft(
            g,
            poly([
              [-60, 66],
              [60, 66],
              [60, 120],
              [-60, 120],
            ]),
            "rgba(150,34,26,.75)",
            9,
            S,
          );
          g.restore();
        },
        { tex: "news" },
      );
      def("dish", [-560, -230, 1120, 460], (g, S, W, H) =>
        print(g, S, W, H, "#2D3A3C", "#DDE3DC", (q) => {
          form(q, S, circ(0, 0, 540, 210), 0.9, [
            [
              curve([
                [100, -230],
                [600, -120],
                [600, 230],
                [-200, 260],
                [300, 120],
                [430, 0],
              ]),
              0.4,
              30,
            ],
          ]);
          line(q, circ(0, 0, 535, 206), tone(0.12), 10);
          form(q, S, circ(0, 10, 450, 158), 0.82, [
            [
              curve([
                [-460, -60],
                [-200, -170],
                [200, -170],
                [460, -40],
                [200, -110],
                [-200, -110],
              ]),
              0.2,
              18,
            ],
            [circ(120, 80, 260, 60), 1, 26],
          ]);
        }),
      );
      // ================= The Count of Monte Cristo
      // handwriting nobody can read: loops, words, gaps
      const scribble = (g, x, y, w, seed, col, u = 1, k = 1) => {
        const r = B.rng("scr" + seed);
        let X = x,
          tip = [x, y];
        const stop = x + w * u;
        while (X < x + w - 20) {
          const n = 3 + Math.floor(r() * 6),
            pts = [],
            tall = Math.floor(r() * n);
          for (let i = 0; i <= n * 7; i++) {
            const a = (i / 7) * TAU2,
              up = Math.floor(i / 7) === tall ? 2.3 : 1,
              xx = X + i * 2.1 * k + Math.sin(a) * 4.4 * k;
            if (xx > stop) break;
            pts.push([xx, y - Math.max(-0.35, Math.cos(a)) * 7.5 * k * up + 3]);
          }
          if (pts.length > 1) {
            drawLine(g, pts, col, 3 * k);
            tip = pts.at(-1);
          }
          X += n * 7 * 2.1 * k + 17 * k;
          if (X > stop) break;
        }
        return tip;
      };
      const TAU2 = Math.PI * 2;
      B.scribble = scribble;
    })(window);
    // places.js: sets. Each one is a stack of paper sheets with air between them, so the camera can move past.
    (function (root) {
      const B = root.B,
        TAU = Math.PI * 2,
        { cl, lerp, soft, line, curve, circ, tone, mix, rgb, poly, form, inked } = B;
      // the paper stock for a whole book. Everything in a set is cut from these sheets
      B.PALETTES = {
        factory_green: {
          sky: "#E3E3C8",
          far: "#B9C7AB",
          mid: "#8FA88F",
          near: "#4E6A5D",
          dark: "#22332F",
          floor: "#B79F74",
          wood: "#9A6B42",
          accent: "#B4382C",
          paper: "#EDE3CB",
        },
        cold_sea: {
          sky: "#C8CFC6",
          far: "#7F9AA3",
          mid: "#4C6C7E",
          near: "#28445A",
          dark: "#12202F",
          floor: "#8A7A62",
          wood: "#6E4A30",
          accent: "#B23A2B",
          paper: "#E9DDC2",
        },
        hot_dust: {
          sky: "#EFC98B",
          far: "#D99C5B",
          mid: "#B97443",
          near: "#7A4530",
          dark: "#331A17",
          floor: "#D6AE72",
          wood: "#7D4B2E",
          accent: "#B02A20",
          paper: "#F0E2C0",
        },
        bright_sky: {
          sky: "#A9D0D2",
          far: "#6FA9B4",
          mid: "#3F7F92",
          near: "#2B5668",
          dark: "#16303D",
          floor: "#E0C083",
          wood: "#A2693B",
          accent: "#D9622B",
          paper: "#F3E8CE",
        },
      };
      B.alias.palette = {
        green: "factory_green",
        mint: "factory_green",
        factory: "factory_green",
        blue: "cold_sea",
        sea: "cold_sea",
        cold: "cold_sea",
        grey: "cold_sea",
        winter: "cold_sea",
        hot: "hot_dust",
        dust: "hot_dust",
        orange: "hot_dust",
        desert: "hot_dust",
        warm: "hot_dust",
        sky: "bright_sky",
        bright: "bright_sky",
        sunny: "bright_sky",
        hopeful: "bright_sky",
      };
      // the light. in = where the lamp falls, out = the corners
      B.TIMES = {
        day: { in: "#FFFFFF", out: "#B7A48C", r: 1500 },
        evening: { in: "#FFE0B0", out: "#7A4A44", r: 1350 },
        night: { in: "#A3B4DA", out: "#1E2645", r: 1250 },
        lamplight: { in: "#FFE9C2", out: "#33201C", r: 1050 },
        dark: { in: "#56678C", out: "#0B0F1E", r: 1000 },
      };
      B.alias.time = {
        morning: "day",
        noon: "day",
        afternoon: "day",
        bright: "day",
        sunset: "evening",
        dusk: "evening",
        dawn: "evening",
        sunrise: "evening",
        midnight: "night",
        candle: "lamplight",
        candlelight: "lamplight",
        lamp: "lamplight",
        indoors: "lamplight",
        black: "dark",
        pitch_dark: "dark",
        darkness: "dark",
        gloomy: "dark",
      };

      // a camera: every layer moves by how near it is. z = 0 is the far wall, 1 is where people stand, more is closer to us
      B.cam = { x: 0, y: 0, z: 1, r: 0 };
      B.layer = (d, fn) => {
        const c = B.cam,
          g = B.g,
          k = 1 + (c.z - 1) * (0.35 + d * 0.65);
        g.save();
        g.translate(960, 540);
        if (c.r) g.rotate(c.r);
        g.scale(k, k);
        g.translate(-960 - c.x * d, -540 - c.y * d);
        fn(g);
        g.restore();
      };
      const wide = (key, y0, h, paint, o) => B.piece("set" + key, -260, y0, 2440, h, paint, o);
      const sheet = (key, pts, col, o = {}) => {
        const ys = pts.map((p) => p[1]),
          y0 = Math.min(...ys) - 24,
          h = Math.max(...ys) - y0 + 24;
        return wide(
          key,
          y0,
          h,
          (g) => {
            if (o.torn)
              B.tornFill(g, pts, col, key, {
                rough: o.torn,
                rim: o.rim ?? 7,
                core: o.core,
                step: o.step,
              });
            else {
              g.fillStyle = col;
              g.fill(o.curve ? curve(pts) : B.snip(pts, B.hash(key) % 97, o.amt ?? 2));
            }
            if (o.over) o.over(g);
          },
          { tex: o.tex },
        );
      };
      B.setSheet = sheet;
      B.setWide = wide;
      const lay = (z, p, lift = 16, extra) => ({
        z,
        draw: (t) => {
          if (p) {
            const q = typeof p === "function" ? p(t) : p;
            if (q) B.put(q, 0, 0, { lift });
          }
          if (extra) extra(t);
        },
      });

      const L = (B.PLACES = {});
      L.workshop = {
        note: "benches, tall windows, hanging lamps",
        floor: 905,
        in: 1,
        layers: (c) => [
          lay(
            0,
            () =>
              sheet(
                "ws-sky" + c.k,
                [
                  [-250, -200],
                  [2170, -200],
                  [2170, 900],
                  [-250, 900],
                ],
                c.sky,
                { tex: "news" },
              ),
            0,
          ),
          lay(
            0.12,
            () =>
              sheet(
                "ws-roofs" + c.k,
                [
                  [-250, 520],
                  [-60, 520],
                  [40, 440],
                  [200, 440],
                  [200, 350],
                  [260, 350],
                  [260, 470],
                  [560, 470],
                  [640, 400],
                  [860, 400],
                  [860, 500],
                  [1100, 500],
                  [1180, 420],
                  [1400, 420],
                  [1400, 300],
                  [1450, 300],
                  [1450, 480],
                  [1800, 480],
                  [1900, 410],
                  [2170, 410],
                  [2170, 900],
                  [-250, 900],
                ],
                mix(c.sky, c.far, 0.6),
              ),
            6,
          ),
          lay(
            0.3,
            () =>
              wide("ws-wall" + c.k, -220, 1300, (g, S) => {
                const w = new Path2D();
                w.rect(-250, -200, 2420, 1260);
                for (let i = 0; i < 7; i++) {
                  const x = -190 + i * 345;
                  w.addPath(
                    curve([
                      [x, 640, 1],
                      [x, 120],
                      [x + 40, 62],
                      [x + 105, 40],
                      [x + 170, 62],
                      [x + 210, 120],
                      [x + 210, 640, 1],
                    ]),
                  );
                }
                g.fillStyle = c.far;
                g.fill(w, "evenodd");
                g.save();
                g.clip(w, "evenodd");
                g.fillStyle = c.mid;
                g.fillRect(-250, 690, 2420, 400);
                g.fillStyle = mix(c.mid, "#000", 0.25);
                g.fillRect(-250, 686, 2420, 12);
                g.restore();
                for (let i = 0; i < 7; i++) {
                  const x = -190 + i * 345;
                  g.fillStyle = mix(c.far, "#fff", 0.35);
                  for (const y of [190, 340, 490]) g.fill(B.box(x - 4, y, 218, 9, i + y));
                  g.fill(B.box(x + 100, 42, 9, 600, i));
                  g.fill(B.box(x - 20, 636, 250, 20, i + 3));
                }
              }),
            22,
          ),
          lay(
            0.55,
            () =>
              wide("ws-lamps" + c.k, -260, 520, (g, S) => {
                for (let i = 0; i < 5; i++) {
                  const x = 60 + i * 470;
                  line(
                    g,
                    poly([
                      [x, -260],
                      [x + 1, 130],
                    ]),
                    c.dark,
                    5,
                  );
                  g.fillStyle = c.near;
                  g.fill(
                    curve([
                      [x - 74, 196, 1],
                      [x - 50, 150],
                      [x - 14, 126, 1],
                      [x + 14, 126, 1],
                      [x + 50, 150],
                      [x + 74, 196, 1],
                    ]),
                  );
                  g.fillStyle = "#FFF1C4";
                  g.fill(circ(x, 200, 26, 18));
                }
              }),
            30,
          ),
          lay(
            0.8,
            () =>
              sheet(
                "ws-floor" + c.k,
                [
                  [-250, 860],
                  [2170, 860],
                  [2170, 1250],
                  [-250, 1250],
                ],
                c.floor,
                {
                  over: (g) => {
                    for (let i = 0; i < 12; i++)
                      line(
                        g,
                        poly([
                          [960 + (i - 5.5) * 190, 862],
                          [960 + (i - 5.5) * 420, 1250],
                        ]),
                        "rgba(60,35,20,.28)",
                        3,
                      );
                  },
                },
              ),
            14,
          ),
        ],
      };
      L.street = {
        note: "house fronts, street lamps",
        floor: 915,
        layers: (c) => {
          const R = (s, y, hs) => {
            const r = B.rng("st" + s),
              p = [[-250, 1100]];
            let x = -250;
            while (x < 2170) {
              const w = 120 + r() * 150,
                h = y - r() * hs,
                k = r();
              if (k < 0.5) p.push([x, h], [x + w / 2, h - 60 - r() * 50], [x + w, h]);
              else p.push([x, h], [x + w, h]);
              if (r() < 0.45) p.push([x + w, h + 10], [x + w, h - 40], [x + w + 26, h - 40]);
              x += w + (r() < 0.3 ? 26 : 0);
            }
            p.push([2170, 1100]);
            return p;
          };
          const win = (g, s, y, hs, col, n) => {
            const r = B.rng("win" + s);
            for (let i = 0; i < n; i++) {
              const x = -200 + r() * 2300,
                Y = y + 60 + r() * hs;
              g.fillStyle = r() < 0.62 ? col : "rgba(20,20,30,.35)";
              g.fill(B.box(x, Y, 24, 36, i));
            }
          };
          return [
            lay(
              0,
              () =>
                sheet(
                  "st-sky" + c.k,
                  [
                    [-250, -200],
                    [2170, -200],
                    [2170, 900],
                    [-250, 900],
                  ],
                  mix(c.sky, c.far, 0.35),
                  { tex: "news" },
                ),
              0,
              () => {
                B.put(
                  B.piece("moon" + c.k, -90, -90, 180, 180, (g, S, W, H) =>
                    inked(g, S, W, H, "#8A7E62", "#F6EED6", (q) =>
                      form(q, S, circ(0, 0, 76), 0.95, [
                        [circ(30, 24, 44), 0.55, 18],
                        [circ(-20, -14, 13), 0.7, 5],
                        [circ(14, 30, 10), 0.6, 5],
                      ]),
                    ),
                  ),
                  1440,
                  190,
                  { lift: 12 },
                );
              },
            ),
            lay(
              0.15,
              () => {
                const p = R("a", 470, 150);
                return sheet("st-a" + c.k, p, mix(c.far, c.mid, 0.3), {
                  over: (g) => win(g, "a", 440, 200, "#F2D98C", 24),
                });
              },
              12,
            ),
            lay(
              0.35,
              () =>
                sheet("st-b" + c.k, R("b", 560, 170), c.mid, {
                  over: (g) => win(g, "b", 540, 180, "#F5D77F", 20),
                }),
              20,
            ),
            lay(
              0.62,
              () =>
                wide("st-c" + c.k, 80, 900, (g, S) => {
                  const r = B.rng("stc");
                  let x = -250,
                    i = 0;
                  while (x < 2170) {
                    const w = 300 + r() * 90,
                      h = 330 + r() * 140,
                      col = mix(c.near, i % 3 ? c.mid : c.dark, 0.25 + r() * 0.2);
                    g.fillStyle = col;
                    g.fill(B.box(x, h, w + 4, 620, i + 5));
                    g.fillStyle = mix(col, "#000", 0.3);
                    g.fill(
                      B.snip(
                        [
                          [x - 12, h],
                          [x + w * 0.5, h - 90 * (i % 2)],
                          [x + w + 14, h],
                          [x + w + 10, h + 26],
                          [x - 8, h + 26],
                        ],
                        i,
                      ),
                    );
                    for (let k = 0; k < 2; k++)
                      for (let j = 0; j < 2; j++) {
                        const X = x + 52 + k * (w - 170),
                          Y = h + 80 + j * 170;
                        g.fillStyle = mix(col, "#fff", 0.32);
                        g.fill(B.box(X - 9, Y - 9, 84, 118, i + j));
                        const lit = r() < 0.22;
                        g.fillStyle = lit ? "#F4D27A" : mix(c.dark, "#000", 0.15);
                        if (lit)
                          (L.street.lit[c.k] = L.street.lit[c.k] || new Set()).add(
                            Math.round(X) + "," + Y,
                          );
                        g.fill(B.box(X, Y, 66, 98, i + j + 2));
                        g.fillStyle = mix(col, "#fff", 0.32);
                        g.fill(B.box(X + 29, Y, 7, 98, 2));
                        g.fill(B.box(X, Y + 46, 66, 7, 2));
                      }
                    g.fillStyle = mix(c.accent, "#000", 0.45);
                    g.fill(B.box(x + w / 2 - 36, 740, 74, 200, i));
                    x += w;
                    i++;
                  }
                }),
              26,
            ),
            lay(
              0.85,
              () =>
                sheet(
                  "st-floor" + c.k,
                  [
                    [-250, 858],
                    [2170, 852],
                    [2170, 1250],
                    [-250, 1250],
                  ],
                  mix(c.floor, c.near, 0.5),
                  {
                    over: (g) => {
                      g.fillStyle = "rgba(20,12,10,.25)";
                      for (let r = 0; r < 6; r++)
                        for (let i = 0; i < 22; i++)
                          g.fill(B.box(-240 + i * 118 + (r % 2) * 59, 880 + r * 46, 5, 34, i));
                      line(
                        g,
                        poly([
                          [-250, 876],
                          [2170, 870],
                        ]),
                        "rgba(255,240,210,.35)",
                        5,
                      );
                    },
                  },
                ),
              16,
            ),
          ];
        },
      };
      L.lab = {
        note: "shelves of jars, a long steel table",
        floor: 905,
        in: 1,
        layers: (c) => [
          lay(
            0,
            () =>
              sheet(
                "lab-wall" + c.k,
                [
                  [-250, -200],
                  [2170, -200],
                  [2170, 1100],
                  [-250, 1100],
                ],
                mix(c.near, c.dark, 0.35),
                {
                  over: (g) => {
                    g.strokeStyle = "rgba(255,255,255,.07)";
                    g.lineWidth = 3;
                    for (let y = -200; y < 900; y += 74) {
                      g.beginPath();
                      g.moveTo(-250, y);
                      g.lineTo(2170, y);
                      g.stroke();
                    }
                    for (let x = -250; x < 2170; x += 74) {
                      g.beginPath();
                      g.moveTo(x, -200);
                      g.lineTo(x, 900);
                      g.stroke();
                    }
                  },
                },
              ),
            0,
          ),
          lay(
            0.3,
            () =>
              wide("lab-shelf" + c.k, 60, 560, (g, S) => {
                const r = B.rng("labs");
                for (const y of [210, 380, 550]) {
                  let x = -200;
                  while (x < 2120) {
                    const w = 44 + r() * 44,
                      h = 66 + r() * 60,
                      col = ["#8FB79A", "#D8C489", "#7B9AA0", "#B98E5E", "#CFCDB6"][(r() * 5) | 0];
                    g.fillStyle = mix(col, c.near, 0.25);
                    g.fill(
                      curve([
                        [x, y, 1],
                        [x - 3, y - h * 0.7],
                        [x + w * 0.28, y - h * 0.84],
                        [x + w * 0.28, y - h, 1],
                        [x + w * 0.72, y - h, 1],
                        [x + w * 0.72, y - h * 0.84],
                        [x + w + 3, y - h * 0.7],
                        [x + w, y, 1],
                      ]),
                    );
                    g.fillStyle = "rgba(245,235,210,.75)";
                    g.fill(B.box(x + 7, y - h * 0.52, w - 14, h * 0.3, x));
                    x += w + 12 + r() * 46;
                  }
                  g.fillStyle = c.wood;
                  g.fill(B.box(-250, y, 2420, 18, y));
                }
              }),
            18,
          ),
          lay(
            0.85,
            () =>
              sheet(
                "lab-floor" + c.k,
                [
                  [-250, 880],
                  [2170, 880],
                  [2170, 1250],
                  [-250, 1250],
                ],
                mix(c.floor, c.dark, 0.35),
              ),
            14,
          ),
        ],
      };
      L.street.lit = {};
      L.street.lights = (t, c) =>
        B.layer(0.62, () => {
          for (const q of L.street.lit[c.k] || []) {
            const [X, Y] = q.split(",").map(Number);
            B.glow(X + 33, Y + 49, 120, "#C97B2C", 0.3);
            B.g.fillStyle = "rgba(235,165,80,.42)";
            for (const [a, b] of [
              [0, 0],
              [36, 0],
              [0, 53],
              [36, 53],
            ])
              B.g.fillRect(X + a, Y + b, 30, 45);
          }
        });
      L.workshop.lights = (t, c) =>
        B.layer(0.55, () => {
          for (let i = 0; i < 5; i++) B.glow(60 + i * 470, 206, 240, "#FFD98A", 0.45, 200);
        });
      // ---- sea: rows of cut waves, each rocking on its own, like a toy theatre
      const waveRow = (c, i, y, amp, len, col, h = 520) =>
        wide("wave" + c.k + i, y - amp - 30, h, (g) => {
          const p = [[-250, y + h - 60]],
            n = Math.ceil(2420 / len);
          for (let k = 0; k <= n; k++) {
            const x = -250 + k * len,
              w = B.wob(k + i * 9, 1) * amp * 0.3;
            p.push(
              [x, y + amp * 0.55, 1],
              [x + len * 0.32, y - amp * 0.2 + w],
              [x + len * 0.62, y - amp * 0.72 + w],
            );
          }
          p.push([2170, y + h - 60]);
          const q = poly(p.length ? wavePts(y, amp, len, i, h) : p);
          g.fillStyle = col;
          g.fill(q);
          g.save();
          g.clip(q);
          for (let r = 1; r < 4; r++) {
            g.save();
            g.translate(0, r * 34);
            line(
              g,
              poly(wavePts(y, amp * (1 - r * 0.2), len, i, h)),
              mix(col, r % 2 ? "#ffffff" : "#0a1420", 0.16),
              4,
            );
            g.restore();
          }
          g.restore();
        });
      const wavePts = (y, amp, len, i, h) => {
        const p = [[-260, y + h]];
        for (let x = -260; x <= 2180; x += 9) {
          const u = ((((x + i * 77) / len) % 1) + 1) % 1,
            k = Math.floor((x + i * 77) / len),
            a = amp * (0.8 + 0.2 * B.wob(k + i * 5, 2));
          p.push([x, y + amp * 0.5 - a * Math.pow(Math.sin(Math.PI * Math.pow(u, 1.5)), 1.1)]);
        }
        p.push([2180, y + h]);
        return p;
      };
      const wave = (z, c, i, y, amp, len, col, sp) => ({
        z,
        draw: (t) => {
          const s = B.step(t),
            a = s * sp + i * 1.7;
          B.put(
            waveRow(c, i, y, amp, len, col),
            Math.sin(a) * len * 0.16,
            Math.cos(a) * amp * 0.16 + Math.sin(s * 0.6 + i) * 4,
            { lift: 20 },
          );
        },
      });
      B.wavePiece = (c, i, amp, len, col) =>
        wide("waveb" + c.k + i, -amp - 30, 700, (g) => {
          g.save();
          const q = poly(wavePts(0, amp, len, i, 620));
          g.fillStyle = col;
          g.fill(q);
          g.clip(q);
          for (let r = 1; r < 4; r++) {
            g.save();
            g.translate(0, r * 34);
            line(
              g,
              poly(wavePts(0, amp * (1 - r * 0.2), len, i, 620)),
              mix(col, r % 2 ? "#ffffff" : "#0a1420", 0.16),
              4,
            );
            g.restore();
          }
          g.restore();
        });
      L.sea = {
        note: "open water, waves that rock, a moon",
        floor: 800,
        water: 1,
        layers: (c) => [
          lay(
            0,
            () =>
              sheet(
                "sea-sky" + c.k,
                [
                  [-250, -200],
                  [2170, -200],
                  [2170, 900],
                  [-250, 900],
                ],
                mix(c.sky, c.far, 0.45),
                { tex: "news" },
              ),
            0,
            () => {
              B.put(
                B.piece("moon" + c.k, -90, -90, 180, 180, (g, S, W, H) =>
                  inked(g, S, W, H, "#8A7E62", "#F6EED6", (q) =>
                    form(q, S, circ(0, 0, 76), 0.95, [
                      [circ(30, 24, 44), 0.55, 18],
                      [circ(-20, -14, 13), 0.7, 5],
                      [circ(14, 30, 10), 0.6, 5],
                    ]),
                  ),
                ),
                1420,
                200,
                { lift: 12, s: 1.15 },
              );
            },
          ),
          {
            z: 0.12,
            draw: (t) => {
              for (const [x, y, s, v] of [
                [300, 250, 1, 9],
                [1150, 340, 0.8, 14],
                [1800, 200, 1.2, 7],
              ])
                B.put(
                  B.piece("cloud" + c.k, -300, -90, 600, 180, (g) => {
                    g.fillStyle = mix(c.sky, "#fff", 0.3);
                    g.fill(
                      curve([
                        [-270, 50, 1],
                        [-230, 0],
                        [-150, -10],
                        [-90, -60],
                        [0, -50],
                        [60, -76],
                        [140, -30],
                        [210, -20],
                        [270, 50, 1],
                      ]),
                    );
                  }),
                  x + Math.sin(t * 0.05) * 0 + t * v,
                  y,
                  { s, lift: 14 },
                );
            },
          },
          wave(0.25, c, 0, 610, 30, 170, mix(c.far, c.mid, 0.35), 0.7),
          wave(0.45, c, 1, 672, 40, 230, c.mid, 0.9),
          wave(0.7, c, 2, 744, 54, 310, mix(c.mid, c.near, 0.6), 1.1),
          wave(1.05, c, 3, 850, 66, 400, c.near, 1.3),
          wave(1.35, c, 4, 960, 84, 520, mix(c.near, c.dark, 0.55), 1.5),
        ],
      };
      L.sea.lights = (t, c) =>
        B.layer(0, () => {
          B.glow(1420, 200, 330, "#BFD0F0", 0.34);
          B.g.fillStyle = "rgba(190,205,240,.10)";
        });
      // ---- a wedding table
      B.goblet = (x, y, z) =>
        B.put(
          B.piece(
            "gob",
            -50,
            -120,
            100,
            140,
            (g, S, W, H) =>
              inked(g, S, W, H, "#3A2110", "#C99B4A", (q) =>
                form(
                  q,
                  S,
                  curve([
                    [-38, -100, 1],
                    [38, -100, 1],
                    [34, -48],
                    [9, -30],
                    [9, 2],
                    [32, 14, 1],
                    [-32, 14, 1],
                    [-9, 2],
                    [-9, -30],
                    [-34, -48],
                  ]),
                  0.86,
                  [[B.rect(6, -120, 60, 150), 0.3, 11]],
                ),
              ),
            { z },
          ),
          x,
          y - 10,
          { lift: 8 },
        );
      L.feast = {
        note: "a long table, candles, paper garlands: weddings, parties, dinners",
        floor: 1010,
        in: 1,
        layers: (c) => [
          lay(
            0,
            () =>
              sheet(
                "fe-wall" + c.k,
                [
                  [-250, -200],
                  [2170, -200],
                  [2170, 1200],
                  [-250, 1200],
                ],
                mix(c.sky, "#F2DDB0", 0.45),
                {
                  over: (g) => {
                    for (let x = -240; x < 2170; x += 96) {
                      g.fillStyle = "rgba(160,110,60,.09)";
                      g.fillRect(x, -200, 44, 1500);
                    }
                  },
                },
              ),
            0,
          ),
          lay(
            0.2,
            () =>
              wide("fe-arch" + c.k, -220, 1250, (g, S) => {
                const w = new Path2D();
                w.rect(-250, -200, 2420, 1240);
                for (let i = 0; i < 3; i++) {
                  const x = 90 + i * 640;
                  w.addPath(
                    curve([
                      [x, 700, 1],
                      [x, 240],
                      [x + 90, 110],
                      [x + 230, 70],
                      [x + 370, 110],
                      [x + 460, 240],
                      [x + 460, 700, 1],
                    ]),
                  );
                }
                g.fillStyle = mix(c.wood, c.paper, 0.5);
                g.fill(w, "evenodd");
              }),
            24,
          ),
          {
            z: 0.4,
            draw: (t) => {
              for (let r = 0; r < 2; r++)
                for (let i = 0; i < 24; i++) {
                  const u = (i + 0.5) / 24,
                    x = -140 + u * 2200,
                    sag = Math.sin(((u * 3) % 1) * Math.PI) * 74,
                    col = [c.accent, "#E2B13B", c.paper, c.mid][(i + r) % 4];
                  B.put(
                    B.piece("flag" + col, -40, -10, 80, 90, (g) => {
                      g.fillStyle = col;
                      g.fill(
                        B.snip(
                          [
                            [-32, 0],
                            [32, 0],
                            [0, 70],
                          ],
                          4,
                        ),
                      );
                    }),
                    x,
                    60 + r * 74 + sag,
                    { r: Math.sin(B.step(t) * 1.6 + i) * 0.07, lift: 14 },
                  );
                }
            },
          },
        ],
        front: (t, c) => {
          // the table is in front of whoever sits at it
          B.put(
            sheet(
              "fe-cloth" + c.k,
              [
                [-250, 800],
                [2170, 794],
                [2170, 1300],
                [-250, 1300],
              ],
              "#EFE6D2",
              {
                over: (g) => {
                  for (let i = 0; i < 26; i++)
                    line(
                      g,
                      curve(
                        [
                          [-240 + i * 96, 830],
                          [-232 + i * 96 + B.wob(i, 1) * 14, 1000],
                          [-250 + i * 96, 1290],
                        ],
                        true,
                      ),
                      "rgba(120,95,70,.16)",
                      9,
                    );
                  line(
                    g,
                    poly([
                      [-250, 824],
                      [2170, 818],
                    ]),
                    "rgba(120,90,60,.35)",
                    4,
                  );
                },
              },
            ),
            0,
            0,
            { lift: 26 },
          );
          const cnd = B.piece("candle", -40, -170, 80, 190, (g, S, W, H) => {
              inked(g, S, W, H, "#5A3E22", "#F4E9CC", (q) =>
                form(q, S, B.box(-13, -110, 26, 116, 3), 0.92, [
                  [B.rect(3, -120, 30, 140), 0.3, 7],
                ]),
              );
              g.fillStyle = "#C99B4A";
              g.fill(B.box(-24, 0, 48, 14, 5));
            }),
            dish = B.piece("plate" + c.k, -90, -34, 180, 68, (g, S, W, H) =>
              inked(g, S, W, H, "#4B4540", "#D9D3C4", (q) => {
                form(q, S, circ(0, 0, 82, 26), 0.9, [
                  [
                    curve([
                      [20, -40],
                      [120, -20],
                      [90, 40],
                      [-30, 40],
                      [50, 10],
                    ]),
                    0.4,
                    10,
                  ],
                ]);
                form(q, S, circ(0, 1, 56, 15), 0.75, []);
              }),
            ),
            cup = B.piece("goblet" + c.k, -40, -90, 80, 104, (g, S, W, H) =>
              inked(g, S, W, H, "#3A2110", "#C99B4A", (q) =>
                form(
                  q,
                  S,
                  curve([
                    [-24, -80, 1],
                    [24, -80, 1],
                    [22, -44],
                    [6, -30],
                    [6, -8],
                    [24, 4, 1],
                    [-24, 4, 1],
                    [-6, -8],
                    [-6, -30],
                    [-22, -44],
                  ]),
                  0.86,
                  [[B.rect(4, -90, 40, 110), 0.3, 8]],
                ),
              ),
            ),
            loaf = B.piece("loaf", -80, -60, 160, 80, (g, S, W, H) =>
              inked(g, S, W, H, "#4A2410", "#C98C4A", (q) => {
                form(
                  q,
                  S,
                  curve([
                    [-70, 6],
                    [-56, -34],
                    [0, -48],
                    [58, -32],
                    [70, 6],
                    [0, 14],
                  ]),
                  0.86,
                  [
                    [
                      curve([
                        [-70, 0],
                        [70, -6],
                        [70, 30],
                        [-70, 30],
                      ]),
                      0.3,
                      10,
                    ],
                  ],
                );
                for (const x of [-30, 0, 30])
                  line(
                    q,
                    curve(
                      [
                        [x - 10, -34],
                        [x + 6, -14],
                      ],
                      true,
                    ),
                    "rgba(0,0,0,.5)",
                    5,
                  );
              }),
            );
          for (let i = 0; i < 46; i++) {
            const q = B.step(t) * (90 + (i % 5) * 26) + i * 137,
              y = (q % 1000) - 120,
              x = ((i * 283) % 2050) - 60 + Math.sin(B.step(t) * 2 + i) * 22,
              col = [c.accent, "#E2B13B", "#F4ECD9", c.far][i % 4];
            if (y < 760)
              B.put(
                B.piece("conf" + col, -12, -9, 24, 18, (g) => {
                  g.fillStyle = col;
                  g.fill(B.box(-9, -6, 18, 12, 2));
                }),
                x,
                y,
                { r: q * 0.05, sy: 0.35 + 0.65 * Math.abs(Math.sin(q * 0.03 + i)), lift: 9 },
              );
          }
          for (let i = 0; i < 9; i++) {
            const x = -120 + i * 270;
            B.put(dish, x, 836, { lift: 8 });
            if (i % 2) B.put(cup, x + 96, 838, { lift: 10 });
            else B.put(loaf, x + 120, 836, { lift: 10 });
            if (i % 3 === 1) {
              B.put(cnd, x + 180, 832, { lift: 12 });
              B.late(() => {
                const f = 1 + 0.12 * Math.sin(B.step(t) * 13 + i);
                B.glow(x + 180, 700, 170 * f, "#FFC870", 0.5);
              });
              B.top3(() => flame(x + 180, 722, 1, t + i));
            }
          }
        },
      };
      const flame = (B.flame = (x, y, s, t) => {
        const g = B.g,
          k = Math.floor(t * 10),
          w = B.wob(k, 1) * 5,
          h = 1 + B.wob(k, 2) * 0.14;
        B.at(
          x,
          y,
          () => {
            g.fillStyle = "#F2A22E";
            g.fill(
              curve([
                [0, 4],
                [-11, -8],
                [-7 + w * 0.3, -26 * h],
                [w, -46 * h, 1],
                [9 + w * 0.3, -24 * h],
                [11, -8],
              ]),
            );
            g.fillStyle = "#FFF0B8";
            g.fill(
              curve([
                [0, 2],
                [-5, -7],
                [w * 0.5, -26 * h, 1],
                [5, -7],
              ]),
            );
          },
          s,
        );
      });
      // ---- a cell: stones, one small window, a stripe of light that crawls over the floor
      B.stones = (g, x0, y0, x1, y1, col, seed, h = 96) => {
        const r = B.rng("stone" + seed);
        g.fillStyle = mix(col, "#000", 0.5);
        g.fillRect(x0, y0, x1 - x0, y1 - y0);
        let row = 0;
        for (let y = y0; y < y1; row++) {
          const hh = h * (0.8 + r() * 0.45);
          let x = x0 - r() * 120;
          while (x < x1) {
            const w = 120 + r() * 170;
            g.fillStyle = mix(col, r() < 0.5 ? "#000" : "#fff", r() * 0.13);
            g.fill(
              B.snip(
                [
                  [x + 4, y + 4],
                  [x + w - 4, y + 4 + (r() - 0.5) * 6],
                  [x + w - 4, y + hh - 4],
                  [x + 4, y + hh - 4 + (r() - 0.5) * 6],
                ],
                x * 3 + y,
                3.4,
              ),
            );
            x += w;
          }
          y += hh;
        }
      };
      L.cell = {
        note: "stone walls, one small window, straw on the floor",
        floor: 930,
        in: 1,
        layers: (c) => [
          lay(
            0,
            () =>
              wide("ce-out" + c.k, -220, 900, (g) => {
                g.fillStyle = mix(c.sky, "#fff", 0.2);
                g.fillRect(-250, -220, 2420, 900);
              }),
            0,
          ),
          lay(
            0.4,
            () =>
              wide("ce-wall" + c.k, -220, 1180, (g) => {
                B.stones(g, -250, -220, 2170, 900, mix(c.mid, c.near, 0.7), "cell");
                g.globalCompositeOperation = "destination-out";
                g.fill(
                  B.snip(
                    [
                      [1290, 120],
                      [1470, 116],
                      [1474, 330],
                      [1286, 334],
                    ],
                    5,
                    3,
                  ),
                );
                g.globalCompositeOperation = "source-over";
                for (let i = 0; i < 4; i++) {
                  g.fillStyle = "#1B2028";
                  g.fill(B.box(1316 + i * 40, 108, 13, 236, i));
                }
                g.fillStyle = mix(c.near, "#fff", 0.12);
                g.fill(B.box(1262, 330, 238, 26, 3));
              }),
            30,
          ),
          lay(
            0.85,
            () =>
              sheet(
                "ce-floor" + c.k,
                [
                  [-250, 846],
                  [2170, 840],
                  [2170, 1260],
                  [-250, 1260],
                ],
                mix(c.floor, c.dark, 0.5),
                {
                  over: (g) => {
                    const r = B.rng("straw");
                    for (let i = 0; i < 260; i++) {
                      const x = -240 + r() * 2400,
                        y = 870 + r() * 300,
                        a = (r() - 0.5) * 1.3,
                        l = 26 + r() * 50;
                      line(
                        g,
                        poly([
                          [x, y],
                          [x + Math.cos(a) * l, y + Math.sin(a) * l * 0.4],
                        ]),
                        r() < 0.6 ? "rgba(214,180,110,.5)" : "rgba(40,25,15,.4)",
                        3,
                      );
                    }
                  },
                },
              ),
            12,
          ),
        ],
      };
      B.beam = (k, a, c) => {
        const x = B.lerp(700, -40, k),
          g = B.g;
        g.fillStyle = `rgba(200,215,240,${a})`;
        const G = g.createLinearGradient(1380, 220, x + 150, 930);
        G.addColorStop(0, `rgba(215,226,248,${a * 1.5})`);
        G.addColorStop(1, `rgba(200,215,240,${a * 0.5})`);
        g.fillStyle = G;
        g.fill(
          poly([
            [1300, 130],
            [1466, 130],
            [x + 420, 1010],
            [x + 60, 1010],
          ]),
        );
        g.fillStyle = `rgba(225,232,250,${a * 1.2})`;
        g.fill(
          poly([
            [x + 90, 930],
            [x + 370, 930],
            [x + 420, 1020],
            [x + 60, 1020],
          ]),
        );
      };
      L.cell.lights = (t, c) =>
        B.layer(0.5, () => {
          B.glow(1380, 225, 260, "#C9D8F5", 0.4);
          B.beam(0.4 + t * 0.008, 0.16);
        });
      // ---- the top of a cliff at night, a long way above the water
      L.cliff = {
        note: "the edge of a high rock, the sea far below",
        floor: 800,
        layers: (c) => [
          lay(
            0,
            () =>
              sheet(
                "cl-sky" + c.k,
                [
                  [-250, -200],
                  [2170, -200],
                  [2170, 1200],
                  [-250, 1200],
                ],
                mix(c.sky, c.far, 0.5),
                { tex: "news" },
              ),
            0,
            () =>
              B.put(
                B.piece("moonb" + c.k, -90, -90, 180, 180, (g, S, W, H) =>
                  inked(g, S, W, H, "#8A7E62", "#F6EED6", (q) =>
                    form(q, S, circ(0, 0, 76), 0.95, [
                      [circ(30, 24, 44), 0.55, 18],
                      [circ(-20, -14, 13), 0.7, 5],
                      [circ(14, 30, 10), 0.6, 5],
                    ]),
                  ),
                ),
                1420,
                200,
                { lift: 12, s: 1.2 },
              ),
          ),
          { z: 0.1, draw: (t) => L.sea.layers && 0 },
          wave(0.2, c, 0, 850, 24, 150, mix(c.far, c.mid, 0.5), 0.7),
          wave(0.3, c, 1, 905, 30, 200, c.mid, 0.9),
          wave(0.42, c, 2, 965, 38, 250, mix(c.mid, c.near, 0.6), 1.1),
          lay(
            0.8,
            () =>
              wide("cl-rock" + c.k, 720, 640, (g, S, W, H) => {
                const p = curve([
                  [-250, 800, 1],
                  [300, 792],
                  [760, 806],
                  [1180, 796, 1],
                  [1226, 830, 1],
                  [1180, 900, 1],
                  [1210, 990, 1],
                  [1120, 1100, 1],
                  [1160, 1340, 1],
                  [-250, 1340, 1],
                ]);
                inked(g, S, W, H, mix(c.dark, "#000", 0.5), mix(c.near, c.floor, 0.25), (q) => {
                  form(q, S, p, 0.8, [[B.rect(-260, 860, 1500, 500), 0.25, 60]]);
                  q.save();
                  q.clip(p);
                  const r = B.rng("rk");
                  for (let i = 0; i < 46; i++) {
                    const x = -240 + r() * 1440,
                      y = 820 + r() * 460;
                    q.fillStyle = tone(r() * 0.5 + 0.2);
                    q.globalAlpha = 0.35;
                    q.fill(
                      poly([
                        [x, y],
                        [x + 60 + r() * 120, y + 20 * r()],
                        [x + 40 + r() * 90, y + 50 + r() * 70],
                        [x - 20, y + 60 * r()],
                      ]),
                    );
                  }
                  q.restore();
                });
              }),
            30,
          ),
        ],
      };
      L.cliff.lights = L.sea.lights;
      // ---- a hot office: shutters, a slow fan, too much paper
      L.office = {
        note: "a desk, shutters with sun in them, a slow fan: officials, bosses, studying",
        floor: 1010,
        in: 1,
        layers: (c) => [
          lay(
            0,
            () =>
              sheet(
                "of-out" + c.k,
                [
                  [-250, -200],
                  [2170, -200],
                  [2170, 1200],
                  [-250, 1200],
                ],
                "#FFE7AE",
                { tex: "news" },
              ),
            0,
          ),
          lay(
            0.3,
            () =>
              wide("of-wall" + c.k, -220, 1300, (g, S) => {
                const w = new Path2D();
                w.rect(-250, -200, 2420, 1300);
                const W = [
                  [190, 130, 330, 520],
                  [1400, 130, 330, 520],
                ];
                for (const [x, y, a, h] of W) w.rect(x, y, a, h);
                g.fillStyle = mix(c.far, c.mid, 0.25);
                g.fill(w, "evenodd");
                g.save();
                g.clip(w, "evenodd");
                g.fillStyle = mix(c.mid, c.near, 0.35);
                g.fillRect(-250, 700, 2420, 500);
                g.restore();
                for (const [x, y, a, h] of W) {
                  g.fillStyle = c.wood;
                  for (let i = 0; i < 13; i++)
                    g.fill(
                      B.snip(
                        [
                          [x, y + i * 40 + 4],
                          [x + a, y + i * 40],
                          [x + a, y + i * 40 + 24],
                          [x, y + i * 40 + 29],
                        ],
                        i,
                        1.5,
                      ),
                    );
                  g.fill(B.box(x - 18, y - 18, 20, h + 36, 3));
                  g.fill(B.box(x + a - 2, y - 18, 20, h + 36, 4));
                  g.fill(B.box(x + a / 2 - 8, y - 10, 18, h + 20, 5));
                  g.fill(B.box(x - 26, y - 26, a + 52, 22, 6));
                  g.fill(B.box(x - 26, y + h + 6, a + 52, 24, 7));
                }
              }),
            26,
          ),
          {
            z: 0.5,
            draw: (t) => {
              line(
                B.g,
                poly([
                  [960, -80],
                  [960, 146],
                ]),
                c.dark,
                11,
              );
              const tq = B.step(t),
                a = B.slowing ? 2.6 * (tq < 3 ? tq - (tq * tq) / 6 : 1.5) : tq * 2.6;
              for (let i = 0; i < 4; i++) {
                const q = a + (i * Math.PI) / 2,
                  cx = Math.cos(q),
                  s = Math.sin(q);
                B.put(
                  B.piece("blade" + c.k, -10, -34, 370, 68, (g) => {
                    g.fillStyle = c.near;
                    g.fill(
                      B.snip(
                        [
                          [0, -12],
                          [350, -28],
                          [352, 24],
                          [0, 12],
                        ],
                        4,
                      ),
                    );
                  }),
                  960,
                  152 + s * 9,
                  { sx: Math.abs(cx) < 0.1 ? 0.1 : cx, sy: 0.5 + 0.2 * s, lift: 26 },
                );
              }
              B.put(
                B.piece("hub" + c.k, -50, -40, 100, 80, (g) => {
                  g.fillStyle = c.dark;
                  g.fill(circ(0, 0, 40, 26));
                }),
                960,
                152,
                { lift: 12 },
              );
            },
          },
        ],
        front: (t, c) => {
          B.put(
            sheet(
              "of-desk" + c.k,
              [
                [-250, 806],
                [2170, 800],
                [2170, 866],
                [-250, 872],
              ],
              c.wood,
            ),
            0,
            0,
            { lift: 26 },
          );
          B.put(
            sheet(
              "of-deskf" + c.k,
              [
                [120, 868],
                [1800, 864],
                [1800, 1300],
                [120, 1300],
              ],
              mix(c.wood, "#1a0a06", 0.45),
            ),
            0,
            0,
            { lift: 12 },
          );
          const st = (x, y, n, sd) => {
            for (let i = 0; i < n; i++)
              B.put(
                B.piece("sheetp" + (i % 3), -130, -30, 260, 60, (g) =>
                  B.tornFill(
                    g,
                    [
                      [-116, -9],
                      [114, -12],
                      [118, 9],
                      [-114, 12],
                    ],
                    ["#F0E4C6", "#E6D6B0", "#F6EEDA"][i % 3],
                    "sp" + (i % 3),
                    { rough: 1.5, rim: 2 },
                  ),
                ),
                x + B.wob(i + sd, 1) * 12,
                y - i * 9,
                { r: B.wob(i + sd, 2) * 0.05, lift: 4 },
              );
          };
          st(330, 806, 13, 1);
          st(560, 808, 6, 4);
          st(1590, 806, 17, 9);
          for (let i = 0; i < 4; i++)
            B.put(
              B.piece("roll", -190, -30, 380, 60, (g, S, W, H) => {
                inked(g, S, W, H, "#4A3216", "#E9D9AE", (q) =>
                  form(q, S, B.box(-176, -19, 352, 38, 2), 0.92, [
                    [B.rect(-190, 4, 380, 30), 0.3, 8],
                  ]),
                );
                g.fillStyle = c.accent;
                g.fill(B.box(-12, -20, 22, 40, 3));
              }),
              1330 + (i % 2) * 40,
              786 - i * 25,
              { r: B.wob(i, 4) * 0.05, lift: 7 },
            );
        },
      };
      L.office.lights = (t, c) =>
        B.layer(0.6, () => {
          const g = B.g;
          for (const x of [190, 1400])
            for (let i = 0; i < 12; i++) {
              const y = 160 + i * 40;
              g.fillStyle = "rgba(255,176,96,.05)";
              g.fill(
                poly([
                  [x, y],
                  [x + 330, y - 4],
                  [x + 60, y + 640],
                  [x - 330, y + 650],
                ]),
              );
            }
        });
      // ---- a city square at night, for when something ends or begins
      const burst = (x, y, u, r, col, i) => {
        if (u <= 0 || u >= 1) return;
        const n = 18,
          R = r * B.out(cl(u * 1.5)),
          a = 1 - B.sm(cl(u * 1.9 - 0.9)),
          g = B.g;
        for (let q = 0; q < 2; q++)
          for (let k = 0; k < n; k++) {
            const an = ((k + q * 0.5) / n) * TAU + i,
              m = q ? 0.55 : 1,
              x1 = x + Math.cos(an) * R * m,
              y1 = y + Math.sin(an) * R * m + u * u * 80,
              c = q ? "#FFF1C9" : col;
            B.put(
              B.piece("ray" + c, -14, -80, 28, 100, (w) => {
                w.fillStyle = c;
                w.fill(
                  curve([
                    [0, -74, 1],
                    [9, -10],
                    [0, 14, 1],
                    [-9, -10],
                  ]),
                );
              }),
              x1,
              y1,
              { r: an + Math.PI / 2, s: (r / 230) * m * (1 - u * 0.3), a, lift: 10 },
            );
          }
        const shine = () => {
          const g = B.g;
          g.globalAlpha = a;
          for (let k = 0; k < n; k++) {
            const an = (k / n) * TAU + i;
            line(
              g,
              poly([
                [x + Math.cos(an) * R * 0.3, y + Math.sin(an) * R * 0.3 + u * u * 40],
                [x + Math.cos(an) * R, y + Math.sin(an) * R + u * u * 80],
              ]),
              col,
              4,
            );
            B.glow(x + Math.cos(an) * R, y + Math.sin(an) * R + u * u * 80, 26, "#FFE9B0", 0.8 * a);
          }
          g.globalAlpha = 1;
          B.glow(x, y, r * 2.2, col, 0.55 * a);
        };
        if (B.openSky) B.late(shine);
        else {
          g.save();
          g.globalCompositeOperation = "lighter";
          shine();
          g.restore();
        }
      };
      const sm = B.sm;
      L.square = {
        note: "an open square, old buildings, fireworks at night: crowds, celebrations, protests",
        floor: 905,
        layers: (c) => [
          lay(
            0,
            () =>
              sheet(
                "sq-sky" + c.k + !!c.dark_,
                [
                  [-250, -200],
                  [2170, -200],
                  [2170, 1000],
                  [-250, 1000],
                ],
                c.dark_ ? mix(c.near, c.dark, 0.15) : c.sky,
                { tex: "news" },
              ),
            0,
          ),
          {
            z: 0.1,
            draw: (t) => {
              if (!c.dark_) return;
              const s = B.step(t),
                cols = ["#F2C14E", c.accent, "#F6EFDC", "#5FA08C"];
              for (let i = 0; i < 7; i++) {
                const per = 2.6,
                  q = (s + i * 0.83) / per,
                  n = Math.floor(q),
                  x = 250 + ((i * 397 + n * 611) % 1450),
                  y = 20 + ((i * 131 + n * 97) % 290);
                burst(x, y, (q - n) * 1.25, 230 + (i % 3) * 70, cols[(i + n) % 4], i);
              }
            },
          },
          lay(
            0.35,
            () => {
              const p = [[-250, 1100]];
              const dome = (x, w, y) => {
                p.push([x, y + 120], [x, y + 60]);
                for (let i = 0; i <= 12; i++) {
                  const a = Math.PI + (i / 12) * Math.PI;
                  p.push([
                    x + w / 2 + Math.cos(a) * w * 0.46,
                    y + 60 + Math.sin(a) * w * 0.5 - (i === 6 ? 26 : 0),
                  ]);
                }
                p.push([x + w, y + 60], [x + w, y + 120]);
              };
              p.push([-250, 560], [90, 560]);
              dome(90, 200, 430);
              p.push([290, 600], [640, 600], [640, 520], [700, 520]);
              dome(740, 440, 260);
              p.push([1220, 520], [1280, 520], [1280, 600], [1620, 600]);
              dome(1620, 200, 430);
              p.push([1830, 560], [2170, 560], [2170, 1100]);
              return sheet(
                "sq-b" + c.k + !!c.dark_,
                p,
                c.dark_ ? mix(c.mid, c.near, 0.5) : mix(c.far, c.mid, 0.3),
                {
                  over: (g) => {
                    g.fillStyle = mix(c.near, c.dark, 0.4);
                    for (let i = 0; i < 26; i++) {
                      const x = -210 + i * 92;
                      g.fill(
                        curve([
                          [x, 860, 1],
                          [x, 720],
                          [x + 26, 680],
                          [x + 52, 720],
                          [x + 52, 860, 1],
                        ]),
                      );
                    }
                  },
                },
              );
            },
            24,
          ),
          {
            z: 0.6,
            draw: (t) => {
              for (let i = 0; i < 26; i++) {
                const u = i / 25,
                  x = -160 + u * 2240,
                  y = 470 + Math.abs(Math.sin(u * Math.PI * 4)) * 90 - 60,
                  col = [c.accent, "#E2B13B", "#F4ECD9"][i % 3];
                B.put(
                  B.piece("lant" + col, -20, -10, 40, 60, (g) => {
                    g.fillStyle = col;
                    g.fill(
                      curve([
                        [-13, 0],
                        [13, 0],
                        [17, 24],
                        [10, 44],
                        [-10, 44],
                        [-17, 24],
                      ]),
                    );
                  }),
                  x,
                  y,
                  { r: Math.sin(B.step(t) * 2 + i) * 0.1, lift: 12 },
                );
                if (i % 2 && c.dark_) B.late(() => B.glow(x, y + 22, 70, "#FFC56A", 0.5));
              }
            },
          },
          lay(
            0.8,
            () =>
              sheet(
                "sq-floor" + c.k,
                [
                  [-250, 850],
                  [2170, 850],
                  [2170, 1260],
                  [-250, 1260],
                ],
                mix(c.floor, c.near, 0.4),
              ),
            14,
          ),
        ],
      };
      L.square.bokeh = (t, time) => {
        if (!["night", "dark", "lamplight"].includes(time)) return;
        const g = B.g,
          cols = ["#F2B24E", "#E2603A", "#FFE7B0", "#4FA08C"],
          s = B.step(t);
        const spots = [];
        for (let i = 0; i < 6; i++) {
          const q = (s + i * 0.71) / 2.4,
            n = Math.floor(q),
            u = q - n,
            x = 120 + ((i * 397 + n * 611) % 1700),
            y = 60 + ((i * 131 + n * 97) % 330),
            a = B.out(cl(u * 5)) * (1 - u);
          spots.push([x, y, a, cols[(i + n) % 4], 0.5 + u * 0.8]);
        }
        g.save();
        g.globalCompositeOperation = "lighter";
        for (const [x, y, a, c, k] of spots) {
          B.glow(x, y, 520 * k, c, 0.75 * a);
          for (let j = 0; j < 14; j++) {
            const an = (j / 14) * TAU + x;
            g.globalAlpha = a * 0.5;
            g.fillStyle = c;
            g.fill(circ(x + Math.cos(an) * 210 * k, y + Math.sin(an) * 210 * k, 17));
            g.globalAlpha = 1;
          }
        }
        for (let i = 0; i < 9; i++) {
          g.globalAlpha = 0.4;
          g.fillStyle = i % 2 ? "#F2B24E" : "#D9603A";
          g.fill(circ(80 + i * 225, 545 + Math.sin(i * 1.7) * 34, 30));
          g.globalAlpha = 1;
        }
        g.restore();
      };
      // ---- a dirt road over open land
      L.road = {
        note: "open dry land, a road, far trees: leaving, walking, travelling",
        floor: 890,
        layers: (c) => [
          lay(
            0,
            () =>
              sheet(
                "rd-sky" + c.k,
                [
                  [-250, -200],
                  [2170, -200],
                  [2170, 900],
                  [-250, 900],
                ],
                c.sky,
                { tex: "news" },
              ),
            0,
            () => {
              B.put(
                B.piece("sun" + c.k, -170, -170, 340, 340, (g) => {
                  g.fillStyle = mix(c.accent, "#F2A23A", 0.55);
                  g.fill(circ(0, 0, 150));
                }),
                1330,
                420,
                { lift: 10 },
              );
            },
          ),
          lay(
            0.15,
            () =>
              sheet(
                "rd-far" + c.k,
                B.tearLine([-250, 610], [2170, 590], "rdfar", 30).concat([
                  [2170, 1000],
                  [-250, 1000],
                ]),
                mix(c.far, c.sky, 0.35),
                { amt: 0 },
              ),
            10,
          ),
          lay(
            0.32,
            () =>
              wide("rd-trees" + c.k, 420, 560, (g) => {
                const r = B.rng("trees");
                g.fillStyle = mix(c.mid, c.near, 0.35);
                g.fill(
                  poly(
                    B.tearLine([-250, 700], [2170, 690], "rdt", 16).concat([
                      [2170, 980],
                      [-250, 980],
                    ]),
                  ),
                );
                for (let i = 0; i < 13; i++) {
                  const x = -200 + i * 190 + r() * 90,
                    h = 90 + r() * 80,
                    w = 60 + r() * 60;
                  g.fillStyle = mix(c.near, c.dark, 0.2);
                  g.fill(B.box(x - 5, 700 - h * 0.6, 10, h * 0.7, i));
                  g.fillStyle = mix("#5F7D4C", c.near, 0.45);
                  g.fill(
                    curve([
                      [x - w, 700 - h * 0.6],
                      [x - w * 0.6, 700 - h],
                      [x, 700 - h * 1.25],
                      [x + w * 0.7, 700 - h],
                      [x + w, 700 - h * 0.55],
                      [x, 700 - h * 0.45],
                    ]),
                  );
                }
              }),
            14,
          ),
          lay(
            0.55,
            () =>
              sheet(
                "rd-mid" + c.k,
                B.tearLine([-250, 770], [2170, 780], "rdmid", 18).concat([
                  [2170, 1100],
                  [-250, 1100],
                ]),
                mix(c.floor, c.mid, 0.4),
                { amt: 0 },
              ),
            18,
          ),
          lay(
            0.85,
            () =>
              sheet(
                "rd-floor" + c.k,
                B.tearLine([-250, 842], [2170, 836], "rdfl", 10).concat([
                  [2170, 1280],
                  [-250, 1280],
                ]),
                c.floor,
                {
                  amt: 0,
                  over: (g) => {
                    const r = B.rng("rdst");
                    for (let i = 0; i < 120; i++) {
                      g.fillStyle = `rgba(90,50,30,${0.1 + r() * 0.2})`;
                      g.fill(circ(-240 + r() * 2400, 860 + r() * 380, 3 + r() * 9, 2 + r() * 3));
                    }
                  },
                },
              ),
            14,
          ),
        ],
      };
      // ---- a small station with the sea behind it
      const palm = (c) =>
        B.piece("palm" + c.k, -260, -640, 520, 660, (g, S, W, H) => {
          inked(g, S, W, H, mix(c.wood, "#000", 0.75), mix(c.wood, c.floor, 0.3), (q) =>
            form(
              q,
              S,
              curve([
                [-18, 10, 1],
                [-6, -200],
                [22, -420],
                [48, -440],
                [36, -200],
                [26, 10, 1],
              ]),
              0.8,
              [[B.rect(14, -460, 40, 480), 0.3, 12]],
            ),
          );
          g.fillStyle = mix("#4E7A4A", c.near, 0.35);
          for (const [x, y, r] of [
            [-200, -380, 0],
            [-150, -540, 1],
            [40, -620, 2],
            [220, -540, 3],
            [250, -390, 4],
            [-60, -330, 5],
            [150, -330, 6],
          ]) {
            const mx = (34 + x) / 2,
              my = (-440 + y) / 2 - 46;
            g.fill(
              curve([
                [30, -448, 1],
                [mx - 6, my - 14],
                [x, y, 1],
                [mx + 4, my + 26],
              ]),
            );
          }
        });
      L.station = {
        note: "a small platform by the sea, palm trees, tracks: trains, arriving, leaving, waiting",
        floor: 900,
        layers: (c) => [
          lay(
            0,
            () =>
              sheet(
                "st-sky" + c.k,
                [
                  [-250, -200],
                  [2170, -200],
                  [2170, 900],
                  [-250, 900],
                ],
                c.sky,
                { tex: "news" },
              ),
            0,
            (t) => {
              B.put(
                B.piece("sun2" + c.k, -130, -130, 260, 260, (g) => {
                  g.fillStyle = mix("#F6D27A", c.paper, 0.2);
                  g.fill(circ(0, 0, 112));
                }),
                1420,
                190,
                { lift: 8 },
              );
              for (let i = 0; i < 4; i++)
                B.put(
                  B.piece("scloud" + c.k + (i % 2), -260, -90, 520, 180, (g) => {
                    g.fillStyle = mix(c.paper, c.sky, i % 2 ? 0.25 : 0.05);
                    g.fill(
                      curve([
                        [-236, 50, 1],
                        [-190, 4],
                        [-110, -8],
                        [-60, -56],
                        [20, -40],
                        [70, -70],
                        [130, -22],
                        [200, -10],
                        [236, 50, 1],
                      ]),
                    );
                  }),
                  ((i * 610 + B.step(t) * 6 + 200) % 2400) - 240,
                  130 + ((i * 97) % 210),
                  { s: 0.7 + (i % 3) * 0.2, lift: 12 },
                );
            },
          ),
          lay(
            0.2,
            () =>
              sheet(
                "st-sea" + c.k,
                B.tearLine([-250, 560], [2170, 556], "stsea", 3).concat([
                  [2170, 1000],
                  [-250, 1000],
                ]),
                mix(c.far, c.mid, 0.5),
                {
                  amt: 0,
                  over: (g) => {
                    const r = B.rng("glint");
                    for (let i = 0; i < 90; i++) {
                      g.fillStyle = `rgba(255,250,230,${0.12 + r() * 0.3})`;
                      const x = -240 + r() * 2400,
                        y = 575 + r() * 120;
                      g.fill(
                        poly([
                          [x, y],
                          [x + 20 + r() * 50, y - 2],
                          [x + 14 + r() * 30, y + 3],
                        ]),
                      );
                    }
                  },
                },
              ),
            10,
          ),
          lay(
            0.42,
            () =>
              sheet(
                "st-sand" + c.k,
                B.tearLine([-250, 690], [2170, 672], "stsand", 12).concat([
                  [2170, 1100],
                  [-250, 1100],
                ]),
                mix(c.floor, c.paper, 0.3),
                { amt: 0 },
              ),
            14,
            (t) => {
              for (const [x, y, s, f, i] of [
                [150, 720, 0.78, 1, 0],
                [330, 706, 0.6, -1, 1],
                [1690, 716, 0.84, -1, 2],
                [1835, 700, 0.62, 1, 3],
                [1180, 694, 0.42, 1, 4],
              ])
                B.put(palm(c), x, y, {
                  sx: s * f,
                  sy: s,
                  r: Math.sin(B.step(t) * 1.4 + i) * 0.022 + (B.gust || 0) * -0.1,
                  lift: 18,
                });
            },
          ),
          lay(
            0.7,
            () =>
              sheet(
                "st-bed" + c.k,
                B.tearLine([-250, 776], [2170, 774], "stbed", 7).concat([
                  [2170, 1100],
                  [-250, 1100],
                ]),
                mix(c.floor, c.near, 0.45),
                {
                  amt: 0,
                  over: (g) => {
                    const r = B.rng("ston");
                    for (let i = 0; i < 420; i++) {
                      g.fillStyle = `rgba(${r() < 0.5 ? "30,24,20" : "240,226,190"},${0.1 + r() * 0.22})`;
                      g.fill(circ(-240 + r() * 2400, 786 + r() * 90, 4 + r() * 6, 3 + r() * 3));
                    }
                    for (let i = 0; i < 40; i++) {
                      g.fillStyle = mix(c.wood, "#000", 0.4);
                      g.fill(B.box(-240 + i * 62, 806, 40, 13, i, 2));
                    }
                  },
                },
              ),
            12,
            () => {
              B.put(
                sheet(
                  "st-rail" + c.k,
                  [
                    [-250, 0],
                    [2170, 0],
                    [2170, 9],
                    [-250, 9],
                  ],
                  "#4B4A4C",
                ),
                0,
                800,
                { lift: 5 },
              );
            },
          ),
          lay(
            1,
            () =>
              sheet(
                "st-plat" + c.k,
                [
                  [-250, 862],
                  [2170, 856],
                  [2170, 1300],
                  [-250, 1300],
                ],
                mix(c.floor, c.paper, 0.15),
                {
                  over: (g) => {
                    g.fillStyle = mix(c.accent, c.paper, 0.15);
                    g.fill(
                      B.snip(
                        [
                          [-250, 872],
                          [2170, 866],
                          [2170, 884],
                          [-250, 890],
                        ],
                        3,
                        2,
                      ),
                    );
                    const r = B.rng("slab");
                    for (let i = 0; i < 16; i++)
                      line(
                        g,
                        poly([
                          [-200 + i * 160, 892],
                          [-330 + i * 186, 1300],
                        ]),
                        "rgba(80,50,30,.16)",
                        4,
                      );
                    for (let i = 0; i < 90; i++) {
                      g.fillStyle = `rgba(80,50,30,${0.06 + r() * 0.12})`;
                      g.fill(circ(-240 + r() * 2400, 910 + r() * 350, 3 + r() * 9, 2 + r() * 3));
                    }
                  },
                },
              ),
            26,
            () => {
              B.put(
                B.piece("sign" + c.k, -210, -560, 420, 580, (g, S, W, H) => {
                  g.fillStyle = mix(c.wood, "#000", 0.35);
                  g.fill(B.box(-150, -420, 22, 430, 2));
                  g.fill(B.box(128, -420, 22, 430, 3));
                  g.fillStyle = "#E9C65C";
                  g.fill(B.box(-196, -530, 392, 132, 4, 4));
                  g.strokeStyle = "#2B1B14";
                  g.lineWidth = 6;
                  g.strokeRect(-182, -516, 364, 104);
                }),
                1560,
                905,
                { s: 0.74, lift: 22 },
              );
            },
          ),
        ],
      };
      // ---- a hall with a curtain, for when everybody is watching
      L.press = {
        note: "a hall with a heavy curtain: speeches, press conferences, prizes, a stage",
        floor: 1010,
        in: 1,
        layers: (c) => [
          lay(
            0,
            () =>
              wide("pr-cur" + c.k, -220, 1320, (g, S, W, H) => {
                const a = mix(c.near, c.mid, 0.2);
                inked(g, S, 2440, 1320, mix(c.dark, "#000", 0.5), a, (q) => {
                  form(q, S, B.rect(-260, -230, 2460, 1340), 0.78, []);
                  for (let i = 0; i < 27; i++) {
                    const x = -250 + i * 92;
                    soft(
                      q,
                      B.curve([
                        [x, -230, 1],
                        [x + 34, -230, 1],
                        [x + 26 + 14 * B.wob(i, 1), 400],
                        [x + 40, 1100, 1],
                        [x - 6, 1100, 1],
                        [x + 4, 400],
                      ]),
                      tone(0.2),
                      16,
                      S,
                    );
                    soft(q, B.rect(x + 50, -230, 14, 1340), tone(1), 12, S);
                  }
                });
              }),
            0,
          ),
          lay(
            0.5,
            () =>
              sheet(
                "pr-floor" + c.k,
                [
                  [-250, 846],
                  [2170, 846],
                  [2170, 1300],
                  [-250, 1300],
                ],
                c.wood,
              ),
            20,
          ),
        ],
      };
      B.alias.place = {
        factory: "workshop",
        classroom: "workshop",
        school: "workshop",
        studio: "workshop",
        city: "street",
        city_street: "street",
        town: "street",
        road: "street",
        outside: "street",
        laboratory: "lab",
        hospital: "lab",
        clinic: "lab",
        kitchen: "lab",
        ocean: "sea",
        boat: "sea",
        water: "sea",
        river: "sea",
        lake: "sea",
        wedding: "feast",
        party: "feast",
        dinner: "feast",
        table: "feast",
        restaurant: "feast",
        dining_room: "feast",
        prison: "cell",
        jail: "cell",
        dungeon: "cell",
        cave: "cell",
        castle: "cell",
        mountain: "cliff",
        hill: "cliff",
        edge: "cliff",
        rocks: "cliff",
        study: "office",
        library: "office",
        court: "office",
        room: "office",
        house: "office",
        home: "office",
        bedroom: "office",
        plaza: "square",
        parade: "square",
        festival: "square",
        parliament: "square",
        temple: "square",
        market: "square",
        field: "road",
        countryside: "road",
        village: "road",
        desert: "road",
        farm: "road",
        land: "road",
        forest: "road",
        platform: "station",
        railway: "station",
        railway_station: "station",
        train: "station",
        beach: "station",
        stage: "press",
        press_conference: "press",
        hall: "press",
        theatre: "press",
        conference: "press",
        meeting: "press",
        award: "press",
        lecture: "press",
      };
      B.palOf = (k) => {
        const key = B.pick(B.PALETTES, k, "cold_sea", "palette"),
          p = B.PALETTES[key];
        return Object.assign({ k: key }, p);
      };
      const built = new Map();
      const layersOf = (name, c) => {
        const dk = ["night", "dark", "lamplight"].includes(B.nowTime),
          k = name + c.k + (name === "square" || L[name].dusk ? dk : "");
        if (!built.has(k)) built.set(k, L[name].layers({ ...c, dark_: dk }));
        return built.get(k);
      };
      // between(from, to) lets a shot put people between the sheets
      B.drawPlace = (name, c, t, from = -1, to = 99) => {
        if (from === -1 && L[name].glow) L[name].glow(t, c, B.nowTime);
        for (const l of layersOf(name, c))
          if (l.z >= from && l.z < to) B.layer(l.z, () => l.draw(t));
      };
      // the same place out of focus, for behind a close-up
      const blurred = new Map();
      B.forgetSoft = () => blurred.clear();
      B.softPlace = (name, c, o = {}) => {
        const k =
            name +
            c.k +
            (o.x || 0) +
            (o.z || 1) +
            (B.nowWeather || "") +
            (name === "square" || L[name].dusk ? B.nowTime : ""),
          n = 192;
        let s = blurred.get(k);
        if (!s) {
          s = B.newCanvas(n, (n * 9) / 16);
          const G = B.g,
            Q = B.quality,
            C = B.cam,
            big = B.newCanvas(960, 540);
          B.g = big.getContext("2d");
          B.g.scale(0.5, 0.5);
          B.quality = 0.5;
          B.cam = { x: o.x || 0, y: o.y || -60, z: o.z || 1.5, r: 0 };
          B.keepLate(() => B.drawPlace(name, c, 0));
          B.g = G;
          B.quality = Q;
          B.cam = C;
          const m = B.newCanvas(480, 270),
            a = m.getContext("2d");
          a.imageSmoothingQuality = "high";
          a.drawImage(big, 0, 0, 480, 270);
          const b = s.getContext("2d");
          b.imageSmoothingQuality = "high";
          b.drawImage(m, 0, 0, n, (n * 9) / 16);
          blurred.set(k, s);
        }
        B.layer(o.d ?? 0.35, (g) => {
          g.imageSmoothingEnabled = true;
          g.imageSmoothingQuality = "high";
          g.drawImage(s, -90, -50, 2100, 1181);
          g.globalCompositeOperation = "multiply";
          g.globalAlpha = 0.9;
          g.fillStyle = g.createPattern(B.sheet("news"), "repeat");
          g.fillRect(-90, -50, 2100, 1181);
        });
      };
    })(typeof window !== "undefined" ? window : globalThis);
    // ================= more sets: a home, a bedroom, a school, a hospital, a forest, a village, a battlefield
    (function (root) {
      const B = root.B,
        L = B.PLACES,
        TAU = Math.PI * 2,
        { cl, lerp, soft, strokeSoft, line, curve, circ, tone, mix, rgb, poly, form, inked } = B,
        sheet = B.setSheet,
        wide = B.setWide;
      const lay = (z, p, lift = 16, extra) => ({
        z,
        draw: (t) => {
          if (p) {
            const q = typeof p === "function" ? p(t) : p;
            if (q) B.put(q, 0, 0, { lift });
          }
          if (extra) extra(t);
        },
      });
      const sky = (k, c, col) =>
        sheet(
          k + "-sky" + c.k + !!c.dark_,
          [
            [-250, -200],
            [2170, -200],
            [2170, 1000],
            [-250, 1000],
          ],
          c.dark_ ? mix(col, c.near, 0.55) : col,
          { tex: "news" },
        );
      // a prop printed in a few colours. each = [paper, q => shapes]
      const prop = (key, box, each, o) =>
        B.piece(
          key,
          box[0],
          box[1],
          box[2],
          box[3],
          (g, S, W, H) => {
            for (const e of each)
              if (typeof e === "function") e(g, S, W, H);
              else
                inked(
                  g,
                  S,
                  W,
                  H,
                  e[2] || mix(e[0], "#120A0C", 0.76),
                  e[0],
                  (q) => e[1](q, S),
                  e[3],
                );
          },
          o,
        );
      B.prop = prop;
      const shadeR = (x, w, y = -900, h = 1800) => [B.rect(x, y, w, h), 0.32, 22],
        boards = (g, y0, col = "rgba(60,35,20,.26)", vp = 520) => {
          for (let i = -9; i < 10; i++)
            line(
              g,
              poly([
                [960 + i * 150, y0],
                [960 + i * 150 * (1 + ((1260 - y0) / vp) * 0.9), 1262],
              ]),
              col,
              3,
            );
        };
      const frame = (key, w, h, col, inner) =>
        prop(
          "fr" + key + w,
          [-w / 2 - 26, -h / 2 - 26, w + 52, h + 52],
          [
            [
              col,
              (q, S) => {
                form(q, S, B.box(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32, w % 9, 2), 0.86, [
                  [B.rect(-w, h / 2 - 2, w * 2, 30), 0.35, 8],
                ]);
              },
            ],
            (g) => {
              g.fillStyle = "#EFE4CB";
              g.fill(B.box(-w / 2, -h / 2, w, h, 3, 2));
              g.save();
              g.clip(B.rect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16));
              inner(g);
              g.restore();
            },
          ],
        );
      const PIC = {
        // small pictures on a wall. Nobody in them, so nobody gets invented
        hills: (c, w, h) => (g) => {
          g.fillStyle = mix(c.sky, "#fff", 0.2);
          g.fillRect(-w, -h, w * 2, h * 2);
          g.fillStyle = mix(c.accent, "#F2B24E", 0.6);
          g.fill(circ(w * 0.18, -h * 0.14, h * 0.11));
          g.fillStyle = c.far;
          g.fill(
            curve([
              [-w, h, 1],
              [-w * 0.5, h * 0.02],
              [-w * 0.2, h * 0.16],
              [w * 0.2, h * 0.02],
              [w, h * 0.2, 1],
              [w, h, 1],
            ]),
          );
          g.fillStyle = c.near;
          g.fill(
            curve([
              [-w, h, 1],
              [-w * 0.5, h * 0.26],
              [0, h * 0.2],
              [w, h * 0.34, 1],
              [w, h, 1],
            ]),
          );
        },
        leaf: (c, w, h) => (g) => {
          g.fillStyle = "#E9DDBF";
          g.fillRect(-w, -h, w * 2, h * 2);
          line(
            g,
            curve(
              [
                [0, h * 0.4],
                [4, 0],
                [0, -h * 0.38],
              ],
              true,
            ),
            mix("#5F7D4C", c.near, 0.4),
            5,
          );
          for (let i = 0; i < 4; i++)
            for (const s of [-1, 1]) {
              const y = h * 0.24 - i * h * 0.16;
              g.fillStyle = mix("#5F7D4C", c.near, 0.3);
              g.fill(
                curve([
                  [0, y, 1],
                  [s * w * 0.18, y - h * 0.1],
                  [s * w * 0.3, y - h * 0.16, 1],
                  [s * w * 0.12, y - h * 0.02],
                ]),
              );
            }
        },
        ship: (c, w, h) => (g) => {
          g.fillStyle = mix(c.far, "#fff", 0.25);
          g.fillRect(-w, -h, w * 2, h * 2);
          g.fillStyle = c.near;
          g.fillRect(-w, h * 0.16, w * 2, h);
          g.fillStyle = c.wood;
          g.fill(
            curve([
              [-w * 0.26, h * 0.1, 1],
              [w * 0.26, h * 0.1, 1],
              [w * 0.16, h * 0.24],
              [-w * 0.16, h * 0.24],
            ]),
          );
          g.fillStyle = "#F4ECD9";
          g.fill(
            poly([
              [-w * 0.02, h * 0.06],
              [-w * 0.02, -h * 0.34],
              [w * 0.22, h * 0.06],
            ]),
          );
          g.fill(
            poly([
              [-w * 0.06, h * 0.06],
              [-w * 0.06, -h * 0.24],
              [-w * 0.2, h * 0.06],
            ]),
          );
        },
      };
      const curtain = (key, w, h, col, side) =>
        prop(
          "curt" + key + w + side,
          [-w / 2 - 20, -20, w + 40, h + 50],
          [
            [
              col,
              (q, S) => {
                const a =
                  side < 0
                    ? curve([
                        [-w / 2, 0, 1],
                        [w / 2, 0, 1],
                        [w * 0.4, h * 0.3],
                        [-w * 0.08, h * 0.66],
                        [-w * 0.16, h * 0.74],
                        [-w * 0.02, h, 1],
                        [-w / 2, h, 1],
                      ])
                    : curve([
                        [-w / 2, 0, 1],
                        [w / 2, 0, 1],
                        [w / 2, h, 1],
                        [w * 0.02, h, 1],
                        [w * 0.16, h * 0.74],
                        [w * 0.08, h * 0.66],
                        [-w * 0.4, h * 0.3],
                      ]);
                form(q, S, a, 0.9, []);
                q.save();
                q.clip(a);
                for (let i = 0; i < 6; i++) {
                  const x = -w / 2 + ((i + 0.6) * w) / 6;
                  strokeSoft(
                    q,
                    curve(
                      [
                        [x, -10],
                        [lerp(x, side * w * 0.3, 0.6), h * 0.6],
                        [lerp(x, side * w * 0.3, 0.4), h + 10],
                      ],
                      true,
                    ),
                    "rgba(0,0,0,.55)",
                    w * 0.05,
                    w * 0.035,
                    S,
                  );
                  strokeSoft(
                    q,
                    curve(
                      [
                        [x + w * 0.07, -10],
                        [lerp(x + w * 0.07, side * w * 0.3, 0.6), h * 0.6],
                        [lerp(x + w * 0.07, side * w * 0.3, 0.4), h + 10],
                      ],
                      true,
                    ),
                    "rgba(255,255,255,.5)",
                    w * 0.03,
                    w * 0.025,
                    S,
                  );
                }
                q.restore();
              },
            ],
            (g) => {
              g.fillStyle = mix(col, "#2a1208", 0.45);
              g.fill(B.box(side < 0 ? -w / 2 - 4 : -w * 0.18, h * 0.68, w * 0.7 + 4, 20, 3));
            },
          ],
        );
      const wallWith = (key, c, holes, col, o = {}) =>
        wide(key + c.k, -220, 1180, (g, S) => {
          const w = new Path2D();
          w.rect(-250, -200, 2420, 1120);
          for (const [x, y, a, h] of holes) w.rect(x, y, a, h);
          g.fillStyle = col;
          g.fill(w, "evenodd");
          g.save();
          g.clip(w, "evenodd");
          if (o.over) o.over(g, S);
          g.restore();
          for (const [x, y, a, h, bars] of holes) {
            const fr = o.frame || mix(c.paper, "#fff", 0.25);
            g.fillStyle = fr;
            g.fill(B.box(x - 20, y - 20, a + 40, 24, 1));
            g.fill(B.box(x - 20, y - 8, 22, h + 16, 2));
            g.fill(B.box(x + a - 2, y - 8, 22, h + 16, 3));
            g.fill(B.box(x - 34, y + h, a + 68, 30, 4));
            const [nx, ny] = bars || [2, 2];
            for (let i = 1; i < nx; i++) g.fill(B.box(x + (a * i) / nx - 6, y, 12, h, i));
            for (let i = 1; i < ny; i++) g.fill(B.box(x, y + (h * i) / ny - 6, a, 12, i + 5));
          }
        });
      const outside = (c) => [
        lay(
          0,
          () =>
            sheet(
              "hm-out" + c.k + !!c.dark_,
              [
                [-250, -200],
                [2170, -200],
                [2170, 1000],
                [-250, 1000],
              ],
              c.dark_ ? mix(c.mid, c.near, 0.5) : mix(c.sky, "#fff", 0.18),
              { tex: "news" },
            ),
          0,
        ),
        lay(
          0.1,
          () =>
            sheet(
              "hm-hill" + c.k,
              B.tearLine([-250, 380], [2170, 350], "hmh", 40).concat([
                [2170, 1000],
                [-250, 1000],
              ]),
              mix(mix("#5F7D4C", c.far, 0.6), c.sky, 0.3),
              { amt: 0 },
            ),
          8,
        ),
        lay(
          0.18,
          () =>
            sheet(
              "hm-hill2" + c.k,
              B.tearLine([-250, 450], [2170, 462], "hmh2", 26).concat([
                [2170, 1000],
                [-250, 1000],
              ]),
              mix(mix("#5F7D4C", c.mid, 0.5), c.far, 0.25),
              { amt: 0 },
            ),
          8,
        ),
      ];
      const moonAt = (x, y, s) => (c) => {
        if (c.dark_)
          B.put(
            B.piece("moonw" + c.k, -90, -90, 180, 180, (g, S, W, H) =>
              inked(g, S, W, H, "#8A7E62", "#F6EED6", (q) =>
                form(q, S, circ(0, 0, 76), 0.95, [
                  [circ(30, 24, 44), 0.55, 18],
                  [circ(-20, -14, 13), 0.7, 5],
                  [circ(14, 30, 10), 0.6, 5],
                ]),
              ),
            ),
            x,
            y,
            { s, lift: 8 },
          );
      };
      const rug = (key, c, x, y, w, h, col) =>
        B.put(
          B.piece("rug" + key + c.k, -w / 2 - 30, -h / 2 - 20, w + 60, h + 40, (g) => {
            const a = circ(0, 0, w / 2, h / 2);
            g.fillStyle = mix(c.paper, col, 0.3);
            g.fill(a);
            for (const [k, q] of [
              [0.9, col],
              [0.74, mix(c.paper, col, 0.35)],
              [0.66, mix(col, "#000", 0.2)],
              [0.4, mix(c.paper, col, 0.2)],
              [0.32, col],
            ]) {
              g.fillStyle = q;
              g.fill(circ(0, 0, (w / 2) * k, (h / 2) * k));
            }
            for (let i = 0; i < 44; i++) {
              const a = (i / 44) * TAU;
              g.fillStyle = "rgba(255,245,220,.5)";
              g.fill(circ(Math.cos(a) * w * 0.41, Math.sin(a) * h * 0.41, 7, 4));
            }
          }),
          x,
          y,
          { lift: 4 },
        );
      // ---- a living room: a fire, an armchair, books, a window
      const books = (g, x, y, w, seed) => {
        const r = B.rng("bk" + seed),
          cols = ["#8E2F28", "#2E5C62", "#A9803F", "#46603F", "#3A3F5C", "#C9B58A", "#6B3A2A"];
        let X = x;
        while (X < x + w - 16) {
          const bw = 14 + r() * 18,
            bh = 78 + r() * 44,
            tilt = r() < 0.1;
          g.fillStyle = cols[(r() * 7) | 0];
          g.fill(B.box(X, y - bh, bw, bh, X, 1));
          g.fillStyle = "rgba(245,230,190,.6)";
          g.fillRect(X + 2, y - bh + 12, bw - 4, 4);
          g.fillRect(X + 2, y - 20, bw - 4, 3);
          X += bw + (tilt ? 16 : 1.5);
        }
      };
      const shelf = (c) =>
        prop(
          "shelf" + c.k,
          [-190, -820, 380, 840],
          [
            [
              mix(c.wood, "#fff", 0.06),
              (q, S) =>
                form(q, S, B.box(-170, -800, 340, 805, 3, 3), 0.84, [
                  [B.rect(110, -820, 90, 850), 0.35, 18],
                ]),
            ],
            (g, S) => {
              g.fillStyle = mix(c.wood, "#120604", 0.66);
              for (let i = 0; i < 5; i++) g.fill(B.box(-146, -776 + i * 154, 292, 134, i));
              for (let i = 0; i < 5; i++) {
                if (i === 2) {
                  books(g, -138, -642 + i * 154, 130, i);
                } else books(g, -138, -642 + i * 154, i === 4 ? 200 : 276, i);
              }
              g.save();
              g.globalAlpha = 0.8;
              for (let i = 0; i < 5; i++)
                soft(g, B.rect(-150, -790 + i * 154, 300, 26), "rgba(10,4,2,.7)", 8, S);
              g.restore();
            },
          ],
        );
      const fireplace = (c) =>
        prop(
          "firepl" + c.k,
          [-330, -590, 660, 610],
          [
            [
              mix(c.accent, c.wood, 0.45),
              (q, S) => {
                form(q, S, B.box(-256, -470, 512, 472, 5, 3), 0.84, [
                  [B.rect(150, -480, 120, 500), 0.36, 26],
                ]);
                q.save();
                q.clip(B.rect(-256, -470, 512, 472));
                for (let y = 0; y < 16; y++)
                  for (let x = 0; x < 9; x++)
                    line(
                      q,
                      B.rect(-256 + x * 62 - (y % 2) * 31, -470 + y * 30, 62, 30),
                      "rgba(0,0,0,.4)",
                      3,
                    );
                q.restore();
              },
            ],
            [
              mix(c.wood, "#1a0a06", 0.2),
              (q, S) => {
                form(q, S, B.box(-300, -506, 600, 46, 2, 3), 0.95, [
                  [B.rect(-310, -482, 620, 40), 0.35, 8],
                ]);
                form(q, S, B.box(-280, -462, 560, 16, 2, 2), 0.6, []);
              },
            ],
            (g) => {
              g.fillStyle = "#120806";
              g.fill(
                curve([
                  [-164, 4, 1],
                  [-164, -210],
                  [-110, -300],
                  [0, -326],
                  [110, -300],
                  [164, -210],
                  [164, 4, 1],
                ]),
              );
              g.fillStyle = "#3A2116";
              for (const [x, y, r] of [
                [-70, -20, 0.1],
                [60, -22, -0.12],
                [-6, -46, 0.04],
              ])
                B.atg(g, x, y, r, () => g.fill(B.box(-84, -15, 168, 30, 4, 3)));
              g.fillStyle = mix(c.floor, "#777", 0.4);
              g.fill(B.box(-318, -2, 636, 18, 6));
            },
          ],
        );
      const flames = (x, y, s, t, n = 3) => {
        const k = Math.floor(t * 9),
          g = B.g;
        for (const [col, z, dy] of [
          ["#C5431D", 1, 0],
          ["#F08A2A", 0.72, 6],
          ["#FFE19A", 0.4, 10],
        ])
          for (let i = 0; i < n; i++) {
            const w = B.wob(k + i * 3, 1),
              h = (1 + B.wob(k + i * 5, 2) * 0.22) * z,
              X = x + (i - (n - 1) / 2) * 62 * s * (z * 0.5 + 0.5);
            B.at(
              X,
              y + dy * s,
              () => {
                g.fillStyle = col;
                g.fill(
                  curve([
                    [-46 * z, 0, 1],
                    [-54 * z, -50 * z],
                    [-26 * z + w * 8, -110 * h],
                    [w * 16, -186 * h, 1],
                    [24 * z + w * 8, -104 * h],
                    [52 * z, -44 * z],
                    [44 * z, 0, 1],
                  ]),
                );
              },
              s,
            );
          }
      };
      B.flames = flames;
      const armchair = (c) => {
        const col = mix(c.mid, c.accent, 0.12);
        return prop(
          "armch" + c.k,
          [-230, -480, 460, 500],
          [
            [
              mix(c.wood, "#000", 0.3),
              (q, S) => {
                for (const x of [-150, 120]) form(q, S, B.box(x, -50, 30, 56, x, 2), 0.7, []);
              },
            ],
            [
              col,
              (q, S) => {
                form(
                  q,
                  S,
                  curve([
                    [-150, -80, 1],
                    [-160, -330],
                    [-130, -430],
                    [0, -460],
                    [130, -430],
                    [160, -330],
                    [150, -80, 1],
                  ]),
                  0.8,
                  [[B.rect(60, -470, 130, 420), 0.34, 34]],
                );
                for (const [x, y] of [
                  [-60, -350],
                  [0, -350],
                  [60, -350],
                  [-30, -280],
                  [30, -280],
                ]) {
                  soft(q, circ(x, y, 12), tone(0.2), 6, S);
                }
                form(
                  q,
                  S,
                  curve([
                    [-150, -40, 1],
                    [-150, -160],
                    [-120, -184],
                    [120, -184],
                    [150, -160],
                    [150, -40, 1],
                  ]),
                  0.95,
                  [[B.rect(-160, -110, 320, 90), 0.4, 18]],
                );
                for (const s of [-1, 1])
                  form(
                    q,
                    S,
                    curve([
                      [s * 130, -36, 1],
                      [s * 124, -200],
                      [s * 150, -244],
                      [s * 196, -236],
                      [s * 208, -190],
                      [s * 200, -36, 1],
                    ]),
                    s < 0 ? 0.98 : 0.72,
                    [[B.rect(s * 160, -260, 60, 240), 0.4, 16]],
                  );
              },
            ],
          ],
        );
      };
      const stdLamp = (c) =>
        prop(
          "stdl" + c.k,
          [-110, -800, 220, 820],
          [
            [
              mix(c.wood, "#000", 0.4),
              (q, S) => {
                form(q, S, B.box(-7, -640, 14, 632, 4, 2), 0.7, []);
                form(
                  q,
                  S,
                  curve([
                    [-64, 4, 1],
                    [-54, -16],
                    [0, -26],
                    [54, -16],
                    [64, 4, 1],
                  ]),
                  0.7,
                  [],
                );
              },
            ],
            [
              "#E9CF94",
              (q, S) =>
                form(
                  q,
                  S,
                  curve([
                    [-46, -780, 1],
                    [46, -780, 1],
                    [92, -620, 1],
                    [-92, -620, 1],
                  ]),
                  0.96,
                  [[B.rect(26, -800, 90, 200), 0.5, 16]],
                ),
            ],
          ],
        );
      const motif = (g, col, dx = 92, dy = 108) => {
        g.fillStyle = col;
        for (let y = -190, r = 0; y < 900; y += dy, r++)
          for (let x = -240 + ((r % 2) * dx) / 2; x < 2170; x += dx)
            g.fill(
              curve([
                [x, y - 17, 1],
                [x + 9, y],
                [x, y + 17, 1],
                [x - 9, y],
              ]),
            );
      };
      L.home = {
        dusk: 1,
        note: "a living room: a fireplace, an armchair, books, a window",
        floor: 925,
        in: 1,
        lit: 1,
        layers: (c) => {
          const paper = mix(mix(c.far, c.sky, 0.35), c.paper, 0.25),
            win = [[610, 130, 420, 400]];
          return [
            ...outside(c),
            { z: 0.05, draw: () => moonAt(900, 210, 0.6)(c) },
            lay(
              0.36,
              () =>
                wallWith("hm-wall", c, win, paper, {
                  over: (g, S) => {
                    motif(g, mix(paper, c.mid, 0.28));
                    g.fillStyle = mix(paper, c.mid, 0.5);
                    g.fillRect(-250, 640, 2420, 300);
                    g.fillStyle = mix(c.paper, "#fff", 0.2);
                    g.fill(B.box(-250, 626, 2420, 22, 3));
                    for (let x = -230; x < 2170; x += 150) {
                      line(g, B.rect(x, 676, 118, 170), rgb(mix(paper, c.near, 0.7), 0.6), 5);
                    }
                    g.fill(B.box(-250, 866, 2420, 40, 5));
                  },
                }),
              26,
              () => {
                for (const s of [-1, 1])
                  B.put(curtain("hm" + c.k, 190, 560, c.accent, s), 820 + s * 270, 92, {
                    lift: 18,
                  });
                B.put(
                  B.piece("rod" + c.k, -390, -20, 780, 40, (g) => {
                    g.fillStyle = mix(c.wood, "#000", 0.3);
                    g.fill(B.box(-360, -7, 720, 14, 3));
                    for (const s of [-1, 1]) g.fill(circ(s * 368, 0, 15));
                  }),
                  820,
                  88,
                  { lift: 14 },
                );
              },
            ),
            {
              z: 0.55,
              draw: (t) => {
                B.put(
                  frame("a" + c.k, 150, 190, mix(c.wood, "#000", 0.25), PIC.leaf(c, 150, 190)),
                  430,
                  240,
                  { lift: 9, r: -0.012 },
                );
                B.put(
                  frame("b" + c.k, 220, 150, mix("#B98A3E", c.wood, 0.4), PIC.hills(c, 220, 150)),
                  1500,
                  220,
                  { lift: 9 },
                );
                B.put(shelf(c), 170, 892, { lift: 18 });
                B.put(fireplace(c), 1500, 892, { lift: 18 });
                B.at(1500, 872, () => flames(0, 0, 0.82, t));
                for (const [x, k] of [
                  [-215, 0],
                  [222, 0],
                ])
                  B.put(
                    B.piece("candlst", -40, -170, 80, 190, (g, S, W, H) => {
                      inked(g, S, W, H, "#5A3E22", "#F4E9CC", (q) =>
                        form(q, S, B.box(-11, -100, 22, 74, 3), 0.92, [
                          [B.rect(3, -120, 30, 140), 0.3, 7],
                        ]),
                      );
                      g.fillStyle = "#C99B4A";
                      g.fill(B.box(-22, -28, 44, 12, 5));
                      g.fill(B.box(-6, -18, 12, 16, 5));
                    }),
                    1500 + x,
                    388,
                    { lift: 8 },
                  );
              },
            },
            lay(
              0.84,
              () =>
                sheet(
                  "hm-floor" + c.k,
                  [
                    [-250, 884],
                    [2170, 884],
                    [2170, 1262],
                    [-250, 1262],
                  ],
                  mix(c.wood, c.floor, 0.35),
                  { over: (g) => boards(g, 886) },
                ),
              14,
              () => {
                rug("hm", c, 960, 1010, 1240, 190, mix(c.accent, c.near, 0.25));
                B.put(stdLamp(c), 1830, 960, { lift: 18 });
                B.put(armchair(c), 505, 985, { s: 1.02, lift: 22 });
              },
            ),
          ];
        },
        lights: (t, c) => {
          B.layer(0.55, () => {
            const f = 1 + 0.08 * B.wob(Math.floor(t * 9), 3);
            B.glow(1500, 830, 560 * f, "#FF9A3C", 0.55);
            B.glow(1500, 850, 170, "#FFE1A0", 0.6);
          });
          B.layer(0.84, () => {
            B.glow(1830, 250, 420, "#FFD38A", 0.42);
          });
        },
      };
      // ---- a bedroom. Whoever lies down lies in the bed
      const bed = (c, k) => {
        const iron = k === "iron",
          w = 1010,
          wood = iron ? "#D8DAD0" : c.wood;
        return prop(
          "bed" + k + c.k,
          [-560, -470, 1120, 500],
          [
            [
              wood,
              (q, S) => {
                if (iron) {
                  for (const [x, h] of [
                    [-505, 430],
                    [505, 300],
                  ]) {
                    const s = x < 0 ? 1 : -1;
                    for (const [a, b] of [[0, h]]) {
                      form(q, S, B.box(x - 11, -b, 22, b, 2, 2), 0.85, [
                        [B.rect(x + 2, -b, 20, b), 0.3, 6],
                      ]);
                      q.fillStyle = tone(0.9);
                      q.fill(circ(x, -b - 8, 17));
                    }
                  }
                  form(q, S, B.box(-505, -150, 1010, 18, 3, 1), 0.7, []);
                } else {
                  form(
                    q,
                    S,
                    curve([
                      [-548, 0, 1],
                      [-548, -390],
                      [-528, -440],
                      [-490, -440],
                      [-474, -390],
                      [-474, 0, 1],
                    ]),
                    0.85,
                    [[B.rect(-506, -460, 50, 470), 0.3, 12]],
                  );
                  form(
                    q,
                    S,
                    curve([
                      [474, 0, 1],
                      [474, -270],
                      [494, -312],
                      [528, -312],
                      [546, -270],
                      [546, 0, 1],
                    ]),
                    0.8,
                    [[B.rect(514, -320, 50, 330), 0.3, 12]],
                  );
                  form(q, S, B.box(-480, -150, 960, 74, 3, 2), 0.8, [
                    [B.rect(-490, -110, 980, 50), 0.35, 12],
                  ]);
                }
              },
            ],
            [
              "#F1E8D3",
              (q, S) => {
                form(
                  q,
                  S,
                  curve([
                    [-486, -140, 1],
                    [-490, -214],
                    [-470, -236],
                    [470, -236],
                    [488, -210],
                    [484, -140, 1],
                  ]),
                  0.95,
                  [[B.rect(-500, -178, 1000, 50), 0.45, 14]],
                );
              },
            ],
          ],
        );
      };
      const pillow = (B.pillow = (z) =>
        prop(
          "pillow",
          [-150, -90, 300, 160],
          [
            [
              "#F6EFDD",
              (q, S) => {
                form(
                  q,
                  S,
                  curve([
                    [-124, 34],
                    [-132, -20],
                    [-118, -58],
                    [0, -46],
                    [118, -60],
                    [130, -16],
                    [122, 34],
                    [0, 44],
                  ]),
                  0.97,
                  [
                    [
                      curve([
                        [-130, 14],
                        [0, 26],
                        [130, 10],
                        [130, 60],
                        [-130, 60],
                      ]),
                      0.45,
                      12,
                    ],
                  ],
                );
                for (const s of [-1, 1])
                  strokeSoft(
                    q,
                    curve(
                      [
                        [s * 118, -50],
                        [s * 70, -20],
                        [s * 40, -14],
                      ],
                      true,
                    ),
                    "rgba(0,0,0,.4)",
                    5,
                    4,
                    S,
                  );
              },
              null,
              z > 2 ? { pitch: 2 } : undefined,
            ],
          ],
          { z: z || 1 },
        ));
      // the cover: flat when nobody is in the bed, a small hill when somebody is
      const quilt = (c, k, on) => {
        const col = k === "iron" ? mix(c.far, "#fff", 0.15) : mix(c.accent, c.near, 0.3),
          a = on
            ? curve([
                [-196, -128, 1],
                [-214, -214],
                [-190, -318],
                [-110, -346],
                [60, -322],
                [250, -300],
                [400, -318],
                [470, -280],
                [494, -190],
                [500, -84, 1],
                [220, -66],
                [-60, -74],
                [-186, -62, 1],
              ])
            : curve([
                [-230, -110, 1],
                [-244, -236],
                [-214, -252],
                [120, -246],
                [470, -250],
                [494, -200],
                [500, -84, 1],
                [180, -66],
                [-60, -74],
                [-226, -62, 1],
              ]);
        return prop(
          "quilt" + k + c.k + (on ? 1 : 0),
          [-270, -370, 800, 330],
          [
            [
              col,
              (q, S) => {
                form(q, S, a, 0.9, [
                  [
                    curve([
                      [-240, -150],
                      [100, -140],
                      [500, -170],
                      [520, -40],
                      [-240, -40],
                    ]),
                    0.42,
                    24,
                  ],
                ]);
                q.save();
                q.clip(a);
                if (on)
                  for (const f of [
                    [
                      [-150, -330],
                      [-120, -220],
                      [-150, -80],
                    ],
                    [
                      [40, -320],
                      [70, -200],
                      [40, -70],
                    ],
                    [
                      [230, -300],
                      [210, -190],
                      [250, -70],
                    ],
                    [
                      [380, -310],
                      [420, -200],
                      [400, -80],
                    ],
                  ])
                    strokeSoft(q, curve(f, true), "rgba(0,0,0,.45)", 12, 9, S);
                q.restore();
              },
            ],
            (g, S) => {
              g.save();
              g.clip(a);
              if (k !== "iron") {
                for (let x = -260, i = 0; x < 520; x += 92, i++)
                  for (let y = -350, j = 0; y < -40; y += 92, j++) {
                    if ((i + j) % 2) continue;
                    g.fillStyle = rgb(
                      [c.paper, mix(c.accent, "#E2B13B", 0.6), c.far][(i + j * 2) % 3],
                      0.55,
                    );
                    g.fill(B.box(x + 8, y + 8, 76, 76, i + j, 3));
                  }
                line(g, a, rgb("#fff", 0.25), 8);
              }
              g.restore();
              const top = on
                ? curve([
                    [-196, -120],
                    [-216, -214],
                    [-192, -318],
                    [-150, -340],
                    [-128, -330],
                    [-160, -220],
                    [-150, -70],
                    [-188, -64],
                  ])
                : curve([
                    [-230, -100],
                    [-246, -238],
                    [-216, -254],
                    [-150, -252],
                    [-160, -160],
                    [-150, -72],
                    [-226, -62],
                  ]);
              g.fillStyle = "#F6EFDD";
              g.fill(top);
              line(g, top, "rgba(60,40,30,.3)", 2);
            },
          ],
        );
      };
      // B.inBed: the people who are lying down. The set leaves the bed out, and the shot draws it with them in it
      const drawBed = (c, k, x, y, s, who, fx) => {
        B.at(
          x,
          y,
          () => {
            B.put(bed(c, k), 0, 0, { lift: 16 });
            B.put(pillow(), -368, -262, { lift: 9, r: -0.1 });
            if (who) who(-330, -262);
            B.put(quilt(c, k, !!who), 0, 0, { lift: 8 });
            if (fx) fx();
          },
          s,
        );
      };
      B.drawBed = drawBed;
      const lampT = (c) =>
        prop(
          "blamp" + c.k,
          [-100, -250, 200, 270],
          [
            [
              mix(c.accent, "#C99B4A", 0.5),
              (q, S) =>
                form(
                  q,
                  S,
                  curve([
                    [-44, 4, 1],
                    [-40, -14],
                    [-14, -30],
                    [-26, -80],
                    [0, -112],
                    [26, -80],
                    [14, -30],
                    [40, -14],
                    [44, 4, 1],
                  ]),
                  0.85,
                  [[B.rect(8, -120, 50, 130), 0.3, 9]],
                ),
            ],
            [
              "#EBD49C",
              (q, S) =>
                form(
                  q,
                  S,
                  curve([
                    [-44, -236, 1],
                    [44, -236, 1],
                    [80, -112, 1],
                    [-80, -112, 1],
                  ]),
                  0.97,
                  [[B.rect(24, -240, 70, 140), 0.5, 14]],
                ),
            ],
          ],
        );
      const sideTable = (c) =>
        prop(
          "stab" + c.k,
          [-130, -330, 260, 350],
          [
            [
              mix(c.wood, "#fff", 0.05),
              (q, S) => {
                for (const x of [-92, 70])
                  form(q, S, B.box(x, -290, 22, 294, x, 2), 0.75, [
                    [B.rect(x + 12, -300, 20, 310), 0.3, 6],
                  ]);
                form(q, S, B.box(-92, -286, 184, 96, 3, 2), 0.82, [
                  [B.rect(30, -290, 80, 110), 0.35, 14],
                ]);
                form(q, S, B.box(-114, -314, 228, 30, 3, 2), 0.95, [
                  [B.rect(-120, -298, 240, 20), 0.35, 7],
                ]);
              },
            ],
            (g) => {
              g.fillStyle = "#D9B04E";
              g.fill(circ(0, -238, 9));
            },
          ],
        );
      const wardrobe = (c) =>
        prop(
          "wardr" + c.k,
          [-230, -860, 460, 880],
          [
            [
              mix(c.wood, "#fff", 0.04),
              (q, S) => {
                form(
                  q,
                  S,
                  curve([
                    [-214, -800, 1],
                    [-120, -826],
                    [0, -846],
                    [120, -826],
                    [214, -800, 1],
                    [214, -770, 1],
                    [-214, -770, 1],
                  ]),
                  0.92,
                  [[B.rect(-220, -796, 440, 30), 0.35, 9]],
                );
                form(q, S, B.box(-196, -772, 392, 750, 3, 3), 0.86, [
                  [B.rect(90, -790, 130, 800), 0.36, 30],
                ]);
                for (const x of [-174, 12]) {
                  form(q, S, B.box(x, -744, 162, 660, x, 2), 0.72, [
                    [B.rect(x + 100, -750, 90, 700), 0.3, 18],
                  ]);
                  form(q, S, B.box(x + 18, -724, 126, 300, x, 2), 0.92, [
                    [B.rect(x + 90, -730, 80, 320), 0.4, 14],
                  ]);
                  form(q, S, B.box(x + 18, -400, 126, 296, x + 1, 2), 0.92, [
                    [B.rect(x + 90, -410, 80, 320), 0.4, 14],
                  ]);
                }
                for (const x of [-190, 150]) form(q, S, B.box(x, -26, 40, 30, x, 2), 0.6, []);
              },
            ],
            (g) => {
              g.fillStyle = "#D9B04E";
              for (const x of [-24, 24]) g.fill(circ(x, -410, 10));
            },
          ],
        );
      L.bedroom = {
        dusk: 1,
        note: "a bed with a quilt, a window, a wardrobe, a small lamp",
        floor: 940,
        in: 1,
        lit: 1,
        bed: "wood",
        bedAt: [1090, 985, 1],
        layers: (c) => {
          const paper = mix(mix(c.mid, c.far, 0.55), c.paper, 0.3),
            win = [[830, 110, 360, 380]];
          return [
            ...outside(c),
            { z: 0.05, draw: () => moonAt(1080, 220, 0.7)(c) },
            lay(
              0.36,
              () =>
                wallWith("bd-wall", c, win, paper, {
                  over: (g) => {
                    for (let x = -240; x < 2170; x += 132) {
                      g.fillStyle = rgb(mix(paper, "#fff", 0.35), 0.5);
                      g.fillRect(x, -200, 52, 1200);
                      g.fillStyle = rgb(mix(paper, c.near, 0.5), 0.35);
                      g.fillRect(x + 60, -200, 5, 1200);
                    }
                    g.fillStyle = mix(c.paper, "#fff", 0.2);
                    g.fill(B.box(-250, 862, 2420, 44, 5));
                  },
                }),
              26,
              () => {
                for (const s of [-1, 1])
                  B.put(
                    curtain("bd" + c.k, 160, 520, mix(c.paper, c.accent, 0.16), s),
                    1010 + s * 228,
                    78,
                    { lift: 18 },
                  );
                B.put(
                  B.piece("rodb" + c.k, -330, -20, 660, 40, (g) => {
                    g.fillStyle = mix(c.wood, "#000", 0.3);
                    g.fill(B.box(-300, -7, 600, 14, 3));
                    for (const s of [-1, 1]) g.fill(circ(s * 306, 0, 14));
                  }),
                  1010,
                  74,
                  { lift: 14 },
                );
              },
            ),
            {
              z: 0.55,
              draw: () => {
                B.put(wardrobe(c), 210, 900, { lift: 20 });
                B.put(
                  frame("c" + c.k, 200, 150, mix(c.wood, "#000", 0.2), PIC.ship(c, 200, 150)),
                  1560,
                  260,
                  { lift: 9, r: 0.014 },
                );
              },
            },
            lay(
              0.8,
              () =>
                sheet(
                  "bd-floor" + c.k,
                  [
                    [-250, 884],
                    [2170, 884],
                    [2170, 1262],
                    [-250, 1262],
                  ],
                  mix(c.floor, c.wood, 0.45),
                  { over: (g) => boards(g, 886) },
                ),
              14,
              () => rug("bd", c, 900, 1060, 1100, 150, mix(c.mid, c.near, 0.4)),
            ),
            {
              z: 0.95,
              draw: () => {
                B.put(sideTable(c), 440, 985, { lift: 16 });
                B.put(lampT(c), 440, 676, { lift: 12 });
                if (!B.inBed) drawBed(c, "wood", 1090, 985, 1);
              },
            },
          ];
        },
        lights: (t, c) => {
          B.layer(0.36, () => {
            const g = B.g,
              G = g.createLinearGradient(0, 120, 0, 900);
            G.addColorStop(0, "rgba(170,195,240,.2)");
            G.addColorStop(1, "rgba(170,195,240,0)");
            g.fillStyle = G;
            g.fill(
              poly([
                [840, 120],
                [1180, 120],
                [1420, 920],
                [740, 920],
              ]),
            );
          });
          B.layer(0.95, () => {
            B.glow(440, 500, 520, "#FFCB7A", 0.5);
            B.glow(440, 510, 130, "#FFF0C0", 0.45);
          });
        },
      };
      // ---- a hospital ward: white beds in a row, tall windows, a floor of squares
      const drip = (c) =>
        prop(
          "drip" + c.k,
          [-80, -760, 160, 780],
          [
            [
              "#B9C0B8",
              (q, S) => {
                form(q, S, B.box(-5, -720, 10, 716, 2, 1), 0.7, []);
                form(q, S, B.box(-46, -724, 92, 9, 2, 1), 0.7, []);
                form(
                  q,
                  S,
                  curve([
                    [-52, 4, 1],
                    [-40, -14],
                    [40, -14],
                    [52, 4, 1],
                  ]),
                  0.6,
                  [],
                );
              },
            ],
            [
              "#E8EDE2",
              (q, S) =>
                form(
                  q,
                  S,
                  curve([
                    [14, -700, 1],
                    [66, -700, 1],
                    [68, -590],
                    [40, -562],
                    [12, -590],
                  ]),
                  0.92,
                  [[B.rect(44, -710, 40, 160), 0.5, 9]],
                ),
            ],
            (g) =>
              line(
                g,
                curve(
                  [
                    [40, -562],
                    [38, -430],
                    [66, -330],
                    [40, -220],
                  ],
                  true,
                ),
                "rgba(120,130,125,.9)",
                4,
              ),
          ],
        );
      const screen3 = (c) =>
        prop(
          "scrn" + c.k,
          [-240, -700, 480, 720],
          [
            [
              "#EEF0E4",
              (q, S) => {
                for (let i = 0; i < 3; i++) {
                  const x = -222 + i * 148,
                    a = B.box(x, -676 + (i % 2) * 14, 142, 640, i, 2);
                  form(q, S, a, i % 2 ? 0.82 : 0.96, [[B.rect(x + 100, -690, 60, 680), 0.55, 16]]);
                  q.save();
                  q.clip(a);
                  for (let k = 0; k < 4; k++)
                    strokeSoft(
                      q,
                      poly([
                        [x + 18 + k * 34, -680],
                        [x + 18 + k * 34, -40],
                      ]),
                      "rgba(0,0,0,.35)",
                      6,
                      5,
                      S,
                    );
                  q.restore();
                }
              },
            ],
            (g) => {
              g.strokeStyle = "#9AA39A";
              g.lineWidth = 9;
              for (let i = 0; i < 3; i++)
                g.strokeRect(-222 + i * 148, -676 + (i % 2) * 14, 142, 640);
              g.fillStyle = "#7E877F";
              for (let i = 0; i < 4; i++) g.fill(circ(-222 + i * 148, -26, 12));
            },
          ],
        );
      L.hospital = {
        dusk: 1,
        note: "a ward: white beds in a row, tall windows",
        floor: 935,
        in: 1,
        lit: 1,
        bed: "iron",
        bedAt: [1010, 985, 1],
        layers: (c) => {
          const wall = mix(c.sky, "#F4F1E2", 0.5),
            tile = mix(c.far, "#E9EFE4", 0.3);
          return [
            lay(
              0,
              () =>
                sheet(
                  "ho-out" + c.k + !!c.dark_,
                  [
                    [-250, -200],
                    [2170, -200],
                    [2170, 1000],
                    [-250, 1000],
                  ],
                  c.dark_ ? mix(c.mid, c.near, 0.4) : mix(c.sky, "#fff", 0.55),
                  { tex: "news" },
                ),
              0,
            ),
            lay(
              0.32,
              () =>
                wallWith(
                  "ho-wall",
                  c,
                  [
                    [-120, 70, 230, 470, [2, 4]],
                    [330, 70, 230, 470, [2, 4]],
                    [780, 70, 230, 470, [2, 4]],
                    [1230, 70, 230, 470, [2, 4]],
                    [1680, 70, 230, 470, [2, 4]],
                  ],
                  wall,
                  {
                    frame: "#F6F4E8",
                    over: (g) => {
                      g.fillStyle = tile;
                      g.fillRect(-250, 600, 2420, 330);
                      g.strokeStyle = "rgba(255,255,255,.55)";
                      g.lineWidth = 4;
                      for (let y = 600; y < 930; y += 54)
                        line(
                          g,
                          poly([
                            [-250, y],
                            [2170, y],
                          ]),
                          "rgba(255,255,255,.5)",
                          4,
                        );
                      for (let r = 0; r < 7; r++)
                        for (let x = -250 + (r % 2) * 54; x < 2170; x += 108)
                          line(
                            g,
                            poly([
                              [x, 600 + r * 54],
                              [x, 654 + r * 54],
                            ]),
                            "rgba(255,255,255,.5)",
                            4,
                          );
                      g.fillStyle = mix(c.near, c.mid, 0.4);
                      g.fill(B.box(-250, 588, 2420, 18, 4));
                    },
                  },
                ),
              24,
            ),
            {
              z: 0.5,
              draw: () => {
                for (const x of [-60, 420, 1500, 1980]) drawBed(c, "iron", x, 884, 0.42);
                for (let i = 0; i < 4; i++) {
                  const x = 220 + i * 500;
                  line(
                    B.g,
                    poly([
                      [x, -60],
                      [x, 70],
                    ]),
                    mix(c.near, "#444", 0.4),
                    6,
                  );
                  B.put(
                    B.piece("hlamp" + c.k, -80, -50, 160, 100, (g) => {
                      g.fillStyle = mix(c.near, "#3a4a44", 0.3);
                      g.fill(
                        curve([
                          [-66, 26, 1],
                          [-44, -12],
                          [-12, -30, 1],
                          [12, -30, 1],
                          [44, -12],
                          [66, 26, 1],
                        ]),
                      );
                      g.fillStyle = "#FFF6D8";
                      g.fill(circ(0, 28, 24, 14));
                    }),
                    x,
                    100,
                    { lift: 14 },
                  );
                }
              },
            },
            lay(
              0.8,
              () =>
                sheet(
                  "ho-floor" + c.k,
                  [
                    [-250, 880],
                    [2170, 880],
                    [2170, 1262],
                    [-250, 1262],
                  ],
                  mix(c.paper, "#fff", 0.15),
                  {
                    over: (g) => {
                      g.fillStyle = rgb(mix(c.mid, c.far, 0.4), 0.75);
                      const Y = (i) => 880 + 382 * Math.pow(i / 6, 1.5),
                        X = (k, y) => 960 + k * 118 * (1 + (y - 880) / 420);
                      for (let r = 0; r < 6; r++)
                        for (let k = -14; k < 14; k++)
                          if ((k + r) & 1)
                            g.fill(
                              poly([
                                [X(k, Y(r)), Y(r)],
                                [X(k + 1, Y(r)), Y(r)],
                                [X(k + 1, Y(r + 1)), Y(r + 1)],
                                [X(k, Y(r + 1)), Y(r + 1)],
                              ]),
                            );
                    },
                  },
                ),
              14,
              () => B.put(screen3(c), 1760, 1000, { s: 1.06, lift: 24 }),
            ),
            {
              z: 0.95,
              draw: () => {
                B.put(drip(c), 330, 990, { lift: 16 });
                if (!B.inBed) drawBed(c, "iron", 1010, 985, 1);
              },
            },
          ];
        },
        lights: (t, c) =>
          B.layer(0.5, () => {
            for (let i = 0; i < 4; i++) B.glow(220 + i * 500, 130, 330, "#FFF0C0", 0.32);
          }),
      };
      // ---- a classroom: a blackboard, sums nobody can read, wooden desks in front
      const board = (c) =>
        prop(
          "board" + c.k,
          [-660, -330, 1320, 680],
          [
            [
              mix(c.wood, "#fff", 0.04),
              (q, S) => {
                form(q, S, B.box(-640, -310, 1280, 610, 3, 3), 0.88, [
                  [B.rect(-650, 250, 1300, 70), 0.4, 14],
                ]);
                form(q, S, B.box(-610, 296, 1220, 30, 3, 2), 0.7, []);
              },
            ],
            (g, S) => {
              g.fillStyle = "#27382F";
              g.fill(B.box(-606, -276, 1212, 540, 4, 3));
              g.save();
              g.clip(B.rect(-606, -276, 1212, 540));
              for (let i = 0; i < 26; i++)
                strokeSoft(
                  g,
                  curve(
                    [
                      [-600 + ((i * 331) % 1200), -250 + ((i * 127) % 480)],
                      [-520 + ((i * 331) % 1200), -266 + ((i * 127) % 480)],
                      [-420 + ((i * 331) % 1200), -240 + ((i * 127) % 480)],
                    ],
                    true,
                  ),
                  "rgba(235,240,225,.07)",
                  34,
                  14,
                  S,
                );
              const chalk = "rgba(240,238,222,.82)";
              for (let i = 0; i < 4; i++)
                B.scribble(g, -550, -200 + i * 78, 440 - i * 50, 60 + i, chalk, 1, 1.35);
              line(
                g,
                poly([
                  [250, -170],
                  [250, 120],
                ]),
                chalk,
                5,
              );
              line(
                g,
                poly([
                  [250, 120],
                  [520, 120],
                ]),
                chalk,
                5,
              );
              line(
                g,
                curve(
                  [
                    [256, 108],
                    [330, 60],
                    [400, -60],
                    [500, -150],
                  ],
                  true,
                ),
                chalk,
                5,
              );
              line(g, circ(90, -90, 84), chalk, 5);
              line(
                g,
                poly([
                  [90, -90],
                  [174, -90],
                ]),
                chalk,
                4,
              );
              line(
                g,
                poly([
                  [20, 180],
                  [190, 180],
                  [105, 60],
                ]),
                chalk,
                5,
              );
              g.restore();
              g.fillStyle = "#F4EFDC";
              g.fill(B.box(-420, 284, 60, 14, 2));
              g.fill(B.box(-330, 286, 36, 12, 2));
              g.fillStyle = c.accent;
              g.fill(B.box(240, 270, 110, 28, 3));
            },
          ],
        );
      const deskT = (c) =>
        prop(
          "sdesk" + c.k,
          [-240, -220, 480, 460],
          [
            [
              mix(c.wood, "#fff", 0.1),
              (q, S) => {
                for (const x of [-190, 160])
                  form(q, S, B.box(x, -120, 30, 350, x, 2), 0.7, [
                    [B.rect(x + 16, -130, 20, 370), 0.3, 8],
                  ]);
                form(q, S, B.box(-190, -128, 380, 92, 3, 2), 0.7, [
                  [B.rect(-200, -128, 400, 30), 0.3, 12],
                ]);
                form(
                  q,
                  S,
                  B.snip(
                    [
                      [-196, -186],
                      [196, -186],
                      [226, -126],
                      [-226, -126],
                    ],
                    4,
                    2,
                  ),
                  0.97,
                  [[B.rect(-240, -140, 480, 30), 0.5, 8]],
                );
              },
            ],
            (g) => {
              g.fillStyle = mix(c.wood, "#000", 0.5);
              g.fill(circ(150, -170, 17, 7));
              g.fillStyle = "#F4ECD6";
              g.fill(
                poly([
                  [-90, -174],
                  [-4, -168],
                  [-10, -136],
                  [-110, -140],
                ]),
              );
              g.fill(
                poly([
                  [-2, -168],
                  [84, -174],
                  [100, -140],
                  [-8, -136],
                ]),
              );
              for (let i = 0; i < 3; i++) {
                line(
                  g,
                  poly([
                    [-84 - i * 6, -166 + i * 8],
                    [-16, -161 + i * 8],
                  ]),
                  "rgba(60,40,30,.45)",
                  2,
                );
                line(
                  g,
                  poly([
                    [10, -161 + i * 8],
                    [78 + i * 6, -166 + i * 8],
                  ]),
                  "rgba(60,40,30,.45)",
                  2,
                );
              }
            },
          ],
        );
      B.schoolDeskOf = deskT;
      const globe = (c) =>
        prop(
          "globe" + c.k,
          [-90, -210, 180, 230],
          [
            [
              mix(c.wood, "#000", 0.2),
              (q, S) =>
                form(
                  q,
                  S,
                  curve([
                    [-56, 4, 1],
                    [-44, -14],
                    [-8, -24],
                    [-8, -40],
                    [8, -40],
                    [8, -24],
                    [44, -14],
                    [56, 4, 1],
                  ]),
                  0.8,
                  [],
                ),
            ],
            [
              mix(c.far, "#7FB4BE", 0.5),
              (q, S) => form(q, S, circ(0, -114, 74), 0.95, [[circ(40, -80, 60, 80), 0.4, 20]]),
            ],
            (g) => {
              g.save();
              g.clip(circ(0, -114, 74));
              g.fillStyle = "#D9C07A";
              g.fill(
                curve([
                  [-50, -150],
                  [-10, -176],
                  [6, -150],
                  [-14, -120],
                  [-30, -90],
                  [-44, -110],
                ]),
              );
              g.fill(
                curve([
                  [14, -130],
                  [50, -150],
                  [66, -110],
                  [36, -84],
                  [26, -60],
                  [12, -96],
                ]),
              );
              g.restore();
              line(
                g,
                curve(
                  [
                    [-20, -198],
                    [66, -176],
                    [92, -100],
                    [40, -34],
                  ],
                  true,
                ),
                "#C99B4A",
                6,
              );
            },
          ],
        );
      L.school = {
        dusk: 1,
        note: "a classroom: a blackboard, windows, wooden desks in front",
        floor: 1000,
        in: 1,
        layers: (c) => {
          const wall = mix(mix(c.sky, c.far, 0.45), c.paper, 0.3);
          return [
            lay(
              0,
              () =>
                sheet(
                  "sc-out" + c.k + !!c.dark_,
                  [
                    [-250, -200],
                    [2170, -200],
                    [2170, 1000],
                    [-250, 1000],
                  ],
                  c.dark_ ? mix(c.mid, c.near, 0.5) : mix(c.sky, "#fff", 0.4),
                  { tex: "news" },
                ),
              0,
            ),
            lay(
              0.12,
              () =>
                sheet(
                  "sc-tree" + c.k,
                  B.tearLine([-250, 420], [2170, 440], "sctr", 70).concat([
                    [2170, 1000],
                    [-250, 1000],
                  ]),
                  mix(mix("#5F7D4C", c.far, 0.5), c.sky, 0.3),
                  { amt: 0 },
                ),
              8,
            ),
            lay(
              0.34,
              () =>
                wallWith(
                  "sc-wall",
                  c,
                  [
                    [-190, 90, 280, 440, [2, 3]],
                    [1830, 90, 280, 440, [2, 3]],
                  ],
                  wall,
                  {
                    over: (g) => {
                      g.fillStyle = mix(wall, c.mid, 0.6);
                      g.fillRect(-250, 610, 2420, 320);
                      g.fillStyle = mix(c.wood, "#fff", 0.1);
                      g.fill(B.box(-250, 598, 2420, 18, 4));
                    },
                  },
                ),
              24,
              () => {
                B.put(board(c), 960, 330, { lift: 18 });
              },
            ),
            {
              z: 0.6,
              draw: () => {
                B.put(
                  frame("m" + c.k, 190, 250, mix(c.wood, "#000", 0.2), PIC.leaf(c, 190, 250)),
                  205,
                  300,
                  { lift: 9 },
                );
                B.put(
                  B.piece("sclock" + c.k, -80, -80, 160, 160, (g) => {
                    g.fillStyle = mix(c.wood, "#000", 0.2);
                    g.fill(circ(0, 0, 70));
                    g.fillStyle = "#F4ECD6";
                    g.fill(circ(0, 0, 58));
                    for (let i = 0; i < 12; i++) {
                      const a = (i / 12) * TAU;
                      line(
                        g,
                        poly([
                          [Math.cos(a) * 50, Math.sin(a) * 50],
                          [Math.cos(a) * 42, Math.sin(a) * 42],
                        ]),
                        "#2a1c16",
                        i % 3 ? 3 : 6,
                      );
                    }
                    line(
                      g,
                      poly([
                        [0, 0],
                        [0, -34],
                      ]),
                      "#2a1c16",
                      5,
                    );
                    line(
                      g,
                      poly([
                        [0, 0],
                        [22, 12],
                      ]),
                      "#2a1c16",
                      6,
                    );
                  }),
                  1715,
                  150,
                  { lift: 12 },
                );
              },
            },
            lay(
              0.8,
              () =>
                sheet(
                  "sc-floor" + c.k,
                  [
                    [-250, 884],
                    [2170, 884],
                    [2170, 1262],
                    [-250, 1262],
                  ],
                  mix(c.floor, c.wood, 0.3),
                  { over: (g) => boards(g, 886) },
                ),
              14,
            ),
          ];
        },
        front: (t, c) => {
          for (const [x, i] of [
            [120, 0],
            [540, 1],
            [960, 2],
            [1380, 3],
            [1800, 4],
          ])
            B.put(deskT(c), x, 1000 + (i % 2) * 8, { lift: 24 });
          if (B.nowShot !== "crowd") B.put(globe(c), 640, 822, { lift: 14 });
        },
      };
      // ---- a forest: trunks behind trunks, light coming down between them, something dark on both sides of us
      const trunks = (key, c, col, n, w0, w1, y1, seed, o = {}) =>
        wide("fo-" + key + c.k, -240, 1440, (g, S, W, H) => {
          const r = B.rng("fo" + seed),
            T = [];
          for (let i = 0; i < n; i++) {
            const x = -220 + ((i + 0.2 + r() * 0.6) * 2380) / n,
              w = lerp(w0, w1, r()),
              b = (r() - 0.5) * 60;
            if (o.gap && Math.abs(x - 960) < o.gap) continue;
            T.push([x, w, b]);
          }
          const shp = ([x, w, b]) => {
            const p = [
              [x - w * 0.62, y1, 1],
              [x - w * 0.5, y1 - 190],
              [x - w * 0.42 + b * 0.5, 500],
              [x - w * 0.36 + b, -240, 1],
              [x + w * 0.36 + b, -240, 1],
              [x + w * 0.44 + b * 0.5, 480],
              [x + w * 0.54, y1 - 160],
              [x + w * 0.74, y1, 1],
            ];
            return curve(p);
          };
          inked(g, S, W, H, mix(col, "#0a0606", o.ink ?? 0.7), col, (q) => {
            for (const t of T) {
              const [x, w, b] = t,
                a = shp(t);
              form(q, S, a, 0.84, [
                [
                  curve([
                    [x + w * 0.1, y1 + 20],
                    [x + w * 0.1 + b * 0.5, 480],
                    [x + b + 4, -260],
                    [x + b + w, -260],
                    [x + w * 1.4, y1 + 20],
                  ]),
                  0.3,
                  w * 0.16,
                ],
              ]);
              q.save();
              q.clip(a);
              for (let i = 0; i < w / 9; i++) {
                const X = x - w * 0.5 + r() * w,
                  Y = -200 + r() * 1100;
                strokeSoft(
                  q,
                  curve(
                    [
                      [X, Y],
                      [X + (r() - 0.5) * 14, Y + 90],
                      [X + (r() - 0.5) * 20, Y + 160 + r() * 120],
                    ],
                    true,
                  ),
                  "rgba(0,0,0,.5)",
                  3 + r() * 4,
                  2,
                  S,
                );
              }
              if (w > 70) {
                q.fillStyle = tone(0.2);
                q.fill(circ(x + b * 0.6 - w * 0.06, 420 + r() * 120, w * 0.1, w * 0.16));
              }
              q.restore();
              if (o.branch)
                for (let i = 0; i < 2; i++) {
                  const s = r() < 0.5 ? -1 : 1,
                    y = 90 + r() * 330;
                  form(
                    q,
                    S,
                    B.tube(
                      [
                        [x + b * 0.7, y + 60],
                        [x + b * 0.7 + s * w * 0.9, y - 10],
                        [x + b * 0.7 + s * w * 2.1, y - 70 - r() * 60],
                      ],
                      [w * 0.36, w * 0.2, 5],
                    ),
                    0.7,
                    [],
                  );
                }
            }
          });
        });
      const canopy = (key, c, col, y, seed) =>
        wide("fc-" + key + c.k, -240, y + 420, (g) => {
          const r = B.rng("can" + seed);
          g.fillStyle = col;
          const p = [[-250, -240, 1]];
          let x = -250;
          while (x < 2170) {
            const w = 90 + r() * 130;
            p.push([x, y - 60 + r() * 60], [x + w * 0.5, y + 20 + r() * 90]);
            x += w;
          }
          p.push([2170, y - 40], [2170, -240, 1]);
          g.fill(curve(p));
          g.fillStyle = rgb(mix(col, "#fff", 0.3), 0.4);
          for (let i = 0; i < 90; i++) {
            const X = -240 + r() * 2400,
              Y = -200 + r() * (y + 170),
              a = r() * 3;
            B.atg(g, X, Y, a, () =>
              g.fill(
                curve([
                  [-20, 0, 1],
                  [0, -8],
                  [20, 0, 1],
                  [0, 8],
                ]),
              ),
            );
          }
        });
      const fern = (c, k) =>
        B.piece("fern" + c.k + k, -260, -330, 520, 350, (g) => {
          const col = [mix("#4F6E43", c.near, 0.35), mix("#6E8A4C", c.near, 0.3)][k];
          for (const [a, l] of [
            [-1.15, 250],
            [-0.7, 290],
            [-0.25, 310],
            [0.2, 300],
            [0.65, 280],
            [1.1, 240],
          ]) {
            const P = (u) => [Math.sin(a) * l * u, -Math.cos(a) * l * u + u * u * 90];
            line(g, curve([[0, 0], P(0.5), P(1)], true), mix(col, "#000", 0.3), 5);
            g.fillStyle = col;
            for (let i = 2; i < 13; i++) {
              const u = i / 13,
                [x, y] = P(u),
                an = a + u * 0.7,
                w = 54 * (1 - u) + 10;
              for (const s of [-1, 1]) {
                const q = an + s * 1.15;
                g.fill(
                  curve([
                    [x, y, 1],
                    [
                      x + Math.sin(q) * w * 0.5 + Math.cos(q) * 7,
                      y - Math.cos(q) * w * 0.5 + Math.sin(q) * 7,
                    ],
                    [x + Math.sin(q) * w, y - Math.cos(q) * w, 1],
                    [
                      x + Math.sin(q) * w * 0.5 - Math.cos(q) * 7,
                      y - Math.cos(q) * w * 0.5 - Math.sin(q) * 7,
                    ],
                  ]),
                );
              }
            }
          }
        });
      const leafFall = (t, c, n, y1, k = 1) => {
        for (let i = 0; i < n; i++) {
          const st = B.step(t),
            q = (st * (70 + (i % 4) * 16) + i * 191) % 1150,
            x = ((i * 397) % 2000) - 40 + Math.sin(st * 1.2 + i) * 60,
            y = q - 120;
          if (y > y1) continue;
          const col = ["#C9862F", "#A8462A", "#8A9A4E"][i % 3];
          B.put(
            B.piece("lf" + (i % 3), -26, -16, 52, 32, (g) => {
              g.fillStyle = col;
              g.fill(
                curve([
                  [-21, 0, 1],
                  [0, -10],
                  [21, 0, 1],
                  [0, 10],
                ]),
              );
              line(
                g,
                poly([
                  [-16, 0],
                  [14, 0],
                ]),
                "rgba(40,20,10,.4)",
                2,
              );
            }),
            x,
            y,
            {
              r: st * 1.4 + i,
              sy: 0.4 + 0.6 * Math.abs(Math.sin(st * 2 + i)),
              s: k,
              sx: k,
              lift: 10,
            },
          );
        }
      };
      L.forest = {
        dusk: 1,
        note: "tall trunks behind each other, ferns, light coming down",
        floor: 915,
        fore: 1,
        layers: (c) => {
          const green = mix("#5F7D4C", c.mid, 0.35),
            bark = mix(c.wood, c.near, 0.35),
            mist = mix(c.sky, c.far, 0.3);
          return [
            lay(0, () => sky("fo", c, mix(mist, "#fff", 0.12)), 0),
            lay(
              0.12,
              () => trunks("a", c, mix(c.far, mist, 0.45), 17, 26, 54, 860, "a", { ink: 0.3 }),
              8,
            ),
            lay(0.2, () => canopy("a", c, mix(green, mist, 0.55), 170, "a"), 10),
            lay(
              0.3,
              () =>
                trunks("b", c, mix(bark, c.far, 0.55), 11, 50, 92, 880, "b", {
                  ink: 0.5,
                  branch: 1,
                }),
              14,
              (t) => leafFall(t, c, 6, 850, 0.7),
            ),
            lay(0.42, () => canopy("b", c, mix(green, c.far, 0.25), 90, "b"), 14),
            lay(
              0.5,
              () =>
                sheet(
                  "fo-bank" + c.k,
                  B.tearLine([-250, 806], [2170, 796], "fobk", 26).concat([
                    [2170, 1200],
                    [-250, 1200],
                  ]),
                  mix(green, c.near, 0.35),
                  { amt: 0 },
                ),
              14,
            ),
            lay(
              0.66,
              () => trunks("c", c, bark, 6, 120, 176, 905, "c", { gap: 330, branch: 1 }),
              26,
            ),
            lay(0.7, () => canopy("c", c, mix(green, c.near, 0.4), 10, "c"), 20),
            lay(
              0.84,
              () =>
                sheet(
                  "fo-floor" + c.k,
                  B.tearLine([-250, 858], [2170, 850], "fofl", 16).concat([
                    [2170, 1262],
                    [-250, 1262],
                  ]),
                  mix(mix(c.floor, c.wood, 0.5), green, 0.25),
                  {
                    amt: 0,
                    over: (g) => {
                      const r = B.rng("fofl");
                      for (let i = 0; i < 260; i++) {
                        const x = -240 + r() * 2400,
                          y = 880 + r() * 360;
                        g.fillStyle = rgb(
                          ["#C9862F", "#A8462A", "#6E8449", "#5A3A24"][i % 4],
                          0.28 + r() * 0.3,
                        );
                        B.atg(g, x, y, r() * 3, () =>
                          g.fill(
                            curve([
                              [-17, 0, 1],
                              [0, -7],
                              [17, 0, 1],
                              [0, 7],
                            ]),
                          ),
                        );
                      }
                    },
                  },
                ),
              14,
              (t) => {
                for (const [x, y, s, k, f] of [
                  [-60, 900, 0.8, 0, 1],
                  [330, 884, 0.62, 1, -1],
                  [1610, 890, 0.74, 0, 1],
                  [1980, 910, 0.9, 1, -1],
                ])
                  B.put(fern(c, k), x, y, {
                    sx: s * f,
                    sy: s,
                    r: Math.sin(B.step(t) * 1.1 + x) * 0.02,
                    lift: 14,
                  });
              },
            ),
            {
              z: 1.36,
              draw: (t) => {
                const dk = mix(c.dark, "#000", 0.25);
                B.put(
                  B.piece("fo-side" + c.k, -200, -260, 420, 1500, (g) => {
                    g.fillStyle = dk;
                    g.fill(
                      curve([
                        [-190, -250, 1],
                        [70, -250, 1],
                        [40, 200],
                        [66, 620],
                        [110, 1000],
                        [200, 1230, 1],
                        [-190, 1230, 1],
                      ]),
                    );
                    g.fill(
                      B.tube(
                        [
                          [30, 330],
                          [140, 230],
                          [205, 90],
                        ],
                        [54, 26, 6],
                      ),
                    );
                  }),
                  -40,
                  0,
                  { lift: 40 },
                );
                B.put(
                  B.piece("fo-side" + c.k, -200, -260, 420, 1500, () => 0),
                  1960,
                  0,
                  { sx: -1, sy: 1, lift: 40 },
                );
                for (const [x, s, f] of [
                  [250, 1.15, 1],
                  [1690, 1.25, -1],
                ])
                  B.put(
                    B.piece(
                      "fernd" + c.k,
                      -260,
                      -330,
                      520,
                      350,
                      (g) => {
                        const p = fern(c, 0);
                        g.drawImage(p.c, p.x0, p.y0, p.w, p.h);
                        g.globalCompositeOperation = "source-atop";
                        g.fillStyle = rgb(dk, 0.82);
                        g.fillRect(-260, -330, 520, 350);
                        g.globalCompositeOperation = "source-over";
                      },
                      { tex: 0, edge: 0 },
                    ),
                    x,
                    1180,
                    { sx: s * f, sy: s, r: Math.sin(B.step(t) * 1.3 + x) * 0.025, lift: 30 },
                  );
              },
            },
          ];
        },
        glow: (t, c, time) => {
          if (time !== "day" && time !== "evening") return;
          B.late(() =>
            B.layer(0.6, () => {
              const g = B.g;
              for (const [x, w, a] of [
                [520, 120, 0.1],
                [860, 190, 0.13],
                [1290, 130, 0.1],
              ]) {
                const G = g.createLinearGradient(x, -100, x - 260, 950);
                G.addColorStop(0, `rgba(255,236,180,${a})`);
                G.addColorStop(1, "rgba(255,236,180,0)");
                g.fillStyle = G;
                g.fill(
                  poly([
                    [x, -120],
                    [x + w, -120],
                    [x + w - 170, 960],
                    [x - 330, 960],
                  ]),
                );
              }
            }),
          );
        },
      };
      // ---- a village: thatched houses, one big tree, pots, smoke going up
      const hut = (c, k) => {
        const w = [250, 200, 290][k],
          col = mix(
            [c.floor, mix(c.floor, c.paper, 0.5), mix(c.floor, c.accent, 0.18)][k],
            c.wood,
            0.12,
          ),
          round = k === 1;
        return prop(
          "hut" + k + c.k,
          [-w - 100, -560, w * 2 + 200, 590],
          [
            [
              col,
              (q, S) => {
                form(
                  q,
                  S,
                  round
                    ? curve([
                        [-w + 20, 0, 1],
                        [-w + 8, -140],
                        [-w + 20, -250, 1],
                        [w - 20, -250, 1],
                        [w - 8, -140],
                        [w - 20, 0, 1],
                      ])
                    : B.box(-w + 16, -260, w * 2 - 32, 262, 3, 4),
                  0.92,
                  [
                    [B.rect(w * 0.35, -290, w, 300), 0.36, 44],
                    [B.rect(-w, -270, w * 2, 60), 0.3, 18],
                  ],
                );
              },
            ],
            [
              mix(mix(c.wood, "#D9A85A", 0.55), c.near, 0.1),
              (q, S) => {
                const a = round
                  ? curve([
                      [-w - 66, -196, 1],
                      [-w * 0.5, -380],
                      [-26, -530],
                      [26, -530],
                      [w * 0.5, -380],
                      [w + 66, -196, 1],
                      [w * 0.5, -168],
                      [0, -158],
                      [-w * 0.5, -168],
                    ])
                  : curve([
                      [-w - 60, -210, 1],
                      [-w * 0.7, -400],
                      [-w * 0.55, -486, 1],
                      [w * 0.55, -486, 1],
                      [w * 0.7, -400],
                      [w + 60, -210, 1],
                      [w * 0.5, -186],
                      [0, -180],
                      [-w * 0.5, -186],
                    ]);
                form(q, S, a, 0.9, [
                  [
                    curve([
                      [w * 0.1, -560],
                      [w * 1.4, -560],
                      [w * 1.4, -140],
                      [w * 0.5, -140],
                    ]),
                    0.36,
                    50,
                  ],
                ]);
                q.save();
                q.clip(a);
                const r = B.rng("th" + k);
                for (let i = 0; i < 150; i++) {
                  const u = r() * 2 - 1,
                    y = -520 + r() * 340,
                    x = u * w * (0.35 + ((y + 520) / 340) * 0.8);
                  strokeSoft(
                    q,
                    poly([
                      [x, y],
                      [x + u * 34, y + 60 + r() * 40],
                    ]),
                    r() < 0.6 ? "rgba(0,0,0,.4)" : "rgba(255,255,255,.5)",
                    3 + r() * 3,
                    1.6,
                    S,
                  );
                }
                for (const y of [-300, -400])
                  strokeSoft(
                    q,
                    curve(
                      [
                        [-w * 1.2, y + 90],
                        [0, y + 34],
                        [w * 1.2, y + 90],
                      ],
                      true,
                    ),
                    "rgba(0,0,0,.38)",
                    12,
                    9,
                    S,
                  );
                q.restore();
              },
            ],
            (g) => {
              const dx = k === 2 ? -90 : 0;
              g.fillStyle = mix(c.dark, "#000", 0.15);
              g.fill(
                curve([
                  [dx - 48, 2, 1],
                  [dx - 48, -140],
                  [dx - 30, -172],
                  [dx + 30, -172],
                  [dx + 48, -140],
                  [dx + 48, 2, 1],
                ]),
              );
              if (k !== 1) {
                const wx = k === 2 ? 110 : 150;
                g.fillStyle = mix(col, "#000", 0.35);
                g.fill(B.box(wx - 38, -156, 76, 76, 3));
                g.fillStyle = mix(c.dark, "#000", 0.1);
                g.fill(B.box(wx - 29, -147, 58, 58, 4));
              }
              g.fillStyle = rgb(mix(c.accent, c.paper, 0.2), 0.8);
              for (let i = 0; i < 12; i++) {
                const x = -w + 40 + (i * (w * 2 - 80)) / 11;
                if (Math.abs(x - dx) < 66) continue;
                g.fill(
                  poly([
                    [x - 11, -22],
                    [x, -44],
                    [x + 11, -22],
                  ]),
                );
              }
            },
          ],
        );
      };
      const bigTree = (c) =>
        prop(
          "btree" + c.k,
          [-560, -900, 1120, 930],
          [
            [
              mix(c.wood, c.near, 0.35),
              (q, S) => {
                const a = curve([
                  [-130, 10, 1],
                  [-78, -60],
                  [-62, -260],
                  [-110, -420],
                  [-190, -540, 1],
                  [-140, -546, 1],
                  [-50, -440],
                  [-10, -560],
                  [-30, -700, 1],
                  [24, -700, 1],
                  [40, -560],
                  [80, -450],
                  [190, -560, 1],
                  [226, -536, 1],
                  [120, -400],
                  [70, -260],
                  [86, -70],
                  [150, 10, 1],
                  [50, -12],
                  [0, 14],
                  [-60, -10],
                ]);
                form(q, S, a, 0.82, [[B.rect(24, -720, 220, 760), 0.32, 26]]);
                q.save();
                q.clip(a);
                for (let i = 0; i < 12; i++)
                  strokeSoft(
                    q,
                    curve(
                      [
                        [-80 + i * 14, 10],
                        [-54 + i * 10, -200],
                        [-60 + i * 12, -440],
                      ],
                      true,
                    ),
                    "rgba(0,0,0,.4)",
                    5,
                    3,
                    S,
                  );
                q.restore();
              },
            ],
            (g) => {
              const r = B.rng("bt"),
                col = mix("#5F7D4C", c.near, 0.25);
              for (const [x, y, w, h, k] of [
                [-300, -560, 230, 130, 0.2],
                [280, -580, 240, 140, 0.25],
                [0, -740, 300, 150, 0.1],
                [-170, -680, 230, 140, 0],
                [180, -700, 230, 130, 0.08],
              ]) {
                g.fillStyle = mix(col, k > 0.15 ? "#000" : "#fff", k * 0.9);
                const p = [];
                for (let i = 0; i < 15; i++) {
                  const a = (i / 15) * TAU,
                    q = 1 + (i % 2 ? 0.1 : -0.06) + r() * 0.08;
                  p.push([x + Math.cos(a) * w * q, y + Math.sin(a) * h * q]);
                }
                g.save();
                g.shadowColor = "rgba(10,10,4,.45)";
                g.shadowBlur = 24;
                g.shadowOffsetY = 10;
                g.fill(curve(p));
                g.restore();
              }
              g.fillStyle = "rgba(255,245,200,.18)";
              for (let i = 0; i < 110; i++) {
                const a = r() * TAU,
                  q = Math.sqrt(r());
                B.atg(g, Math.cos(a) * q * 430, -650 + Math.sin(a) * q * 190, r() * 3, () =>
                  g.fill(
                    curve([
                      [-17, 0, 1],
                      [0, -7],
                      [17, 0, 1],
                      [0, 7],
                    ]),
                  ),
                );
              }
            },
          ],
        );
      const pot = (c, k) =>
        prop(
          "pot" + k + c.k,
          [-80, -150, 160, 170],
          [
            [
              mix(c.accent, c.wood, k ? 0.35 : 0.55),
              (q, S) => {
                form(
                  q,
                  S,
                  curve([
                    [-30, -132, 1],
                    [30, -132, 1],
                    [24, -106],
                    [60, -76],
                    [64, -36],
                    [34, 4],
                    [-34, 4],
                    [-64, -36],
                    [-60, -76],
                    [-24, -106],
                  ]),
                  0.9,
                  [[B.rect(16, -140, 70, 160), 0.32, 16]],
                );
              },
            ],
            (g) => {
              line(
                g,
                curve(
                  [
                    [-60, -66],
                    [0, -58],
                    [61, -66],
                  ],
                  true,
                ),
                rgb(c.paper, 0.7),
                5,
              );
              g.fillStyle = "rgba(20,8,4,.7)";
              g.fill(circ(0, -132, 27, 6));
            },
          ],
        );
      const smoke = (x, y, t, s, col, n = 7) => {
        const st = B.step(t);
        for (let i = 0; i < n; i++) {
          const q = (st * 0.16 + i / n) % 1;
          B.put(
            B.piece("smk" + col, -130, -110, 260, 220, (g) => {
              g.fillStyle = col;
              g.fill(
                curve([
                  [-108, 30],
                  [-96, -36],
                  [-46, -62],
                  [-10, -92],
                  [50, -78],
                  [76, -40],
                  [110, -10],
                  [96, 46],
                  [44, 76],
                  [-20, 84],
                  [-76, 70],
                ]),
              );
            }),
            x + Math.sin(q * 5 + i) * 22 * s + q * 90 * s,
            y - q * 420 * s,
            {
              s: s * (0.18 + q * 0.75),
              r: i + st * 0.1,
              a: Math.min(1, q * 6) * (1 - q) * 0.9,
              lift: 6,
            },
          );
        }
      };
      B.smoke = smoke;
      L.village = {
        dusk: 1,
        note: "thatched houses around one big tree, clay pots, smoke",
        floor: 915,
        layers: (c) => {
          const hill = mix(mix("#5F7D4C", c.far, 0.6), c.sky, 0.25);
          return [
            lay(
              0,
              () => sky("vi", c, c.sky),
              0,
              (t) => {
                if (c.dark_) moonAt(1480, 180, 1.1)(c);
                else
                  B.put(
                    B.piece("sunv" + c.k, -120, -120, 240, 240, (g) => {
                      g.fillStyle = mix("#F6D27A", c.paper, 0.25);
                      g.fill(circ(0, 0, 100));
                    }),
                    1480,
                    180,
                    { lift: 8 },
                  );
              },
            ),
            lay(
              0.12,
              () =>
                sheet(
                  "vi-h1" + c.k,
                  curve
                    ? [
                        [-250, 520],
                        [80, 430],
                        [420, 500],
                        [760, 400],
                        [1180, 500],
                        [1560, 410],
                        [1900, 480],
                        [2170, 430],
                        [2170, 1000],
                        [-250, 1000],
                      ]
                    : 0,
                  hill,
                  { curve: 1 },
                ),
              10,
            ),
            lay(
              0.22,
              () =>
                sheet(
                  "vi-h2" + c.k,
                  B.tearLine([-250, 600], [2170, 590], "vih", 30).concat([
                    [2170, 1000],
                    [-250, 1000],
                  ]),
                  mix(hill, c.mid, 0.4),
                  { amt: 0 },
                ),
              10,
              (t) => {
                for (const [x, y, s, k] of [
                  [210, 640, 0.34, 1],
                  [560, 630, 0.3, 0],
                  [1240, 628, 0.3, 2],
                  [1700, 640, 0.36, 1],
                ])
                  B.put(hut(c, k), x, y, { s, lift: 8 });
                smoke(560, 470, t, 0.4, mix(c.paper, c.far, 0.3), 5);
              },
            ),
            lay(
              0.45,
              () =>
                sheet(
                  "vi-mid" + c.k,
                  B.tearLine([-250, 716], [2170, 706], "vim", 18).concat([
                    [2170, 1100],
                    [-250, 1100],
                  ]),
                  mix(c.floor, c.mid, 0.3),
                  { amt: 0 },
                ),
              14,
              (t) => {
                B.put(hut(c, 0), 1230, 790, { s: 0.62, lift: 14 });
                B.put(hut(c, 1), 700, 780, { s: 0.56, lift: 14 });
                smoke(1330, 520, t, 0.6, mix(c.paper, c.far, 0.2));
                B.put(bigTree(c), 330, 836, {
                  s: 0.86,
                  r: Math.sin(B.step(t) * 0.8) * 0.006,
                  lift: 24,
                });
              },
            ),
            lay(0.72, 0, 0, () => {
              B.put(hut(c, 2), 1740, 868, { s: 1.02, lift: 24 });
              B.put(hut(c, 0), -90, 880, { s: 0.9, lift: 22 });
            }),
            lay(
              0.84,
              () =>
                sheet(
                  "vi-floor" + c.k,
                  B.tearLine([-250, 852], [2170, 846], "vifl", 12).concat([
                    [2170, 1262],
                    [-250, 1262],
                  ]),
                  c.floor,
                  {
                    amt: 0,
                    over: (g) => {
                      const r = B.rng("vis");
                      for (let i = 0; i < 130; i++) {
                        g.fillStyle = `rgba(90,50,30,${0.08 + r() * 0.18})`;
                        g.fill(circ(-240 + r() * 2400, 870 + r() * 380, 3 + r() * 9, 2 + r() * 3));
                      }
                      for (let i = 0; i < 40; i++) {
                        const x = -240 + r() * 2400,
                          y = 870 + r() * 300;
                        for (const d of [-8, 0, 8])
                          line(
                            g,
                            poly([
                              [x, y],
                              [x + d, y - 20 - r() * 10],
                            ]),
                            rgb(mix("#6E8449", c.near, 0.3), 0.6),
                            4,
                          );
                      }
                    },
                  },
                ),
              14,
              () => {
                for (const [x, y, s, k] of [
                  [1420, 910, 0.9, 0],
                  [1510, 922, 0.66, 1],
                  [250, 926, 0.8, 1],
                ])
                  B.put(pot(c, k), x, y, { s, lift: 12 });
              },
            ),
          ];
        },
        glow: (t, c, time) => {
          if (time === "day") return;
          B.late(() => {
            const w = (d, x, y, r) => B.layer(d, () => B.glow(x, y, r, "#FFB050", 0.5));
            w(0.45, 1230, 740, 130);
            w(0.72, 1650, 800, 210);
            w(0.45, 700, 740, 110);
            w(0.22, 560, 616, 50);
            w(0.22, 1240, 616, 50);
          });
        },
      };
      // ---- a battlefield: mud, wire, broken trees, and the horizon going off
      const stump = (c, k) =>
        prop(
          "stump" + k + c.k,
          [-150, -640, 300, 660],
          [
            [
              mix(c.dark, c.wood, 0.3),
              (q, S) => {
                const a = k
                  ? curve([
                      [-40, 6, 1],
                      [-28, -200],
                      [-34, -380],
                      [-60, -470, 1],
                      [-24, -430, 1],
                      [-16, -520, 1],
                      [4, -440, 1],
                      [22, -600, 1],
                      [34, -380],
                      [30, -180],
                      [48, 6, 1],
                    ])
                  : curve([
                      [-46, 6, 1],
                      [-30, -160],
                      [-26, -330],
                      [-120, -430, 1],
                      [-104, -446, 1],
                      [-20, -380],
                      [-34, -560, 1],
                      [-8, -500, 1],
                      [10, -620, 1],
                      [28, -360],
                      [110, -470, 1],
                      [122, -452, 1],
                      [36, -300],
                      [34, -140],
                      [54, 6, 1],
                    ]);
                form(q, S, a, 0.74, [[B.rect(4, -640, 140, 660), 0.25, 12]]);
              },
            ],
          ],
        );
      const crater = (c) =>
        B.piece("crat" + c.k, -300, -70, 600, 140, (g, S) => {
          g.fillStyle = mix(c.near, c.floor, 0.35);
          g.fill(
            curve([
              [-280, 6],
              [-200, -40],
              [-60, -52],
              [90, -50],
              [220, -34],
              [284, 8],
              [200, 44],
              [0, 56],
              [-190, 46],
            ]),
          );
          g.fillStyle = mix(c.dark, "#000", 0.2);
          g.fill(circ(0, 0, 214, 34));
          g.fillStyle = rgb(mix(c.far, "#fff", 0.2), 0.45);
          g.fill(circ(20, 10, 130, 14));
        });
      const wire = (c, w) =>
        B.piece("wire" + c.k + w, -w / 2 - 40, -230, w + 80, 260, (g) => {
          const n = Math.round(w / 230);
          for (let i = 0; i <= n; i++) {
            const x = -w / 2 + (i * w) / n;
            g.fillStyle = mix(c.wood, "#1a0d08", 0.5);
            B.atg(g, x, 0, B.wob(i, 3) * 0.1, () => {
              g.fill(
                poly([
                  [-9, 12],
                  [-7, -196],
                  [7, -200],
                  [10, 12],
                ]),
              );
            });
          }
          for (let r = 0; r < 3; r++) {
            const y = -168 + r * 56,
              p = [];
            for (let x = -w / 2; x <= w / 2; x += 34)
              p.push([x, y + Math.sin(x * 0.031 + r * 2) * 16 + B.wob(x, r) * 7]);
            line(g, curve(p, true), "#2A2424", 4.5);
            p.forEach(([x, Y], i) => {
              if (i % 2) {
                line(
                  g,
                  poly([
                    [x - 10, Y - 11],
                    [x + 10, Y + 11],
                  ]),
                  "#2A2424",
                  3.5,
                );
                line(
                  g,
                  poly([
                    [x + 10, Y - 11],
                    [x - 10, Y + 11],
                  ]),
                  "#2A2424",
                  3.5,
                );
              }
            });
          }
        });
      const bags = (c) =>
        wide("bags" + c.k, 850, 460, (g, S, W, H) => {
          const col = mix(c.floor, "#B7A271", 0.5);
          inked(g, S, W, H, mix(col, "#120A0C", 0.78), col, (q) => {
            const r = B.rng("bags");
            for (let row = 2; row >= 0; row--)
              for (let i = -1; i < 14; i++) {
                const x = -250 + i * 188 + (row % 2) * 94,
                  y = 1160 - row * 78 + r() * 8,
                  w = 104;
                form(
                  q,
                  S,
                  curve([
                    [x - w, y],
                    [x - w + 14, y - 38],
                    [x - 30, y - 50],
                    [x + 40, y - 48],
                    [x + w - 12, y - 36],
                    [x + w, y + 2],
                    [x + w - 16, y + 34],
                    [x, y + 42],
                    [x - w + 14, y + 34],
                  ]),
                  0.95 - row * 0.03,
                  [
                    [B.rect(x - w, y + 8, w * 2, 50), 0.36, 14],
                    [B.rect(x + w * 0.5, y - 60, 70, 110), 0.5, 14],
                  ],
                );
                line(
                  q,
                  curve(
                    [
                      [x - w + 8, y - 8],
                      [x - w + 26, y],
                      [x - w + 12, y + 18],
                    ],
                    true,
                  ),
                  "rgba(0,0,0,.5)",
                  4,
                );
              }
          });
        });
      // the ground goes up: a fountain of torn paper
      const boom = (x, y, u, s, c) => {
        if (u <= 0 || u >= 1) return;
        const g = B.g,
          k = B.out(cl(u * 2.4)),
          a = 1 - B.sm(cl(u * 1.5 - 0.5));
        for (let i = 0; i < 9; i++) {
          const an = -Math.PI / 2 + (i - 4) * 0.24,
            r = (210 + (i % 3) * 90) * k * s;
          B.put(
            B.piece("dirt" + c.k + (i % 3), -60, -110, 120, 130, (g) => {
              g.fillStyle = [
                mix(c.near, c.dark, 0.4),
                mix(c.floor, c.near, 0.5),
                mix(c.dark, "#000", 0.2),
              ][i % 3];
              g.fill(
                B.snip(
                  [
                    [-16, 10],
                    [16, 10],
                    [30, -40],
                    [12, -58],
                    [2, -100],
                    [-10, -62],
                    [-34, -44],
                  ],
                  i,
                  6,
                ),
              );
            }),
            x + Math.cos(an) * r,
            y + Math.sin(an) * r + u * u * 260 * s,
            {
              r: an + Math.PI / 2 + u * (i - 4) * 0.3,
              s: s * (0.9 + (i % 2) * 0.5) * k,
              a,
              lift: 14,
            },
          );
        }
        if (u < 0.3) {
          const f = 1 - u / 0.3;
          B.late(() => {
            B.glow(x, y - 60 * s, 620 * s * f + 80, "#FFB457", 0.85 * f);
            B.glow(x, y - 30 * s, 160 * s, "#FFF3CC", f);
          });
        }
        smoke(x, y - 40 * s, u * 3, s * 1.1, mix(c.far, c.near, 0.5), 3);
      };
      L.battlefield = {
        dusk: 1,
        lieUp: -130,
        note: "mud, barbed wire, broken trees, the horizon going off",
        floor: 905,
        fore: 1,
        layers: (c) => {
          const smokeC = mix(c.far, c.near, 0.45);
          return [
            lay(0, () => sky("ba", c, mix(c.sky, c.near, 0.22)), 0),
            {
              z: 0.06,
              draw: (t) => {
                for (let i = 0; i < 4; i++)
                  B.put(
                    B.piece("bcl" + c.k + (i % 2), -560, -160, 1120, 320, (g) => {
                      B.tornFill(
                        g,
                        [
                          [-520, 60],
                          [-430, -60],
                          [-160, -110],
                          [120, -90],
                          [420, -40],
                          [530, 40],
                          [300, 110],
                          [-240, 120],
                        ],
                        mix(smokeC, c.sky, i % 2 ? 0.35 : 0.2),
                        "bcl" + (i % 2),
                        { rough: 22, rim: 8 },
                      );
                    }),
                    ((i * 690 + t * 9) % 2900) - 400,
                    90 + (i % 2) * 130,
                    { s: 1 + (i % 2) * 0.3, lift: 14 },
                  );
              },
            },
            {
              z: 0.14,
              draw: (t) => {
                for (const [x, s] of [
                  [260, 0.8],
                  [1010, 0.6],
                  [1630, 0.95],
                ])
                  smoke(x, 610, t + x, s * 1.2, mix(smokeC, c.dark, 0.25), 9);
                const st = B.step(t);
                for (let i = 0; i < 3; i++) {
                  const q = (st + i * 1.13) / 3.4,
                    n = Math.floor(q);
                  boom(220 + ((i * 640 + n * 397) % 1500), 606, (q - n) * 1.7, 0.5, c);
                }
              },
            },
            lay(
              0.2,
              () =>
                sheet(
                  "ba-far" + c.k,
                  B.tearLine([-250, 610], [2170, 596], "bafar", 26).concat([
                    [2170, 1000],
                    [-250, 1000],
                  ]),
                  mix(c.mid, c.near, 0.3),
                  { amt: 0 },
                ),
              12,
              () => {
                for (const [x, s, k] of [
                  [130, 0.34, 0],
                  [470, 0.28, 1],
                  [880, 0.3, 0],
                  [1330, 0.36, 1],
                  [1760, 0.3, 0],
                ])
                  B.put(stump(c, k), x, 622, { s, lift: 8 });
              },
            ),
            lay(
              0.45,
              () =>
                sheet(
                  "ba-mid" + c.k,
                  B.tearLine([-250, 712], [2170, 726], "bamid", 22).concat([
                    [2170, 1100],
                    [-250, 1100],
                  ]),
                  mix(c.near, c.floor, 0.3),
                  { amt: 0 },
                ),
              16,
              () => {
                B.put(wire(c, 2300), 960, 752, { s: 0.8, lift: 10 });
                B.put(crater(c), 520, 800, { s: 0.7, lift: 4 });
                B.put(crater(c), 1480, 812, { s: 0.84, lift: 4 });
                B.put(stump(c, 0), 230, 800, { s: 0.84, lift: 18 });
                B.put(stump(c, 1), 1680, 806, { s: 0.96, lift: 18 });
              },
            ),
            lay(
              0.84,
              () =>
                sheet(
                  "ba-floor" + c.k,
                  B.tearLine([-250, 846], [2170, 838], "bafl", 20).concat([
                    [2170, 1262],
                    [-250, 1262],
                  ]),
                  mix(mix(c.near, c.wood, 0.4), c.floor, 0.2),
                  {
                    amt: 0,
                    over: (g) => {
                      const r = B.rng("mud");
                      for (let i = 0; i < 70; i++) {
                        const x = -240 + r() * 2400,
                          y = 880 + r() * 330,
                          w = 30 + r() * 90;
                        g.fillStyle = r() < 0.5 ? "rgba(20,10,6,.2)" : "rgba(240,220,180,.1)";
                        g.fill(
                          curve([
                            [x - w, y],
                            [x - w * 0.3, y - 9],
                            [x + w * 0.5, y - 7],
                            [x + w, y],
                            [x + w * 0.2, y + 9],
                            [x - w * 0.6, y + 8],
                          ]),
                        );
                      }
                    },
                  },
                ),
              14,
            ),
            { z: 1.3, draw: () => B.put(bags(c), 0, -24, { lift: 34 }) },
          ];
        },
        glow: (t, c, time) => {
          if (time === "day") return;
          const n = Math.floor(t * 2.2),
            f = Math.max(0, 1 - ((t * 2.2) % 1) * 1.6);
          B.late(() =>
            B.layer(0.14, () =>
              B.glow(300 + ((n * 577) % 1400), 600, 900, "#FF9A4A", 0.5 * f, 420),
            ),
          );
        },
      };
      B._sets = {
        lay,
        sky,
        wallWith,
        moonAt,
        boards,
        curtain,
        outside,
        smoke,
        bigTree,
        frame,
        PIC,
        books,
      };
      for (const k of [
        "classroom",
        "school",
        "hospital",
        "clinic",
        "house",
        "home",
        "bedroom",
        "room",
        "village",
        "forest",
      ])
        delete B.alias.place[k];
      Object.assign(B.alias.place, {
        living_room: "home",
        house: "home",
        room: "home",
        cottage: "home",
        flat: "home",
        apartment: "home",
        lounge: "home",
        cabin: "home",
        sitting_room: "home",
        classroom: "school",
        college: "school",
        university: "school",
        lesson: "school",
        bed: "bedroom",
        dormitory: "bedroom",
        hotel: "bedroom",
        attic: "bedroom",
        clinic: "hospital",
        ward: "hospital",
        sickroom: "hospital",
        asylum: "hospital",
        woods: "forest",
        wood: "forest",
        jungle: "forest",
        trees: "forest",
        woodland: "forest",
        hamlet: "village",
        huts: "village",
        hut: "village",
        settlement: "village",
        trench: "battlefield",
        trenches: "battlefield",
        war: "battlefield",
        front_line: "battlefield",
        battle: "battlefield",
        no_mans_land: "battlefield",
      });
    })(typeof window !== "undefined" ? window : globalThis);
    // ================= more sets: a cave, a mountain, a farm, a barn, a garden, a kitchen, a grand hall
    (function (root) {
      const B = root.B,
        L = B.PLACES,
        TAU = Math.PI * 2,
        {
          cl,
          lerp,
          soft,
          strokeSoft,
          line,
          curve,
          circ,
          tone,
          mix,
          rgb,
          poly,
          form,
          inked,
          prop,
          flames,
        } = B,
        sheet = B.setSheet,
        wide = B.setWide,
        { lay, sky, wallWith, moonAt, boards, curtain, outside, smoke, bigTree } = B._sets;
      const sun = (c, x, y, r) =>
        B.put(
          B.piece("sunp" + r + c.k, -r - 20, -r - 20, r * 2 + 40, r * 2 + 40, (g) => {
            g.fillStyle = mix("#F6D27A", c.paper, 0.25);
            g.fill(circ(0, 0, r));
          }),
          x,
          y,
          { lift: 8 },
        );
      const green = (c) => mix("#5F7D4C", c.mid, 0.25),
        under = (key, a, b, y, y2, r) =>
          B.tearLine([-250, a], [2170, b], key, r).concat([
            [2170, y2],
            [-250, y2],
          ]);
      // scratches that make a flat sheet read as rock
      const rockOver =
        (seed, c, y0, y1, n, k = 1) =>
        (g) => {
          const r = B.rng(seed);
          for (let i = 0; i < n; i++) {
            const x = -240 + r() * 2400,
              y = lerp(y0, y1, r()),
              w = 40 + r() * 130,
              h = 30 + r() * 90;
            g.fillStyle =
              r() < 0.5
                ? `rgba(0,0,0,${(0.05 + r() * 0.13) * k})`
                : `rgba(255,240,215,${(0.03 + r() * 0.09) * k})`;
            g.fill(
              poly([
                [x, y],
                [x + w * 0.5, y - h * 0.3],
                [x + w, y + h * 0.2],
                [x + w * 0.7, y + h],
                [x + w * 0.1, y + h * 0.7],
              ]),
            );
          }
        };
      // ---- a cave: we stand inside it, the way out is a hole full of light
      const teeth = (key, c, col, y, n, len, seed, up) =>
        wide(
          "cv-" + key + c.k,
          up ? y - len - 40 : -240,
          up ? len + 500 : y + len + 280,
          (g, S, W, H) => {
            const r = B.rng("cv" + seed),
              p = [
                [-250, up ? y + 440 : -240, 1],
                [-250, y, 1],
              ];
            for (let i = 0; i < n; i++) {
              const x = -250 + ((i + 0.5) * 2420) / n + (r() - 0.5) * 60,
                edge = Math.min(1, Math.abs(x - 960) / 900),
                h = len * (0.25 + r() * 0.5 + edge * 0.4),
                w = 24 + r() * 34,
                s = up ? -1 : 1;
              p.push(
                [x - w * 1.7, y + (r() - 0.5) * 20],
                [x - w * 0.62, y + s * h * 0.4],
                [x - w * 0.2, y + s * h * 0.82],
                [x, y + s * h, 1],
                [x + w * 0.24, y + s * h * 0.78],
                [x + w * 0.7, y + s * h * 0.36],
              );
            }
            p.push([2170, y, 1], [2170, up ? y + 440 : -240, 1]);
            const a = curve(p);
            inked(g, S, W, H, mix(col, "#050304", 0.72), col, (q) => {
              form(q, S, a, 0.8, []);
              q.save();
              q.clip(a);
              for (let i = 0; i < 150; i++) {
                const x = -240 + r() * 2400,
                  Y = up ? y - len + r() * (len + 100) : y - 300 + r() * (len + 300);
                strokeSoft(
                  q,
                  poly([
                    [x, Y],
                    [x + (r() - 0.5) * 24, Y + 50 + r() * 110],
                  ]),
                  r() < 0.6 ? "rgba(0,0,0,.5)" : "rgba(255,255,255,.4)",
                  4 + r() * 8,
                  4,
                  S,
                );
              }
              q.restore();
            });
          },
        );
      L.cave = {
        note: "inside a cave: hanging rocks, a way out full of light, a dark floor",
        floor: 925,
        layers: (c) => {
          const rock = mix(mix(c.mid, c.wood, 0.45), c.dark, 0.18),
            hole = B.snip(
              [
                [1270, 760],
                [1236, 620],
                [1262, 520],
                [1240, 430],
                [1310, 350],
                [1352, 262],
                [1440, 236],
                [1500, 176],
                [1600, 214],
                [1690, 210],
                [1742, 306],
                [1806, 380],
                [1796, 470],
                [1846, 560],
                [1812, 660],
                [1836, 770],
              ],
              7,
              5,
            );
          return [
            lay(0, () => sky("cv", c, mix(c.sky, "#fff", 0.25)), 0),
            {
              z: 0.05,
              draw: () => {
                if (c.dark_) moonAt(1500, 430, 0.8)(c);
              },
            },
            lay(
              0.14,
              () =>
                sheet(
                  "cv-h" + c.k,
                  under("cvh", 610, 590, 0, 1000, 40),
                  mix(green(c), c.far, 0.45),
                  { amt: 0 },
                ),
              8,
            ),
            lay(
              0.3,
              () =>
                wide("cv-wall" + c.k, -220, 1240, (g, S) => {
                  const w = new Path2D();
                  w.rect(-250, -200, 2420, 1200);
                  w.addPath(hole);
                  g.fillStyle = mix(rock, c.paper, 0.1);
                  g.fill(w, "evenodd");
                  g.save();
                  g.clip(w, "evenodd");
                  const r = B.rng("cvw");
                  {
                    const G = g.createLinearGradient(-200, 0, 900, 0);
                    G.addColorStop(0, "rgba(0,0,0,.5)");
                    G.addColorStop(1, "rgba(0,0,0,0)");
                    g.fillStyle = G;
                    g.fillRect(-250, -200, 1200, 1200);
                  }
                  for (let i = 0; i < 26; i++) {
                    const x = -240 + r() * 2400,
                      y = r() * 800,
                      w = 180 + r() * 300;
                    soft(
                      g,
                      curve([
                        [x, y, 1],
                        [x + w * 0.5, y - 40],
                        [x + w, y + 30],
                        [x + w * 0.7, y + 130],
                        [x + w * 0.2, y + 110],
                      ]),
                      r() < 0.55 ? "rgba(0,0,0,.22)" : "rgba(255,235,200,.13)",
                      16,
                      S,
                    );
                    line(
                      g,
                      curve(
                        [
                          [x, y],
                          [x + w * 0.5, y - 40],
                          [x + w, y + 30],
                        ],
                        true,
                      ),
                      "rgba(0,0,0,.28)",
                      5,
                    );
                  }
                  g.lineWidth = 90;
                  g.strokeStyle = "rgba(0,0,0,.3)";
                  g.stroke(hole);
                  g.lineWidth = 34;
                  g.strokeStyle = rgb(mix("#FFE9BC", c.sky, 0.4), 0.62);
                  g.stroke(hole);
                  g.restore();
                }),
              30,
            ),
            lay(0.42, () => teeth("a", c, mix(rock, "#000", 0.22), 40, 15, 330, "a"), 18),
            lay(0.52, () => teeth("u", c, mix(rock, "#000", 0.3), 868, 12, 210, "u", 1), 18),
            lay(0.7, () => teeth("b", c, mix(rock, "#000", 0.5), -70, 9, 480, "b"), 26),
            lay(
              0.84,
              () =>
                sheet(
                  "cv-floor" + c.k,
                  under("cvf", 872, 862, 0, 1262, 18),
                  mix(mix(c.floor, rock, 0.55), "#000", 0.12),
                  { amt: 0, over: rockOver("cvfl", c, 880, 1240, 90, 1.2) },
                ),
              14,
            ),
          ];
        },
        lights: (t, c, time) => {
          B.layer(0.5, () => {
            const g = B.g,
              G = g.createLinearGradient(1520, 730, 1180, 1180);
            G.addColorStop(0, "rgba(210,225,240,.26)");
            G.addColorStop(1, "rgba(210,225,240,0)");
            g.fillStyle = G;
            g.fill(
              poly([
                [1250, 742],
                [1826, 742],
                [1700, 1262],
                [330, 1262],
              ]),
            );
            B.glow(1540, 460, 420, "#DCE8F2", 0.14);
          });
          if (time === "lamplight")
            B.layer(0.62, () => {
              B.put(
                prop(
                  "torch" + c.k,
                  [-40, -30, 80, 250],
                  [
                    [
                      mix(c.wood, "#000", 0.3),
                      (q, S) => {
                        form(
                          q,
                          S,
                          poly([
                            [-13, 0],
                            [13, 0],
                            [7, 200],
                            [-7, 200],
                          ]),
                          0.8,
                          [],
                        );
                        form(q, S, B.box(-22, -14, 44, 30, 2, 2), 0.7, []);
                      },
                    ],
                  ],
                ),
                430,
                520,
                { lift: 14 },
              );
              B.at(430, 512, () => flames(0, 0, 0.5, t, 2));
              const f = 1 + 0.08 * B.wob(Math.floor(t * 9), 3);
              B.glow(430, 450, 760 * f, "#FF9A3C", 0.5);
              B.glow(430, 450, 150, "#FFE1A0", 0.5);
            });
        },
      };
      // ---- a mountain: snow on far tops, we stand on a ledge
      const peaks = (key, c, col, pts, snow) => {
        const y0 = Math.min(...pts.map((p) => p[1]));
        return wide("mt-" + key + c.k, y0 - 40, 1100 - y0, (g, S, W, H) => {
          const a = poly([[-250, 1050], ...pts, [2170, 1050]]);
          inked(g, S, W, H, mix(col, "#0a0a14", 0.6), col, (q) => {
            form(q, S, a, 0.92, []);
            q.save();
            q.clip(a);
            for (let i = 1; i < pts.length - 1; i++) {
              const [x, y] = pts[i];
              if (y > pts[i - 1][1] || y > pts[i + 1][1]) continue;
              soft(
                q,
                poly([
                  [x, y],
                  [x + 40, y + 160],
                  [x - 10, y + 300],
                  [x + 60, 1050],
                  [pts[i + 1][0] + 40, 1050],
                  pts[i + 1],
                ]),
                tone(0.4),
                10,
                S,
              );
              for (let j = 0; j < 5; j++)
                strokeSoft(
                  q,
                  poly([
                    [x - 20 - j * 34, y + 130 + j * 70],
                    [x - 50 - j * 40, y + 260 + j * 80],
                  ]),
                  tone(0.55),
                  9,
                  6,
                  S,
                );
            }
            q.restore();
          });
          if (snow)
            for (let i = 1; i < pts.length - 1; i++) {
              const [x, y] = pts[i],
                l = pts[i - 1],
                r = pts[i + 1];
              if (y > l[1] || y > r[1]) continue;
              const k = snow * (1 - (y - y0) / 700),
                L1 = [lerp(x, l[0], k), lerp(y, l[1], k)],
                R1 = [lerp(x, r[0], k), lerp(y, r[1], k)],
                m = (u, d) => [lerp(L1[0], R1[0], u), lerp(L1[1], R1[1], u) + d];
              g.fillStyle = mix(c.paper, "#fff", 0.55);
              g.fill(
                poly([
                  [x, y - 4],
                  R1,
                  m(0.8, -46),
                  m(0.66, 26),
                  m(0.5, -40),
                  m(0.36, 34),
                  m(0.2, -34),
                  L1,
                ]),
              );
              g.fillStyle = rgb(mix(c.far, "#223", 0.3), 0.28);
              g.fill(poly([[x, y - 2], R1, m(0.8, -46), m(0.66, 26), m(0.56, -10)]));
            }
        });
      };
      const pine = (c, k) =>
        prop(
          "pine" + k + c.k,
          [-150, -520, 300, 540],
          [
            [
              mix(mix("#3E5C44", c.near, 0.35), c.far, k * 0.35),
              (q, S) => {
                form(q, S, B.box(-14, -60, 28, 66, 1), 0.5, []);
                for (let i = 0; i < 5; i++) {
                  const y = -46 - i * 88,
                    w = 134 - i * 22;
                  form(
                    q,
                    S,
                    B.snip(
                      [
                        [0, y - 150],
                        [w * 0.55, y - 50],
                        [w, y + 4],
                        [w * 0.5, y - 8],
                        [w * 0.2, y + 14],
                        [-w * 0.2, y - 4],
                        [-w * 0.6, y + 12],
                        [-w, y],
                        [-w * 0.5, y - 54],
                      ],
                      i + k,
                      3,
                    ),
                    0.9 - i * 0.02,
                    [
                      [
                        poly([
                          [10, y - 160],
                          [w + 10, y + 20],
                          [20, y + 20],
                        ]),
                        0.4,
                        14,
                      ],
                    ],
                  );
                }
              },
            ],
          ],
        );
      L.mountain = {
        dusk: 1,
        note: "high up: snowy tops behind each other, pines, a rocky ledge",
        floor: 905,
        layers: (c) => {
          const m1 = mix(c.far, c.sky, 0.45),
            m2 = mix(c.far, c.mid, 0.35),
            m3 = mix(c.mid, c.near, 0.35);
          return [
            lay(
              0,
              () => sky("mt", c, c.sky),
              0,
              (t) => {
                if (c.dark_) moonAt(430, 180, 1)(c);
                else sun(c, 430, 190, 92);
              },
            ),
            lay(
              0.06,
              () =>
                peaks(
                  "a",
                  c,
                  m1,
                  [
                    [-250, 560],
                    [60, 300],
                    [300, 470],
                    [620, 190],
                    [880, 420],
                    [1080, 330],
                    [1380, 90],
                    [1720, 420],
                    [1920, 300],
                    [2170, 500],
                  ],
                  0.42,
                ),
              8,
            ),
            {
              z: 0.1,
              draw: (t) => {
                const st = B.step(t);
                for (const [x, y, s] of [
                  [250, 330, 0.8],
                  [1120, 250, 0.6],
                  [1700, 200, 0.9],
                ])
                  B.put(
                    B.piece("mtcl" + c.k, -230, -80, 460, 160, (g) => {
                      g.fillStyle = rgb(mix(c.paper, "#fff", 0.4), 0.92);
                      g.fill(
                        curve([
                          [-210, 40, 1],
                          [-190, -6],
                          [-120, -20],
                          [-70, -58],
                          [10, -40],
                          [70, -60],
                          [130, -16],
                          [200, 0],
                          [212, 40, 1],
                        ]),
                      );
                    }),
                    x + st * 9,
                    y,
                    { s, lift: 10 },
                  );
              },
            },
            lay(
              0.18,
              () =>
                peaks(
                  "b",
                  c,
                  m2,
                  [
                    [-250, 520],
                    [-40, 420],
                    [240, 620],
                    [540, 470],
                    [820, 680],
                    [1160, 520],
                    [1480, 700],
                    [1800, 380],
                    [2170, 640],
                  ],
                  0.3,
                ),
              12,
            ),
            lay(
              0.32,
              () =>
                sheet("mt-hill" + c.k, under("mth", 700, 660, 0, 1100, 50), m3, {
                  amt: 0,
                  over: rockOver("mth", c, 680, 900, 50, 0.7),
                }),
              14,
              () => {
                for (const [x, y, s, k] of [
                  [80, 740, 0.5, 1],
                  [190, 752, 0.62, 1],
                  [330, 745, 0.44, 1],
                  [1490, 720, 0.5, 1],
                  [1610, 735, 0.66, 1],
                  [1760, 722, 0.52, 1],
                  [1880, 730, 0.7, 1],
                ])
                  B.put(pine(c, k), x, y, { s, lift: 10 });
              },
            ),
            {
              z: 0.62,
              draw: (t) => {
                for (const [x, y, s] of [
                  [40, 900, 1.15],
                  [1850, 896, 1.3],
                  [250, 890, 0.8],
                ])
                  B.put(pine(c, 0), x, y, {
                    s,
                    r: Math.sin(B.step(t) * 0.9 + x) * 0.008,
                    lift: 18,
                  });
              },
            },
            lay(
              0.84,
              () =>
                sheet(
                  "mt-floor" + c.k,
                  [
                    [-250, 880],
                    [180, 862],
                    [420, 846],
                    [760, 858],
                    [1100, 844],
                    [1460, 862],
                    [1800, 850],
                    [2170, 874],
                    [2170, 1262],
                    [-250, 1262],
                  ],
                  mix(mix(c.floor, c.far, 0.5), c.near, 0.22),
                  {
                    over: (g) => {
                      rockOver("mtf", c, 880, 1240, 80, 1)(g);
                      const r = B.rng("mtg");
                      for (let i = 0; i < 46; i++) {
                        const x = -240 + r() * 2400,
                          y = 880 + r() * 120;
                        for (const d of [-9, 0, 9])
                          line(
                            g,
                            poly([
                              [x, y],
                              [x + d, y - 24 - r() * 12],
                            ]),
                            rgb(green(c), 0.85),
                            5,
                          );
                      }
                    },
                  },
                ),
              18,
            ),
          ];
        },
      };
      // ---- a farm: a red barn, a fence, rows of something growing
      const barnOut = (c) =>
          prop(
            "barnout" + c.k,
            [-400, -640, 800, 660],
            [
              [
                mix("#9C3B2C", c.accent, 0.35),
                (q, S) => {
                  const a = B.snip(
                    [
                      [-300, 4],
                      [-300, -330],
                      [-230, -480],
                      [0, -590],
                      [230, -480],
                      [300, -330],
                      [300, 4],
                    ],
                    3,
                    3,
                  );
                  form(q, S, a, 0.86, [[B.rect(120, -620, 220, 640), 0.36, 40]]);
                  q.save();
                  q.clip(a);
                  for (let x = -290; x < 300; x += 44)
                    line(
                      q,
                      poly([
                        [x, -620],
                        [x, 10],
                      ]),
                      "rgba(0,0,0,.42)",
                      4,
                    );
                  q.restore();
                },
              ],
              [
                mix(c.wood, c.near, 0.5),
                (q, S) => {
                  form(
                    q,
                    S,
                    B.snip(
                      [
                        [-336, -314],
                        [-256, -500],
                        [0, -624],
                        [256, -500],
                        [336, -314],
                        [304, -304],
                        [228, -470],
                        [0, -578],
                        [-228, -470],
                        [-304, -304],
                      ],
                      5,
                      2,
                    ),
                    0.85,
                    [[B.rect(60, -640, 300, 360), 0.4, 20]],
                  );
                },
              ],
            ],
          ),
        barnDoor = (c) =>
          B.piece("barndr" + c.k, -160, -500, 320, 520, (g) => {
            const p = mix(c.paper, "#fff", 0.3);
            g.fillStyle = mix(c.dark, "#000", 0.2);
            g.fill(B.box(-116, -236, 232, 240, 2));
            g.fillStyle = p;
            for (const [x, y, w, h] of [
              [-128, -250, 256, 16],
              [-128, -250, 14, 254],
              [114, -250, 14, 254],
            ])
              g.fill(B.box(x, y, w, h, x + y, 1));
            line(
              g,
              poly([
                [-116, -236],
                [-20, 0],
              ]),
              p,
              10,
            );
            g.fillStyle = mix(c.dark, "#000", 0.2);
            g.fill(B.box(-44, -430, 88, 100, 4));
            g.strokeStyle = p;
            g.lineWidth = 11;
            g.stroke(B.rect(-44, -430, 88, 100));
            line(
              g,
              poly([
                [-44, -430],
                [44, -330],
              ]),
              p,
              8,
            );
            line(
              g,
              poly([
                [44, -430],
                [-44, -330],
              ]),
              p,
              8,
            );
          });
      const fence = (c, n = 9) =>
        prop(
          "fence" + n + c.k,
          [-n * 80 - 20, -200, n * 160 + 40, 220],
          [
            [
              mix(c.wood, c.paper, 0.35),
              (q, S) => {
                for (const y of [-138, -76])
                  form(q, S, B.box(-n * 80, y, n * 160, 24, y, 3), 0.9, [
                    [B.rect(-n * 80, y + 15, n * 160, 20), 0.4, 6],
                  ]);
                for (let i = 0; i <= n; i++)
                  form(
                    q,
                    S,
                    B.snip(
                      [
                        [-n * 80 + i * 160 - 16, 6],
                        [-n * 80 + i * 160 - 15, -170],
                        [-n * 80 + i * 160, -188],
                        [-n * 80 + i * 160 + 15, -168],
                        [-n * 80 + i * 160 + 16, 6],
                      ],
                      i,
                      2,
                    ),
                    0.95,
                    [[B.rect(-n * 80 + i * 160 + 4, -200, 20, 220), 0.4, 6]],
                  );
              },
            ],
          ],
        );
      const bale = (c, k) =>
        prop("bale" + k + c.k, k ? [-120, -230, 240, 250] : [-170, -190, 340, 210], [
          [
            mix("#D9AE55", c.floor, 0.25),
            (q, S) => {
              const a = k ? circ(0, -108, 108) : B.box(-150, -170, 300, 174, 2, 6);
              form(q, S, a, 0.92, [
                [
                  k
                    ? curve([
                        [20, -230],
                        [130, -230],
                        [130, 20],
                        [-40, 20],
                        [60, -60],
                      ])
                    : B.rect(-160, -50, 330, 70),
                  0.4,
                  26,
                ],
              ]);
              q.save();
              q.clip(a);
              const r = B.rng("bale" + k);
              for (let i = 0; i < 90; i++) {
                const x = -150 + r() * 300,
                  y = -210 + r() * 214;
                strokeSoft(
                  q,
                  poly([
                    [x, y],
                    [x + 26 + r() * 30, y + (r() - 0.5) * 18],
                  ]),
                  r() < 0.6 ? "rgba(0,0,0,.45)" : "rgba(255,255,255,.5)",
                  3,
                  1.4,
                  S,
                );
              }
              if (k)
                for (const z of [88, 62, 36, 12])
                  strokeSoft(q, circ(0, -108, z), "rgba(0,0,0,.45)", 6, 3, S);
              q.restore();
            },
          ],
          (g) => {
            if (!k)
              for (const x of [-70, 60])
                line(
                  g,
                  poly([
                    [x, -170],
                    [x + 3, 4],
                  ]),
                  "rgba(90,50,20,.8)",
                  6,
                );
          },
        ]);
      const crops = (key, c, y0, y1, vp) => (g) => {
        for (let i = -13; i < 14; i++) {
          const X = (y) => 960 + i * 118 * (1 + (y - y0) / vp);
          g.fillStyle = "rgba(60,30,14,.22)";
          g.fill(
            poly([
              [X(y0) - 16, y0],
              [X(y0) + 16, y0],
              [X(y1) + 60, y1],
              [X(y1) - 60, y1],
            ]),
          );
        }
      };
      L.farm = {
        dusk: 1,
        note: "fields in the open: a red barn, a fence, hay, rows of green",
        floor: 915,
        layers: (c) => {
          const hill = mix(mix("#7E9150", c.far, 0.5), c.sky, 0.2);
          return [
            lay(
              0,
              () => sky("fa", c, c.sky),
              0,
              () => {
                if (c.dark_) moonAt(520, 190, 1.05)(c);
                else sun(c, 520, 200, 98);
              },
            ),
            lay(
              0.12,
              () =>
                sheet(
                  "fa-h1" + c.k,
                  [
                    [-250, 560],
                    [200, 500],
                    [620, 560],
                    [1050, 490],
                    [1500, 550],
                    [2170, 500],
                    [2170, 1000],
                    [-250, 1000],
                  ],
                  hill,
                  { curve: 1 },
                ),
              8,
            ),
            lay(
              0.24,
              () =>
                sheet(
                  "fa-h2" + c.k,
                  [
                    [-250, 650],
                    [300, 600],
                    [900, 660],
                    [1500, 600],
                    [2170, 640],
                    [2170, 1000],
                    [-250, 1000],
                  ],
                  mix(mix("#B99A4A", c.floor, 0.4), hill, 0.3),
                  {
                    curve: 1,
                    over: (g) => {
                      for (let i = 0; i < 26; i++)
                        line(
                          g,
                          curve(
                            [
                              [-260, 660 + i * 11],
                              [300, 612 + i * 13],
                              [900, 670 + i * 12],
                              [1500, 612 + i * 13],
                              [2180, 650 + i * 11],
                            ],
                            true,
                          ),
                          "rgba(90,55,20,.16)",
                          3,
                        );
                    },
                  },
                ),
              10,
              () => {
                for (const [x, y, s] of [
                  [240, 640, 0.5],
                  [700, 664, 0.42],
                  [860, 668, 0.36],
                ])
                  B.put(bale(c, 1), x, y, { s, lift: 8 });
              },
            ),
            {
              z: 0.45,
              draw: () => {
                B.put(barnOut(c), 1480, 800, { s: 0.98, lift: 22 });
                B.put(barnDoor(c), 1480, 800, { s: 0.98, lift: 4 });
              },
            },
            lay(
              0.58,
              () =>
                sheet(
                  "fa-crop" + c.k,
                  under("facr", 772, 766, 0, 1200, 14),
                  mix(green(c), c.floor, 0.2),
                  {
                    amt: 0,
                    over: (g) => {
                      crops("a", c, 770, 1000, 260)(g);
                      const r = B.rng("facrop");
                      for (let j = 0; j < 4; j++)
                        for (let i = 0; i < 44; i++) {
                          const y = 786 + j * 26,
                            x = -240 + i * 56 + (j % 2) * 26;
                          for (const d of [-13, 0, 13])
                            line(
                              g,
                              curve(
                                [
                                  [x, y + 14],
                                  [x + d * 0.5, y - 6],
                                  [x + d, y - 18 - r() * 10],
                                ],
                                true,
                              ),
                              rgb(mix("#7FA050", c.near, j * 0.1), 0.95),
                              6,
                            );
                        }
                    },
                  },
                ),
              12,
            ),
            { z: 0.72, draw: () => B.put(fence(c, 16), 960, 892, { lift: 14 }) },
            lay(
              0.84,
              () =>
                sheet("fa-floor" + c.k, under("fafl", 872, 866, 0, 1262, 14), c.floor, {
                  amt: 0,
                  over: (g) => {
                    const r = B.rng("fafl");
                    for (let i = 0; i < 120; i++) {
                      g.fillStyle = `rgba(90,50,25,${0.07 + r() * 0.16})`;
                      g.fill(circ(-240 + r() * 2400, 890 + r() * 360, 4 + r() * 12, 2 + r() * 4));
                    }
                    for (let i = 0; i < 70; i++) {
                      const x = -240 + r() * 2400,
                        y = 882 + r() * 220;
                      for (const d of [-9, 0, 9])
                        line(
                          g,
                          poly([
                            [x, y],
                            [x + d, y - 22 - r() * 12],
                          ]),
                          rgb(green(c), 0.75),
                          5,
                        );
                    }
                  },
                }),
              14,
              () => B.put(bale(c, 0), 150, 960, { s: 1.05, lift: 18 }),
            ),
          ];
        },
        glow: (t, c, time) => {
          if (time === "day") return;
          B.late(() =>
            B.layer(0.45, () => {
              B.glow(1480, 700, 200, "#FFB050", 0.45);
            }),
          );
        },
      };
      // ---- inside a barn: planks, beams, hay, a lantern, the door open
      const lantern = (c) =>
        prop(
          "lant" + c.k,
          [-60, -170, 120, 180],
          [
            [
              mix(c.near, "#000", 0.2),
              (q, S) => {
                form(q, S, B.box(-40, -14, 80, 16, 1), 0.8, []);
                form(q, S, B.box(-34, -120, 68, 14, 2), 0.8, []);
                form(
                  q,
                  S,
                  curve([
                    [-24, -120, 1],
                    [-14, -144],
                    [14, -144],
                    [24, -120, 1],
                  ]),
                  0.8,
                  [],
                );
              },
            ],
            (g) => {
              line(
                g,
                curve(
                  [
                    [-20, -138],
                    [0, -168],
                    [20, -138],
                  ],
                  true,
                ),
                "#2a2018",
                5,
              );
              g.fillStyle = "#FFE2A0";
              g.fill(B.box(-28, -106, 56, 92, 2));
              g.fillStyle = "#F39A3A";
              g.fill(
                curve([
                  [-9, -20],
                  [-12, -44],
                  [0, -76, 1],
                  [12, -44],
                  [9, -20],
                ]),
              );
              line(
                g,
                poly([
                  [-30, -106],
                  [-30, -14],
                ]),
                "#2a2018",
                5,
              );
              line(
                g,
                poly([
                  [30, -106],
                  [30, -14],
                ]),
                "#2a2018",
                5,
              );
            },
          ],
        );
      L.barn = {
        dusk: 1,
        note: "inside a barn: planks and beams, hay, a lantern, the door open",
        floor: 925,
        lit: 1,
        layers: (c) => {
          const wood = mix(c.wood, c.near, 0.12);
          return [
            lay(0, () => sky("ba", c, mix(c.sky, "#fff", 0.18)), 0),
            { z: 0.05, draw: () => moonAt(1010, 330, 0.8)(c) },
            lay(
              0.14,
              () =>
                sheet(
                  "bn-h" + c.k,
                  under("bnh", 620, 600, 0, 1000, 22),
                  mix(green(c), c.far, 0.35),
                  { amt: 0 },
                ),
              8,
            ),
            lay(
              0.34,
              () =>
                wide("bn-wall" + c.k, -220, 1200, (g, S) => {
                  const w = new Path2D();
                  w.rect(-250, -200, 2420, 1130);
                  w.rect(790, 230, 420, 660);
                  g.fillStyle = mix(wood, "#000", 0.12);
                  g.fill(w, "evenodd");
                  g.save();
                  g.clip(w, "evenodd");
                  const r = B.rng("bnp");
                  for (let x = -250; x < 2170; x += 74) {
                    g.fillStyle =
                      r() < 0.5 ? `rgba(0,0,0,${r() * 0.16})` : `rgba(255,225,170,${r() * 0.13})`;
                    g.fillRect(x, -200, 74, 1130);
                    line(
                      g,
                      poly([
                        [x, -200],
                        [x + (r() - 0.5) * 5, 930],
                      ]),
                      "rgba(15,6,2,.6)",
                      5,
                    );
                    for (let i = 0; i < 5; i++) {
                      const y = -150 + r() * 1000,
                        X = x + 14 + r() * 40;
                      line(
                        g,
                        curve(
                          [
                            [X, y],
                            [X + 5, y + 60],
                            [X - 2, y + 130],
                          ],
                          true,
                        ),
                        "rgba(20,8,4,.25)",
                        3,
                      );
                    }
                  }
                  g.restore();
                  g.fillStyle = mix(wood, "#fff", 0.16);
                  g.fill(B.box(760, 200, 480, 34, 2));
                  g.fill(B.box(758, 200, 34, 690, 3));
                  g.fill(B.box(1208, 200, 34, 690, 4));
                }),
              28,
            ),
            {
              z: 0.5,
              draw: () => {
                B.put(
                  prop(
                    "badoor" + c.k,
                    [-200, -680, 400, 700],
                    [
                      [
                        mix(wood, "#fff", 0.08),
                        (q, S) => {
                          form(q, S, B.box(-170, -660, 340, 660, 2, 3), 0.85, [
                            [B.rect(90, -670, 100, 680), 0.35, 20],
                          ]);
                          for (let i = 1; i < 5; i++)
                            line(
                              q,
                              poly([
                                [-170 + i * 68, -660],
                                [-170 + i * 68, 0],
                              ]),
                              "rgba(0,0,0,.5)",
                              4,
                            );
                          for (const y of [-640, -340, -40])
                            form(q, S, B.box(-170, y - 14, 340, 34, y, 2), 0.97, [
                              [B.rect(-180, y + 10, 360, 14), 0.5, 5],
                            ]);
                        },
                      ],
                    ],
                  ),
                  1440,
                  890,
                  { lift: 18 },
                );
              },
            },
            lay(
              0.62,
              () =>
                wide("bn-beam" + c.k, -240, 1180, (g, S, W, H) =>
                  inked(g, S, W, H, mix(wood, "#080302", 0.7), mix(wood, "#000", 0.1), (q) => {
                    form(q, S, B.box(-250, 40, 2420, 62, 3, 3), 0.84, [
                      [B.rect(-250, 80, 2420, 30), 0.35, 10],
                    ]);
                    for (const x of [330, 1680]) {
                      form(q, S, B.box(x - 34, -230, 68, 1130, x, 3), 0.84, [
                        [B.rect(x + 8, -240, 40, 1150), 0.35, 10],
                      ]);
                      for (const s of [-1, 1])
                        form(
                          q,
                          S,
                          poly([
                            [x + s * 30, 330],
                            [x + s * 240, 100],
                            [x + s * 300, 100],
                            [x + s * 30, 400],
                          ]),
                          0.75,
                          [],
                        );
                    }
                  }),
                ),
              24,
            ),
            lay(
              0.84,
              () =>
                sheet(
                  "bn-floor" + c.k,
                  under("bnf", 880, 876, 0, 1262, 10),
                  mix(c.floor, wood, 0.35),
                  {
                    amt: 0,
                    over: (g) => {
                      const r = B.rng("bns");
                      for (let i = 0; i < 420; i++) {
                        const x = -240 + r() * 2400,
                          y = 886 + r() * 350,
                          a = r() * 3;
                        line(
                          g,
                          poly([
                            [x, y],
                            [x + Math.cos(a) * 44, y + Math.sin(a) * 12],
                          ]),
                          rgb(["#E3BC66", "#B98A3A", "#8A6428"][i % 3], 0.8),
                          4,
                        );
                      }
                    },
                  },
                ),
              14,
              () => {
                for (const [x, y, s, r] of [
                  [110, 930, 1.15, 0],
                  [300, 938, 1.05, 0],
                  [190, 752, 1.05, 0.02],
                  [1800, 934, 1.2, 0],
                ])
                  B.put(bale(c, 0), x, y, { s, r, lift: 18 });
                B.put(lantern(c), 1680, 300, { s: 1.1, lift: 12 });
              },
            ),
          ];
        },
        lights: (t, c) => {
          B.layer(0.84, () => {
            const f = 1 + 0.05 * B.wob(Math.floor(t * 8), 5);
            B.glow(1680, 250, 620 * f, "#FFB45A", 0.5);
            B.glow(1680, 240, 120, "#FFF0C0", 0.5);
          });
          B.layer(0.5, () => {
            const g = B.g,
              G = g.createLinearGradient(1000, 300, 900, 1050);
            G.addColorStop(0, "rgba(170,195,240,.24)");
            G.addColorStop(1, "rgba(170,195,240,0)");
            g.fillStyle = G;
            g.fill(
              poly([
                [790, 260],
                [1210, 260],
                [1340, 1050],
                [560, 1050],
              ]),
            );
          });
        },
      };
      // ---- a garden: a clipped hedge, an arch of flowers, a bench, beds in bloom
      const FL = (c) => [
        c.accent,
        "#F3E3C2",
        "#E8B23F",
        mix("#C96A7C", c.accent, 0.2),
        mix("#7C6BA8", c.far, 0.2),
      ];
      const blooms = (g, r, x, y, s, col) => {
        const st = mix("#4F6E43", "#1a2a18", 0.2);
        line(
          g,
          curve(
            [
              [x, y],
              [x + (r() - 0.5) * 12, y - 34 * s],
              [x + (r() - 0.5) * 20, y - 62 * s],
            ],
            true,
          ),
          st,
          4 * s,
        );
        const X = x + (r() - 0.5) * 8,
          Y = y - 64 * s;
        g.fillStyle = col;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU + r();
          g.fill(circ(X + Math.cos(a) * 11 * s, Y + Math.sin(a) * 10 * s, 9 * s));
        }
        g.fillStyle = "rgba(70,35,10,.75)";
        g.fill(circ(X, Y, 6 * s));
      };
      const bed = (c, k) =>
        B.piece("flbed" + k + c.k, -330, -150, 660, 190, (g) => {
          const r = B.rng("fb" + k),
            cs = FL(c);
          g.fillStyle = mix(c.wood, "#1a0c06", 0.4);
          g.fill(
            curve([
              [-310, 12],
              [-200, -20],
              [0, -28],
              [210, -18],
              [312, 12],
              [180, 32],
              [-180, 32],
            ]),
          );
          for (let i = 0; i < 60; i++) {
            const x = -290 + r() * 580,
              y = -6 + r() * 24;
            for (const d of [-14, 2, 15])
              line(
                g,
                curve(
                  [
                    [x, y],
                    [x + d * 0.4, y - 26],
                    [x + d, y - 42 - r() * 16],
                  ],
                  true,
                ),
                mix("#5F7D4C", "#223018", r() * 0.4),
                6,
              );
          }
          for (let i = 0; i < 36; i++)
            blooms(
              g,
              r,
              -286 + i * 16.4 + (r() - 0.5) * 10,
              4 + (i % 3) * 8,
              0.9 + r() * 0.7,
              cs[(i * 7 + k) % 5],
            );
        });
      const leafy = (g, a, col, r, box, n) => {
        g.fillStyle = col;
        g.fill(a);
        g.save();
        g.clip(a);
        for (let i = 0; i < n; i++) {
          g.fillStyle =
            r() < 0.5 ? rgb("#0c1a0c", 0.1 + r() * 0.16) : rgb("#F2F0B8", 0.06 + r() * 0.14);
          B.atg(g, box[0] + r() * box[2], box[1] + r() * box[3], r() * 3, () =>
            g.fill(
              curve([
                [-17, 0, 1],
                [0, -8],
                [17, 0, 1],
                [0, 8],
              ]),
            ),
          );
        }
        g.restore();
      };
      const bench = (c) =>
        prop(
          "bench" + c.k,
          [-240, -250, 480, 270],
          [
            [
              mix(c.paper, c.wood, 0.3),
              (q, S) => {
                for (const x of [-196, 170]) form(q, S, B.box(x, -118, 26, 122, x, 2), 0.75, []);
                for (const y of [-236, -190])
                  form(q, S, B.box(-210, y, 420, 30, y, 2), 0.94, [
                    [B.rect(-220, y + 20, 440, 14), 0.45, 5],
                  ]);
                for (const x of [-190, 166]) form(q, S, B.box(x, -240, 24, 130, x, 2), 0.85, []);
                form(q, S, B.box(-226, -132, 452, 28, 4, 2), 0.97, [
                  [B.rect(-230, -114, 460, 14), 0.45, 5],
                ]);
              },
            ],
          ],
        );
      L.garden = {
        dusk: 1,
        note: "a garden: a clipped hedge, an arch of flowers, a bench, flower beds",
        floor: 915,
        layers: (c) => {
          const gr = green(c);
          return [
            lay(
              0,
              () => sky("ga", c, c.sky),
              0,
              () => {
                if (c.dark_) moonAt(1500, 180, 1)(c);
                else sun(c, 1500, 190, 90);
              },
            ),
            lay(
              0.12,
              () =>
                wide("ga-tr" + c.k, 200, 900, (g) => {
                  const r = B.rng("gat");
                  for (let i = 0; i < 17; i++) {
                    const x = -220 + i * 150,
                      y = 450 + r() * 70,
                      w = 110 + r() * 60;
                    const p = [];
                    for (let j = 0; j < 13; j++) {
                      const a = (j / 13) * TAU,
                        q = 1 + (j % 2 ? 0.1 : -0.04);
                      p.push([x + Math.cos(a) * w * q, y + Math.sin(a) * w * 0.86 * q]);
                    }
                    g.fillStyle = mix(mix(gr, c.far, 0.45), c.sky, 0.1 + r() * 0.2);
                    g.fill(curve(p));
                  }
                  g.fillRect(-250, 520, 2420, 500);
                }),
              10,
            ),
            lay(
              0.3,
              () =>
                wide("ga-hedge" + c.k, 380, 760, (g) => {
                  const r = B.rng("gah"),
                    w = curve([
                      [-250, 520, 1],
                      [300, 512],
                      [690, 520, 1],
                      [690, 1100, 1],
                      [-250, 1100, 1],
                    ]),
                    v = curve([
                      [1230, 520, 1],
                      [1700, 510],
                      [2170, 520, 1],
                      [2170, 1100, 1],
                      [1230, 1100, 1],
                    ]);
                  for (const a of [w, v])
                    leafy(g, a, mix(gr, c.near, 0.22), r, [-250, 500, 2420, 420], 1500);
                  g.fillStyle = "rgba(255,250,200,.14)";
                  g.fill(B.rect(-250, 512, 940, 34));
                  g.fill(B.rect(1230, 512, 940, 34));
                }),
              22,
            ),
            {
              z: 0.42,
              draw: (t) => {
                B.put(
                  B.piece("arch" + c.k, -330, -660, 660, 680, (g) => {
                    const r = B.rng("garch"),
                      cs = FL(c),
                      a = new Path2D();
                    a.addPath(
                      curve([
                        [-290, 10, 1],
                        [-290, -330],
                        [-200, -540],
                        [0, -620],
                        [200, -540],
                        [290, -330],
                        [290, 10, 1],
                        [196, 10, 1],
                        [196, -320],
                        [130, -460],
                        [0, -520],
                        [-130, -460],
                        [-196, -320],
                        [-196, 10, 1],
                      ]),
                    );
                    leafy(g, a, mix(gr, "#2c4a2a", 0.25), r, [-300, -640, 600, 660], 420);
                    for (let i = 0; i < 64; i++) {
                      const u = r(),
                        s = r() < 0.5 ? -1 : 1,
                        y = u < 0.5 ? -u * 2 * 330 : 0,
                        an = ((u - 0.5) * 2 * Math.PI) / 2,
                        R = 245 + (r() - 0.5) * 80,
                        X = u < 0.5 ? s * R : s * Math.cos(an) * R,
                        Y = u < 0.5 ? y : -330 - Math.sin(an) * (R - 0) * 1.0;
                      g.fillStyle = cs[i % 5];
                      for (let j = 0; j < 5; j++) {
                        const b = (j / 5) * TAU;
                        g.fill(circ(X + Math.cos(b) * 9, Y + Math.sin(b) * 9, 8));
                      }
                      g.fillStyle = "rgba(80,40,10,.7)";
                      g.fill(circ(X, Y, 5));
                    }
                  }),
                  960,
                  880,
                  { s: 1.02, lift: 20 },
                );
              },
            },
            lay(
              0.6,
              () =>
                sheet(
                  "ga-lawn" + c.k,
                  under("gal", 812, 806, 0, 1262, 8),
                  mix(mix("#87A052", c.floor, 0.3), gr, 0.3),
                  {
                    amt: 0,
                    over: (g) => {
                      g.fillStyle = rgb(mix(c.floor, c.paper, 0.35), 0.95);
                      g.fill(
                        curve([
                          [900, 800, 1],
                          [1020, 800, 1],
                          [1120, 900],
                          [1420, 1262, 1],
                          [500, 1262, 1],
                          [800, 900],
                        ]),
                      );
                      const r = B.rng("galw");
                      for (let i = 0; i < 160; i++) {
                        const x = -240 + r() * 2400,
                          y = 826 + r() * 400;
                        if (Math.abs(x - 960) < 70 + (y - 800) * 0.85) continue;
                        for (const d of [-7, 0, 7])
                          line(
                            g,
                            poly([
                              [x, y],
                              [x + d, y - 18 - r() * 8],
                            ]),
                            rgb("#3E5C30", 0.5),
                            4,
                          );
                      }
                    },
                  },
                ),
              12,
              () => {
                B.put(bench(c), 370, 880, { s: 1.05, lift: 18 });
                B.put(bed(c, 0), 1560, 872, { s: 1, lift: 12 });
                B.put(bed(c, 1), 60, 930, { s: 1.05, lift: 14 });
                B.put(bed(c, 2), 1890, 940, { s: 1.15, lift: 14 });
              },
            ),
            {
              z: 0.84,
              draw: (t) => {
                const st = B.step(t);
                for (let i = 0; i < 3; i++) {
                  const x = 500 + i * 430 + Math.sin(st * 0.7 + i * 2) * 170,
                    y = 560 + Math.sin(st * 1.3 + i) * 90,
                    w = Math.abs(Math.sin(st * 9 + i));
                  B.at(x, y, () => {
                    const g = B.g;
                    g.fillStyle = [c.accent, "#F3E3C2", "#E8B23F"][i];
                    for (const s of [-1, 1])
                      g.fill(
                        curve([
                          [0, 0, 1],
                          [s * 24 * (0.3 + w), -22],
                          [s * 30 * (0.3 + w), -4],
                          [s * 14 * (0.3 + w), 14],
                        ]),
                      );
                    g.fillStyle = "#2a1c16";
                    g.fill(circ(0, -2, 3, 11));
                  });
                }
              },
            },
          ];
        },
      };
      // ---- a kitchen: a stove with a pot on, plates, pans, a window over the sink
      const stove = (c) =>
        prop(
          "stove" + c.k,
          [-250, -900, 500, 920],
          [
            [
              mix(c.near, "#1a1618", 0.3),
              (q, S) => {
                form(q, S, B.box(-60, -900, 70, 520, 1, 2), 0.7, [
                  [B.rect(-20, -900, 40, 520), 0.4, 12],
                ]);
                form(q, S, B.box(-210, -386, 420, 372, 2, 3), 0.82, [
                  [B.rect(100, -390, 130, 390), 0.35, 24],
                ]);
                form(q, S, B.box(-230, -404, 460, 30, 3, 2), 0.95, [
                  [B.rect(-230, -386, 460, 16), 0.4, 5],
                ]);
                for (const x of [-190, 160]) form(q, S, B.box(x, -20, 30, 24, x), 0.5, []);
                form(q, S, B.box(-168, -330, 150, 220, 5, 2), 0.95, [
                  [B.rect(-60, -330, 50, 230), 0.5, 14],
                ]);
                form(q, S, B.box(14, -330, 160, 110, 6, 2), 0.95, [
                  [B.rect(110, -330, 70, 120), 0.5, 14],
                ]);
                form(q, S, B.box(14, -200, 160, 90, 7, 2), 0.95, []);
              },
            ],
            [
              mix("#B4643A", c.accent, 0.3),
              (q, S) => {
                form(q, S, B.box(60, -500, 140, 100, 3, 6), 0.95, [
                  [B.rect(140, -510, 70, 120), 0.4, 14],
                ]);
                form(q, S, B.box(50, -512, 160, 16, 3, 2), 0.85, []);
                form(q, S, B.box(122, -528, 16, 18, 3, 1), 0.8, []);
              },
            ],
            (g) => {
              g.fillStyle = "#F08A2A";
              g.fill(B.box(-146, -304, 106, 60, 4));
              g.fillStyle = "#FFE19A";
              for (let i = 0; i < 4; i++)
                g.fill(
                  curve([
                    [-140 + i * 26, -246, 1],
                    [-130 + i * 26, -290, 1],
                    [-118 + i * 26, -246, 1],
                  ]),
                );
              for (const x of [-146, -110, -74])
                line(
                  g,
                  poly([
                    [x + 16, -306],
                    [x + 16, -242],
                  ]),
                  "#1a1012",
                  7,
                );
              g.fillStyle = "#D9B04E";
              g.fill(circ(-36, -200, 7));
              g.fill(circ(94, -300, 7));
              g.fill(circ(94, -176, 7));
            },
          ],
        );
      const plates = (c) =>
        prop(
          "plates" + c.k,
          [-290, -340, 580, 360],
          [
            [
              mix(c.wood, "#fff", 0.08),
              (q, S) => {
                for (const y of [-150, 0])
                  form(q, S, B.box(-270, y - 10, 540, 24, y + 3, 2), 0.9, [
                    [B.rect(-280, y + 4, 560, 14), 0.4, 5],
                  ]);
              },
            ],
            (g) => {
              const cs = [
                mix(c.paper, "#fff", 0.4),
                mix(c.accent, c.paper, 0.35),
                mix(c.far, "#fff", 0.35),
              ];
              for (let i = 0; i < 5; i++) {
                g.save();
                g.shadowColor = "rgba(20,8,4,.5)";
                g.shadowBlur = 10;
                g.fillStyle = cs[i % 3];
                g.fill(circ(-212 + i * 104, -212, 48));
                g.restore();
                g.strokeStyle = "rgba(80,50,40,.35)";
                g.lineWidth = 4;
                g.stroke(circ(-212 + i * 104, -212, 33));
              }
              for (let i = 0; i < 6; i++) {
                const x = -220 + i * 84;
                g.fillStyle = [mix(c.accent, c.wood, 0.3), cs[0], "#C99B4A"][i % 3];
                g.fill(B.box(x - 26, -76, 52, 66, i, 3));
                g.fillStyle = "rgba(30,12,6,.45)";
                g.fill(B.box(x - 28, -80, 56, 14, i, 2));
              }
            },
          ],
        );
      const pans = (c) =>
        prop(
          "pans" + c.k,
          [-250, -20, 500, 300],
          [
            [
              mix(c.near, "#222", 0.3),
              (q, S) => {
                form(q, S, B.box(-230, 0, 460, 12, 1), 0.7, []);
              },
            ],
            [
              mix("#B4643A", c.wood, 0.2),
              (q, S) => {
                [
                  [-160, 58],
                  [-20, 46],
                  [120, 62],
                ].forEach(([x, r]) => {
                  form(q, S, B.box(x - 7, 10, 14, 110, x, 1), 0.75, []);
                  form(q, S, circ(x, 112 + r, r), 0.92, [
                    [circ(x + r * 0.4, 112 + r * 1.3, r * 0.8), 0.4, 14],
                  ]);
                });
              },
            ],
          ],
        );
      const counter = (c) =>
        prop(
          "kcount" + c.k,
          [-420, -330, 840, 350],
          [
            [
              mix(mix(c.far, c.mid, 0.4), c.paper, 0.15),
              (q, S) => {
                form(q, S, B.box(-390, -282, 780, 286, 2, 2), 0.84, [
                  [B.rect(-400, -282, 800, 40), 0.3, 16],
                ]);
                for (let i = 0; i < 4; i++)
                  form(q, S, B.box(-370 + i * 190, -236, 170, 210, i, 2), 0.97, [
                    [B.rect(-370 + i * 190 + 120, -240, 60, 220), 0.55, 14],
                  ]);
              },
            ],
            [
              mix(c.wood, c.paper, 0.3),
              (q, S) =>
                form(q, S, B.box(-410, -314, 820, 36, 4, 2), 0.96, [
                  [B.rect(-410, -292, 820, 18), 0.45, 6],
                ]),
            ],
            (g) => {
              g.fillStyle = "#D9B04E";
              for (let i = 0; i < 4; i++) g.fill(circ(-220 + i * 190 - 14, -140, 8));
            },
          ],
        );
      L.kitchen = {
        dusk: 1,
        note: "a stove with a pot on, plates on shelves, hanging pans, a window",
        floor: 935,
        in: 1,
        lit: 1,
        layers: (c) => {
          const paper = mix(mix(c.sky, c.far, 0.25), c.paper, 0.45);
          return [
            ...outside(c),
            { z: 0.05, draw: () => moonAt(860, 200, 0.6)(c) },
            lay(
              0.36,
              () =>
                wallWith("kt-wall", c, [[600, 110, 380, 330]], paper, {
                  over: (g) => {
                    const r = B.rng("ktt");
                    for (let y = 0; y < 5; y++)
                      for (let x = 0; x < 25; x++) {
                        const X = -250 + x * 98,
                          Y = 470 + y * 82;
                        g.fillStyle = mix(
                          mix(c.paper, "#fff", 0.35),
                          c.far,
                          r() * 0.22 + ((x + y) % 2) * 0.12,
                        );
                        g.fill(B.box(X + 2, Y + 2, 94, 78, x + y, 1));
                      }
                    g.fillStyle = mix(c.wood, c.paper, 0.3);
                    g.fill(B.box(-250, 452, 2420, 20, 4));
                  },
                }),
              26,
              () => {
                for (const s of [-1, 1])
                  B.put(
                    curtain("kt" + c.k, 130, 260, mix(c.accent, c.paper, 0.15), s),
                    790 + s * 170,
                    86,
                    { lift: 14 },
                  );
              },
            ),
            {
              z: 0.55,
              draw: () => {
                B.put(plates(c), 250, 380, { lift: 14 });
                B.put(pans(c), 1240, 130, { lift: 12 });
                B.put(counter(c), 520, 892, { s: 1.08, lift: 18 });
                B.put(stove(c), 1580, 892, { s: 1.06, lift: 20 });
              },
            },
            { z: 0.56, draw: (t) => smoke(1712, 380, t, 0.3, mix(c.paper, "#fff", 0.3), 5) },
            lay(
              0.84,
              () =>
                sheet(
                  "kt-floor" + c.k,
                  [
                    [-250, 884],
                    [2170, 884],
                    [2170, 1262],
                    [-250, 1262],
                  ],
                  mix(c.floor, c.accent, 0.12),
                  {
                    over: (g) => {
                      for (let j = 0; j < 6; j++)
                        for (let i = -12; i < 13; i++) {
                          if ((i + j) % 2) continue;
                          const y0 = 886 + j * j * 9 + j * 26,
                            y1 = 886 + (j + 1) * (j + 1) * 9 + (j + 1) * 26,
                            X = (n, y) => 960 + n * 150 * (1 + (y - 886) / 420);
                          g.fillStyle = rgb(mix(c.paper, "#fff", 0.3), 0.34);
                          g.fill(
                            poly([
                              [X(i, y0), y0],
                              [X(i + 1, y0), y0],
                              [X(i + 1, y1), y1],
                              [X(i, y1), y1],
                            ]),
                          );
                        }
                    },
                  },
                ),
              14,
            ),
          ];
        },
        lights: (t, c) => {
          B.layer(0.55, () => {
            const f = 1 + 0.08 * B.wob(Math.floor(t * 9), 3);
            B.glow(1500, 600, 460 * f, "#FF9A3C", 0.5);
            B.glow(960, 60, 760, "#FFD38A", 0.34);
          });
        },
      };
      // ---- a grand hall: tall columns, arched windows, a chandelier, a floor that shines. Palaces, balls, kings
      const column = (c) =>
        prop(
          "colm" + c.k,
          [-130, -1000, 260, 1020],
          [
            [
              mix(c.paper, c.far, 0.14),
              (q, S) => {
                form(q, S, B.box(-70, -900, 140, 830, 2, 1), 0.92, []);
                q.save();
                q.clip(B.rect(-70, -900, 140, 830));
                for (let i = 0; i < 6; i++)
                  strokeSoft(
                    q,
                    poly([
                      [-58 + i * 24, -900],
                      [-58 + i * 24, -60],
                    ]),
                    tone(0.45),
                    9,
                    5,
                    S,
                  );
                soft(q, B.rect(24, -900, 60, 840), tone(0.4), 18, S);
                q.restore();
                for (const [y, w, h] of [
                  [-960, 104, 34],
                  [-930, 86, 34],
                  [-76, 86, 30],
                  [-48, 104, 52],
                ])
                  form(q, S, B.box(-w, y, w * 2, h, y, 2), 0.97, [
                    [B.rect(-w, y + h * 0.6, w * 2, h * 0.5), 0.5, 6],
                  ]);
              },
            ],
            (g) => {
              g.fillStyle = "#C99B4A";
              g.fill(B.box(-88, -902, 176, 10, 3));
              g.fill(B.box(-88, -80, 176, 9, 3));
            },
          ],
        );
      const chand = (c) =>
        prop(
          "chand" + c.k,
          [-300, -330, 600, 380],
          [
            [
              mix("#C99B4A", c.wood, 0.2),
              (q, S) => {
                form(q, S, B.box(-6, -330, 12, 200, 1, 1), 0.8, []);
                form(
                  q,
                  S,
                  curve([
                    [-18, -140, 1],
                    [18, -140, 1],
                    [34, -70],
                    [14, -10],
                    [0, 20],
                    [-14, -10],
                    [-34, -70],
                  ]),
                  0.9,
                  [[B.rect(8, -150, 40, 190), 0.4, 8]],
                );
                for (const w of [110, 190, 262])
                  for (const s of [-1, 1])
                    form(
                      q,
                      S,
                      B.tube(
                        [
                          [s * 14, -30],
                          [s * w * 0.55, 26],
                          [s * w, -36],
                        ],
                        [9, 9, 8],
                      ),
                      0.8,
                      [],
                    );
                for (const w of [110, 190, 262])
                  for (const s of [-1, 1])
                    form(
                      q,
                      S,
                      curve([
                        [s * w - 20, -40, 1],
                        [s * w + 20, -40, 1],
                        [s * w + 10, -26],
                        [s * w - 10, -26],
                      ]),
                      0.95,
                      [],
                    );
              },
            ],
            (g) => {
              for (const w of [110, 190, 262])
                for (const s of [-1, 1]) {
                  g.fillStyle = "#F6EFDD";
                  g.fill(B.box(s * w - 8, -86, 16, 48, 2, 1));
                  g.fillStyle = "#F39A3A";
                  g.fill(
                    curve([
                      [s * w - 8, -88],
                      [s * w, -122, 1],
                      [s * w + 8, -88],
                    ]),
                  );
                }
              g.fillStyle = "rgba(255,255,255,.75)";
              for (let i = -5; i < 6; i++)
                g.fill(
                  curve([
                    [i * 46, 4 - Math.abs(i) * 5, 1],
                    [i * 46 + 6, 20 - Math.abs(i) * 5],
                    [i * 46, 30 - Math.abs(i) * 5],
                    [i * 46 - 6, 20 - Math.abs(i) * 5],
                  ]),
                );
            },
          ],
        );
      L.palace = {
        dusk: 1,
        note: "a grand hall: tall columns, arched windows, a chandelier: palaces, balls, kings",
        floor: 925,
        in: 1,
        lit: 1,
        layers: (c) => {
          const wall = mix(mix(c.far, c.mid, 0.2), c.paper, 0.34),
            arch = (x, w, y, h) =>
              curve([
                [x - w, h, 1],
                [x - w, y + w, 1],
                [x - w * 0.7, y + w * 0.3],
                [x, y],
                [x + w * 0.7, y + w * 0.3],
                [x + w, y + w, 1],
                [x + w, h, 1],
              ]);
          return [
            ...outside(c),
            { z: 0.05, draw: () => moonAt(990, 280, 0.8)(c) },
            lay(
              0.34,
              () =>
                wide("pa-wall" + c.k, -220, 1180, (g) => {
                  const w = new Path2D();
                  w.rect(-250, -200, 2420, 1120);
                  for (const x of [260, 960, 1660]) w.addPath(arch(x, 130, 110, 760));
                  g.fillStyle = wall;
                  g.fill(w, "evenodd");
                  g.save();
                  g.clip(w, "evenodd");
                  const gold = mix("#C99B4A", wall, 0.25);
                  g.fillStyle = mix(wall, c.mid, 0.35);
                  g.fillRect(-250, 780, 2420, 140);
                  g.fillStyle = gold;
                  g.fill(B.box(-250, 770, 2420, 14, 2));
                  g.fill(B.box(-250, 20, 2420, 12, 3));
                  for (const x of [610, 1310]) {
                    g.strokeStyle = gold;
                    g.lineWidth = 8;
                    g.stroke(B.rect(x - 130, 120, 260, 600));
                    g.lineWidth = 3;
                    g.stroke(B.rect(x - 112, 138, 224, 564));
                  }
                  g.strokeStyle = mix(c.paper, "#fff", 0.35);
                  g.lineWidth = 44;
                  for (const x of [260, 960, 1660]) g.stroke(arch(x, 130, 110, 760));
                  g.restore();
                  g.fillStyle = mix(c.paper, "#fff", 0.35);
                  for (const x of [260, 960, 1660]) {
                    g.fill(B.box(x - 6, 116, 12, 644, x));
                    for (const y of [260, 430, 600]) g.fill(B.box(x - 128, y, 256, 11, y));
                  }
                }),
              26,
              () => {
                for (const x of [260, 960, 1660])
                  for (const s of [-1, 1])
                    B.put(
                      curtain("pa" + c.k, 150, 720, mix(c.accent, "#3a0a10", 0.12), s),
                      x + s * 156,
                      70,
                      { lift: 16 },
                    );
              },
            ),
            lay(0.6, 0, 0, () => {
              for (const x of [-60, 600, 1320, 1980]) B.put(column(c), x, 906, { lift: 26 });
            }),
            {
              z: 0.7,
              draw: (t) =>
                B.put(chand(c), 960, 190, { r: Math.sin(B.step(t) * 0.8) * 0.012, lift: 16 }),
            },
            lay(
              0.84,
              () =>
                sheet(
                  "pa-floor" + c.k,
                  [
                    [-250, 884],
                    [2170, 884],
                    [2170, 1262],
                    [-250, 1262],
                  ],
                  mix(c.paper, c.floor, 0.45),
                  {
                    over: (g) => {
                      for (let j = 0; j < 6; j++)
                        for (let i = -12; i < 13; i++) {
                          if ((i + j) % 2) continue;
                          const y0 = 886 + j * j * 10 + j * 24,
                            y1 = 886 + (j + 1) * (j + 1) * 10 + (j + 1) * 24,
                            X = (n, y) => 960 + n * 160 * (1 + (y - 886) / 380);
                          g.fillStyle = rgb(mix(c.near, c.accent, 0.3), 0.5);
                          g.fill(
                            poly([
                              [X(i, y0), y0],
                              [X(i + 1, y0), y0],
                              [X(i + 1, y1), y1],
                              [X(i, y1), y1],
                            ]),
                          );
                        }
                    },
                  },
                ),
              14,
            ),
          ];
        },
        lights: (t, c) => {
          B.layer(0.7, () => {
            const f = 1 + 0.03 * B.wob(Math.floor(t * 8), 3);
            B.glow(960, 110, 1050 * f, "#FFCB7A", 0.5);
            for (const w of [110, 190, 262])
              for (const s of [-1, 1]) B.glow(960 + s * w, 90, 60, "#FFF0C0", 0.5);
          });
        },
      };
      for (const k of [
        "cave",
        "castle",
        "mountain",
        "hill",
        "rocks",
        "farm",
        "field",
        "countryside",
        "land",
        "kitchen",
      ])
        delete B.alias.place[k];
      Object.assign(B.alias.place, {
        cavern: "cave",
        den: "cave",
        lair: "cave",
        tunnel: "cave",
        mine: "cave",
        underground: "cave",
        mountains: "mountain",
        hill: "mountain",
        hills: "mountain",
        hilltop: "mountain",
        peak: "mountain",
        summit: "mountain",
        valley: "mountain",
        rocks: "mountain",
        snow: "mountain",
        field: "farm",
        fields: "farm",
        meadow: "farm",
        countryside: "farm",
        farmyard: "farm",
        farmland: "farm",
        ranch: "farm",
        land: "farm",
        plantation: "farm",
        stable: "barn",
        stables: "barn",
        shed: "barn",
        hayloft: "barn",
        sty: "barn",
        park: "garden",
        orchard: "garden",
        backyard: "garden",
        yard: "garden",
        lawn: "garden",
        cook_room: "kitchen",
        diner: "kitchen",
        bakery: "kitchen",
        castle: "palace",
        ballroom: "palace",
        ball: "palace",
        throne_room: "palace",
        mansion: "palace",
        grand_hall: "palace",
        great_hall: "palace",
        kingdom: "palace",
        manor: "palace",
        stadium: "square",
        arena: "square",
        track: "road",
        junkyard: "road",
        scrapyard: "road",
        desert: "road",
      });
    })(typeof window !== "undefined" ? window : globalThis);
    // ================= more sets: a city, a desert, a church, a shop, the deck of a ship, space
    (function (root) {
      const B = root.B,
        L = B.PLACES,
        TAU = Math.PI * 2,
        { cl, lerp, soft, strokeSoft, line, curve, circ, tone, mix, rgb, poly, form, inked, prop } =
          B,
        sheet = B.setSheet,
        wide = B.setWide,
        { lay, sky, wallWith, moonAt, boards, outside } = B._sets,
        dyn = (c) => (c.dark_ ? 1 : 0);
      const disc = (c, x, y, r, col) =>
        B.put(
          B.piece("disc" + r + (col || "") + c.k, -r - 20, -r - 20, r * 2 + 40, r * 2 + 40, (g) => {
            g.fillStyle = col || mix("#F6D27A", c.paper, 0.25);
            g.fill(circ(0, 0, r));
          }),
          x,
          y,
          { lift: 8 },
        );
      // ---- a city: towers behind towers. At night the windows are on
      const towers = (key, c, col, y1, n, h0, h1, seed, win) =>
        wide("ct-" + key + c.k + dyn(c), y1 - h1 - 80, h1 + 420, (g, S) => {
          const r = B.rng("ct" + seed);
          let x = -250;
          while (x < 2170) {
            const w = (2400 / n) * (0.6 + r() * 0.7),
              h = lerp(h0, h1, r()),
              y = y1 - h,
              k = r(),
              cc = mix(col, r() < 0.5 ? "#000" : c.paper, r() * 0.16);
            g.save();
            g.shadowColor = "rgba(10,6,6,.4)";
            g.shadowBlur = 16;
            g.shadowOffsetX = 6;
            g.fillStyle = cc;
            g.fill(
              k < 0.25
                ? poly([
                    [x, y1 + 330],
                    [x, y],
                    [x + w * 0.5, y - 60],
                    [x + w, y],
                    [x + w, y1 + 330],
                  ])
                : k < 0.5
                  ? poly([
                      [x, y1 + 330],
                      [x, y + 50],
                      [x + w * 0.2, y + 50],
                      [x + w * 0.2, y],
                      [x + w * 0.8, y],
                      [x + w * 0.8, y + 50],
                      [x + w, y + 50],
                      [x + w, y1 + 330],
                    ])
                  : B.snip(
                      [
                        [x, y1 + 330],
                        [x, y],
                        [x + w, y],
                        [x + w, y1 + 330],
                      ],
                      k * 90,
                      3,
                    ),
            );
            g.restore();
            g.fillStyle = "rgba(0,0,0,.14)";
            g.fillRect(x + w * 0.74, y + 52, w * 0.26, h + 300);
            if (k > 0.8)
              line(
                g,
                poly([
                  [x + w * 0.5, y],
                  [x + w * 0.5, y - 70],
                ]),
                cc,
                6,
              );
            const a = win * (0.8 + r() * 0.4),
              b = a * 1.35,
              lit = dyn(c) ? 0.55 : 0.12;
            for (let X = x + a * 0.8; X < x + w - a * 1.1; X += a * 1.7)
              for (let Y = y + 66; Y < y1 + 40; Y += b * 1.6) {
                g.fillStyle =
                  r() < lit
                    ? dyn(c)
                      ? "#FFD98A"
                      : mix(c.paper, "#fff", 0.3)
                    : mix(cc, "#0b1018", 0.38);
                g.fillRect(X, Y, a, b);
              }
            x += w + (r() < 0.3 ? 14 : 2);
          }
        });
      const lampPost = (c) =>
        prop(
          "ctlamp" + c.k,
          [-110, -700, 220, 720],
          [
            [
              mix(c.near, "#111", 0.4),
              (q, S) => {
                form(q, S, B.box(-9, -620, 18, 624, 2, 1), 0.75, []);
                form(q, S, B.box(-24, -30, 48, 34, 2, 2), 0.75, []);
                form(
                  q,
                  S,
                  B.tube(
                    [
                      [0, -600],
                      [10, -660],
                      [70, -668],
                    ],
                    [12, 12, 12],
                  ),
                  0.75,
                  [],
                );
                form(
                  q,
                  S,
                  poly([
                    [40, -672],
                    [100, -672],
                    [110, -640],
                    [30, -640],
                  ]),
                  0.85,
                  [],
                );
              },
            ],
          ],
        );
      L.city = {
        dusk: 1,
        note: "a modern city: towers behind towers, a pavement, street lamps. At night the windows are on",
        floor: 925,
        layers: (c) => {
          const far = mix(c.far, c.sky, 0.5);
          return [
            lay(
              0,
              () => sky("ci", c, c.sky),
              0,
              () => {
                if (c.dark_) moonAt(1380, 170, 0.9)(c);
                else disc(c, 1380, 180, 84);
              },
            ),
            lay(0.1, () => towers("a", c, far, 760, 20, 200, 520, "a", 11), 8),
            lay(0.22, () => towers("b", c, mix(c.far, c.mid, 0.5), 800, 13, 240, 620, "b", 17), 12),
            lay(
              0.4,
              () =>
                towers(
                  "c",
                  c,
                  mix(mix(c.mid, c.accent, 0.22), c.near, 0.28),
                  860,
                  8,
                  240,
                  560,
                  "c",
                  28,
                ),
              18,
            ),
            lay(
              0.62,
              () =>
                sheet(
                  "ci-road" + c.k,
                  [
                    [-250, 836],
                    [2170, 832],
                    [2170, 1262],
                    [-250, 1262],
                  ],
                  mix(c.near, c.far, 0.3),
                  {
                    over: (g) => {
                      g.fillStyle = rgb(c.paper, 0.7);
                      for (let x = -240; x < 2170; x += 190)
                        g.fill(
                          poly([
                            [x, 858],
                            [x + 100, 858],
                            [x + 108, 868],
                            [x + 6, 868],
                          ]),
                        );
                    },
                  },
                ),
              14,
              () => {
                for (const x of [170, 1150, 1840])
                  B.put(lampPost(c), x, 905, { s: 0.98, lift: 16 });
              },
            ),
            lay(
              0.84,
              () =>
                sheet(
                  "ci-pave" + c.k,
                  [
                    [-250, 888],
                    [2170, 884],
                    [2170, 1262],
                    [-250, 1262],
                  ],
                  mix(c.floor, c.far, 0.5),
                  {
                    over: (g) => {
                      g.fillStyle = "rgba(255,255,255,.22)";
                      g.fillRect(-250, 886, 2420, 12);
                      for (let i = -12; i < 13; i++)
                        line(
                          g,
                          poly([
                            [960 + i * 150, 898],
                            [960 + i * 250, 1262],
                          ]),
                          "rgba(30,20,20,.25)",
                          4,
                        );
                      for (const y of [960, 1060, 1190])
                        line(
                          g,
                          poly([
                            [-250, y],
                            [2170, y],
                          ]),
                          "rgba(30,20,20,.25)",
                          4,
                        );
                    },
                  },
                ),
              16,
            ),
          ];
        },
        glow: (t, c, time) => {
          if (time === "day") return;
          B.late(() =>
            B.layer(0.62, () => {
              for (const x of [170, 1150, 1840]) {
                B.glow(x + 68, 262, 60, "#FFF0C0", 0.7);
                B.glow(x + 68, 420, 330, "#FFC56A", 0.32);
              }
            }),
          );
        },
      };
      // ---- a desert: dunes, a hard sun, a few dry plants
      L.desert = {
        dusk: 1,
        note: "nothing but dunes and sky, a few dry plants: heat, thirst, being lost",
        floor: 905,
        layers: (c) => {
          const sand = mix("#D9A860", c.floor, 0.45),
            dune = (k, z, pts, col, sh) =>
              lay(
                z,
                () =>
                  wide("ds-" + k + c.k, 380, 900, (g, S) => {
                    const a = curve([[-250, 1280, 1], ...pts, [2170, 1280, 1]]);
                    g.fillStyle = col;
                    g.fill(a);
                    g.save();
                    g.clip(a);
                    for (let i = 1; i < pts.length - 1; i++) {
                      const [x, y] = pts[i],
                        q = pts[i + 1];
                      if (y > q[1]) continue;
                      soft(
                        g,
                        curve([
                          [x, y, 1],
                          [x + 130, y + 60],
                          [x + 40, y + 190],
                          [x + 170, y + 380, 1],
                          [q[0], q[1] + 120],
                          [q[0], q[1], 1],
                        ]),
                        `rgba(80,30,10,${sh})`,
                        10,
                        S,
                      );
                    }
                    for (let i = 0; i < 26; i++)
                      line(
                        g,
                        curve(
                          pts.map((p) => [p[0], p[1] + 26 + i * 22 + Math.sin(p[0] + i) * 6]),
                          true,
                        ),
                        "rgba(90,40,10,.09)",
                        4,
                      );
                    g.restore();
                  }),
                14,
              );
          return [
            lay(
              0,
              () => sky("ds", c, mix(c.sky, "#F3D9A0", 0.3)),
              0,
              () => {
                if (c.dark_) moonAt(700, 200, 1.1)(c);
                else disc(c, 700, 210, 120, mix("#F6D27A", c.accent, 0.18));
              },
            ),
            dune(
              "a",
              0.14,
              [
                [-250, 620, 1],
                [150, 540],
                [520, 640],
                [980, 520],
                [1420, 630],
                [1850, 540],
                [2170, 610, 1],
              ],
              mix(sand, c.sky, 0.35),
              0.16,
            ),
            dune(
              "b",
              0.3,
              [
                [-250, 700, 1],
                [260, 730],
                [700, 640],
                [1180, 740],
                [1640, 640],
                [2170, 730, 1],
              ],
              mix(sand, c.accent, 0.1),
              0.2,
            ),
            dune(
              "c",
              0.5,
              [
                [-250, 760, 1],
                [200, 740],
                [560, 800],
                [1100, 800],
                [1560, 760],
                [2170, 800, 1],
              ],
              mix(sand, c.wood, 0.12),
              0.2,
            ),
            {
              z: 0.62,
              draw: () => {
                for (const [x, y, s] of [
                  [230, 850, 0.9],
                  [1730, 846, 1.2],
                  [1500, 838, 0.5],
                ])
                  B.put(
                    prop(
                      "cact" + c.k,
                      [-140, -420, 280, 440],
                      [
                        [
                          mix("#5F7D4C", c.mid, 0.25),
                          (q, S) => {
                            for (const p of [
                              B.tube(
                                [
                                  [0, 8],
                                  [0, -200],
                                  [0, -372],
                                ],
                                [62, 66, 50],
                              ),
                              B.tube(
                                [
                                  [-10, -120],
                                  [-92, -130],
                                  [-94, -240],
                                ],
                                [38, 40, 32],
                              ),
                              B.tube(
                                [
                                  [10, -180],
                                  [88, -190],
                                  [90, -300],
                                ],
                                [36, 38, 30],
                              ),
                            ]) {
                              form(q, S, p, 0.9, [[B.rect(8, -400, 20, 420), 0.5, 8]]);
                            }
                            for (let i = -1; i < 2; i++)
                              line(
                                q,
                                poly([
                                  [i * 15, -360],
                                  [i * 15, 0],
                                ]),
                                "rgba(0,0,0,.4)",
                                3,
                              );
                          },
                        ],
                      ],
                    ),
                    x,
                    y,
                    { s, lift: 14 },
                  );
              },
            },
            lay(
              0.84,
              () =>
                sheet(
                  "ds-floor" + c.k,
                  [
                    [-250, 880],
                    [300, 856],
                    [900, 872],
                    [1500, 852],
                    [2170, 876],
                    [2170, 1262],
                    [-250, 1262],
                  ],
                  sand,
                  {
                    curve: 1,
                    over: (g) => {
                      for (let i = 0; i < 16; i++)
                        line(
                          g,
                          curve(
                            [
                              [-250, 900 + i * 24],
                              [300, 880 + i * 26],
                              [900, 896 + i * 24],
                              [1500, 876 + i * 26],
                              [2170, 900 + i * 24],
                            ],
                            true,
                          ),
                          "rgba(110,50,15,.14)",
                          5,
                        );
                    },
                  },
                ),
              14,
            ),
          ];
        },
      };
      // ---- a church: a tall coloured window, pillars, benches, candles
      const glass = (c) => (g, x, y, w, h) => {
        const a = curve([
            [x - w, y + h, 1],
            [x - w, y + w, 1],
            [x - w * 0.6, y + w * 0.3],
            [x, y - 20, 1],
            [x + w * 0.6, y + w * 0.3],
            [x + w, y + w, 1],
            [x + w, y + h, 1],
          ]),
          r = B.rng("gl" + x),
          cs = [c.accent, "#E8B23F", "#3E7C86", "#6A4B86", "#4F8A5A", "#F3E3C2", "#B8402E"];
        g.save();
        g.clip(a);
        g.fillStyle = "#E8B23F";
        g.fillRect(x - w, y - 30, w * 2, h + 40);
        for (let i = 0; i < 12; i++)
          for (let j = 0; j < 4; j++) {
            const X = x - w + (j * w) / 2,
              Y = y - 30 + (i * (h + 40)) / 12;
            g.fillStyle = cs[(i * 3 + j * 5 + ((r() * 3) | 0)) % 7];
            g.fill(
              poly([
                [X, Y],
                [X + w / 2, Y],
                [X, Y + (h + 40) / 12],
              ]),
            );
            g.fillStyle = cs[(i * 2 + j * 3 + 2) % 7];
            g.fill(
              poly([
                [X + w / 2, Y],
                [X + w / 2, Y + (h + 40) / 12],
                [X, Y + (h + 40) / 12],
              ]),
            );
            line(
              g,
              poly([
                [X + w / 2, Y],
                [X, Y + (h + 40) / 12],
              ]),
              "#1B1418",
              5,
            );
            line(g, B.rect(X, Y, w / 2, (h + 40) / 12), "#1B1418", 5);
          }
        g.fillStyle = "#F6E7B0";
        g.fill(circ(x, y + w * 1.1, w * 0.5));
        line(g, circ(x, y + w * 1.1, w * 0.5), "#1B1418", 7);
        line(g, circ(x, y + w * 1.1, w * 0.24), "#1B1418", 5);
        g.restore();
        g.strokeStyle = mix(c.paper, c.far, 0.4);
        g.lineWidth = 26;
        g.stroke(a);
      };
      const pew = (c) =>
        prop(
          "pew" + c.k,
          [-420, -260, 840, 290],
          [
            [
              mix(c.wood, "#000", 0.08),
              (q, S) => {
                form(q, S, B.box(-380, -196, 760, 96, 3, 2), 0.82, [
                  [B.rect(-390, -130, 780, 40), 0.4, 12],
                ]);
                form(q, S, B.box(-392, -214, 784, 24, 4, 2), 0.97, []);
                form(q, S, B.box(-380, -92, 760, 70, 5, 2), 0.7, []);
                for (const x of [-410, 372])
                  form(
                    q,
                    S,
                    curve([
                      [x, 10, 1],
                      [x, -200],
                      [x + 4, -236],
                      [x + 34, -236],
                      [x + 38, -200],
                      [x + 38, 10, 1],
                    ]),
                    0.88,
                    [[B.rect(x + 22, -240, 20, 260), 0.4, 6]],
                  );
              },
            ],
          ],
        );
      const candleRow = (c, t, y) => {
        for (const x of [700, 1220]) {
          B.put(
            prop(
              "cstand" + c.k,
              [-60, -330, 120, 350],
              [
                [
                  "#C99B4A",
                  (q, S) => {
                    form(q, S, B.box(-7, -240, 14, 236, 1, 1), 0.8, []);
                    form(
                      q,
                      S,
                      curve([
                        [-46, 6, 1],
                        [-30, -16],
                        [30, -16],
                        [46, 6, 1],
                      ]),
                      0.8,
                      [],
                    );
                    form(q, S, B.box(-26, -250, 52, 12, 2), 0.9, []);
                  },
                ],
              ],
              (g) => {
                g.fillStyle = "#F6EFDD";
                g.fill(B.box(-12, -316, 24, 68, 2, 1));
              },
            ),
            x,
            y,
            { lift: 10 },
          );
          B.at(x, y - 316, () => {
            const g = B.g,
              w = B.wob(Math.floor(t * 8), x) * 3;
            g.fillStyle = "#F39A3A";
            g.fill(
              curve([
                [-9, 0],
                [-9, -18],
                [w, -44, 1],
                [9, -18],
                [9, 0],
              ]),
            );
          });
        }
      };
      L.church = {
        note: "a church: a tall coloured window, arches, benches in front, candles",
        floor: 1000,
        lit: 1,
        layers: (c) => {
          const st = mix(mix(c.paper, c.far, 0.35), c.mid, 0.12);
          return [
            lay(
              0.3,
              () =>
                wide("chu" + c.k, -220, 1240, (g, S) => {
                  g.fillStyle = st;
                  g.fillRect(-250, -200, 2420, 1200);
                  const r = B.rng("chs");
                  for (let y = 0; y < 13; y++)
                    for (let x = 0; x < 15; x++) {
                      g.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,245,220"},${r() * 0.08})`;
                      g.fill(
                        B.box(-250 + x * 170 - (y % 2) * 80, -200 + y * 92, 166, 88, x + y, 1),
                      );
                    }
                  for (const x of [330, 1590]) {
                    const a = curve([
                      [x - 190, 1000, 1],
                      [x - 190, 330, 1],
                      [x - 120, 170],
                      [x, 90, 1],
                      [x + 120, 170],
                      [x + 190, 330, 1],
                      [x + 190, 1000, 1],
                    ]);
                    g.fillStyle = mix(st, "#000", 0.45);
                    g.fill(a);
                    soft(g, B.rect(x - 200, 700, 400, 400), "rgba(0,0,0,.4)", 50, S);
                    g.strokeStyle = mix(st, "#fff", 0.22);
                    g.lineWidth = 30;
                    g.stroke(a);
                  }
                  glass(c)(g, 960, 60, 170, 560);
                }),
              0,
            ),
            lay(0.5, 0, 0, () => {
              for (const x of [640, 1280])
                B.put(
                  prop(
                    "chcol" + c.k,
                    [-110, -1100, 220, 1120],
                    [
                      [
                        mix(st, "#fff", 0.12),
                        (q, S) => {
                          for (const [x, w] of [
                            [-34, 34],
                            [0, 40],
                            [34, 34],
                          ])
                            form(q, S, B.box(x - w / 2, -1100, w, 1060, x, 1), 0.92, [
                              [B.rect(x + 2, -1100, w * 0.4, 1080), 0.45, 7],
                            ]);
                          form(q, S, B.box(-82, -70, 164, 74, 2, 2), 0.9, [
                            [B.rect(-90, -30, 180, 40), 0.45, 8],
                          ]);
                        },
                      ],
                    ],
                  ),
                  x,
                  890,
                  { lift: 22 },
                );
            }),
            lay(
              0.62,
              () =>
                sheet(
                  "ch-floor" + c.k,
                  [
                    [-250, 868],
                    [2170, 868],
                    [2170, 1262],
                    [-250, 1262],
                  ],
                  mix(c.floor, st, 0.5),
                  {
                    over: (g) => {
                      g.fillStyle = mix(c.accent, "#3a0a10", 0.15);
                      g.fill(
                        poly([
                          [860, 868],
                          [1060, 868],
                          [1330, 1262],
                          [590, 1262],
                        ]),
                      );
                    },
                  },
                ),
              12,
            ),
            {
              z: 0.8,
              draw: (t) => {
                B.put(
                  prop(
                    "altar" + c.k,
                    [-240, -190, 480, 210],
                    [
                      [
                        mix(c.wood, c.paper, 0.15),
                        (q, S) => form(q, S, B.box(-210, -150, 420, 154, 2, 2), 0.8, []),
                      ],
                      [
                        mix(c.paper, "#fff", 0.4),
                        (q, S) =>
                          form(
                            q,
                            S,
                            poly([
                              [-224, -172],
                              [224, -172],
                              [224, -110],
                              [-224, -110],
                            ]),
                            0.96,
                            [[B.rect(-230, -140, 460, 40), 0.6, 10]],
                          ),
                      ],
                    ],
                  ),
                  960,
                  890,
                  { lift: 14 },
                );
                candleRow(c, t, 900);
              },
            },
          ];
        },
        front: (t, c) => {
          if (B.nowShot === "crowd") return;
          for (const x of [330, 1590]) B.put(pew(c), x, 1080, { s: 1.15, lift: 24 });
        },
        lights: (t, c, time) => {
          B.layer(0.3, () => {
            const g = B.g;
            for (const [x, w, col] of [
              [880, 130, "#C8503A"],
              [960, 130, "#E8B23F"],
              [1040, 130, "#4F8FA0"],
            ]) {
              const G = g.createLinearGradient(x, 300, x - 160, 1060);
              G.addColorStop(0, B.mix(col, "#fff", 0.3));
              G.addColorStop(1, "rgba(0,0,0,0)");
              g.globalAlpha = 0.16;
              g.fillStyle = G;
              g.fill(
                poly([
                  [x - w / 2, 300],
                  [x + w / 2, 300],
                  [x + 40, 1080],
                  [x - 340, 1080],
                ]),
              );
              g.globalAlpha = 1;
            }
          });
          B.layer(0.8, () => {
            for (const x of [700, 1220]) {
              B.glow(x, 560, 420, "#FFB45A", 0.42);
              B.glow(x, 560, 60, "#FFF0C0", 0.6);
            }
          });
        },
      };
      // ---- a shop: shelves full of things, a counter, a bell of light
      const stock = (c, seed) => (g, x, y, w) => {
        const r = B.rng("stk" + seed),
          cs = [
            c.accent,
            "#E8B23F",
            "#3E7C86",
            "#F3E3C2",
            "#7A8F4E",
            "#8A4A3A",
            mix(c.far, "#fff", 0.3),
          ];
        let X = x;
        while (X < x + w - 50) {
          const k = (r() * 4) | 0,
            bw = 40 + r() * 34,
            bh = 56 + r() * 56,
            col = cs[(r() * 7) | 0];
          g.save();
          g.shadowColor = "rgba(15,6,2,.5)";
          g.shadowBlur = 8;
          g.shadowOffsetX = 3;
          g.fillStyle = col;
          if (k === 0) {
            g.fill(
              curve([
                [X, y, 1],
                [X, y - bh * 0.6],
                [X + bw * 0.3, y - bh * 0.8],
                [X + bw * 0.34, y - bh, 1],
                [X + bw * 0.66, y - bh, 1],
                [X + bw * 0.7, y - bh * 0.8],
                [X + bw, y - bh * 0.6],
                [X + bw, y, 1],
              ]),
            );
          } else if (k === 1) g.fill(B.box(X, y - bh * 0.8, bw * 1.15, bh * 0.8, X, 2));
          else if (k === 2) {
            g.fill(B.box(X, y - bh, bw, bh, X, 3));
          } else {
            g.fill(circ(X + bw * 0.5, y - bw * 0.5, bw * 0.5));
          }
          g.restore();
          g.fillStyle = "rgba(255,248,225,.75)";
          if (k !== 3) g.fill(B.box(X + bw * 0.16, y - bh * 0.5, bw * 0.68, bh * 0.24, X, 1));
          g.fillStyle = "rgba(0,0,0,.18)";
          g.fillRect(X + bw * 0.74, y - bh * 0.55, bw * 0.22, bh * 0.55);
          X += bw * (k === 1 ? 1.15 : 1) + 7 + r() * 8;
        }
      };
      L.shop = {
        note: "shelves full of goods, a wooden counter with scales: shops, markets, selling, money",
        floor: 1000,
        layers: (c) => {
          const wall = mix(c.mid, c.near, 0.2);
          return [
            lay(
              0.3,
              () =>
                wide("sh-wall" + c.k, -220, 1240, (g) => {
                  g.fillStyle = mix(wall, "#000", 0.15);
                  g.fillRect(-250, -200, 2420, 1200);
                  for (let j = 0; j < 5; j++)
                    for (let i = 0; i < 4; i++) {
                      const x = -240 + i * 605,
                        y = 110 + j * 176;
                      g.fillStyle = mix(wall, "#000", 0.42);
                      g.fill(B.box(x + 14, y - 160, 576, 160, i + j, 1));
                      stock(c, j * 7 + i)(g, x + 26, y - 6, 552);
                      g.fillStyle = mix(c.wood, "#fff", 0.1);
                      g.fill(B.box(x, y - 8, 604, 24, i * 3 + j, 2));
                    }
                  g.fillStyle = mix(c.wood, "#000", 0.12);
                  for (let i = 0; i < 5; i++) g.fill(B.box(-252 + i * 605, -200, 28, 1200, i, 2));
                }),
              0,
            ),
            lay(
              0.7,
              () =>
                sheet(
                  "sh-floor" + c.k,
                  [
                    [-250, 884],
                    [2170, 884],
                    [2170, 1262],
                    [-250, 1262],
                  ],
                  mix(c.floor, c.wood, 0.4),
                  { over: (g) => boards(g, 886) },
                ),
              14,
            ),
            {
              z: 0.72,
              draw: () => {
                for (const [x, s] of [
                  [200, 1],
                  [1740, 1.1],
                ])
                  B.put(
                    prop(
                      "sack2" + c.k,
                      [-130, -240, 260, 260],
                      [
                        [
                          mix("#C9A66B", c.wood, 0.2),
                          (q, S) => {
                            form(
                              q,
                              S,
                              curve([
                                [-90, 6, 1],
                                [-112, -90],
                                [-92, -180],
                                [-60, -214],
                                [60, -214],
                                [92, -180],
                                [112, -90],
                                [90, 6, 1],
                              ]),
                              0.88,
                              [[B.rect(30, -230, 100, 240), 0.4, 18]],
                            );
                          },
                        ],
                      ],
                    ),
                    x,
                    930,
                    { s, lift: 16 },
                  );
              },
            },
          ];
        },
        front: (t, c) => {
          if (B.nowShot === "crowd") return;
          B.put(
            prop(
              "counter" + c.k,
              [-760, -230, 1520, 560],
              [
                [
                  mix(c.wood, "#000", 0.05),
                  (q, S) => {
                    form(q, S, B.box(-720, -150, 1440, 470, 2, 3), 0.8, [
                      [B.rect(-730, -150, 1460, 40), 0.35, 14],
                    ]);
                    for (let i = 0; i < 6; i++)
                      form(q, S, B.box(-690 + i * 234, -100, 204, 380, i, 2), 0.94, [
                        [B.rect(-690 + i * 234 + 150, -110, 70, 400), 0.5, 12],
                      ]);
                  },
                ],
                [
                  mix(c.wood, c.paper, 0.3),
                  (q, S) =>
                    form(q, S, B.box(-750, -190, 1500, 46, 3, 2), 0.97, [
                      [B.rect(-750, -160, 1500, 20), 0.45, 6],
                    ]),
                ],
              ],
            ),
            960,
            1020,
            { lift: 26 },
          );
          B.put(
            prop(
              "scale" + c.k,
              [-170, -260, 340, 280],
              [
                [
                  "#C99B4A",
                  (q, S) => {
                    form(q, S, B.box(-8, -220, 16, 214, 1, 1), 0.85, []);
                    form(
                      q,
                      S,
                      curve([
                        [-60, 4, 1],
                        [-40, -20],
                        [40, -20],
                        [60, 4, 1],
                      ]),
                      0.85,
                      [],
                    );
                    form(
                      q,
                      S,
                      B.tube(
                        [
                          [-130, -196],
                          [0, -220],
                          [130, -204],
                        ],
                        [9, 12, 9],
                      ),
                      0.85,
                      [],
                    );
                    for (const s of [-1, 1])
                      form(
                        q,
                        S,
                        curve([
                          [s * 130 - 46, -110, 1],
                          [s * 130 + 46, -110, 1],
                          [s * 130 + 24, -84],
                          [s * 130 - 24, -84],
                        ]),
                        0.95,
                        [],
                      );
                  },
                ],
              ],
            ),
            1450,
            832,
            { s: 1, lift: 14 },
          );
        },
      };
      // ---- the deck of a ship: a mast, sails, ropes, the sea behind the rail
      L.ship = {
        dusk: 1,
        note: "on the deck of a big ship: mast and sails, ropes, the sea behind the rail",
        floor: 930,
        layers: (c) => {
          const sea = mix(c.far, c.mid, 0.5),
            wave = (k, z, y, col, a, f) => ({
              z,
              draw: (t) => {
                const st = B.step(t);
                B.put(
                  B.piece("shw" + k + c.k, -500, -60, 2920, 620, (g) => {
                    g.fillStyle = col;
                    const p = [
                      [-490, 540, 1],
                      [-490, 0, 1],
                    ];
                    for (let x = -430; x < 2400; x += 130) p.push([x, -a], [x + 65, a]);
                    p.push([2410, 0, 1], [2410, 540, 1]);
                    g.fill(curve(p));
                  }),
                  Math.sin(st * f) * 60,
                  y + Math.sin(st * 1.3 + z * 9) * 10,
                  { lift: 10 },
                );
              },
            });
          return [
            lay(
              0,
              () => sky("sp", c, c.sky),
              0,
              (t) => {
                if (c.dark_) moonAt(520, 200, 1)(c);
                else disc(c, 520, 210, 92);
              },
            ),
            {
              z: 0.06,
              draw: (t) => {
                const st = B.step(t);
                for (const [x, y, s] of [
                  [180, 330, 0.9],
                  [1180, 220, 0.7],
                  [1780, 380, 1],
                ])
                  B.put(
                    B.piece("spcl" + c.k, -230, -80, 460, 160, (g) => {
                      g.fillStyle = mix(c.paper, "#fff", 0.3);
                      g.fill(
                        curve([
                          [-210, 40, 1],
                          [-190, -6],
                          [-120, -20],
                          [-70, -58],
                          [10, -40],
                          [70, -60],
                          [130, -16],
                          [200, 0],
                          [212, 40, 1],
                        ]),
                      );
                    }),
                    x - st * 14,
                    y,
                    { s, lift: 10 },
                  );
              },
            },
            wave("a", 0.12, 600, mix(sea, c.sky, 0.35), 13, 0.7),
            wave("b", 0.24, 660, sea, 18, -0.8),
            wave("c", 0.38, 730, mix(sea, c.near, 0.25), 22, 0.9),
            {
              z: 0.55,
              draw: (t) => {
                const st = B.step(t),
                  b = Math.sin(st * 1.1) * 0.01;
                B.put(
                  prop(
                    "sprail" + c.k,
                    [-1300, -240, 2600, 260],
                    [
                      [
                        mix(c.wood, c.paper, 0.12),
                        (q, S) => {
                          form(q, S, B.box(-1280, -200, 2560, 32, 2, 2), 0.95, [
                            [B.rect(-1280, -182, 2560, 16), 0.45, 5],
                          ]);
                          form(q, S, B.box(-1280, -40, 2560, 44, 3, 2), 0.8, []);
                          for (let i = 0; i < 33; i++)
                            form(
                              q,
                              S,
                              curve([
                                [-1270 + i * 79, -40, 1],
                                [-1276 + i * 79, -90],
                                [-1264 + i * 79, -120],
                                [-1272 + i * 79, -168, 1],
                                [-1246 + i * 79, -168, 1],
                                [-1254 + i * 79, -120],
                                [-1242 + i * 79, -90],
                                [-1248 + i * 79, -40, 1],
                              ]),
                              0.88,
                              [],
                            );
                        },
                      ],
                    ],
                  ),
                  960,
                  905,
                  { r: b * 0.3, lift: 16 },
                );
                B.at(
                  1400,
                  900,
                  () => {
                    const g = B.g;
                    for (const s of [-1, 1]) {
                      for (const k of [0, 1])
                        line(
                          g,
                          poly([
                            [0, -960],
                            [s * (430 + k * 70), -190],
                          ]),
                          rgb(mix(c.wood, "#000", 0.3), 0.9),
                          6,
                        );
                      for (let i = 1; i < 9; i++) {
                        const u = i / 9;
                        line(
                          g,
                          poly([
                            [s * 430 * u, -960 + 770 * u],
                            [s * 500 * u, -960 + 770 * u + 4],
                          ]),
                          rgb(mix(c.wood, "#000", 0.3), 0.9),
                          5,
                        );
                      }
                    }
                    B.put(
                      prop(
                        "mast" + c.k,
                        [-420, -1160, 840, 1180],
                        [
                          [
                            mix(c.wood, "#000", 0.12),
                            (q, S) => {
                              form(q, S, B.box(-26, -1150, 52, 1154, 2, 2), 0.85, [
                                [B.rect(4, -1150, 30, 1160), 0.4, 8],
                              ]);
                              form(q, S, B.box(-380, -1010, 760, 26, 3, 2), 0.85, []);
                              form(q, S, B.box(-330, -560, 660, 22, 3, 2), 0.8, []);
                            },
                          ],
                          [
                            mix(c.paper, "#fff", 0.25),
                            (q, S) => {
                              const a = curve([
                                [-350, -990, 1],
                                [0, -978],
                                [350, -990, 1],
                                [390, -780],
                                [310, -566, 1],
                                [0, -620],
                                [-310, -566, 1],
                                [-392, -780],
                              ]);
                              form(q, S, a, 0.95, [
                                [
                                  curve([
                                    [60, -1000],
                                    [420, -1000],
                                    [420, -540],
                                    [200, -560],
                                  ]),
                                  0.62,
                                  40,
                                ],
                              ]);
                              q.save();
                              q.clip(a);
                              for (const x of [-180, 0, 180])
                                strokeSoft(
                                  q,
                                  curve(
                                    [
                                      [x, -990],
                                      [x * 1.14, -790],
                                      [x * 0.9, -560],
                                    ],
                                    true,
                                  ),
                                  tone(0.62),
                                  7,
                                  3,
                                  S,
                                );
                              q.restore();
                            },
                          ],
                        ],
                      ),
                      0,
                      0,
                      { lift: 24 },
                    );
                  },
                  1,
                  1,
                  b,
                );
              },
            },
            lay(
              0.84,
              () =>
                sheet(
                  "sp-deck" + c.k,
                  [
                    [-250, 892],
                    [2170, 892],
                    [2170, 1262],
                    [-250, 1262],
                  ],
                  mix(c.wood, c.paper, 0.22),
                  {
                    over: (g) => {
                      boards(g, 894, "rgba(50,25,10,.4)", 460);
                    },
                  },
                ),
              16,
              () => {
                B.put(
                  prop(
                    "barrl" + c.k,
                    [-110, -260, 220, 280],
                    [
                      [
                        mix(c.wood, c.accent, 0.12),
                        (q, S) => {
                          const a = curve([
                            [-70, 4, 1],
                            [-94, -110],
                            [-70, -230, 1],
                            [70, -230, 1],
                            [94, -110],
                            [70, 4, 1],
                          ]);
                          form(q, S, a, 0.88, [[B.rect(24, -240, 80, 250), 0.38, 18]]);
                          for (const x of [-46, -14, 18, 50])
                            line(
                              q,
                              curve(
                                [
                                  [x * 0.9, -228],
                                  [x * 1.25, -112],
                                  [x * 0.9, 2],
                                ],
                                true,
                              ),
                              "rgba(0,0,0,.45)",
                              4,
                            );
                        },
                      ],
                    ],
                    (g) => {
                      for (const y of [-196, -112, -34])
                        line(
                          g,
                          curve(
                            [
                              [-84, y],
                              [0, y + 10],
                              [84, y],
                            ],
                            true,
                          ),
                          "#3b3436",
                          12,
                        );
                    },
                  ),
                  170,
                  960,
                  { s: 1, lift: 18 },
                );
              },
            ),
          ];
        },
      };
      // ---- space: stars, a planet, grey ground under us
      L.space = {
        note: "stars, a planet, dusty ground with craters: the moon, another planet, science fiction",
        floor: 900,
        layers: (c) => {
          const night = mix(mix(c.near, "#0B1024", 0.75), "#05060F", 0.3),
            pl = mix(c.accent, "#E8B27A", 0.3);
          return [
            lay(
              0,
              () =>
                sheet(
                  "sx-sky" + c.k,
                  [
                    [-250, -200],
                    [2170, -200],
                    [2170, 1000],
                    [-250, 1000],
                  ],
                  night,
                  {
                    tex: "news",
                    over: (g) => {
                      const r = B.rng("stars");
                      for (let i = 0; i < 230; i++) {
                        const x = -240 + r() * 2400,
                          y = -190 + r() * 1100,
                          k = r();
                        g.fillStyle = `rgba(255,246,220,${0.3 + r() * 0.7})`;
                        if (k > 0.93) {
                          g.fill(
                            curve([
                              [x, y - 12, 1],
                              [x + 2, y - 2],
                              [x + 12, y, 1],
                              [x + 2, y + 2],
                              [x, y + 12, 1],
                              [x - 2, y + 2],
                              [x - 12, y, 1],
                              [x - 2, y - 2],
                            ]),
                          );
                        } else g.fill(circ(x, y, 1.5 + k * 2.5));
                      }
                    },
                  },
                ),
              0,
            ),
            {
              z: 0.08,
              draw: (t) => {
                B.put(
                  prop(
                    "planet" + c.k,
                    [-420, -300, 840, 600],
                    [
                      [
                        pl,
                        (q, S) => {
                          form(q, S, circ(0, 0, 210), 0.95, [[circ(90, 60, 210), 0.4, 60]]);
                          q.save();
                          q.clip(circ(0, 0, 210));
                          for (const [y, h, k] of [
                            [-120, 34, 0.7],
                            [-40, 26, 0.6],
                            [40, 52, 0.75],
                            [130, 24, 0.6],
                          ])
                            soft(
                              q,
                              curve([
                                [-220, y],
                                [0, y + 24],
                                [220, y - 6],
                                [220, y + h],
                                [0, y + h + 24],
                                [-220, y + h],
                              ]),
                              tone(k),
                              8,
                              S,
                            );
                          q.restore();
                        },
                      ],
                    ],
                  ),
                  1390,
                  300,
                  { r: -0.24, lift: 16 },
                );
                B.at(1390, 300, (g) => {
                  g.rotate(-0.3);
                  g.strokeStyle = mix(c.paper, pl, 0.3);
                  g.lineWidth = 20;
                  g.beginPath();
                  g.ellipse(0, 0, 350, 74, 0, -0.36, Math.PI + 0.36);
                  g.stroke();
                  g.strokeStyle = rgb(c.paper, 0.45);
                  g.lineWidth = 7;
                  g.beginPath();
                  g.ellipse(0, 0, 384, 88, 0, -0.33, Math.PI + 0.33);
                  g.stroke();
                });
                disc(c, 420, 210, 46, mix(c.paper, "#8AA0B8", 0.3));
              },
            },
            lay(
              0.3,
              () =>
                sheet(
                  "sx-h" + c.k,
                  B.tearLine([-250, 760], [2170, 730], "sxh", 90).concat([
                    [2170, 1100],
                    [-250, 1100],
                  ]),
                  mix(mix(c.far, "#6A6A78", 0.5), night, 0.45),
                  { amt: 0 },
                ),
              12,
            ),
            lay(
              0.84,
              () =>
                sheet(
                  "sx-floor" + c.k,
                  [
                    [-250, 850],
                    [400, 836],
                    [1000, 852],
                    [1600, 834],
                    [2170, 850],
                    [2170, 1262],
                    [-250, 1262],
                  ],
                  mix(mix(c.floor, "#8A8790", 0.65), night, 0.12),
                  {
                    curve: 1,
                    over: (g) => {
                      const r = B.rng("sxf");
                      for (const [x, y, w] of [
                        [120, 940, 170],
                        [640, 1020, 110],
                        [1330, 950, 220],
                        [1840, 1040, 150],
                        [960, 900, 80],
                        [1650, 885, 70],
                      ]) {
                        g.fillStyle = "rgba(10,8,16,.4)";
                        g.fill(circ(x, y, w, w * 0.22));
                        g.fillStyle = "rgba(255,250,235,.2)";
                        g.fill(circ(x + 6, y + w * 0.1, w * 0.92, w * 0.17));
                      }
                      for (let i = 0; i < 130; i++) {
                        g.fillStyle = `rgba(20,16,26,${0.1 + r() * 0.22})`;
                        g.fill(circ(-240 + r() * 2400, 860 + r() * 380, 3 + r() * 11, 2 + r() * 4));
                      }
                    },
                  },
                ),
              18,
            ),
          ];
        },
      };
      for (const k of ["city", "city_street", "town", "temple", "market", "desert", "castle"])
        delete B.alias.place[k];
      Object.assign(B.alias.place, {
        city_street: "city",
        downtown: "city",
        skyline: "city",
        new_york: "city",
        pavement: "city",
        sidewalk: "city",
        bus_stop: "city",
        airport: "city",
        town: "street",
        alley: "street",
        dunes: "desert",
        sand: "desert",
        wasteland: "desert",
        cathedral: "church",
        chapel: "church",
        temple: "church",
        monastery: "church",
        convent: "church",
        altar: "church",
        funeral: "church",
        wedding_church: "church",
        store: "shop",
        market: "shop",
        bazaar: "shop",
        supermarket: "shop",
        grocery: "shop",
        bookshop: "shop",
        pharmacy: "shop",
        bar: "shop",
        cafe: "shop",
        pub: "shop",
        deck: "ship",
        pirate_ship: "ship",
        on_a_ship: "ship",
        ferry: "ship",
        moon: "space",
        mars: "space",
        planet: "space",
        spaceship: "space",
        stars: "space",
        galaxy: "space",
        castle: "palace",
      });
    })(typeof window !== "undefined" ? window : globalThis);
    // ================= more sets: inside a train, a beach, a graveyard
    (function (root) {
      const B = root.B,
        L = B.PLACES,
        { lerp, soft, strokeSoft, line, curve, circ, tone, mix, rgb, poly, form, inked, prop } = B,
        sheet = B.setSheet,
        wide = B.setWide,
        { lay, sky, wallWith, moonAt, bigTree } = B._sets;
      const disc = (c, x, y, r) =>
        B.put(
          B.piece("disc5" + r + c.k, -r - 20, -r - 20, r * 2 + 40, r * 2 + 40, (g) => {
            g.fillStyle = mix("#F6D27A", c.paper, 0.25);
            g.fill(circ(0, 0, r));
          }),
          x,
          y,
          { lift: 8 },
        );
      // ---- inside a train: the land runs past the windows
      const slide = (key, z, y, col, h, v, extra) => ({
        z,
        draw: (t) => {
          const w = 2600,
            x = -((B.step(t) * v) % w);
          for (const k of [0, 1])
            B.put(
              B.piece("trs" + key + col, -20, -h - 60, w + 40, h + 700, (g) => {
                const r = B.rng("trs" + key);
                g.fillStyle = col;
                const p = [[-10, 630, 1]];
                const n = 13;
                let first;
                for (let i = 0; i <= n; i++) {
                  const Y = i === n ? first : -h * r();
                  if (!i) first = Y;
                  p.push([(i * w) / n, Y]);
                }
                p.push([w + 10, 630, 1]);
                g.fill(curve(p));
                if (extra) extra(g, r, w);
              }),
              x - 300 + k * w,
              y,
              { lift: 8 },
            );
        },
      });
      const seat = (c, f) =>
        prop(
          "trseat" + f + c.k,
          [-240, -470, 480, 490],
          [
            [
              mix(c.accent, c.near, 0.25),
              (q, S) => {
                form(q, S, B.box(f < 0 ? 60 : -170, -440, 110, 400, 4, 8), 0.88, [
                  [B.rect(f < 0 ? 120 : -110, -440, 60, 400), 0.4, 14],
                ]);
                form(q, S, B.box(-170, -190, 340, 90, 3, 8), 0.95, [
                  [B.rect(-180, -140, 360, 50), 0.45, 12],
                ]);
              },
            ],
            [
              mix(c.wood, "#000", 0.2),
              (q, S) => {
                form(q, S, B.box(-176, -104, 352, 40, 2, 2), 0.8, []);
                for (const x of [-160, 130]) form(q, S, B.box(x, -70, 30, 74, x, 1), 0.7, []);
              },
            ],
          ],
        );
      L.train = {
        dusk: 1,
        note: "inside a train: big windows, seats, the land running past",
        floor: 925,
        in: 1,
        lit: 1,
        layers: (c) => {
          const g1 = mix(mix("#5F7D4C", c.far, 0.5), c.sky, 0.25),
            wall = mix(mix(c.wood, c.accent, 0.2), c.paper, 0.1),
            holes = [
              [60, 170, 500, 400, [1, 1]],
              [710, 170, 500, 400, [1, 1]],
              [1360, 170, 500, 400, [1, 1]],
            ];
          return [
            lay(
              0,
              () => sky("tr", c, mix(c.sky, "#fff", 0.12)),
              0,
              () => {
                if (c.dark_) moonAt(1000, 280, 0.7)(c);
              },
            ),
            slide("a", 0.04, 480, g1, 90, 60),
            slide("b", 0.1, 540, mix(g1, c.near, 0.25), 50, 230, (g, r, w) => {
              for (let i = 0; i < 16; i++) {
                const x = r() * w,
                  s = 30 + r() * 40;
                g.fillStyle = mix("#4F6E43", c.near, 0.35);
                g.fill(circ(x, -40 - s * 0.5, s, s * 1.15));
                g.fillRect(x - 5, -40, 10, 60);
              }
            }),
            slide("c", 0.16, 640, mix(g1, c.near, 0.5), 24, 900, (g, r, w) => {
              for (let i = 0; i < 5; i++) {
                g.fillStyle = mix(c.near, "#000", 0.2);
                g.fillRect((i * w) / 5 + 90, -520, 16, 560);
                g.fillRect((i * w) / 5 + 60, -480, 76, 10);
              }
            }),
            lay(
              0.36,
              () =>
                wallWith("tr-wall", c, holes, wall, {
                  frame: mix(c.wood, "#000", 0.28),
                  over: (g) => {
                    g.fillStyle = mix(wall, "#000", 0.22);
                    g.fillRect(-250, 640, 2420, 300);
                    for (let x = -230; x < 2170; x += 130)
                      line(g, B.rect(x, 668, 104, 190), "rgba(0,0,0,.22)", 5);
                    g.fillStyle = "#C99B4A";
                    g.fill(B.box(-250, 630, 2420, 12, 2));
                    g.fillStyle = mix(wall, "#fff", 0.2);
                    g.fillRect(-250, -200, 2420, 250);
                    g.fillStyle = mix(c.wood, "#000", 0.3);
                    g.fill(B.box(-250, 44, 2420, 16, 3));
                  },
                }),
              24,
              (t) => {
                const sw = Math.sin(B.step(t) * 3.1) * 0.05;
                for (const x of [635, 1285])
                  B.put(
                    prop(
                      "strap" + c.k,
                      [-40, -10, 80, 190],
                      [
                        [
                          mix(c.wood, "#000", 0.4),
                          (q, S) => {
                            form(q, S, B.box(-7, 0, 14, 90, 1, 1), 0.8, []);
                            q.lineWidth = 11;
                            q.strokeStyle = tone(0.8);
                            q.stroke(circ(0, 124, 26, 32));
                          },
                        ],
                      ],
                    ),
                    x,
                    58,
                    { r: sw, lift: 12 },
                  );
              },
            ),
            {
              z: 0.7,
              draw: () => {
                B.put(seat(c, 1), 230, 912, { s: 1.12, lift: 18 });
                B.put(seat(c, -1), 1690, 912, { s: 1.12, lift: 18 });
              },
            },
            lay(
              0.84,
              () =>
                sheet(
                  "tr-floor" + c.k,
                  [
                    [-250, 884],
                    [2170, 884],
                    [2170, 1262],
                    [-250, 1262],
                  ],
                  mix(c.near, c.wood, 0.4),
                  {
                    over: (g) => {
                      for (let y = 900; y < 1260; y += 34)
                        line(
                          g,
                          poly([
                            [-250, y],
                            [2170, y],
                          ]),
                          "rgba(255,240,210,.1)",
                          4,
                        );
                    },
                  },
                ),
              14,
            ),
          ];
        },
        lights: (t, c) => {
          B.layer(0.5, () => {
            for (const x of [310, 960, 1610]) B.glow(x, 60, 520, "#FFD38A", 0.34);
          });
        },
      };
      // ---- a beach
      L.beach = {
        dusk: 1,
        note: "sand, waves coming in, a palm: the seaside, islands, holidays, being washed up",
        floor: 915,
        layers: (c) => {
          const sea = mix(c.far, c.mid, 0.4),
            sand = mix("#E6C890", c.floor, 0.4),
            wv = (k, z, y, col, a, f) => ({
              z,
              draw: (t) => {
                const st = B.step(t);
                B.put(
                  B.piece("bcw" + k + c.k, -500, -40, 2920, 460, (g) => {
                    g.fillStyle = col;
                    const p = [
                      [-490, 380, 1],
                      [-490, 0, 1],
                    ];
                    for (let x = -430; x < 2400; x += 170) p.push([x, -a], [x + 85, a]);
                    p.push([2410, 0, 1], [2410, 380, 1]);
                    g.fill(curve(p));
                  }),
                  Math.sin(st * f) * 50,
                  y + Math.sin(st * 1.1 + z * 9) * 8,
                  { lift: 8 },
                );
              },
            });
          return [
            lay(
              0,
              () => sky("bc", c, c.sky),
              0,
              () => {
                if (c.dark_) moonAt(1420, 220, 1)(c);
                else disc(c, 1420, 230, 100);
              },
            ),
            lay(
              0.08,
              () =>
                sheet(
                  "bc-isl" + c.k,
                  [
                    [-250, 600],
                    [100, 560],
                    [340, 520],
                    [560, 560],
                    [760, 602],
                    [760, 800],
                    [-250, 800],
                  ],
                  mix(mix("#5F7D4C", c.far, 0.6), c.sky, 0.3),
                  { curve: 1 },
                ),
              6,
            ),
            wv("a", 0.14, 590, mix(sea, c.sky, 0.3), 8, 0.6),
            wv("b", 0.24, 640, sea, 12, -0.8),
            wv("c", 0.36, 700, mix(sea, c.near, 0.2), 15, 0.9),
            {
              z: 0.5,
              draw: (t) => {
                const p = Math.sin(B.step(t) * 0.9) * 18;
                B.put(
                  sheet(
                    "bc-foam" + c.k,
                    B.tearLine([-250, 800], [2170, 770], "bcf", 26).concat([
                      [2170, 1200],
                      [-250, 1200],
                    ]),
                    mix(c.paper, "#fff", 0.6),
                    { amt: 0 },
                  ),
                  0,
                  p,
                  { lift: 6 },
                );
                B.put(
                  sheet(
                    "bc-wet" + c.k,
                    B.tearLine([-250, 822], [2170, 794], "bcf", 26).concat([
                      [2170, 1200],
                      [-250, 1200],
                    ]),
                    mix(sand, c.wood, 0.22),
                    { amt: 0 },
                  ),
                  0,
                  p * 0.8,
                  { lift: 4 },
                );
              },
            },
            lay(
              0.84,
              () =>
                sheet(
                  "bc-sand" + c.k,
                  B.tearLine([-250, 866], [2170, 842], "bcs", 18).concat([
                    [2170, 1262],
                    [-250, 1262],
                  ]),
                  sand,
                  {
                    amt: 0,
                    over: (g) => {
                      const r = B.rng("bcs");
                      for (let i = 0; i < 160; i++) {
                        g.fillStyle = `rgba(110,65,25,${0.08 + r() * 0.16})`;
                        g.fill(circ(-240 + r() * 2400, 880 + r() * 370, 2 + r() * 7, 2 + r() * 3));
                      }
                      for (const [x, y, a] of [
                        [520, 1010, 0.2],
                        [1240, 1060, -0.4],
                        [820, 960, 0.5],
                      ])
                        B.atg(g, x, y, a, () => {
                          g.fillStyle = mix("#E9A58A", c.accent, 0.15);
                          const p = [];
                          for (let i = 0; i < 10; i++) {
                            const an = (i / 10) * Math.PI * 2,
                              q = i % 2 ? 9 : 24;
                            p.push([Math.cos(an) * q, Math.sin(an) * q * 0.6]);
                          }
                          g.fill(poly(p));
                        });
                    },
                  },
                ),
              14,
            ),
            {
              z: 0.9,
              draw: (t) => {
                const st = B.step(t);
                B.put(
                  prop(
                    "palm5" + c.k,
                    [-420, -900, 840, 930],
                    [
                      [
                        mix(c.wood, "#C9A070", 0.3),
                        (q, S) => {
                          const a = B.tube(
                            [
                              [0, 20],
                              [-18, -240],
                              [20, -480],
                              [84, -690],
                            ],
                            [64, 48, 40, 30],
                          );
                          form(q, S, a, 0.88, []);
                          q.save();
                          q.clip(a);
                          for (let y = 0; y > -720; y -= 34)
                            strokeSoft(
                              q,
                              curve(
                                [
                                  [-60, y],
                                  [20, y + 12],
                                  [120, y - 4],
                                ],
                                true,
                              ),
                              "rgba(0,0,0,.45)",
                              6,
                              3,
                              S,
                            );
                          q.restore();
                        },
                      ],
                      (g) => {
                        for (const [a, l, k] of [
                          [-2.7, 330, 0.1],
                          [-2.15, 340, 0],
                          [-1.5, 300, 0.15],
                          [-0.9, 340, 0],
                          [-0.3, 340, 0.12],
                          [0.25, 270, 0.2],
                          [2.95, 260, 0.2],
                        ]) {
                          const X = (u) => 84 + Math.cos(a) * l * u,
                            Y = (u) => -690 + Math.sin(a) * l * u + u * u * 190;
                          g.fillStyle = mix(mix("#4F7A48", c.near, 0.25), "#000", k);
                          const up = [],
                            dn = [];
                          for (let i = 0; i <= 12; i++) {
                            const u = i / 12,
                              w = 44 * Math.sin(Math.PI * Math.min(1, u + 0.08)) + 3;
                            up.push([X(u), Y(u) - w * (i % 2 ? 0.5 : 0.95)]);
                            dn.unshift([X(u), Y(u) + w * (i % 2 ? 0.6 : 1.2)]);
                          }
                          g.save();
                          g.shadowColor = "rgba(10,20,8,.4)";
                          g.shadowBlur = 12;
                          g.shadowOffsetY = 6;
                          g.fill(poly(up.concat(dn)));
                          g.restore();
                          line(
                            g,
                            curve(
                              [
                                [X(0), Y(0)],
                                [X(0.5), Y(0.5)],
                                [X(1), Y(1)],
                              ],
                              true,
                            ),
                            "rgba(20,40,16,.6)",
                            4,
                          );
                        }
                        g.fillStyle = "#6B4528";
                        for (const [x, y] of [
                          [66, -664],
                          [104, -660],
                          [86, -640],
                        ])
                          g.fill(circ(x, y, 21));
                      },
                    ],
                  ),
                  210,
                  960,
                  { r: Math.sin(st * 0.8) * 0.012, lift: 20 },
                );
              },
            },
          ];
        },
      };
      // ---- a graveyard
      const stone = (c, k) =>
        prop(
          "grv" + k + c.k,
          [-120, -330, 240, 350],
          [
            [
              mix(mix(c.paper, "#7F868A", 0.6), c.far, 0.25 + k * 0.06),
              (q, S) => {
                const a =
                  k === 2
                    ? poly([
                        [-26, 6],
                        [-26, -170],
                        [-92, -170],
                        [-92, -222],
                        [-26, -222],
                        [-26, -306],
                        [26, -306],
                        [26, -222],
                        [92, -222],
                        [92, -170],
                        [26, -170],
                        [26, 6],
                      ])
                    : k === 1
                      ? B.snip(
                          [
                            [-84, 6],
                            [-80, -220],
                            [80, -226],
                            [86, 6],
                          ],
                          3,
                          4,
                        )
                      : curve([
                          [-84, 6, 1],
                          [-84, -170, 1],
                          [-60, -236],
                          [0, -262],
                          [60, -236],
                          [84, -170, 1],
                          [84, 6, 1],
                        ]);
                form(q, S, a, 0.9, [[B.rect(24, -320, 120, 340), 0.42, 18]]);
                if (k < 2)
                  for (let i = 0; i < 3; i++)
                    strokeSoft(
                      q,
                      curve(
                        [
                          [-46, -170 + i * 34],
                          [0, -166 + i * 34],
                          [44 - i * 12, -172 + i * 34],
                        ],
                        true,
                      ),
                      "rgba(0,0,0,.5)",
                      6,
                      2,
                      S,
                    );
              },
            ],
          ],
          (g) => {
            g.fillStyle = mix("#5F7D4C", c.mid, 0.3);
            for (let i = 0; i < 12; i++) {
              const x = -96 + i * 17;
              g.fill(
                poly([
                  [x - 5, 8],
                  [x + ((i % 3) - 1) * 6, -18 - (i % 4) * 8],
                  [x + 5, 8],
                ]),
              );
            }
          },
        );
      L.graveyard = {
        dusk: 1,
        note: "old stones, a bare tree, an iron fence: funerals, missing somebody, ghosts",
        floor: 915,
        layers: (c) => {
          const gr = mix(mix("#5F7D4C", c.far, 0.4), c.near, 0.12);
          return [
            lay(
              0,
              () => sky("gy", c, mix(c.sky, c.far, 0.25)),
              0,
              () => {
                if (c.dark_) moonAt(1430, 210, 1.25)(c);
                else disc(c, 1430, 210, 80);
              },
            ),
            lay(
              0.12,
              () =>
                sheet(
                  "gy-h" + c.k,
                  [
                    [-250, 620],
                    [300, 540],
                    [900, 620],
                    [1500, 540],
                    [2170, 610],
                    [2170, 1000],
                    [-250, 1000],
                  ],
                  mix(gr, c.sky, 0.35),
                  { curve: 1 },
                ),
              8,
              () => {
                for (const [x, y, s, k] of [
                  [260, 590, 0.3, 0],
                  [420, 580, 0.26, 2],
                  [700, 625, 0.3, 1],
                  [1180, 600, 0.28, 0],
                  [1390, 575, 0.32, 2],
                  [1640, 575, 0.28, 1],
                ])
                  B.put(stone(c, k), x, y, { s, lift: 6 });
              },
            ),
            {
              z: 0.3,
              draw: () =>
                B.put(
                  prop(
                    "gyf" + c.k,
                    [-1250, -230, 2500, 250],
                    [
                      [
                        mix(c.near, "#111", 0.35),
                        (q, S) => {
                          for (const y of [-170, -40])
                            form(q, S, B.box(-1240, y, 2480, 13, 1, 1), 0.7, []);
                          for (let i = 0; i < 52; i++)
                            form(
                              q,
                              S,
                              poly([
                                [-1236 + i * 48, 4],
                                [-1236 + i * 48, -196],
                                [-1231 + i * 48, -222],
                                [-1226 + i * 48, -196],
                                [-1226 + i * 48, 4],
                              ]),
                              0.75,
                              [],
                            );
                        },
                      ],
                    ],
                  ),
                  960,
                  745,
                  { lift: 10 },
                ),
            },
            lay(
              0.5,
              () =>
                sheet(
                  "gy-g" + c.k,
                  B.tearLine([-250, 740], [2170, 734], "gyg", 16).concat([
                    [2170, 1200],
                    [-250, 1200],
                  ]),
                  gr,
                  { amt: 0 },
                ),
              12,
              () => {
                for (const [x, y, s, k] of [
                  [520, 820, 0.62, 2],
                  [820, 806, 0.56, 1],
                  [1240, 816, 0.6, 0],
                  [1500, 808, 0.55, 1],
                ])
                  B.put(stone(c, k), x, y, { s, lift: 14 });
              },
            ),
            {
              z: 0.66,
              draw: (t) =>
                B.put(
                  prop(
                    "gytree" + c.k,
                    [-460, -900, 920, 930],
                    [
                      [
                        mix(c.dark, c.wood, 0.25),
                        (q, S) => {
                          for (const p of [
                            B.tube(
                              [
                                [0, 20],
                                [-20, -260],
                                [30, -520],
                                [0, -800],
                              ],
                              [96, 70, 44, 10],
                            ),
                            B.tube(
                              [
                                [4, -330],
                                [150, -470],
                                [330, -540],
                              ],
                              [44, 28, 6],
                            ),
                            B.tube(
                              [
                                [0, -420],
                                [-150, -560],
                                [-340, -590],
                              ],
                              [42, 26, 6],
                            ),
                            B.tube(
                              [
                                [24, -540],
                                [150, -680],
                                [220, -830],
                              ],
                              [30, 18, 5],
                            ),
                            B.tube(
                              [
                                [-150, -555],
                                [-210, -690],
                                [-200, -800],
                              ],
                              [22, 14, 4],
                            ),
                            B.tube(
                              [
                                [180, -480],
                                [290, -400],
                                [400, -410],
                              ],
                              [18, 10, 4],
                            ),
                          ])
                            form(q, S, p, 0.8, []);
                        },
                      ],
                    ],
                  ),
                  210,
                  880,
                  { r: Math.sin(B.step(t) * 0.7) * 0.005, lift: 22 },
                ),
            },
            lay(
              0.84,
              () =>
                sheet(
                  "gy-floor" + c.k,
                  B.tearLine([-250, 868], [2170, 860], "gyfl", 14).concat([
                    [2170, 1262],
                    [-250, 1262],
                  ]),
                  mix(gr, c.floor, 0.3),
                  {
                    amt: 0,
                    over: (g) => {
                      const r = B.rng("gyf");
                      for (let i = 0; i < 150; i++) {
                        const x = -240 + r() * 2400,
                          y = 876 + r() * 360;
                        for (const d of [-8, 0, 8])
                          line(
                            g,
                            poly([
                              [x, y],
                              [x + d, y - 20 - r() * 12],
                            ]),
                            rgb(mix("#3E5C30", c.near, 0.3), 0.55),
                            5,
                          );
                      }
                    },
                  },
                ),
              14,
              () => {
                B.put(stone(c, 0), 1690, 975, { s: 1.12, r: 0.04, lift: 20 });
                B.put(stone(c, 1), -20, 990, { s: 1.2, r: -0.03, lift: 20 });
              },
            ),
          ];
        },
      };
      for (const k of ["train", "beach", "camp", "sky"]) delete B.alias.place[k];
      Object.assign(B.alias.place, {
        train_carriage: "train",
        carriage: "train",
        on_a_train: "train",
        metro: "train",
        subway: "train",
        bus: "train",
        inside_a_bus: "train",
        beach: "beach",
        island: "beach",
        seaside: "beach",
        shore: "beach",
        coast: "beach",
        harbour: "beach",
        cemetery: "graveyard",
        grave: "graveyard",
        tomb: "graveyard",
        funeral: "graveyard",
        sky: "mountain",
        clouds: "mountain",
        underwater: "sea",
        under_water: "sea",
        campsite: "forest",
        camp: "forest",
        prison_camp: "battlefield",
        concentration_camp: "battlefield",
        ruins: "battlefield",
        riverbank: "beach",
        courtroom: "press",
        court_room: "press",
        trial: "press",
        museum: "palace",
        gym: "workshop",
        warehouse: "workshop",
        garage: "workshop",
        library: "home",
        plane: "train",
        airplane: "train",
      });
      delete B.alias.place.beach;
    })(typeof window !== "undefined" ? window : globalThis);
  })(BOX);
  const K = BOX.B,
    W = 2400;
  // ---- the hours, in the paper kit's own colour names but the cartoon's colours
  const HOUR = {
    day: {
      sky: "#8FD6FF",
      far: "#62BDEB",
      mid: "#35B79A",
      near: "#1C8480",
      dark: "#33257E",
      floor: "#FFCB94",
      wood: "#D97C4E",
      accent: "#FF5D73",
      paper: "#FFF3DC",
    },
    sunset: {
      sky: "#FF9F63",
      far: "#EC5C82",
      mid: "#A8388C",
      near: "#64267C",
      dark: "#2C1056",
      floor: "#D8608C",
      wood: "#9C3F70",
      accent: "#FFD257",
      paper: "#FFE3CF",
    },
    night: {
      sky: "#6A35B4",
      far: "#A0409E",
      mid: "#5A2C9E",
      near: "#371D80",
      dark: "#190C48",
      floor: "#6340AC",
      wood: "#70409C",
      accent: "#FF5D8A",
      paper: "#DCD0FF",
    },
    pale: {
      sky: "#DAD2EA",
      far: "#BDB2D8",
      mid: "#94B0BC",
      near: "#6B8AA0",
      dark: "#4A4278",
      floor: "#E6D3CF",
      wood: "#B59AA6",
      accent: "#E08E9C",
      paper: "#FBF6F4",
    },
  };
  // a sky is never one flat colour here. It gets the cartoon's own, and its stars
  K.sky = (q) => {
    const T = B.TIMES[K.hour],
      g = q.c.getContext("2d");
    g.save();
    g.setTransform(q.S, 0, 0, q.S, -q.x0 * q.S, -q.y0 * q.S);
    g.globalCompositeOperation = "source-atop";
    const G = g.createLinearGradient(0, -60, 0, 800);
    [0, 0.36, 0.64, 0.85, 1].forEach((x, i) => G.addColorStop(x, T.sky[i]));
    g.fillStyle = G;
    g.fillRect(q.x0, q.y0, q.w, q.h);
    if (T.star > 0.5)
      for (let i = 0; i < 170; i++) {
        g.globalAlpha = 0.35 + 0.6 * B.hash(i, 4);
        g.fillStyle = "#FFF3F9";
        g.beginPath();
        g.arc(
          -250 + B.hash(i, 1) * 2420,
          -200 + B.hash(i, 2) * 850,
          1.2 + B.hash(i, 3) * 2.4,
          0,
          7,
        );
        g.fill();
      }
    g.restore();
  };
  const CLOCK = { day: "day", sunset: "evening", night: "night", pale: "day" };
  // ---- one place, two looks. The drawing belongs to the place. "colorKit" only says what is different in the cartoon
  const kid = (id, o) => {
    K.PLACES[id].colorKit = o;
  };
  kid("cell", {
    name: "jail",
    beam: 1,
    time: "night",
    note: "stone walls, one barred window, a stripe of light",
    colours: { day: { mid: "#8E7CD0", near: "#6C5AB8", sky: "#BFE9FF", floor: "#A890D8" } },
  });
  kid("ship", { name: "ship", note: "on deck: mast, sail, the sea behind the rail" });
  kid("train", { name: "train", note: "inside a carriage, the land running past" });
  kid("station", { name: "station", note: "a platform and tracks: arriving, leaving, waiting" });
  kid("church", { name: "church", note: "a tall coloured window, arches, benches" });
  kid("graveyard", { name: "graveyard", time: "night", note: "old stones, a bare tree" });
  kid("battlefield", { name: "battlefield", time: "sunset", note: "mud, wire, broken trees: war" });
  kid("palace", { name: "palace", note: "inside: columns, a chandelier, balls and kings" });
  kid("feast", { name: "feast", note: "a long table, garlands: weddings, parties, dinners" });
  kid("square", {
    name: "square",
    time: "night",
    note: "old buildings, fireworks at night: crowds, celebrations",
  });
  kid("press", {
    name: "stage",
    note: "a hall with a big curtain: speeches, prizes, shows",
    colours: {
      day: { near: "#D8405F", mid: "#F0647C", dark: "#6A1748" },
      sunset: { near: "#B23468", mid: "#D84E7C" },
      night: { near: "#7A2468", mid: "#A03A7C" },
    },
  });
  kid("bedroom", { name: "bedroom", time: "night", note: "a bed, a window, a small lamp" });
  kid("workshop", { name: "workshop", note: "a factory or a big room for work" });
  kid("lab", { name: "lab", note: "shelves of jars, a steel table" });
  kid("farm", { name: "farm", note: "a red barn, hay, rows of green" });
  kid("barn", { name: "barn", note: "inside: planks, hay, a lantern" });
  kid("garden", { name: "garden", note: "a hedge, an arch of flowers, a bench" });
  kid("mountain", { name: "mountain", note: "snowy tops, pines, a high ledge" });
  kid("city", { name: "big_city", note: "towers behind towers" });
  kid("road", { name: "road", note: "open land and a road: leaving, walking" });

  // ---- wear it. Each sheet of the set becomes a layer here, at the same depth, so the camera moves past it the same way
  const inBox = (g, hour, a, fn) => {
    const G = K.g;
    K.g = g;
    K.hour = hour;
    K.nowTime = CLOCK[hour];
    K.fade = a;
    K.quality = 1;
    g.save();
    g.globalAlpha = a;
    try {
      fn();
    } finally {
      g.restore();
      K.g = G;
      K.fade = 1;
    }
  };
  // a set is one stage wide. Travelling past the end turns the next one round, so the edges always meet
  const tiled = (v, fn) => {
    const g = B.g;
    for (let n = Math.floor((v[0] + 240) / W); n * W - 240 < v[1]; n++) {
      g.save();
      if (n) {
        if (n % 2) {
          g.translate(1920 + n * W, 0);
          g.scale(-1, 1);
        } else g.translate(n * W, 0);
      }
      if (n || v[0] < -240 || v[1] > 2160) {
        g.beginPath();
        g.rect(-243, -2000, W + 6, 5000);
        g.clip();
      }
      fn();
      g.restore();
    }
  };
  const colours = (S, hour) => {
    const o = Object.assign(
      {},
      HOUR[hour],
      S.colours && (S.colours[hour] || (hour === "pale" ? null : S.colours.any)),
    );
    o.k = "k" + hour;
    o.dark_ = hour === "night";
    return o;
  };
  const made = {},
    set = (id, hour) =>
      (made[id + hour] ??= (() => {
        const S = K.PLACES[id],
          c = colours(S.colorKit, hour);
        K.nowTime = CLOCK[hour];
        K.hour = hour;
        return { c, L: S.layers(c) };
      })());
  const shine = (S, t, c, hour, only) => {
    let n = 0;
    const L = K.layer;
    K.layer = (d, fn) => {
      if (only === undefined || n++ === only) {
        if (only === undefined) shine.at.push(d);
        else fn(K.g);
      }
    };
    try {
      S(t, c, CLOCK[hour]);
    } finally {
      K.layer = L;
    }
  };
  const wear = (id) => {
    const S = K.PLACES[id],
      k = S.colorKit;
    B.PLACES[k.name] = {
      ground: k.ground || Math.min(S.floor || 905, 950),
      time: k.time || "day",
      from: "paper",
      note: k.note || S.note,
      layers: (p, t) => {
        const two = p.two || [p.id || "day", null, 0],
          [a, b, q] = two.map((h) => (h === "hot" ? "sunset" : h)),
          A = set(id, a),
          Z = b && set(id, b),
          out = [];
        const both = (fn) => (v) =>
          tiled(v, () => {
            inBox(B.g, a, 1, () => fn(A, a));
            if (Z && q > 0) inBox(B.g, b, q, () => fn(Z, b));
          });
        A.L.forEach((l, i) =>
          out.push([
            (l.z > 1 ? Math.min(l.z, 1.4) : Math.min(l.z, 0.99)) + i * 1e-4,
            both((M, h) => M.L[i] && M.L[i].draw(t)),
          ]),
        );
        if (S.front) out.push([0.996, both((M, h) => S.front(t, M.c))]);
        out.sort((x, y) => x[0] - y[0]);
        const lit = (h) => (h !== "day" && h !== "pale") || k.beam;
        const G = [S.lights, S.glow].filter(Boolean);
        if (lit(a) || (b && lit(b)))
          G.forEach((f) => {
            shine.at = [];
            const g0 = K.g;
            K.g = B.g;
            try {
              inBox(B.g, a, 1, () => shine(f, t, A.c, a));
            } catch (e) {}
            K.g = g0;
            shine.at.forEach((d, n) => {
              const at = out.findIndex((l) => l[0] > Math.max(d, 0.9)),
                row = [
                  Math.min(d, 0.999) + 3e-5,
                  (v) =>
                    tiled(v, () => {
                      const go = (M, h, al) =>
                        lit(h) &&
                        al > 0 &&
                        inBox(B.g, h, al, () => {
                          B.g.globalCompositeOperation = "screen";
                          shine(f, t, M.c, h, n);
                        });
                      go(A, a, 1 - (Z ? q : 0));
                      if (Z) go(Z, b, q);
                    }),
                ];
              at < 0 ? out.push(row) : out.splice(at, 0, row);
            });
          });
        return out;
      },
    };
  };
  Object.keys(K.PLACES)
    .filter((id) => K.PLACES[id].colorKit)
    .forEach(wear);
  // other words for them. "cell" stays inside the body: that's biology
  Object.assign(B.alias.place, {
    prison: "jail",
    prison_cell: "jail",
    jail_cell: "jail",
    lockup: "jail",
    dungeon: "jail",
    deck: "ship",
    boat: "ship",
    pirate_ship: "ship",
    on_a_ship: "ship",
    ferry: "ship",
    carriage: "train",
    train_carriage: "train",
    on_a_train: "train",
    metro: "train",
    subway: "train",
    bus: "train",
    platform: "station",
    railway: "station",
    railway_station: "station",
    train_station: "station",
    chapel: "church",
    cathedral: "church",
    altar: "church",
    convent: "church",
    cemetery: "graveyard",
    grave: "graveyard",
    tomb: "graveyard",
    funeral: "graveyard",
    war: "battlefield",
    battle: "battlefield",
    trench: "battlefield",
    trenches: "battlefield",
    front_line: "battlefield",
    ballroom: "palace",
    throne_room: "palace",
    ball: "palace",
    mansion: "palace",
    great_hall: "palace",
    wedding: "feast",
    party: "feast",
    dinner: "feast",
    banquet: "feast",
    birthday_party: "feast",
    plaza: "square",
    festival: "square",
    parade: "square",
    hall: "stage",
    theatre: "stage",
    theater: "stage",
    press_conference: "stage",
    courtroom: "stage",
    court: "stage",
    award: "stage",
    hotel: "bedroom",
    hotel_room: "bedroom",
    bed: "bedroom",
    factory: "workshop",
    garage: "workshop",
    warehouse: "workshop",
    studio: "workshop",
    laboratory: "lab",
    farmland: "farm",
    barnyard: "farm",
    fields: "farm",
    stable: "barn",
    stables: "barn",
    shed: "barn",
    orchard: "garden",
    backyard: "garden",
    park: "garden",
    mountains: "mountain",
    mountaintop: "mountain",
    peak: "mountain",
    summit: "mountain",
    cliff: "mountain",
    downtown: "big_city",
    skyline: "big_city",
    new_york: "big_city",
    highway: "road",
    path: "road",
    dirt_road: "road",
  });
  // a shot that goes from one hour to another needs to know which two
  const pal0 = B.palette;
  B.palette = (time, u, def) => {
    const o = pal0(time, u, def);
    if (!o.id) o.two = [pal0(time, 0, def).id, pal0(time, 1, def).id, B.sm(u)];
    return o;
  };
  // cutting a set out takes a moment, so it's done while the film waits to be played, one set at a time
  let turn = 0;
  B.warm = (film) => {
    const id = ++turn,
      jobs = [],
      seen = {};
    for (const o of film.shots || []) {
      const p = o.place;
      if (!p || !B.PLACES[p.name] || B.PLACES[p.name].from !== "paper") continue;
      for (const h of [0, 1]) {
        const pal = B.palette(o.time, h, p.def),
          k = p.name + pal.id;
        if (!seen[k]) {
          seen[k] = 1;
          jobs.push([p, pal]);
        }
      }
    }
    const c = jobs.length && B.newCanvas(96, 54),
      next = () => {
        if (id !== turn || !jobs.length) return;
        const [p, pal] = jobs.shift(),
          G = B.g;
        B.g = c.getContext("2d");
        B.g.setTransform(0.05, 0, 0, 0.05, 0, 0);
        try {
          B.drawPlace(p, pal, 0, { x: 0, y: 0, z: 1 }, null);
        } catch (e) {
        } finally {
          B.g = G;
        }
        setTimeout(next, 30);
      };
    if (c) setTimeout(next, 60);
  };
  B.SHARED = K;
})(typeof window !== "undefined" ? window : globalThis);
