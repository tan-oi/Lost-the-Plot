// gap.js: ???  The step the teller left out. It works on a person, a thing, or the space between two things.
(function (root) {
  const B = root.B,
    { at, mix } = B,
    s = Math.sin;
  // one chunky question mark, drawn, so it never depends on a font
  const Q = () => {
    const p = new Path2D();
    p.moveTo(-21, -22);
    p.bezierCurveTo(-21, -50, 23, -52, 23, -22);
    p.bezierCurveTo(23, -2, 1, -4, 1, 20);
    return p;
  };
  const one = (c, w) => {
    B.stroke(Q(), w, c);
    B.fill(B.circ(1, 46, w * 0.62), c);
  };
  B.Q = { c: "#FFD93B", edge: "#1D0D3F" }; // yellow with a thick dark edge: it reads on red, orange, white and black alike
  B.oneQ = (x, y, z, r, c = B.Q.c) =>
    at(
      x,
      y,
      () => {
        one(B.Q.edge, 37);
        one(mix(c, "#F0762E", 0.62), 20);
        B.g.save();
        B.g.translate(1.5, -1.7);
        one(c, 16.5);
        B.g.restore();
        B.g.save();
        B.g.translate(4.2, -4.8);
        one(mix(c, "#FFFFFF", 0.72), 4.2);
        B.g.restore();
      },
      z,
      z,
      r,
    );
  // three of them on a face or a thing. z = 1 fits a head
  B.qmark = (x, y, z, t, sd = 0) => {
    for (let i = -1; i < 2; i++)
      B.oneQ(
        x + i * 49 * z,
        y + (s(t * 3.2 + i * 0.9 + sd) * 6 + (i ? 3 : -5)) * z,
        (i ? 0.8 : 1) * z,
        i * 0.13 + s(t * 2 + i) * 0.06,
      );
  };
  // the big one: between two points on the picture. in = 0..1 as it arrives
  B.gapBetween = (a, b, t, inn, z = 1, ra = 0, rb = 0) => {
    const mx = (a[0] + b[0]) / 2,
      my = (a[1] + b[1]) / 2,
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy) || 1,
      ux = dx / l,
      uy = dy / l,
      k = B.out(inn),
      pad = 215 * z;
    // two dotted trails reach for each other and never meet
    for (const d of [-1, 1]) {
      const L = l / 2 - pad;
      for (let i = Math.ceil((d < 0 ? ra : rb) / 44); i * 44 < L; i++) {
        const q = (i * 44) / L;
        if (q > k) break;
        const w = l / 2 - i * 44,
          X = mx + d * ux * w,
          Y = my + d * uy * w + s(t * 3 + i * 0.7) * 7;
        B.fill(B.circ(X, Y, (11 + 3 * s(t * 4 - i * 0.8)) * z), "#1D0D3F");
        B.fill(B.circ(X, Y, (5 + 3 * s(t * 4 - i * 0.8)) * z), "#FFE9B0");
      }
    }
    const e = B.back(B.pr(inn, 0.25, 0.8));
    if (e <= 0) return;
    B.screen(() => B.glow(mx, my, 400 * z * e, "#8E6BE8", 0.4));
    for (let i = -1; i < 2; i++)
      B.oneQ(
        mx + i * 132 * z,
        my + s(t * 2.6 + i * 0.9) * 14 + (i ? 10 : -14) * z,
        (i ? 2.15 : 2.8) * z * B.back(B.pr(inn, 0.25 + (i + 1) * 0.13, 0.72 + (i + 1) * 0.13)),
        i * 0.14 + s(t * 1.7 + i) * 0.05,
      );
  };
})(typeof window !== "undefined" ? window : globalThis);
