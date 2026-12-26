// places.js: field, night hills, sky, space, city street, room, inside the body.
// Each place is a stack of layers. depth 0 = never moves, 1 = where people stand, above 1 = right by the camera.
// Layers go on for ever sideways, so a shot can travel through them.
(function (root) {
  const B = root.B,
    {
      mix,
      hash,
      lerp,
      cl,
      blob,
      puff,
      circ,
      ell,
      rrect,
      form,
      fill,
      at,
      inside,
      line,
      curve,
      limb,
      poly,
    } = B;
  const s = Math.sin,
    L = (B.PLACES = {});
  // colours for each time of day. "pale" is a sky with its colour not switched on yet.
  const TIME = (B.TIMES = {
    night: {
      heat: 0,
      chill: 1,
      sky: ["#150C45", "#3A1A86", "#8A2C9C", "#EE4F86", "#FF9763"],
      cloud: "#5A2FA8",
      cloud2: "#7A44C8",
      far: "#A02F8F",
      farT: "#C8459A",
      mid: "#5E2392",
      midT: "#7E35B4",
      near: "#2B1364",
      nearT: "#4A2399",
      front: "#160A3C",
      leafA: "#C8459A",
      leafB: "#85277F",
      leafC: "#7E35B4",
      leafD: "#4B1B7C",
      acc: "#FFD257",
      star: 1,
      rim: "#9BE4FF",
      shade: "#3A1A86",
      amb: "#5A2FA8",
      ak: 0.1,
      win: "#FFD257",
      wallA: "#4B2A94",
      wallB: "#3A1E7C",
      stone: "#6D45B8",
    },
    day: {
      heat: 0,
      chill: 0,
      sky: ["#1557D6", "#2F86F0", "#5DB4FB", "#9BDCFF", "#D6F5FF"],
      cloud: "#E4F4FF",
      cloud2: "#FFFFFF",
      far: "#4BA6D8",
      farT: "#7FCBEB",
      mid: "#27A596",
      midT: "#58D0A6",
      near: "#17806F",
      nearT: "#3DBE85",
      front: "#0C4A5E",
      leafA: "#4CCB92",
      leafB: "#1F9A86",
      leafC: "#FFB64C",
      leafD: "#E8793F",
      acc: "#FFD84F",
      star: 0,
      rim: "#FFF3C4",
      shade: "#1F3F9E",
      amb: "#FFFFFF",
      ak: 0,
      win: "#8DE8F2",
      wallA: "#FFB787",
      wallB: "#F58E73",
      stone: "#D9C5E8",
    },
    pale: {
      heat: 0,
      chill: 0,
      sky: ["#8F86B8", "#A99FCB", "#C6BDDC", "#DFD8EA", "#F2ECF2"],
      cloud: "#EDE7F3",
      cloud2: "#FFFFFF",
      far: "#A79CC9",
      farT: "#C5BBDD",
      mid: "#6E8FA8",
      midT: "#94B5BB",
      near: "#3F6E80",
      nearT: "#6BA08F",
      front: "#2C3F66",
      leafA: "#8FB9A8",
      leafB: "#5F8E94",
      leafC: "#D9BB9A",
      leafD: "#B38E8C",
      acc: "#FFE7A8",
      star: 0,
      rim: "#FFFBEA",
      shade: "#4A3F8E",
      amb: "#C6BDDC",
      ak: 0.08,
      win: "#DFF4F6",
      wallA: "#D9BFC4",
      wallB: "#BFA3B8",
      stone: "#D9D0E4",
    },
    sunset: {
      heat: 0,
      chill: 0,
      sky: ["#3B1A7E", "#8E2A8E", "#E8437A", "#FF7A55", "#FFC05E"],
      cloud: "#C93D86",
      cloud2: "#FF7E6B",
      far: "#C43F82",
      farT: "#FF7A6B",
      mid: "#86297F",
      midT: "#D44E7E",
      near: "#431A66",
      nearT: "#8E2F7E",
      front: "#230D47",
      leafA: "#E8596E",
      leafB: "#A02F78",
      leafC: "#FF9A55",
      leafD: "#C44A62",
      acc: "#FFD257",
      star: 0.25,
      rim: "#FFC978",
      shade: "#5A1A78",
      amb: "#E8437A",
      ak: 0.1,
      win: "#FFD98A",
      wallA: "#C9507E",
      wallB: "#A03A7A",
      stone: "#A8529A",
    },
  });
  TIME.hot = Object.assign({}, TIME.sunset, { heat: 1 }); // a fever: outside it looks like sunset, inside the body everything glows
  B.alias.time = {
    fever: "hot",
    heat: "hot",
    warm: "hot",
    cool: "night",
    morning: "day",
    noon: "day",
    afternoon: "day",
    dawn: "sunset",
    evening: "sunset",
    dusk: "sunset",
    midnight: "night",
    dark: "night",
    colourless: "pale",
    white: "pale",
    grey: "pale",
    red: "sunset",
    blue: "day",
  };
  const mixPal = (a, b, u) => {
    if (u <= 0 || a === b) return a;
    if (u >= 1) return b;
    const o = {};
    for (const k in a)
      o[k] = Array.isArray(a[k])
        ? a[k].map((c, i) => mix(c, b[k][i], u))
        : typeof a[k] === "number"
          ? lerp(a[k], b[k], u)
          : mix(a[k], b[k], u);
    return o;
  };
  // time can be one word, or two: ["day","sunset"] turns one into the other during the shot
  B.palette = (time, u, def) => {
    const T = [].concat(time === undefined || time === null ? def : time);
    const a = B.pick(TIME, T[0], def, "time"),
      b = T.length > 1 ? B.pick(TIME, T[1], a, "time") : a;
    const q = B.sm(u);
    if (q <= 0 || a === b) return Object.assign({ id: a }, TIME[a]);
    if (q >= 1) return Object.assign({ id: b }, TIME[b]);
    return mixPal(TIME[a], TIME[b], q);
  };
  B.useLight = (p) =>
    B.setLight({
      rim: p.rim,
      hair: p.star > 0.1 && p.star < 0.6 ? p.rim : mix("#8CCBFF", p.rim, 0.15),
      shade: p.shade,
      amb: p.amb,
      ak: p.ak,
    });

  // ---- shared bits
  const each = (v, step, fn, seed = 0) => {
    for (let i = Math.floor(v[0] / step) - 1; i <= Math.ceil(v[1] / step) + 1; i++)
      fn(i, i * step, (k) => hash(i * 1.31 + seed, k));
  };
  const skies = new Map(); // a sky is one thin strip of colour, painted once and stretched
  const sky = (p) => {
    const g = B.g,
      key = p.sky.join();
    let c = skies.get(key);
    if (!c) {
      c = B.newCanvas(8, 1080);
      const h = c.getContext("2d"),
        q = h.createLinearGradient(0, 0, 0, 1080);
      [0, 0.36, 0.64, 0.85, 1].forEach((x, i) => q.addColorStop(x, p.sky[i]));
      h.fillStyle = q;
      h.fillRect(0, 0, 8, 1080);
      if (skies.size > 24) skies.clear();
      skies.set(key, c);
    }
    g.fillStyle = p.sky[0];
    g.fillRect(-400, -1400, 2800, 1401);
    g.fillStyle = p.sky[4];
    g.fillRect(-400, 1079, 2800, 600);
    g.drawImage(c, 1, 0, 6, 1080, -400, 0, 2800, 1080);
  };
  const stars = (v, p, t, n = 1, y1 = 760, seed = 3) => {
    if (p.star <= 0.02) return;
    each(
      v,
      74 / n,
      (i, x, h) => {
        for (let j = 0; j < 3; j++) {
          const X = x + h(j) * 74,
            Y = -480 + h(j + 5) * (y1 + 480),
            a = (0.5 + 0.5 * s(t * 3 + h(j + 9) * 9)) * cl((y1 - Y) / 300) * p.star;
          if (a < 0.04) continue;
          B.alpha(a, () =>
            h(j + 2) > 0.92
              ? B.spark(X, Y, 11 + 10 * h(j + 3), "#FFF3C4")
              : fill(circ(X, Y, 1.2 + h(j + 4) * 2.3), "#FFF3F9"),
          );
        }
      },
      seed,
    );
  };
  const planet = (x, y, r, a, b, ring) =>
    at(
      x,
      y,
      () => {
        const rg = (q, e) => {
          if (!ring) return;
          const g = B.g;
          g.beginPath();
          g.ellipse(0, 0, r * 1.85, r * 0.45, 0, q, e);
          g.lineWidth = r * 0.17;
          g.strokeStyle = ring;
          g.lineCap = "butt";
          g.stroke();
        };
        rg(Math.PI, B.TAU);
        const p = circ(0, 0, r);
        form(
          p,
          { b: a, s: mix(a, "#1B0F4A", 0.38), r: mix(a, "#FFFFFF", 0.5) },
          { s: r * 0.34, r: Math.max(2, r * 0.05) },
        );
        inside(p, () => {
          fill(rrect(-r, r * 0.12, 2 * r, r * 0.24, 0), b);
          fill(rrect(-r * 0.3, -r * 0.5, 2 * r, r * 0.14, r * 0.07), b);
          fill(rrect(-r * 1.2, -r * 0.16, r, r * 0.1, r * 0.05), mix(a, "#FFFFFF", 0.3));
        });
        rg(0, Math.PI);
      },
      1,
      1,
      -0.35,
    );
  const bars = (v, p, t, y0 = 130, a = 0.5) =>
    p.star > 0.3 &&
    each(
      v,
      760,
      (i, x, h) => {
        for (let j = 0; j < 3; j++) {
          const w = 200 + h(j) * 330;
          B.alpha(Math.min(1, p.star * 1.6) * a * (0.55 + 0.45 * h(j + 4)), () =>
            fill(
              rrect(
                x + h(j + 7) * 520 + t * 6 * (1 + j),
                y0 + j * 44 + h(j + 9) * 26,
                w,
                26 + h(j + 2) * 9,
                18,
              ),
              p.cloud,
            ),
          );
        }
      },
      11,
    );
  const cloud = (x, y, z, c, c2) =>
    at(
      x,
      y,
      () => {
        const p = puff([
          [-150, 40, 0.18],
          [-168, 4, 0.4],
          [-110, -44, 0.42],
          [-34, -84, 0.42],
          [54, -72, 0.42],
          [118, -30, 0.42],
          [164, 12, 0.2],
          [150, 40, 0],
        ]);
        form(p, { b: c2, s: c, r: "#FFFFFF" }, { s: 30, r: 5 });
      },
      z,
    );
  const hill = (v, f, c, top, w = 10) => {
    const p = B.ground(f, v[0] - 40, v[1] + 40, 1800, 26);
    fill(p, c);
    if (top)
      inside(p, () => {
        const g = B.g;
        g.beginPath();
        for (let x = v[0] - 40; x <= v[1] + 40; x += 26) g.lineTo(x, f(x) + w * 0.35);
        g.lineWidth = w * 2;
        g.strokeStyle = top;
        g.lineJoin = "round";
        g.stroke();
      });
    return p;
  };
  const roundTree = (x, y, z, a, b, sway, kind = 0) =>
    at(
      x,
      y,
      () => {
        fill(rrect(-5, -70, 10, 84, 4), b);
        if (kind === 1) {
          for (let i = 0; i < 3; i++) {
            const w = 46 - i * 9,
              Y = -42 - i * 36,
              q = blob(
                [
                  [-w, Y],
                  [0, Y - 62],
                  [w, Y],
                  [0, Y + 9],
                ],
                0.55,
              );
            fill(q, a);
            inside(q, () => fill(rrect(-80, -240, 78, 260, 0), b));
          }
          return;
        }
        const e = ell(0, -106, 37, 53);
        fill(e, a);
        inside(e, () => fill(ell(-20, -93, 40, 60), b));
        B.alpha(0.8, () => fill(ell(17, -128, 7, 13, -0.4), mix(a, "#FFFFFF", 0.25)));
      },
      z,
      z,
      sway,
    );
  const tufts = (v, f, c, t, step = 47, seed = 1) =>
    each(
      v,
      step,
      (i, x, h) => {
        const X = x + h(1) * 24,
          y = f(X) + 6,
          q = 11 + h(2) * 14,
          w = s(t * 2 + i) * 2,
          p = new Path2D();
        p.moveTo(X - 8, y);
        p.quadraticCurveTo(X - 4, y - q * 0.6, X - 9 + w, y - q);
        p.quadraticCurveTo(X + 3, y - q * 0.5, X + 1, y);
        p.quadraticCurveTo(X + 3, y - q * 0.7, X + 11 + w, y - q * 0.9);
        p.quadraticCurveTo(X + 8, y - q * 0.3, X + 8, y);
        fill(p, c);
      },
      seed,
    );
  const bush = (x, y, k, c, t, d = 1) =>
    at(
      x,
      y,
      () => {
        for (let i = 0; i < 6; i++) {
          B.g.save();
          B.g.rotate(-0.25 + i * 0.3 + 0.02 * s(t * 2 + i));
          const p = new Path2D();
          p.moveTo(-16, 20);
          p.quadraticCurveTo(-36, -130, 0, -230 + i * 18);
          p.quadraticCurveTo(36, -130, 16, 20);
          fill(p, c);
          B.g.restore();
        }
      },
      k * d,
      k,
    );
  const mush = (x, y, k, a, t) =>
    at(
      x,
      y,
      () => {
        form(rrect(-7, -34, 14, 38, 7), "#E3D3FF", { s: 5, r: 2 });
        const p = new Path2D();
        p.moveTo(-32, -28);
        p.bezierCurveTo(-32, -74, 32, -74, 32, -28);
        p.quadraticCurveTo(0, -20, -32, -28);
        form(p, a, { s: 13, r: 4 });
        inside(p, () => {
          fill(circ(8, -50, 6), "#FFF0BE");
          fill(circ(-10, -40, 4.5), "#FFF0BE");
          fill(circ(20, -36, 4), "#FFF0BE");
        });
      },
      k,
      k,
      0.03 * s(t * 2 + x),
    );
  const flower = (x, y, k, c, t) =>
    at(
      x,
      y,
      () => {
        B.curve([0, 0], [-3, -16], [s(t * 2 + x) * 3, -34], 5, "#1FB386");
        const X = s(t * 2 + x) * 3;
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * B.TAU + 0.3;
          fill(
            ell(X + Math.cos(a) * 10, -40 + Math.sin(a) * 10, 8, 8),
            i % 2 ? mix(c, "#FFFFFF", 0.2) : c,
          );
        }
        fill(circ(X, -40, 6.5), "#FFD257");
      },
      k,
    );
  B.bits = { cloud, planet, mush, flower, roundTree, bush, stars };

  const H1 = (x) => 815 + 50 * s(x / 230 + 0.6) + 22 * s(x / 97),
    H2 = (x) => 880 + 42 * s(x / 310 + 2.6);
  // ---- field: open country, a fence, crops, flowers
  L.field = {
    ground: 905,
    time: "day",
    layers: (p, t, o) => {
      const N = (x) => 902 + 10 * s(x / 300 + 1) + 4 * s(x / 120);
      return [
        [0, () => sky(p)],
        [
          0.12,
          (v) => {
            stars(v, p, t, 1, 600);
          },
        ],
        [0.18, (v) => bars(v, p, t, 120, 0.35)],
        [
          0.26,
          (v) =>
            each(
              v,
              620,
              (i, x, h) => {
                const X = x + h(1) * 260 + t * 9;
                cloud(X, 210 + h(2) * 260, 0.7 + h(3) * 0.7, mix(p.cloud, p.sky[2], 0.3), p.cloud2);
              },
              5,
            ),
        ],
        [
          0.42,
          (v) => {
            hill(v, (x) => 760 + 34 * s(x / 260 + 2) + 18 * s(x / 90), p.far, p.farT, 9);
            each(
              v,
              210,
              (i, x, h) => {
                if (h(1) > 0.45)
                  roundTree(
                    x + h(2) * 120,
                    770 + 34 * s((x + h(2) * 120) / 260 + 2) + 18 * s((x + h(2) * 120) / 90),
                    0.55 + h(3) * 0.3,
                    p.farT,
                    mix(p.far, p.shade, 0.25),
                    0,
                    h(4) > 0.5 ? 1 : 0,
                  );
              },
              21,
            );
          },
        ],
        [
          0.62,
          (v) => {
            const f = (x) => 822 + 30 * s(x / 340 + 0.4);
            const q = hill(v, f, p.mid, p.midT, 10);
            inside(q, () => {
              each(v, 900, (i, x) => {
                for (let k = 0; k < 9; k++)
                  curve(
                    [x + 120 + k * 46, f(x + 120 + k * 46) + 16],
                    [x + 60 + k * 62, 900],
                    [x - 60 + k * 94, 1080],
                    9,
                    mix(p.mid, p.midT, 0.5),
                  );
              });
            });
            each(
              v,
              1180,
              (i, x, h) => {
                const X = x + 320,
                  y = f(X) + 8;
                at(
                  X,
                  y,
                  () => {
                    form(
                      poly([
                        [-26, 0],
                        [-15, -150],
                        [15, -150],
                        [26, 0],
                      ]),
                      mix("#FFE9D6", p.sky[2], 0.25),
                      { s: 10, r: 3 },
                    );
                    form(
                      poly([
                        [-20, -146],
                        [0, -182],
                        [20, -146],
                      ]),
                      p.leafD,
                      { s: 7, r: 3 },
                    );
                    fill(rrect(-7, -34, 14, 34, 7), p.leafD);
                    B.g.translate(0, -148);
                    B.g.rotate(t * 0.7);
                    for (let j = 0; j < 4; j++) {
                      B.g.rotate(Math.PI / 2);
                      line(
                        [
                          [0, 0],
                          [0, -92],
                        ],
                        5,
                        p.leafD,
                      );
                      form(
                        poly([
                          [3, -26],
                          [24, -26],
                          [24, -92],
                          [3, -92],
                        ]),
                        p.cloud2,
                        { s: 4, r: 2 },
                      );
                    }
                    fill(circ(0, 0, 8), p.acc);
                  },
                  0.95,
                );
              },
              31,
            );
            each(
              v,
              260,
              (i, x, h) => {
                if (h(1) > 0.4)
                  roundTree(
                    x + h(2) * 160,
                    f(x + h(2) * 160) + 10,
                    0.9 + h(3) * 0.4,
                    h(4) > 0.75 ? p.leafC : p.leafA,
                    h(4) > 0.75 ? p.leafD : p.leafB,
                    0.02 * s(t * 2 + i),
                  );
              },
              41,
            );
          },
        ],
        [
          0.84,
          (v) => {
            const f = (x) => 872 + 14 * s(x / 260 + 3);
            hill(v, f, mix(p.mid, p.near, 0.55), mix(p.midT, p.nearT, 0.4), 9);
            const wd = mix("#FFE3C2", p.shade, 0.18);
            each(
              v,
              92,
              (i, x) => {
                if (((i % 17) + 17) % 17 > 11) return;
                const y = f(x);
                form(rrect(x - 8, y - 66, 16, 78, 6), wd, { s: 5, r: 2 });
                line(
                  [
                    [x, y - 46],
                    [x + 92, f(x + 92) - 46],
                  ],
                  9,
                  wd,
                );
                line(
                  [
                    [x, y - 20],
                    [x + 92, f(x + 92) - 20],
                  ],
                  9,
                  wd,
                );
              },
              51,
            );
          },
        ],
        [
          1,
          (v) => {
            const q = hill(v, N, p.near, p.nearT, 10);
            tufts(v, N, p.nearT, t);
            inside(q, () => {
              each(
                v,
                330,
                (i, x, h) => {
                  fill(
                    ell(x + h(1) * 200, 985 + h(2) * 90, 60 + h(3) * 40, 15),
                    mix(p.near, p.front, 0.35),
                  );
                },
                61,
              );
              each(
                v,
                120,
                (i, x, h) => {
                  for (let j = 0; j < 2; j++)
                    curve(
                      [x + h(j) * 100, 960 + h(j + 3) * 110],
                      [x + h(j) * 100 + 8, 950 + h(j + 3) * 110],
                      [x + h(j) * 100 + 18, 962 + h(j + 3) * 110],
                      4,
                      p.nearT,
                    );
                },
                62,
              );
            });
            each(
              v,
              165,
              (i, x, h) => {
                if (h(1) > 0.35)
                  flower(
                    x + h(2) * 130,
                    965 + h(3) * 90,
                    0.8 + h(4) * 0.4,
                    ["#FF7DA8", "#FF5D73", "#FFF0F5", "#B98CFF"][Math.floor(h(5) * 4)],
                    t,
                  );
              },
              71,
            );
          },
        ],
        [
          1.4,
          (v) =>
            each(v, 1950, (i, x) => {
              bush(x - 10, 1135, 1.05, p.front, t);
              bush(x + 1915, 1145, 1.15, p.front, t, -1);
            }),
        ],
      ];
    },
  };

  // ---- night hills: the projector scene's own world
  L.night_hills = {
    ground: 902,
    time: "night",
    layers: (p, t, o) => {
      const N = (x) => 900 + 14 * s(x / 260 + 1) + 5 * s(x / 110);
      return [
        [0, () => sky(p)],
        [0.16, (v) => bars(v, p, t, 130, 0.6)],
        [0.2, (v) => stars(v, p, t)],
        [
          0.3,
          (v) =>
            each(v, 2100, (i, x) => {
              planet(x + 250, 300 + s(t) * 5, 58, "#FF9A5C", "#F2696B", "#FFD9A0");
              planet(x + 905, 150, 24, "#4FD6DD", "#2AA7C4");
              planet(x + 1795, 470, 36, "#FF7DA8", "#C94C97");
              planet(x + 1450, 120, 15, "#FFD257", "#F39A2D");
            }),
        ],
        [
          0.62,
          (v) => {
            hill(v, H1, p.far, p.farT, 10);
            each(
              v,
              190,
              (i, x, h) => {
                if (h(1) > 0.38) {
                  const X = x + h(2) * 130;
                  roundTree(
                    X,
                    H1(X) + 8,
                    0.7 + h(3) * 0.45,
                    p.leafA,
                    p.leafB,
                    0.02 * s(t * 2 + i),
                    h(4) > 0.8 ? 1 : 0,
                  );
                }
              },
              14,
            );
          },
        ],
        [
          0.82,
          (v) => {
            hill(v, H2, p.mid, p.midT, 10);
            each(
              v,
              420,
              (i, x, h) => {
                if (h(1) > 0.3) {
                  const X = x + h(2) * 260;
                  roundTree(
                    X,
                    H2(X) + 10,
                    1 + h(3) * 0.4,
                    p.leafC,
                    p.leafD,
                    0.025 * s(t * 2.3 + i),
                  );
                  if (h(4) > 0.4)
                    roundTree(X + 74, H2(X + 74) + 10, 0.8, p.leafC, p.leafD, 0.025 * s(t * 2 + i));
                }
              },
              24,
            );
            each(
              v,
              1500,
              (i, x, h) => {
                const X = x + 620,
                  y = H2(X) + 10;
                at(
                  X,
                  y,
                  () => {
                    form(rrect(-40, -46, 80, 50, 5), mix(p.mid, "#FF7DA8", 0.3), { s: 12, r: 3 });
                    form(
                      poly([
                        [-54, -42],
                        [0, -88],
                        [54, -42],
                      ]),
                      p.leafD,
                      { s: 9, r: 3 },
                    );
                    fill(rrect(-28, -32, 20, 18, 4), p.acc);
                    fill(rrect(10, -32, 18, 36, 8), p.leafD);
                    B.glow(-18, -23, 60, p.acc, 0.35);
                  },
                  0.95,
                );
              },
              34,
            );
          },
        ],
        [
          1,
          (v) => {
            const q = hill(v, N, p.near, p.nearT, 10);
            tufts(v, N, p.nearT, t);
            inside(q, () =>
              each(
                v,
                410,
                (i, x, h) =>
                  fill(
                    ell(x + h(1) * 260, 990 + h(2) * 60, 46 + h(3) * 40, 11 + h(4) * 10),
                    mix(p.near, p.front, 0.55),
                  ),
                44,
              ),
            );
            each(
              v,
              370,
              (i, x, h) => {
                if (h(1) > 0.3) {
                  const c = ["#FF5D73", "#1CC9BE", "#FF9A4C"][Math.floor(h(2) * 3)],
                    X = x + h(3) * 240,
                    y = 1006 + h(4) * 26;
                  mush(X, y, 0.95, c, t);
                  if (h(5) > 0.4) mush(X + 46, y + 10, 0.62, c, t);
                }
              },
              54,
            );
          },
        ],
        [
          1.4,
          (v) =>
            each(v, 1950, (i, x) => {
              bush(x - 10, 1130, 1.05, p.front, t);
              bush(x + 1920, 1140, 1.15, p.front, t, -1);
            }),
        ],
      ];
    },
  };

  // ---- sky: up among the clouds
  L.sky = {
    ground: 900,
    time: "day",
    floaty: 1,
    layers: (p, t, o) => {
      const bank = (v, y, step, z, c, c2, sp, seed) => {
        each(
          v,
          step,
          (i, x, h) => {
            const X = x + h(1) * step * 0.35 + t * sp,
              Y = y + h(2) * 46;
            form(
              puff(
                [
                  [-190, 60, 0],
                  [-216, 10, 0.42],
                  [-140, -54, 0.44],
                  [-40, -98, 0.44],
                  [74, -82, 0.44],
                  [166, -28, 0.44],
                  [214, 30, 0.4],
                  [190, 60, 0],
                ].map((q) => [X + q[0] * z, Y + q[1] * z, q[2]]),
              ),
              { b: c2, s: c, r: p.star > 0.5 ? "#CDB9FF" : "#FFFFFF" },
              { s: 15 * z, r: 6 },
            );
          },
          seed,
        );
        B.g.fillStyle = c2;
        B.g.fillRect(v[0] - 60, y + 4 * z, v[1] - v[0] + 120, 1500);
      };
      return [
        [0, () => sky(p)],
        [0.12, (v) => stars(v, p, t, 1, 820)],
        [0.16, (v) => bars(v, p, t, 90, 0.35)],
        [
          0.3,
          (v) => {
            each(v, 800, (i, x, h) =>
              cloud(
                x + h(1) * 420 + t * 8,
                160 + h(2) * 220,
                0.6 + h(3) * 0.5,
                mix(p.cloud, p.sky[2], 0.45),
                mix(p.cloud2, p.sky[2], 0.25),
              ),
            );
          },
        ],
        [
          0.42,
          (v) =>
            bank(
              v,
              800,
              330,
              0.8,
              mix(p.cloud, p.sky[2], 0.55),
              mix(p.cloud2, p.sky[3], 0.5),
              6,
              2,
            ),
        ],
        [
          0.55,
          (v) =>
            each(v, 1900, (i, x) => {
              const X = x + 1480,
                Y = 330 + s(t * 0.8) * 16;
              at(
                X,
                Y,
                () => {
                  const q = circ(0, 0, 82);
                  line(
                    [
                      [-40, 66],
                      [-22, 128],
                    ],
                    4,
                    "#5B2A7E",
                  );
                  line(
                    [
                      [40, 66],
                      [22, 128],
                    ],
                    4,
                    "#5B2A7E",
                  );
                  form(q, "#FF5D73", { s: 24, r: 6 });
                  inside(q, () => {
                    fill(ell(0, 0, 30, 90), "#FFF0D6");
                    fill(rrect(-90, 26, 180, 14, 0), B.rgba("#5B2A7E", 0.25));
                  });
                  form(rrect(-25, 124, 50, 36, 9), "#C9774A", { s: 8, r: 3 });
                  line(
                    [
                      [-25, 136],
                      [25, 136],
                    ],
                    4,
                    "#8A4B48",
                  );
                },
                0.8,
                0.8,
                0.04 * s(t),
              );
            }),
        ],
        [
          0.72,
          (v) =>
            bank(
              v,
              858,
              360,
              0.95,
              mix(p.cloud, p.sky[2], 0.3),
              mix(p.cloud2, p.sky[3], 0.22),
              9,
              7,
            ),
        ],
        [
          1,
          (v) => {
            bank(v, 935, 400, 1.05, p.cloud, p.cloud2, 0, 9);
            each(
              v,
              300,
              (i, x, h) => {
                const X = x + h(1) * 180,
                  y = 1000 + h(2) * 60;
                curve([X - 40, y], [X - 20, y + 26], [X, y], 7, p.cloud);
                curve([X, y], [X + 24, y + 30], [X + 52, y], 7, p.cloud);
              },
              12,
            );
          },
        ],
        [
          1.45,
          (v) =>
            each(v, 1950, (i, x) => {
              B.alpha(0.95, () => {
                cloud(
                  x - 30,
                  1080,
                  1.5,
                  mix(p.cloud, p.sky[1], 0.5),
                  mix(p.cloud2, p.sky[2], 0.42),
                );
                cloud(
                  x + 1960,
                  1090,
                  1.7,
                  mix(p.cloud, p.sky[1], 0.5),
                  mix(p.cloud2, p.sky[2], 0.42),
                );
              });
            }),
        ],
      ];
    },
  };

  // ---- space: planets, dust, the curve of a world to stand on
  L.space = {
    ground: 925,
    time: "night",
    floaty: 1,
    light: { rim: "#9BE4FF", shade: "#2A1470", amb: "#3A2A9C", ak: 0.08 },
    layers: (p0, t, o) => {
      const p = TIME.night,
        g0 = (x) => 915 + 22 * Math.pow(((x - 960) % 2400) / 960, 2) * 2.2;
      return [
        [
          0,
          () => {
            const g = B.g,
              q = g.createLinearGradient(0, 0, 0, 1080);
            [
              [0, "#0B0630"],
              [0.5, "#1D0F5E"],
              [0.8, "#3B1C8E"],
              [1, "#5A2AA8"],
            ].forEach((a) => q.addColorStop(...a));
            g.fillStyle = q;
            g.fillRect(-400, -1400, 2800, 3000);
          },
        ],
        [
          0.08,
          (v) => {
            B.screen(() => {
              each(v, 1200, (i, x, h) => {
                B.glow(x + 300, 320 + h(1) * 200, 560, "#B23AA8", 0.32);
                B.glow(x + 850, 560, 480, "#2A8FD8", 0.26);
              });
            });
          },
        ],
        [0.14, (v) => stars(v, { star: 1 }, t, 1.4, 1300, 6)],
        [0.2, (v) => stars(v, { star: 0.9 }, t + 4, 0.7, 1300, 8)],
        [
          0.3,
          (v) =>
            each(v, 2300, (i, x) => {
              planet(x + 1530, 300 + 5 * s(t * 0.7), 150, "#1CC9BE", "#12A5A8", "#CDB9FF");
              planet(x + 260, 210, 40, "#FF7DA8", "#C94C97");
              planet(x + 820, 130, 18, "#FFD257", "#F39A2D");
            }),
        ],
        [
          0.45,
          (v) =>
            each(v, 2300, (i, x) => {
              planet(x + 330, 640 + 6 * s(t * 0.9), 78, "#FF9A5C", "#F2696B", "#FFD9A0");
              planet(x + 1240, 560, 26, "#8E6BE8", "#6A3CC0");
              const u = (t * 0.16 + 0.1) % 1;
              if (u < 0.5) {
                const X = x + 1900 - u * 2600,
                  Y = 60 + u * 760;
                B.alpha(s(u * 2 * Math.PI), () => {
                  B.g.save();
                  B.g.translate(X, Y);
                  B.g.rotate(-0.284);
                  fill(
                    blob(
                      [
                        [0, -7],
                        [230, 0],
                        [0, 7],
                        [-9, 0],
                      ],
                      0.4,
                    ),
                    "#FFF3C4",
                  );
                  B.g.restore();
                  fill(circ(X, Y, 8), "#FFFFFF");
                });
              }
            }),
        ],
        [
          0.68,
          (v) =>
            each(
              v,
              330,
              (i, x, h) => {
                if (h(1) > 0.35) {
                  const X = x + h(2) * 200,
                    Y = 740 + h(3) * 80 + s(t + i) * 8,
                    r = 12 + h(4) * 22;
                  at(
                    X,
                    Y,
                    () => {
                      form(
                        blob([
                          [-r, -r * 0.3],
                          [-r * 0.3, -r],
                          [r * 0.7, -r * 0.7],
                          [r, r * 0.2],
                          [r * 0.3, r],
                          [-r * 0.8, r * 0.6],
                        ]),
                        "#6D45B8",
                        { s: r * 0.5, r: 3 },
                      );
                      fill(circ(-r * 0.1, r * 0.1, r * 0.22), "#4B2A94");
                    },
                    1,
                    1,
                    t * 0.3 + i,
                  );
                }
              },
              16,
            ),
        ],
        [
          1,
          (v) => {
            const f = (x) => 922 + 16 * s(x / 330 + 1.2);
            const q = hill(v, f, "#6D45B8", "#A98BFF", 9);
            inside(q, () =>
              each(
                v,
                230,
                (i, x, h) => {
                  const X = x + h(1) * 150,
                    y = 975 + h(2) * 110,
                    r = 24 + h(3) * 40;
                  fill(ell(X, y, r, r * 0.32), "#4B2A94");
                  fill(ell(X + r * 0.05, y + r * 0.07, r * 0.85, r * 0.24), "#5C37A6");
                },
                26,
              ),
            );
            each(
              v,
              700,
              (i, x, h) => {
                const X = x + h(1) * 480,
                  y = f(X) + 8,
                  z = 0.8 + h(2) * 0.5;
                at(
                  X,
                  y,
                  () => {
                    for (const d of [-1, 0, 1])
                      form(
                        poly([
                          [d * 20 - 12, 0],
                          [d * 26 - 6, -44 - (d ? 0 : 26)],
                          [d * 26 + 8, -44 - (d ? 0 : 26)],
                          [d * 20 + 14, 0],
                        ]),
                        d ? "#1CC9BE" : "#4FE3D8",
                        { s: 7, r: 3 },
                      );
                  },
                  z,
                );
              },
              36,
            );
          },
        ],
        [
          1.4,
          (v) =>
            each(v, 1950, (i, x) => {
              form(
                blob([
                  [x - 160, 1180],
                  [x - 120, 960],
                  [x + 20, 930],
                  [x + 110, 1010],
                  [x + 210, 1060],
                  [x + 260, 1200],
                ]),
                { b: "#1B0F4A", s: "#120836", r: "#4B2A94" },
                { s: 30, r: 6 },
              );
              form(
                blob([
                  [x + 1650, 1200],
                  [x + 1690, 1070],
                  [x + 1820, 980],
                  [x + 1960, 940],
                  [x + 2100, 1000],
                  [x + 2120, 1200],
                ]),
                { b: "#1B0F4A", s: "#120836", r: "#4B2A94" },
                { s: 30, r: 6 },
              );
            }),
        ],
      ];
    },
  };

  // ---- city street: shops with awnings, windows that light up, a little three-wheeler going by
  const COL = ["#FF7DA8", "#FFB64C", "#1CC9BE", "#8E6BE8", "#FF8F6B", "#5DB4FB"];
  L.city_street = {
    ground: 925,
    time: "day",
    layers: (p, t, o) => {
      const night = p.star > 0.1 || p.win === "#FFD98A",
        wash = (c) =>
          p.star > 0.1 ? mix(c, "#7A2CA8", p.star > 0.5 ? 0.5 : 0.28) : mix(c, p.shade, 0.04);
      const block = (x, w, h, c, z, far) => {
        const y0 = 930;
        const q = rrect(x, y0 - h, w, h + 80, 8);
        if (far) fill(q, c);
        else form(q, c, { s: 22, r: 5 });
      };
      return [
        [0, () => sky(p)],
        [0.12, (v) => stars(v, p, t, 1, 520)],
        [
          0.2,
          (v) => {
            bars(v, p, t, 100, 0.3);
            each(v, 800, (i, x, h) => {
              if (p.star < 0.5)
                cloud(
                  x + h(1) * 420 + t * 8,
                  150 + h(2) * 150,
                  0.6 + h(3) * 0.4,
                  mix(p.cloud, p.sky[2], 0.3),
                  p.cloud2,
                );
            });
          },
        ],
        [
          0.32,
          (v) =>
            each(
              v,
              124,
              (i, x, h) => {
                const H = 300 + h(1) * 330;
                block(x, 128, H, mix(p.far, p.sky[2], 0.35), 1, 1);
                if (h(3) > 0.6)
                  fill(rrect(x + 50, 930 - H - 40, 8, 44, 3), mix(p.far, p.sky[2], 0.35));
                for (let a = 0; a < 3; a++)
                  for (let b = 0; b < 6; b++)
                    if (hash(i * 7 + a, b) > 0.5)
                      fill(
                        rrect(x + 18 + a * 34, 930 - H + 28 + b * 42, 15, 20, 4),
                        mix(p.win, p.far, 0.45),
                      );
              },
              4,
            ),
        ],
        [
          0.55,
          (v) =>
            B.tile(p.id && "c55" + p.id, v, 236 * 9, 180, 780, () => {
              for (let i = 0; i < 9; i++) {
                const x = i * 236,
                  h = (k) => hash(i * 1.31 + 9, k);
                const H = 370 + h(1) * 250,
                  c = mix(wash(COL[Math.floor(h(2) * 6)]), p.sky[2], 0.36);
                block(x, 240, H, c, 1, 1);
                fill(rrect(x - 6, 930 - H - 12, 252, 24, 8), mix(c, "#FFFFFF", 0.25));
                if (h(5) > 0.5) {
                  fill(rrect(x + 150, 930 - H - 62, 56, 52, 8), mix(c, p.shade, 0.35));
                  fill(rrect(x + 146, 930 - H - 68, 64, 12, 6), mix(c, p.shade, 0.2));
                }
                for (let a = 0; a < 4; a++)
                  for (let b = 0; b < 5; b++) {
                    const lit = hash(i * 11 + a, b) > 0.4,
                      X = x + 24 + a * 52,
                      Y = 930 - H + 42 + b * 72;
                    fill(rrect(X, Y, 32, 42, 6), lit ? mix(p.win, c, 0.15) : mix(c, p.shade, 0.35));
                    fill(rrect(X - 4, Y + 42, 40, 7, 3), mix(c, "#FFFFFF", 0.3));
                  }
              }
            }),
        ],
        [
          0.8,
          (v) =>
            B.tile(p.id && "c80" + p.id, v, 430 * 5, 260, 720, () => {
              for (let i = 0; i < 5; i++) {
                const x = i * 430;
                const n = ((i % 5) + 5) % 5,
                  c = wash(["#FF8F6B", "#1CC9BE", "#FFB64C", "#FF7DA8", "#8E6BE8"][n]),
                  aw = wash(["#FF4F5E", "#FFC93C", "#5B3FD0", "#1CA7A8", "#FF8F45"][n]),
                  H = 520 + (n % 2) * 90,
                  y0 = 915;
                const q = rrect(x + 4, y0 - H, 422, H + 60, 10);
                form(q, c, { s: 26, r: 5 });
                form(rrect(x - 6, y0 - H - 16, 442, 30, 10), mix(c, "#FFFFFF", 0.3), {
                  s: 8,
                  r: 3,
                });
                for (let a = 0; a < 3; a++) {
                  const X = x + 48 + a * 122,
                    Y = y0 - H + 58;
                  form(
                    rrect(X, Y, 82, 104, a === 1 && n % 2 ? 40 : 10),
                    { b: p.win, s: mix(p.win, "#FF8F45", 0.35), r: "#FFFFFF" },
                    { s: 9, r: 3 },
                  );
                  line(
                    [
                      [X + 41, Y + 4],
                      [X + 41, Y + 100],
                    ],
                    6,
                    mix(c, "#FFFFFF", 0.3),
                  );
                  line(
                    [
                      [X + 4, Y + 50],
                      [X + 78, Y + 50],
                    ],
                    6,
                    mix(c, "#FFFFFF", 0.3),
                  );
                  form(rrect(X - 9, Y + 102, 100, 14, 6), mix(c, p.shade, 0.25), { s: 4, r: 2 });
                  if ((a + n) % 2)
                    for (let k = 0; k < 4; k++) {
                      fill(
                        circ(X + 8 + k * 22, Y + 94 + (k % 2) * 4, 12),
                        k % 2 ? "#3BD08A" : "#1F9A86",
                      );
                      fill(circ(X + 10 + k * 22, Y + 88, 5), "#FF7DA8");
                    }
                }
                // the shop below
                const sy = y0 - 292;
                form(
                  rrect(x + 34, sy, 362, 292, 8),
                  { b: mix("#3B1E72", p.win, night ? 0.28 : 0.1), s: "#2A1458", r: "#5B3AA0" },
                  { s: 14, r: 3 },
                );
                for (let r = 0; r < 2; r++) {
                  fill(rrect(x + 52, sy + 126 + r * 70, 326, 8, 3), "#8E5BB8");
                  for (let k = 0; k < 8; k++) {
                    const jc = COL[(k + r + n) % 6];
                    form(rrect(x + 62 + k * 39, sy + 92 + r * 70, 27, 34, 7), wash(jc), {
                      s: 6,
                      r: 2,
                    });
                    fill(rrect(x + 64 + k * 39, sy + 87 + r * 70, 23, 8, 3), "#FFF0D6");
                  }
                }
                form(rrect(x + 34, y0 - 74, 362, 78, 8), mix(c, p.shade, 0.3), { s: 10, r: 4 });
                form(rrect(x + 26, y0 - 86, 378, 18, 8), "#FFE3B8", { s: 5, r: 3 });
                const W = 392 / 8;
                for (let k = 0; k < 8; k++) {
                  const cc = k % 2 ? "#FFF6EA" : aw,
                    X = x + 19 + k * W,
                    pth = new Path2D();
                  pth.moveTo(X + 4, sy - 34);
                  pth.lineTo(X + W - 4 + (k - 3.5) * 0, sy - 34);
                  pth.lineTo(X + W, sy + 36);
                  pth.arc(X + W / 2, sy + 36, W / 2, 0, Math.PI);
                  pth.closePath();
                  form(pth, k % 2 ? mix(cc, p.shade, p.star * 0.3) : cc, { s: 6, r: 2 });
                }
                form(rrect(x + 16, sy - 46, 398, 18, 8), mix(aw, p.shade, 0.2), { s: 5, r: 3 });
              }
            }),
        ],
        [
          0.9,
          (v) => {
            B.g.fillStyle = mix(p.stone, p.shade, 0.12);
            B.g.fillRect(v[0] - 60, 905, v[1] - v[0] + 120, 900);
            fill(rrect(v[0] - 60, 905, v[1] - v[0] + 120, 10, 0), mix(p.stone, "#FFFFFF", 0.35));
            each(v, 1290, (i, x) => {
              const X = x + 640,
                c = mix("#3A2570", p.shade, 0.2);
              line(
                [
                  [X, 930],
                  [X, 470],
                ],
                11,
                c,
              );
              curve([X, 474], [X, 424], [X + 46, 424], 10, c);
              form(rrect(X - 15, 896, 30, 32, 7), c, { s: 7, r: 3 });
              form(
                blob(
                  [
                    [X + 34, 416],
                    [X + 92, 414],
                    [X + 98, 436],
                    [X + 30, 438],
                  ],
                  0.5,
                ),
                c,
                { s: 0, r: 3 },
              );
              if (night) {
                fill(ell(X + 64, 438, 26, 6), "#FFF0B8");
                B.screen(() => B.glow(X + 64, 446, 210, "#FFD257", 0.5));
              }
            });
            const sp = 2700,
              X = (t * 150) % sp,
              base = Math.floor(v[0] / sp) * sp;
            for (let k = 0; k < 3; k++) auto(base + X + k * sp, 912 + s(t * 16) * 1.5, 1.05, t, p);
          },
        ],
        [
          1,
          (v) => {
            const st = mix(p.stone, p.shade, 0.04);
            B.g.fillStyle = st;
            B.g.fillRect(v[0] - 60, 930, v[1] - v[0] + 120, 900);
            fill(rrect(v[0] - 60, 924, v[1] - v[0] + 120, 12, 0), mix(st, "#FFFFFF", 0.5));
            each(v, 170, (i, x) => {
              line(
                [
                  [x, 940],
                  [x - 70, 1180],
                ],
                5,
                mix(st, p.shade, 0.2),
              );
            });
            fill(rrect(v[0] - 60, 1004, v[1] - v[0] + 120, 5, 0), mix(st, p.shade, 0.2));
            each(v, 1240, (i, x) => {
              at(
                x + 90,
                962,
                () => {
                  fill(ell(0, 0, 40, 9), B.rgba(p.shade, 0.35));
                  form(
                    poly([
                      [-34, -58],
                      [34, -58],
                      [24, 0],
                      [-24, 0],
                    ]),
                    "#FF8F6B",
                    { s: 10, r: 4 },
                  );
                  form(rrect(-40, -70, 80, 18, 8), "#FFAE8C", { s: 5, r: 3 });
                  for (let k = 0; k < 6; k++) {
                    B.g.save();
                    B.g.translate(0, -66);
                    B.g.rotate(-0.95 + k * 0.38 + 0.02 * s(t * 2 + k));
                    form(
                      blob(
                        [
                          [-11, 0],
                          [-15, -56],
                          [0, -112 + Math.abs(k - 2.5) * 12],
                          [15, -56],
                          [11, 0],
                        ],
                        0.8,
                      ),
                      k % 2 ? "#1FB386" : "#3BD08A",
                      { s: 7, r: 3 },
                    );
                    B.g.restore();
                  }
                },
                1.05,
              );
            });
          },
        ],
        [
          1.4,
          (v) =>
            each(v, 2050, (i, x) => {
              bush(x - 20, 1140, 1.0, p.star > 0.1 ? p.front : mix("#0E6E66", p.shade, 0.35), t);
              bush(
                x + 1930,
                1150,
                1.1,
                p.star > 0.1 ? p.front : mix("#0E6E66", p.shade, 0.35),
                t,
                -1,
              );
            }),
        ],
      ];
    },
  };
  const auto = (x, y, z, t, p) =>
    at(
      x,
      y,
      () => {
        fill(ell(0, 0, 130, 12), B.rgba(p.shade, 0.35));
        const b = new Path2D(
          "M-110 -28 L-112 -92 Q-110 -122 -78 -122 L46 -122 Q72 -120 84 -84 L100 -52 Q116 -48 116 -28 Z",
        );
        form(b, "#FFD23F", { s: 14, r: 5 });
        inside(b, () => {
          fill(rrect(-130, -62, 270, 50, 0), "#1F9A86");
          fill(rrect(-130, -66, 270, 8, 0), "#FFF3C4");
        });
        fill(
          blob(
            [
              [-88, -72],
              [-86, -104],
              [-30, -106],
              [-30, -72],
            ],
            0.4,
          ),
          "#3B1E72",
        );
        fill(
          blob(
            [
              [-14, -72],
              [-14, -106],
              [44, -106],
              [66, -72],
            ],
            0.4,
          ),
          "#BFF2F5",
        );
        form(
          blob(
            [
              [-116, -118],
              [-80, -138],
              [40, -138],
              [66, -116],
            ],
            0.6,
          ),
          "#1F9A86",
          { s: 6, r: 4 },
        );
        fill(circ(108, -44, 8), "#FFF3C4");
        for (const X of [-70, 78]) {
          form(circ(X, -20, 24), "#3A2570", { s: 7, r: 3 });
          fill(circ(X, -20, 10), "#CDB9FF");
          line(
            [
              [X, -20],
              [X + Math.cos(t * 9) * 9, -20 + s(t * 9) * 9],
            ],
            3,
            "#5B2A7E",
          );
        }
      },
      z,
    );

  // ---- room: a cosy room, or a small shop with a counter ("kind":"shop")
  L.room = {
    ground: 950,
    time: "night",
    kinds: { home: 1, shop: 1 },
    layers: (p, t, o) => {
      const shop = o.kind === "shop",
        wA = shop ? mix(p.wallA, "#1CA7A8", 0.55) : p.wallA,
        wB = shop ? mix(p.wallB, "#0E6E86", 0.6) : p.wallB,
        wood = mix("#C9774A", p.shade, p.star > 0.5 ? 0.35 : 0.08);
      const win = (x, y, w, h) => {
        form(rrect(x - 16, y - 16, w + 32, h + 32, 20), "#FFE3C2", { s: 9, r: 4 });
        const q = rrect(x, y, w, h, 10);
        B.g.save();
        B.g.clip(q);
        B.g.save();
        B.g.translate(0, y - 60);
        B.g.scale(1, (h + 90) / 1080);
        const g = B.g,
          k = g.createLinearGradient(0, 0, 0, 1080);
        [0, 0.36, 0.64, 0.85, 1].forEach((a, i) => k.addColorStop(a, p.sky[i]));
        g.fillStyle = k;
        g.fillRect(x, 0, w, 1080);
        g.restore();
        if (p.star > 0.4) {
          for (let i = 0; i < 14; i++)
            B.alpha(0.5 + 0.5 * s(t * 3 + i), () =>
              fill(
                circ(x + hash(i, 1) * w, y + hash(i, 2) * h * 0.7, 1.5 + hash(i, 3) * 2),
                "#FFF3F9",
              ),
            );
          form(circ(x + w * 0.7, y + h * 0.3, 26), "#FFF0BE", { s: 8, r: 3 });
        } else cloud(x + ((t * 9 + 60) % (w + 260)) - 80, y + h * 0.36, 0.42, p.cloud, p.cloud2);
        fill(ell(x + w * 0.25, y + h + 24, w * 0.6, 76), p.farT);
        fill(ell(x + w * 0.8, y + h + 34, w * 0.6, 70), p.mid);
        roundTree(x + w * 0.3, y + h - 30, 0.62, p.leafA, p.leafB, 0);
        B.g.restore();
        line(
          [
            [x + w / 2, y],
            [x + w / 2, y + h],
          ],
          11,
          "#FFE3C2",
        );
        line(
          [
            [x, y + h * 0.48],
            [x + w, y + h * 0.48],
          ],
          11,
          "#FFE3C2",
        );
        form(rrect(x - 30, y + h + 12, w + 60, 20, 8), "#FFE3C2", { s: 6, r: 3 });
      };
      const wall = (v) => {
        B.g.fillStyle = wA;
        B.g.fillRect(v[0] - 80, -1400, v[1] - v[0] + 160, 2400);
        each(v, 180, (i, x) => {
          B.g.fillStyle = mix(wA, wB, 0.32);
          B.g.fillRect(x, -1400, 90, 2400);
        });
      };
      const jars = (x, y, w, seed) => {
        form(rrect(x, y, w, 20, 7), wood, { s: 6, r: 3 });
        let X = x + 16,
          k = 0;
        while (X < x + w - 50) {
          const h = hash(k, seed),
            W = 40 + h * 26,
            HH = 58 + hash(k, seed + 1) * 46,
            c = COL[Math.floor(hash(k, seed + 2) * 6)];
          if (hash(k, seed + 3) > 0.35) {
            form(
              rrect(X, y - HH, W, HH, 12),
              { b: mix(c, "#FFFFFF", 0.12), s: mix(c, p.shade, 0.4), r: "#FFFFFF" },
              { s: 9, r: 3 },
            );
            fill(rrect(X + 4, y - HH - 11, W - 8, 15, 6), "#FFE3B8");
            fill(rrect(X + 7, y - HH * 0.62, W - 14, HH * 0.3, 5), "#FFF6EA");
          } else {
            form(rrect(X, y - HH * 0.8, W + 8, HH * 0.8, 6), c, { s: 9, r: 3 });
            B.spark(X + W / 2 + 4, y - HH * 0.4, 13, "#FFF0D6");
          }
          X += W + 15;
          k++;
        }
      };
      const books = (x, y, w, seed) => {
        form(rrect(x, y, w, 20, 7), wood, { s: 6, r: 3 });
        let X = x + 14,
          k = 0;
        while (X < x + w - 40) {
          const W = 17 + hash(k, seed) * 17,
            HH = 66 + hash(k, seed + 1) * 40,
            c = COL[Math.floor(hash(k, seed + 2) * 6)],
            lean = hash(k, seed + 3) > 0.86;
          at(
            X + W / 2,
            y,
            () => {
              form(rrect(-W / 2, -HH, W, HH, 4), c, { s: 6, r: 2 });
              fill(rrect(-W / 2 + 3, -HH + 13, W - 6, 6, 2), "#FFF0D6");
            },
            1,
            1,
            lean ? 0.16 : 0,
          );
          X += W + (lean ? 18 : 3);
          k++;
          if (hash(k, seed + 4) > 0.85) X += 34;
        }
      };
      return [
        [0.45, (v) => wall(v)],
        [
          0.55,
          (v) => {
            B.tile(p.id && "r55" + p.id + (shop ? "s" : "h"), v, 2100, 0, 860, () => {
              const x = 0;
              if (shop) {
                for (let r = 0; r < 4; r++) jars(x + 130, 240 + r * 160, 560, 3 + r);
                for (let r = 0; r < 4; r++) jars(x + 790, 240 + r * 160, 560, 13 + r);
                for (let k = 0; k < 9; k++) {
                  const X = x + 60 + k * 225;
                  curve([X, 70], [X + 112, 122], [X + 225, 70], 4, "#5B2A7E");
                  for (let j = 1; j < 4; j++) {
                    const u = j / 4,
                      q = B.bez([X, 70], [X + 112, 122], [X + 225, 70], u);
                    fill(
                      poly([
                        [q[0] - 17, q[1]],
                        [q[0] + 17, q[1]],
                        [q[0], q[1] + 36],
                      ]),
                      COL[(k * 3 + j) % 6],
                    );
                  }
                }
              } else {
                books(x + 170, 330, 520, 2);
                books(x + 170, 500, 520, 9);
                form(rrect(x + 800, 230, 210, 170, 12), "#FFD257", { s: 9, r: 4 });
                B.inside(rrect(x + 816, 246, 178, 138, 6), () => {
                  fill(rrect(x + 816, 246, 178, 138, 0), "#8DE8F2");
                  fill(circ(x + 940, 292, 20), "#FFF0BE");
                  fill(ell(x + 850, 392, 90, 50), "#3BD08A");
                  fill(ell(x + 950, 396, 80, 38), "#1F9A86");
                });
              }
            });
            each(v, 2100, (i, x) => {
              if (shop) {
                win(x + 1500, 190, 300, 330);
                return;
              }
              win(x + 1180, 200, 380, 400);
              at(
                x + 1800,
                150,
                () => {
                  line(
                    [
                      [0, -400],
                      [0, 30],
                    ],
                    6,
                    "#5B2A7E",
                  );
                  form(
                    poly([
                      [-34, 30],
                      [34, 30],
                      [84, 110],
                      [-84, 110],
                    ]),
                    "#FF5D73",
                    { s: 18, r: 5 },
                  );
                  fill(ell(0, 111, 80, 9), "#FFF0B8");
                  B.screen(() => B.glow(0, 130, 420, "#FFD98A", p.star > 0.4 ? 0.5 : 0.22));
                },
                1,
                1,
                0.02 * s(t),
              );
            });
          },
        ],
        [
          0.75,
          (v) => {
            const y = 836;
            B.g.fillStyle = mix(wB, p.shade, 0.2);
            B.g.fillRect(v[0] - 80, y, v[1] - v[0] + 160, 40);
            fill(rrect(v[0] - 80, y, v[1] - v[0] + 160, 9, 0), mix(wA, "#FFFFFF", 0.3));
            each(v, 2100, (i, x) => {
              if (shop) return;
              at(x + 1010, 880, () => {
                form(rrect(-190, -96, 380, 100, 14), mix(wood, "#FFB64C", 0.3), { s: 16, r: 5 });
                form(rrect(-206, -114, 412, 26, 10), mix(wood, "#FFB64C", 0.5), { s: 7, r: 4 });
                for (const d of [-94, 94]) {
                  form(rrect(d - 78, -74, 156, 54, 9), wood, { s: 7, r: 3 });
                  fill(circ(d, -47, 8), "#FFD257");
                }
                B.THINGS &&
                  B.drawThing(
                    B.thing({ what: "cup", face: "none", colour: "teal" }),
                    -110,
                    -154,
                    44,
                    t,
                  );
                form(rrect(30, -142, 120, 27, 5), "#8E6BE8", { s: 6, r: 3 });
                form(rrect(42, -168, 100, 26, 5), "#FF7DA8", { s: 6, r: 3 });
              });
              at(x + 90, 905, () => {
                form(
                  poly([
                    [-44, -76],
                    [44, -76],
                    [32, 0],
                    [-32, 0],
                  ]),
                  "#FF8F6B",
                  { s: 12, r: 4 },
                );
                for (let k = 0; k < 7; k++) {
                  B.g.save();
                  B.g.translate(0, -72);
                  B.g.rotate(-1.05 + k * 0.35 + 0.015 * s(t * 1.7 + k));
                  form(
                    blob(
                      [
                        [-14, 0],
                        [-24, -100],
                        [0, -200 + Math.abs(k - 3) * 22],
                        [24, -100],
                        [14, 0],
                      ],
                      0.8,
                    ),
                    k % 2 ? "#1FB386" : "#3BD08A",
                    { s: 11, r: 4 },
                  );
                  B.g.restore();
                }
              });
            });
          },
        ],
        [
          1,
          (v) => {
            const fl = mix(wood, "#6A3CC0", 0.3);
            B.g.fillStyle = fl;
            B.g.fillRect(v[0] - 80, 876, v[1] - v[0] + 160, 1200);
            fill(rrect(v[0] - 80, 876, v[1] - v[0] + 160, 8, 0), mix(fl, "#FFFFFF", 0.28));
            for (const y of [930, 1004])
              line(
                [
                  [v[0] - 80, y],
                  [v[1] + 80, y],
                ],
                5,
                mix(fl, p.shade, 0.28),
                "butt",
              );
            each(v, 300, (i, x) => {
              line(
                [
                  [x, 884],
                  [x, 928],
                ],
                5,
                mix(fl, p.shade, 0.28),
              );
              line(
                [
                  [x + 150, 932],
                  [x + 150, 1002],
                ],
                5,
                mix(fl, p.shade, 0.28),
              );
              line(
                [
                  [x, 1006],
                  [x, 1200],
                ],
                5,
                mix(fl, p.shade, 0.28),
              );
            });
            each(v, 2100, (i, x) => {
              form(ell(x + 960, 968, 560, 50), shop ? "#FF8F6B" : "#8E6BE8", { s: 8, r: 4 });
              B.stroke(ell(x + 960, 966, 500, 38), 7, shop ? "#FFD257" : "#FF7DA8");
            });
          },
        ],
        [
          1.4,
          (v) =>
            each(v, 2050, (i, x) =>
              bush(
                x + 1950,
                1150,
                1.1,
                p.star > 0.4 ? p.front : mix("#0E6E66", p.shade, 0.35),
                t,
                -1,
              ),
            ),
        ],
      ];
    },
  };

  // ---- inside the body: a warm soft tunnel with red cells drifting by
  L.inside_body = {
    ground: 905,
    time: "day",
    floaty: 1,
    light: { rim: "#FFD9C4", shade: "#7A1250", amb: "#E8437A", ak: 0.06 },
    layers: (p, t, o) => {
      const H = p.heat || 0,
        Q = p.chill || 0,
        W = (d, cold, hot) => mix(mix(d, cold, Q), hot, H); // three looks: cool, ordinary, fever
      const wallP = (v, yt, yb, step, amp, c, top, seed) => {
        for (const up of [1, 0]) {
          const y = up ? yt : yb,
            d = up ? -1 : 1,
            q = new Path2D();
          const n0 = Math.floor(v[0] / step) - 1,
            n1 = Math.ceil(v[1] / step) + 1;
          q.moveTo(n0 * step, y + d * 1500);
          for (let i = n0; i <= n1; i++) {
            const x = i * step,
              k = y + d * hash(i, seed) * amp + s(t * 1.8 + i * 0.8 + seed) * 5;
            q.quadraticCurveTo(x - step / 2, k - d * amp * 1.5, x, k);
          }
          q.lineTo(n1 * step, y + d * 1500);
          q.closePath();
          fill(q, c);
          inside(q, () => B.stroke(q, 22, top));
        }
      };
      const cell = (x, y, r, rot, c) =>
        at(
          x,
          y,
          () => {
            form(ell(0, 0, r, r * 0.8), c, { s: r * 0.24, r: Math.max(3, r * 0.06) });
            fill(ell(0, 0, r * 0.52, r * 0.36), mix(B.amb(c), "#7A1250", 0.38));
            fill(ell(r * 0.05, r * 0.06, r * 0.46, r * 0.28), mix(B.amb(c), "#7A1250", 0.24));
          },
          1,
          1,
          rot,
        );
      const flow = (v, step, y0, y1, r0, r1, sp, c, seed) => {
        const off = t * sp;
        each(
          [v[0] - off, v[1] - off],
          step,
          (i, x, h) =>
            cell(
              x + off + h(1) * step * 0.6,
              lerp(y0, y1, h(2)) + s(t * 1.3 + i * 2) * 14,
              lerp(r0, r1, h(3)),
              h(4) * 6 + t * (h(5) - 0.5),
              c,
            ),
          seed,
        );
      };
      return [
        [
          0,
          () => {
            const g = B.g,
              q = g.createRadialGradient(1060, 500, 60, 960, 520, 1150);
            [
              [0, W("#FFC27A", "#F59AD0", "#FFF3A6")],
              [0.22, W("#FF8A5E", "#D06AC8", "#FFC63F")],
              [0.5, W("#F0486E", "#8F45B8", "#FF7A2E")],
              [0.8, W("#B3246A", "#55279A", "#E0342F")],
              [1, W("#6E1458", "#2C1466", "#8E1430")],
            ].forEach((a) => q.addColorStop(...a));
            g.fillStyle = q;
            g.fillRect(-400, -1400, 2800, 3600);
          },
        ],
        [0.2, (v) => flow(v, 150, 380, 680, 16, 30, 14, "#F2606A", 3)],
        [
          0.35,
          (v) =>
            wallP(
              v,
              300,
              760,
              150,
              44,
              W("#D93A6C", "#8238AE", "#E8482C"),
              W("#F0607C", "#B05FD4", "#FFA04A"),
              5,
            ),
        ],
        [0.5, (v) => flow(v, 290, 330, 730, 32, 52, 26, "#E8405A", 13)],
        [
          0.62,
          (v) =>
            wallP(
              v,
              190,
              850,
              210,
              54,
              W("#B32A68", "#5F2A98", "#C02B35"),
              W("#DB4A74", "#8E48C4", "#F56A3C"),
              8,
            ),
        ],
        [
          0.8,
          (v) => {
            flow(v, 640, 300, 640, 54, 76, 44, "#E0304E", 23);
          },
        ],
        [
          1,
          (v) => {
            wallP(
              v,
              70,
              925,
              270,
              56,
              W("#8A1D5E", "#3F1C7E", "#8A1A3C"),
              W("#C23A70", "#6A35AE", "#D8433A"),
              11,
            );
            each(
              v,
              380,
              (i, x, h) => {
                for (const [X, Y, r] of [
                  [x + h(1) * 200, 1000 + h(2) * 50, 20 + h(3) * 14],
                  [x + h(4) * 300, -6 + h(5) * 40, 16 + h(6) * 14],
                ]) {
                  fill(ell(X, Y, r * 1.5, r * 0.7), W("#6E1452", "#2E1366", "#6E1232"));
                  fill(ell(X + 3, Y + 3, r * 1.2, r * 0.5), W("#7C195A", "#371872", "#7C1738"));
                }
              },
              33,
            );
          },
        ],
        [
          0.9,
          (v) => {
            if (H < 0.03) return;
            each(
              v,
              120,
              (i, x, h) => {
                const u = (t * (0.16 + h(1) * 0.2) + h(2)) % 1,
                  X = x + h(3) * 110 + s(t * 2 + i) * 16,
                  Y = 860 - u * 720;
                B.alpha(H * s(u * Math.PI) * 0.9, () =>
                  fill(circ(X, Y, 3 + h(4) * 7), h(5) > 0.5 ? "#FFF3A6" : "#FFC05E"),
                );
              },
              71,
            );
          },
        ], // warm specks rise when it's hot
        [
          1.5,
          (v) => {
            const off = t * 90;
            each(
              [v[0] - off, v[1] - off],
              1500,
              (i, x, h) =>
                cell(x + off + 200, h(1) > 0.5 ? 1010 : 60, 150, 0.3 + t * 0.2, "#A81C4A"),
              43,
            );
          },
        ],
      ];
    },
  };

  // ================= beach, underwater, forest, desert, snow, cave, village, castle, then indoors: school, office, hospital, kitchen =================
  // one colour for each time of day: day, then sunset, then night. Leave one out and it leans the way the street does. soft = indoors, where the lamp is on
  const tint = (p, soft) => {
    const n = p.chill,
      q = n < 1 ? cl(((p.star - n) * 4) / (1 - n)) : 0,
      w = cl(p.ak / 0.08) * cl(1 - p.star * 9);
    return (d, e, k) => {
      let c = d;
      if (q) c = mix(d, e || mix(d, "#B02C7E", soft ? 0.13 : 0.34), q);
      if (n) c = mix(c, k || mix(d, "#5A24A8", soft ? 0.26 : 0.5), n);
      return w ? mix(c, "#CFC6E2", 0.5 * w) : c;
    };
  };
  B.bits.tint = tint;
  const dark = (p) => p.star > 0.1 || p.win === "#FFD98A";
  const slab = (v, y, h, c) => {
    B.g.fillStyle = c;
    B.g.fillRect(v[0] - 80, y, v[1] - v[0] + 160, h);
  };
  const wave = (a, b, c, d) => (x) => a + b * s(x / c + d) + b * 0.4 * s(x / (c * 0.37) + d * 2);
  const rock = (x, y, k, c, seed = 0) =>
    at(
      x,
      y,
      () => {
        form(
          blob(
            [
              [-70, 12],
              [-62, -30 - hash(seed, 1) * 16],
              [-22, -62],
              [26, -54 - hash(seed, 2) * 18],
              [64, -20],
              [74, 12],
            ],
            0.75,
          ),
          c,
          { s: 20, r: 5 },
        );
        curve([-20, -34], [-6, -26], [-10, -10], 5, mix(B.amb(c), B.light.shade, 0.3));
      },
      k,
    );
  const pot = (x, y, k, c, t) =>
    at(
      x,
      y,
      () => {
        fill(ell(0, 0, 40, 9), B.rgba(B.light.shade, 0.35));
        form(
          poly([
            [-34, -58],
            [34, -58],
            [24, 0],
            [-24, 0],
          ]),
          c,
          { s: 10, r: 4 },
        );
        form(rrect(-40, -70, 80, 18, 8), mix(c, "#FFFFFF", 0.25), { s: 5, r: 3 });
        for (let i = 0; i < 6; i++) {
          B.g.save();
          B.g.translate(0, -66);
          B.g.rotate(-0.95 + i * 0.38 + 0.02 * s(t * 2 + i));
          form(
            blob(
              [
                [-11, 0],
                [-15, -56],
                [0, -112 + Math.abs(i - 2.5) * 12],
                [15, -56],
                [11, 0],
              ],
              0.8,
            ),
            i % 2 ? "#1FB386" : "#3BD08A",
            { s: 7, r: 3 },
          );
          B.g.restore();
        }
      },
      k,
    );
  // a palm: a leaning trunk with rings, and long leaves that move
  const palm = (x, y, k, C, t, d = 1) =>
    at(
      x,
      y,
      () => {
        const a = [0, 10],
          c = [-26, -190],
          b = [62, -360],
          tr = C("#B9784F"),
          lf = C("#2FBF86", "#CC4A7E", "#6A4CCB"),
          lf2 = C("#1C9A78", "#96327C", "#4A36A6");
        form(limb(a, c, b, 22, 13), tr, { s: 11, r: 4 });
        for (let i = 1; i < 11; i++) {
          const q = B.bez(a, c, b, i / 11),
            w = lerp(20, 12, i / 11);
          curve(
            [q[0] - w, q[1] - 2],
            [q[0], q[1] + 8],
            [q[0] + w, q[1] - 5],
            4,
            mix(B.amb(tr), B.light.shade, 0.35),
          );
        }
        const leaf = (r, l, cc, f = 1) => {
          B.g.save();
          B.g.translate(62, -362);
          B.g.scale(f, 1);
          B.g.rotate(r + 0.035 * s(t * 1.5 + r * 3));
          const top = (u) => [l * u, -46 * s(u * 2.5) + 46 * u * u],
            p = new Path2D();
          p.moveTo(0, -9);
          for (let i = 1; i <= 10; i++) p.lineTo(...top(i / 10));
          for (let i = 6; i > 0; i--) {
            const u = i / 7,
              a = top(u),
              b = top((i - 0.55) / 7),
              w = 46 * s(Math.min(1, u * 1.12 + 0.08) * 2.75) + 6;
            p.lineTo(a[0] - l * 0.015, a[1] + w);
            p.lineTo(b[0] + l * 0.01, b[1] + w * 0.42);
          }
          p.lineTo(0, 9);
          p.closePath();
          form(p, cc, { s: 10, r: 4 });
          const m = new Path2D();
          m.moveTo(0, 0);
          for (let i = 1; i < 10; i++) {
            const q = top(i / 10);
            m.lineTo(q[0], q[1] + 7);
          }
          B.stroke(m, 3.5, mix(B.amb(cc), B.light.shade, 0.3));
          B.g.restore();
        };
        leaf(-0.95, 165, lf2);
        leaf(-0.95, 160, lf2, -1);
        leaf(0.42, 170, lf2);
        leaf(0.42, 165, lf2, -1);
        leaf(-0.42, 200, lf);
        leaf(-0.4, 195, lf, -1);
        leaf(0.08, 205, lf);
        leaf(0.1, 200, lf, -1);
        for (const q of [
          [50, -346],
          [72, -342],
          [62, -356],
        ])
          form(circ(q[0], q[1], 13), C("#8A4B48"), { s: 5, r: 3 });
      },
      k * d,
      k,
    );
  // a pine in tiers, bare or with snow on it
  const pine = (x, y, k, a, tr, t, snow) =>
    at(
      x,
      y,
      () => {
        form(rrect(-11, -40, 22, 50, 5), tr, { s: 7, r: 3 });
        for (let i = 0; i < 4; i++) {
          const w = 92 - i * 18,
            Y = -30 - i * 58,
            q = blob(
              [
                [-w, Y],
                [-w * 0.45, Y - 40],
                [0, Y - 104],
                [w * 0.45, Y - 40],
                [w, Y],
                [w * 0.4, Y + 14],
                [0, Y + 6],
                [-w * 0.4, Y + 14],
              ],
              0.5,
            );
          form(q, a, { s: 17, r: 4 });
          if (snow)
            inside(q, () =>
              form(
                puff([
                  [-w * 0.7, Y - 24, -0.2],
                  [-w * 0.3, Y - 14, -0.35],
                  [0, Y - 28, -0.35],
                  [w * 0.34, Y - 12, -0.3],
                  [w * 0.8, Y - 26, 0],
                  [w * 0.4, Y - 130, 0],
                  [-w * 0.4, Y - 130, 0],
                ]),
                snow,
                { s: 6, r: 0 },
              ),
            );
        }
      },
      k,
      k,
      0.01 * s(t * 1.4 + x),
    );
  // a flame that never holds still
  const flame = (x, y, k, t) => {
    B.screen(() => B.glow(x, y - 20 * k, 150 * k, "#FF9A3C", 0.5 + 0.08 * s(t * 9 + x)));
    at(
      x,
      y,
      () => {
        const w = s(t * 11 + x) * 5,
          f = (z, c) => {
            const p = new Path2D();
            p.moveTo(-17 * z, 0);
            p.bezierCurveTo(-25 * z, -26 * z, -7 * z, -36 * z, w * z, -66 * z);
            p.bezierCurveTo(9 * z, -38 * z, 25 * z, -26 * z, 17 * z, 0);
            p.quadraticCurveTo(0, 13 * z, -17 * z, 0);
            fill(p, c);
          };
        f(1, "#FF6A3C");
        f(0.68, "#FFB02E");
        f(0.36, "#FFF3B0");
      },
      k,
    );
  };
  // a window on a wall, with the time of day outside
  const pane = (x, y, w, h, p, t, fr = "#FFE3C2", view) => {
    form(rrect(x - 16, y - 16, w + 32, h + 32, 20), fr, { s: 9, r: 4 });
    B.g.save();
    B.g.clip(rrect(x, y, w, h, 10));
    const g = B.g,
      k = g.createLinearGradient(0, y - 60, 0, y + h + 30);
    [0, 0.36, 0.64, 0.85, 1].forEach((a, i) => k.addColorStop(a, p.sky[i]));
    g.fillStyle = k;
    g.fillRect(x, y, w, h);
    if (p.star > 0.4) {
      for (let i = 0; i < 14; i++)
        B.alpha(0.5 + 0.5 * s(t * 3 + i), () =>
          fill(circ(x + hash(i, x) * w, y + hash(i, 2) * h * 0.7, 1.5 + hash(i, 3) * 2), "#FFF3F9"),
        );
      form(circ(x + w * 0.7, y + h * 0.28, 24), "#FFF0BE", { s: 8, r: 3 });
    } else cloud(x + ((t * 9 + 60) % (w + 260)) - 80, y + h * 0.34, 0.42, p.cloud, p.cloud2);
    if (view) view();
    else {
      fill(ell(x + w * 0.25, y + h + 24, w * 0.6, 76), p.farT);
      fill(ell(x + w * 0.8, y + h + 34, w * 0.6, 70), p.mid);
      roundTree(x + w * 0.3, y + h - 30, 0.62, p.leafA, p.leafB, 0);
    }
    B.g.restore();
    line(
      [
        [x + w / 2, y],
        [x + w / 2, y + h],
      ],
      11,
      fr,
    );
    line(
      [
        [x, y + h * 0.48],
        [x + w, y + h * 0.48],
      ],
      11,
      fr,
    );
    form(rrect(x - 30, y + h + 12, w + 60, 20, 8), fr, { s: 6, r: 3 });
  };
  const lamp = (x, y, c, p, t) =>
    at(
      x,
      y,
      () => {
        line(
          [
            [0, -900],
            [0, 0],
          ],
          6,
          "#5B2A7E",
        );
        form(
          poly([
            [-30, 0],
            [30, 0],
            [72, 66],
            [-72, 66],
          ]),
          c,
          { s: 16, r: 5 },
        );
        fill(ell(0, 67, 68, 8), "#FFF0B8");
        B.screen(() => B.glow(0, 90, 380, "#FFD98A", p.star > 0.4 ? 0.48 : 0.18));
      },
      1,
      1,
      0.015 * s(t + x),
    );
  const bookRow = (x, y, n, seed, C, wood, h0 = 62) => {
    let X = x;
    for (let i = 0; i < n; i++) {
      const W = 16 + hash(i, seed) * 15,
        H = h0 + hash(i, seed + 1) * 34,
        c = C(COL[Math.floor(hash(i, seed + 2) * 6)]);
      form(rrect(X, y - H, W, H, 4), c, { s: 6, r: 2 });
      fill(rrect(X + 3, y - H + 12, W - 6, 6, 2), "#FFF0D6");
      X += W + 3;
    }
    return X;
  };
  const crackle = (v, y0, y1, step, c, seed) =>
    each(
      v,
      step,
      (i, x, h) => {
        for (let j = 0; j < 2; j++) {
          const X = x + h(j) * step,
            y = lerp(y0, y1, h(j + 3));
          curve([X, y], [X + 14, y - 7], [X + 30, y + 2], 4, c);
        }
      },
      seed,
    );

  // ---- beach: the sea coming in, huts, an umbrella, a sandcastle
  L.beach = {
    ground: 925,
    time: "day",
    layers: (p, t, o) => {
      const C = tint(p),
        S0 = C("#1F86E0", "#B83488", "#33208E"),
        S1 = C("#38A9EC", "#D84A80", "#43299E"),
        S2 = C("#63CDEE", "#F26E72", "#5A36B4"),
        S3 = C("#A5EBEE", "#FFA77E", "#8152CC"),
        foam = C("#FFFFFF", "#FFE3CF", "#CDB9FF"),
        sand = C("#FFDDB6", "#EE9484", "#6C44A6"),
        sandT = C("#FFF1D8", "#FFC09C", "#9A70D0"),
        sandD = C("#F2BE94", "#CF6A7C", "#54328E"),
        wet = C("#DDB08E", "#B8587A", "#4A2C86");
      const tide = 16 * s(t * 0.75),
        shore = (x) => 806 + tide + 13 * s(x / 130 + t * 0.3) + 9 * s(x / 57 - t * 0.5),
        D = wave(872, 10, 290, 1),
        N = wave(922, 8, 310, 2.4);
      const hut = (x, y, c, c2) =>
        at(x, y, () => {
          B.alpha(0.3, () => fill(ell(0, 4, 92, 10), p.shade));
          form(rrect(-66, -170, 132, 176, 6), "#FFF6EA", { s: 0, r: 0 });
          inside(rrect(-66, -170, 132, 176, 6), () => {
            for (let i = 0; i < 6; i++) fill(rrect(-66 + i * 24, -170, 12, 180, 0), c);
            B.alpha(0.3, () => fill(rrect(-66, -170, 20, 180, 0), p.shade));
          });
          form(rrect(-28, -112, 56, 112, 8), c2, { s: 8, r: 3 });
          fill(circ(16, -56, 5), "#FFF0D6");
          form(
            poly([
              [-84, -160],
              [0, -238],
              [84, -160],
            ]),
            c2,
            { s: 12, r: 5 },
          );
          form(circ(0, -186, 13), "#FFF6EA", { s: 4, r: 2 });
        });
      return [
        [0, () => sky(p)],
        [0.12, (v) => stars(v, p, t, 1, 560)],
        [0.16, (v) => bars(v, p, t, 110, 0.3)],
        [
          0.22,
          (v) =>
            each(
              v,
              640,
              (i, x, h) => {
                if (p.star < 0.6)
                  cloud(
                    x + h(1) * 260 + t * 8,
                    150 + h(2) * 230,
                    0.6 + h(3) * 0.6,
                    mix(p.cloud, p.sky[2], 0.3),
                    p.cloud2,
                  );
              },
              6,
            ),
        ],
        [
          0.3,
          (v) => {
            slab(v, 606, 900, S0);
            slab(v, 606, 7, mix(S0, foam, 0.5));
            each(v, 2100, (i, x) => {
              const X = x + 1560;
              form(
                blob(
                  [
                    [X - 340, 612],
                    [X - 260, 566],
                    [X - 130, 520],
                    [X + 10, 540],
                    [X + 120, 500],
                    [X + 260, 556],
                    [X + 350, 612],
                  ],
                  0.9,
                ),
                C("#2FA98E", "#A23A86", "#3E2C96"),
                { s: 26, r: 5 },
              );
              fill(
                blob(
                  [
                    [X - 340, 614],
                    [X - 200, 596],
                    [X, 600],
                    [X + 200, 594],
                    [X + 350, 614],
                  ],
                  0.7,
                ),
                sandD,
              );
              for (let j = 0; j < 5; j++)
                roundTree(X - 210 + j * 62, 570 - (j % 3) * 14, 0.5, p.leafA, p.leafB, 0);
              at(X + 150, 520, () => {
                form(
                  poly([
                    [-28, 0],
                    [-19, -150],
                    [19, -150],
                    [28, 0],
                  ]),
                  "#FFF6EA",
                  { s: 10, r: 3 },
                );
                inside(
                  poly([
                    [-28, 0],
                    [-19, -150],
                    [19, -150],
                    [28, 0],
                  ]),
                  () => {
                    for (const y of [-128, -74, -20]) fill(rrect(-40, y, 80, 27, 0), C("#FF4F5E"));
                  },
                );
                form(rrect(-27, -160, 54, 13, 5), C("#3A2570"), { s: 4, r: 2 });
                form(rrect(-15, -190, 30, 32, 5), dark(p) ? "#FFF0B8" : "#BFF2F5", { s: 6, r: 2 });
                form(
                  poly([
                    [-23, -188],
                    [0, -216],
                    [23, -188],
                  ]),
                  C("#FF4F5E"),
                  { s: 6, r: 3 },
                );
                if (dark(p))
                  B.screen(() => {
                    const a = s(t * 0.7),
                      g = B.g,
                      k = g.createLinearGradient(0, 0, -560 * a, 0);
                    k.addColorStop(0, "rgba(255,240,184,.42)");
                    k.addColorStop(1, "rgba(255,240,184,0)");
                    fill(
                      poly([
                        [0, -181],
                        [-560 * a, -244],
                        [-560 * a, -110],
                        [0, -172],
                      ]),
                      k,
                    );
                    B.glow(0, -175, 130, "#FFE28A", 0.7);
                  });
              });
            });
          },
        ],
        [
          0.36,
          (v) => {
            each(
              v,
              86,
              (i, x, h) => {
                const y = 630 + h(1) * 74;
                B.alpha(0.3 + 0.35 * s(t * 1.6 + i * 2) ** 2, () =>
                  fill(rrect(x + h(2) * 60, y, 30 + h(3) * 54, 5, 3), foam),
                );
              },
              3,
            );
            each(
              v,
              1500,
              (i, x, h) => {
                const X = x + 420 + s(t * 0.12 + i) * 160,
                  y = 668 + s(t * 1.4 + i) * 4;
                at(
                  X,
                  y,
                  () => {
                    form(
                      blob(
                        [
                          [-74, -14],
                          [78, -14],
                          [52, 18],
                          [-50, 18],
                        ],
                        0.35,
                      ),
                      C("#FF4F5E"),
                      { s: 9, r: 4 },
                    );
                    line(
                      [
                        [0, -12],
                        [0, -168],
                      ],
                      6,
                      C("#8A4B48"),
                    );
                    form(
                      poly([
                        [9, -162],
                        [9, -28],
                        [74, -28],
                      ]),
                      "#FFF6EA",
                      { s: 10, r: 3 },
                    );
                    form(
                      poly([
                        [-9, -146],
                        [-9, -28],
                        [-54, -28],
                      ]),
                      C("#FFC93C"),
                      { s: 8, r: 3 },
                    );
                  },
                  0.95,
                  0.95,
                  0.03 * s(t * 1.2 + i),
                );
              },
              8,
            );
          },
        ],
        [
          0.5,
          (v) => {
            hill(v, (x) => 690 + 6 * s(x / 80 + t * 0.9), S1, mix(S1, foam, 0.45), 5);
            each(
              v,
              130,
              (i, x, h) => {
                const y = 706 + h(1) * 34;
                B.alpha(0.5, () => curve([x, y], [x + 26, y - 9], [x + 58, y], 5, S2));
              },
              4,
            );
          },
        ],
        [
          0.62,
          (v) => {
            hill(v, (x) => 748 + 8 * s(x / 96 - t * 1.1), S2, foam, 5);
            each(
              v,
              210,
              (i, x, h) => {
                const y = 768 + h(1) * 16;
                B.alpha(0.6, () => curve([x, y], [x + 34, y - 11], [x + 76, y], 6, S3));
              },
              5,
            );
          },
        ],
        [
          0.74,
          (v) => {
            hill(v, (x) => shore(x) - 24, S3, foam, 7);
            hill(v, (x) => 822 + 5 * s(x / 180), wet, null);
            const q = B.ground(shore, v[0] - 40, v[1] + 40, 1800, 26);
            inside(q, () => slab(v, 760, 300, foam));
            hill(v, (x) => shore(x) + 17 + 4 * s(x / 40), wet, null);
            hill(v, (x) => 850 + 8 * s(x / 260 + 2), sandD, sand, 7);
          },
        ],
        [
          0.86,
          (v) => {
            hill(v, D, sand, sandT, 9);
            crackle(v, 890, 930, 150, sandD, 12);
            each(v, 2100, (i, x) => {
              palm(x + 1010, D(x + 1010) + 8, 0.98, C, t);
              hut(x + 1545, D(x + 1545) + 14, C("#FF7DA8"), C("#1CA7A8"));
              hut(x + 1712, D(x + 1712) + 16, C("#5DB4FB"), C("#FF8F45"));
              hut(x + 1879, D(x + 1879) + 14, C("#FFC93C", "#F29A5C"), C("#8E6BE8"));
              const X = x + 235,
                Y = D(X) + 16;
              at(X, Y, () => {
                B.alpha(0.28, () => fill(ell(24, 0, 170, 15), p.shade));
                B.g.save();
                B.g.rotate(0.13);
                form(rrect(-6, -330, 12, 334, 5), "#FFF0D6", { s: 5, r: 2 });
                const u = new Path2D();
                u.moveTo(-178, -240);
                u.bezierCurveTo(-150, -372, 150, -372, 178, -240);
                for (let j = 0; j < 6; j++)
                  u.quadraticCurveTo(178 - j * 59.3 - 29.6, -262, 178 - (j + 1) * 59.3, -240);
                u.closePath();
                form(u, C("#FF5D73"), { s: 0, r: 0 });
                inside(u, () => {
                  for (const d of [-1, 0, 1])
                    fill(
                      blob(
                        [
                          [d * 118 - 30, -230],
                          [d * 60 - 14, -300],
                          [0, -346],
                          [d * 60 + 14, -300],
                          [d * 118 + 30, -230],
                        ],
                        0.6,
                      ),
                      C("#FFF3DC"),
                    );
                });
                form(
                  u,
                  { b: "rgba(0,0,0,0)", s: B.rgba(p.shade, 0.2), r: "rgba(255,255,255,.35)" },
                  { s: 0, r: 0 },
                );
                form(circ(0, -348, 9), "#FFF0D6", { s: 3, r: 2 });
                B.g.restore();
                line(
                  [
                    [70, -6],
                    [140, -96],
                  ],
                  9,
                  C("#C9774A"),
                );
                line(
                  [
                    [140, -6],
                    [52, -62],
                  ],
                  9,
                  C("#C9774A"),
                );
                form(
                  poly([
                    [56, -66],
                    [136, -26],
                    [146, -40],
                    [204, -118],
                    [190, -126],
                    [130, -52],
                    [64, -80],
                  ]),
                  C("#1CC9BE"),
                  { s: 7, r: 4 },
                );
              });
            });
          },
        ],
        [
          1,
          (v) => {
            const q = hill(v, N, sand, sandT, 9);
            inside(q, () => {
              each(
                v,
                260,
                (i, x, h) =>
                  fill(
                    ell(x + h(1) * 160, 992 + h(2) * 70, 70 + h(3) * 50, 12),
                    mix(sand, sandD, 0.55),
                  ),
                61,
              );
              crackle(v, 960, 1060, 170, sandD, 32);
              each(
                v,
                88,
                (i, x, h) =>
                  fill(
                    circ(x + h(1) * 80, 950 + h(2) * 110, 2.5 + h(3) * 2.5),
                    h(4) > 0.5 ? sandD : sandT,
                  ),
                36,
              );
            });
            each(
              v,
              520,
              (i, x, h) => {
                const X = x + 120 + h(1) * 280,
                  y = 975 + h(2) * 56,
                  r = h(4) * 3;
                if (h(3) > 0.5)
                  at(
                    X,
                    y,
                    () => {
                      form(
                        blob(
                          [...Array(10)].map((_, j) => {
                            const a = (j / 10) * B.TAU - 1.57,
                              q = j % 2 ? 11 : 28;
                            return [Math.cos(a) * q, s(a) * q * 0.8];
                          }),
                          0.7,
                        ),
                        C("#FF8F6B"),
                        { s: 6, r: 3 },
                      );
                      for (let j = 0; j < 5; j++) {
                        const a = (j / 5) * B.TAU - 1.57;
                        fill(circ(Math.cos(a) * 12, s(a) * 10, 2.4), "#FFE3B8");
                      }
                    },
                    1,
                    1,
                    r,
                  );
                else
                  at(
                    X,
                    y,
                    () => {
                      const c = C("#FFB0C4");
                      const w = new Path2D();
                      w.moveTo(-5, 12);
                      for (let j = 0; j <= 6; j++) {
                        const a = Math.PI * (1.08 + j * 0.14);
                        w.lineTo(Math.cos(a) * 27, 4 + s(a) * 27);
                      }
                      w.lineTo(5, 12);
                      w.closePath();
                      form(w, c, { s: 7, r: 3 });
                      for (let j = 1; j < 6; j++) {
                        const a = Math.PI * (1.08 + j * 0.14);
                        line(
                          [
                            [0, 9],
                            [Math.cos(a) * 21, 4 + s(a) * 21],
                          ],
                          2.5,
                          mix(c, "#B0306A", 0.4),
                        );
                      }
                    },
                    1,
                    1,
                    r * 0.3 - 0.5,
                  );
              },
              42,
            );
            each(v, 2100, (i, x) =>
              at(
                x + 1225,
                N(x + 1225) + 36,
                () => {
                  const c = mix(sandD, sand, 0.35),
                    T = (X, w, h) => {
                      form(rrect(X - w / 2, -h, w, h + 6, 4), c, { s: 9, r: 3 });
                      for (const d of [-1, 0, 1])
                        form(rrect(X + d * w * 0.36 - w * 0.12, -h - 11, w * 0.24, 14, 2), c, {
                          s: 3,
                          r: 2,
                        });
                    };
                  B.alpha(0.3, () => fill(ell(0, 6, 96, 11), p.shade));
                  T(0, 74, 92);
                  T(-54, 42, 58);
                  T(54, 42, 58);
                  fill(rrect(-13, -34, 26, 40, 13), mix(c, p.shade, 0.45));
                  line(
                    [
                      [0, -100],
                      [0, -146],
                    ],
                    4,
                    "#8A4B48",
                  );
                  form(
                    poly([
                      [2, -146],
                      [38 + 4 * s(t * 5), -134],
                      [2, -122],
                    ]),
                    "#FF4F5E",
                    { s: 4, r: 2 },
                  );
                },
                0.9,
              ),
            );
          },
        ],
        [
          1.4,
          (v) =>
            each(v, 1950, (i, x) => {
              bush(x - 10, 1138, 1, p.star > 0.1 ? p.front : mix("#0E6E66", p.shade, 0.35), t);
              bush(
                x + 1920,
                1146,
                1.1,
                p.star > 0.1 ? p.front : mix("#0E6E66", p.shade, 0.35),
                t,
                -1,
              );
            }),
        ],
      ];
    },
  };

  // ---- underwater: coral, a sunken ship, fish going by. Everything floats
  const minnow = (x, y, k, c, t, d) =>
    at(
      x,
      y,
      () => {
        const w = s(t * 9 + x * 0.02) * 0.35;
        B.g.save();
        B.g.translate(-24, 0);
        B.g.scale(1, 1 - Math.abs(w) * 0.3);
        form(
          blob(
            [
              [4, 0],
              [-24, -20],
              [-19, w * 14],
              [-24, 20],
            ],
            0.7,
          ),
          mix(c, B.light.shade, 0.15),
          { s: 4, r: 2 },
        );
        B.g.restore();
        const p = blob(
          [
            [-28, 0],
            [-8, -19],
            [18, -15],
            [34, 0],
            [18, 15],
            [-8, 19],
          ],
          0.9,
        );
        form(p, c, { s: 9, r: 3 });
        inside(p, () => fill(rrect(-6, -30, 9, 60, 3), "#FFF6E6"));
        fill(circ(20, -4, 5.5), "#FFFFFF");
        fill(circ(21.5, -4, 3), B.INK);
      },
      k * d,
      k,
    );
  B.coral = (x, y, k, c, kind, t) =>
    at(
      x,
      y,
      () => {
        const T = B.tones(c);
        if (kind === 0) {
          const br = (a, r, l, w, n) => {
            const b = [a[0] + s(r) * l, a[1] - Math.cos(r) * l];
            if (n) {
              br(b, r - 0.52, l * 0.76, w * 0.76, n - 1);
              br(b, r + 0.46, l * 0.8, w * 0.76, n - 1);
            }
            form(limb(a, [(a[0] + b[0]) / 2 + s(r + 1) * 4, (a[1] + b[1]) / 2], b, w, w * 0.8), T, {
              s: w * 0.6,
              r: 3,
            });
          };
          br([0, 8], -0.42, 46, 12, 2);
          br([0, 8], 0.36, 54, 13, 2);
        } else if (kind === 1) {
          const p = puff(
            [
              [-14, 6, 0],
              [-66, -34, 0.3],
              [-84, -88, 0.32],
              [-48, -136, 0.32],
              [6, -152, 0.32],
              [58, -130, 0.32],
              [84, -82, 0.32],
              [60, -30, 0.3],
              [14, 6, 0],
            ],
            0.3,
          );
          form(p, T, { s: 18, r: 5 });
          inside(p, () => {
            for (let i = -3; i < 4; i++)
              curve([0, 4], [i * 9, -70], [i * 27, -146 + Math.abs(i) * 14], 5, T.s);
          });
        } else if (kind === 2)
          for (const [d, h, w] of [
            [-34, 76, 15],
            [30, 92, 17],
            [0, 124, 19],
            [58, 52, 13],
          ]) {
            form(rrect(d - w, -h, w * 2, h + 8, w * 0.8), T, { s: 9, r: 4 });
            fill(ell(d, -h + 9, w * 0.66, w * 0.4), mix(T.b, "#2A1458", 0.5));
          }
        else {
          const p = blob(
            [
              [-66, 10],
              [-60, -40],
              [-24, -70],
              [26, -70],
              [62, -38],
              [68, 10],
            ],
            0.95,
          );
          form(p, T, { s: 20, r: 5 });
          inside(p, () => {
            for (let i = 0; i < 4; i++)
              B.stroke(
                new Path2D(`M${-70 + i * 6} ${-8 - i * 17}q14 -13 28 0t28 0t28 0t28 0t28 0`),
                5,
                T.s,
              );
          });
        }
      },
      k,
    );
  const kelp = (x, y, h, w, c, t, sd) => {
    const p = new Path2D(),
      n = 9,
      X = (i) => x + s(t * 0.9 + i * 0.55 + sd) * 5 * i * 0.7;
    p.moveTo(x - w, y);
    for (let i = 1; i <= n; i++)
      p.quadraticCurveTo(
        X(i - 0.5) - w * (i % 2 ? 2.3 : 0.5),
        y - (h * (i - 0.5)) / n,
        X(i) - w * 0.4 * (1 - i / n),
        y - (h * i) / n,
      );
    for (let i = n - 1; i >= 0; i--)
      p.quadraticCurveTo(
        X(i + 0.5) + w * (i % 2 ? 2.3 : 0.5),
        y - (h * (i + 0.5)) / n,
        X(i) + w * 0.4 * (1 - i / n) + (i ? 0 : w),
        y - (h * i) / n,
      );
    p.closePath();
    fill(p, c);
  };
  L.underwater = {
    ground: 925,
    time: "day",
    floaty: 1,
    light: { rim: "#C8FBFF", shade: "#1C2A92", amb: "#3FA0E8", ak: 0.1 },
    layers: (p, t, o) => {
      const C = tint(p),
        W = [
          C("#6FE3F5", "#FFA07E", "#3550C4"),
          C("#35B4EE", "#D8508E", "#2536A0"),
          C("#1F86DC", "#8A2F92", "#1E1E7C"),
          C("#1657B4", "#4A2080", "#150F50"),
        ],
        far = C("#2C93DC", "#A03A92", "#232A90"),
        mid = C("#1C74C4", "#7A2C8C", "#1C1F78"),
        sand = C("#F3DDBE", "#D988A0", "#4C48A8"),
        sandT = C("#FFF3DC", "#FFB9A8", "#7F7BE0"),
        sandD = C("#D3B4B4", "#AE5C90", "#393694");
      const ship = (x, y) =>
        at(
          x,
          y,
          () => {
            const wd = C("#7A6AA8", "#8A3F88", "#2C2A7C"),
              wT = { b: wd, s: mix(wd, W[3], 0.5), r: mix(wd, "#C8FBFF", 0.35) };
            line(
              [
                [20, -120],
                [52, -400],
              ],
              15,
              wT.s,
            );
            line(
              [
                [-150, -130],
                [-138, -330],
              ],
              13,
              wT.s,
            );
            line(
              [
                [-30, -290],
                [116, -276],
              ],
              10,
              wT.s,
            );
            B.alpha(0.75, () =>
              form(
                blob(
                  [
                    [-22, -286],
                    [108, -272],
                    [96, -190],
                    [60, -204],
                    [26, -178],
                    [-6, -200],
                  ],
                  0.4,
                ),
                mix(wd, "#C8FBFF", 0.3),
                { s: 10, r: 3 },
              ),
            );
            const h = new Path2D(
              "M-290 -190Q-250 -150 -200 -146L190 -146Q270 -150 300 -200Q300 -60 210 30L-190 30Q-270 -60 -290 -190Z",
            );
            form(h, wT, { s: 28, r: 6 });
            inside(h, () => {
              for (const q of [-104, -62, -20])
                curve([-300, q - 18], [0, q + 12], [310, q - 24], 6, wT.s);
              for (let i = 0; i < 4; i++) {
                fill(circ(-130 + i * 82, -84, 17), wT.s);
                B.stroke(circ(-130 + i * 82, -84, 17), 6, wT.r);
              }
              fill(
                blob(
                  [
                    [60, -20],
                    [92, -54],
                    [140, -30],
                    [150, 14],
                    [96, 34],
                    [66, 18],
                  ],
                  0.3,
                ),
                W[3],
              );
            });
          },
          1,
          1,
          -0.11,
        );
      return [
        [
          0,
          () => {
            const g = B.g,
              q = g.createLinearGradient(0, -60, 0, 1000);
            [0, 0.3, 0.66, 1].forEach((a, i) => q.addColorStop(a, W[i]));
            g.fillStyle = q;
            g.fillRect(-400, -1400, 2800, 3200);
          },
        ],
        [
          0.1,
          (v) =>
            B.screen(() => {
              each(
                v,
                330,
                (i, x, h) => {
                  const a = 0.1 + 0.07 * s(t * 0.6 + i * 1.7),
                    w = 60 + h(1) * 90,
                    X = x + h(2) * 160 + s(t * 0.3 + i) * 26;
                  const g = B.g,
                    q = g.createLinearGradient(0, -100, 0, 860);
                  q.addColorStop(0, B.rgba(W[0], a * 3.2));
                  q.addColorStop(1, B.rgba(W[0], 0));
                  fill(
                    poly([
                      [X + 120, -400],
                      [X + 120 + w, -400],
                      [X - 140 + w * 1.9, 900],
                      [X - 250, 900],
                    ]),
                    q,
                  );
                },
                5,
              );
            }),
        ],
        [
          0.28,
          (v) => {
            hill(v, (x) => 730 + 60 * s(x / 300 + 1) + 26 * s(x / 110), mix(far, W[2], 0.35), null);
            each(
              v,
              150,
              (i, x, h) => {
                if (h(1) > 0.3)
                  kelp(x + h(2) * 90, 800, 250 + h(3) * 260, 11, mix(far, W[1], 0.2), t, i);
              },
              9,
            );
          },
        ],
        [
          0.42,
          (v) => {
            each(v, 2200, (i, x) => ship(x + 1120, 790));
            hill(v, (x) => 790 + 34 * s(x / 240 + 2) + 12 * s(x / 90), far, mix(far, W[0], 0.4), 7);
          },
        ],
        [
          0.55,
          (v) => {
            const off = t * 34;
            each(
              [v[0] - off, v[1] - off],
              900,
              (i, x, h) => {
                const X = x + off,
                  Y = 210 + h(1) * 260,
                  c = C(["#FFB64C", "#FF7DA8", "#8DE8F2"][((i % 3) + 3) % 3]);
                for (let j = 0; j < 7; j++)
                  minnow(
                    X + (j % 4) * 96 - (j > 3 ? 44 : 0) + h(j + 4) * 20,
                    Y + (j > 3 ? 56 : 0) + s(t * 2 + j) * 7 + h(j + 9) * 20,
                    0.82 + h(j) * 0.24,
                    c,
                    t + j,
                    1,
                  );
              },
              17,
            );
          },
        ],
        [
          0.68,
          (v) => {
            const f = (x) => 846 + 20 * s(x / 210 + 0.7) + 8 * s(x / 70);
            each(
              v,
              190,
              (i, x, h) => {
                if (h(1) > 0.35)
                  kelp(
                    x + h(2) * 110,
                    f(x) + 20,
                    260 + h(3) * 210,
                    15,
                    mix(mid, C("#1FA58E"), 0.55),
                    t * 1.1,
                    i * 2,
                  );
              },
              23,
            );
            hill(v, f, mid, mix(mid, W[0], 0.4), 8);
            each(
              v,
              300,
              (i, x, h) => {
                const X = x + h(1) * 170;
                B.coral(
                  X,
                  f(X) + 8,
                  0.72 + h(2) * 0.3,
                  mix(C(COL[Math.floor(h(3) * 6)]), mid, 0.35),
                  Math.floor(h(4) * 4),
                  t,
                );
              },
              27,
            );
          },
        ],
        [
          0.86,
          (v) => {
            const f = (x) => 892 + 12 * s(x / 240 + 2);
            hill(v, f, sandD, mix(sandD, sandT, 0.5), 8);
            each(
              v,
              430,
              (i, x, h) => {
                const X = x + 90 + h(1) * 220,
                  n = ((i % 4) + 4) % 4;
                rock(X - 60, f(X) + 14, 0.8, mid, i);
                B.coral(
                  X,
                  f(X) + 12,
                  1.2 + h(2) * 0.5,
                  C(["#FF7DA8", "#FF8F45", "#B98CFF", "#FFC93C"][n]),
                  [0, 2, 1, 3][n],
                  t,
                );
                B.coral(
                  X + 104,
                  f(X) + 14,
                  0.72,
                  C(["#FFC93C", "#5DE0D0", "#FF5D73", "#FF8F6B"][n]),
                  [3, 0, 2, 1][n],
                  t,
                );
              },
              33,
            );
            each(
              v,
              340,
              (i, x, h) => {
                for (let j = 0; j < 4; j++) {
                  const u = (t * (0.13 + h(j) * 0.06) + h(j + 4)) % 1;
                  B.alpha(0.75 * s(u * Math.PI), () => {
                    const X = x + h(5) * 200 + s(t * 2 + j * 2) * 14,
                      Y = 890 - u * 820,
                      r = 7 + h(j + 7) * 11;
                    B.stroke(circ(X, Y, r), 4, "#D9FBFF");
                    B.arc(X, Y, r * 0.55, -1.4, -0.4, 3, "#FFFFFF");
                  });
                }
              },
              39,
            );
          },
        ],
        [
          1,
          (v) => {
            const f = (x) => 924 + 9 * s(x / 280 + 1);
            const q = hill(v, f, sand, sandT, 9);
            inside(q, () => {
              each(
                v,
                230,
                (i, x, h) => {
                  for (let j = 0; j < 3; j++)
                    curve(
                      [x + h(j) * 150, 965 + j * 40],
                      [x + 60 + h(j) * 150, 950 + j * 40],
                      [x + 124 + h(j) * 150, 967 + j * 40],
                      6,
                      mix(sand, sandD, 0.7),
                    );
                },
                44,
              );
            });
            each(
              v,
              610,
              (i, x, h) => {
                const X = x + 100 + h(1) * 330,
                  y = 975 + h(2) * 40;
                if (h(3) > 0.45)
                  at(
                    X,
                    y,
                    () => {
                      form(
                        blob(
                          [...Array(10)].map((_, j) => {
                            const a = (j / 10) * B.TAU - 1.57,
                              q = j % 2 ? 12 : 31;
                            return [Math.cos(a) * q, s(a) * q * 0.75];
                          }),
                          0.7,
                        ),
                        C("#FF5D73"),
                        { s: 7, r: 3 },
                      );
                      for (let j = 0; j < 5; j++) {
                        const a = (j / 5) * B.TAU - 1.57;
                        fill(circ(Math.cos(a) * 14, s(a) * 11, 2.6), "#FFD9C4");
                      }
                    },
                    1,
                    1,
                    h(4),
                  );
                else
                  at(
                    X,
                    y,
                    () => {
                      for (let j = 0; j < 9; j++) {
                        const a = (j - 4) * 0.27 + 0.1 * s(t * 1.8 + j);
                        form(
                          limb(
                            [(j - 4) * 5, 0],
                            [s(a) * 20 + (j - 4) * 5, -24],
                            [s(a) * 46 + (j - 4) * 5, -46 + Math.abs(j - 4) * 5],
                            7,
                            6,
                          ),
                          C(j % 2 ? "#FF9AC0" : "#E860A8"),
                          { s: 3, r: 2 },
                        );
                      }
                      form(ell(0, 4, 34, 15), C("#8E6BE8"), { s: 7, r: 3 });
                    },
                    1.15,
                  );
              },
              51,
            );
          },
        ],
        [
          1.4,
          (v) =>
            each(v, 1950, (i, x) => {
              const c = mix(W[3], "#0E0A3C", 0.45);
              for (let j = 0; j < 4; j++) {
                kelp(x - 90 + j * 46, 1200, 420 - j * 60, 20, c, t, j);
                kelp(x + 1990 - j * 44, 1200, 460 - j * 70, 20, c, t, j + 5);
              }
            }),
        ],
      ];
    },
  };

  // ---- forest: big trunks, light coming through, ferns and mushrooms
  const fern = (x, y, k, c, t) =>
    at(
      x,
      y,
      () => {
        for (let i = 0; i < 7; i++) {
          B.g.save();
          B.g.rotate(-1.15 + i * 0.38 + 0.025 * s(t * 1.7 + i + x));
          const l = 118 - Math.abs(i - 3) * 13,
            p = new Path2D();
          p.moveTo(-3, 0);
          for (let j = 1; j < 7; j++) {
            const q = j / 7,
              w = 23 * s(q * 2.7) + 4;
            p.lineTo(-w, -l * q - 6);
            p.lineTo(-w * 0.35, -l * q - 7);
          }
          p.lineTo(0, -l);
          for (let j = 6; j > 0; j--) {
            const q = j / 7,
              w = 23 * s(q * 2.7) + 4;
            p.lineTo(w * 0.35, -l * q - 7);
            p.lineTo(w, -l * q - 6);
          }
          p.lineTo(3, 0);
          p.closePath();
          fill(p, i % 2 ? c : mix(c, "#FFFFFF", 0.1));
          B.g.restore();
        }
      },
      k,
    );
  L.forest = {
    ground: 905,
    time: "day",
    layers: (p, t, o) => {
      const C = tint(p),
        G = [
          C("#D9F7C8", "#FFB37A", "#4A2C9A"),
          C("#A6E8B4", "#F2787A", "#3A2288"),
          C("#5CC79A", "#B8408A", "#2C1A72"),
        ],
        f1 = C("#8FDCB0", "#E2647E", "#43298E"),
        f2 = C("#4DBB95", "#A83A88", "#33207C"),
        f3 = C("#2A9C84", "#7E2C80", "#281868"),
        tr2 = C("#5E9E8C", "#8E347E", "#2A1A6C"),
        bark = C("#A5614A", "#9A3F6A", "#4A2C7E"),
        gr = C("#1E8A6E", "#6A2878", "#25145C"),
        grT = C("#55CB8C", "#C24A80", "#4B32A0");
      const leaves = (v, y, step, r, c, l, seed) => {
        const at1 = (i, x, h) => [
          x + h(1) * step * 0.5,
          y - r * 0.5 + h(2) * r * 0.55 + s(t * 0.9 + i) * 3,
          r * (0.75 + h(3) * 0.4),
        ];
        if (l)
          each(
            v,
            step,
            (i, x, h) => {
              const q = at1(i, x, h);
              fill(circ(q[0], q[1] + 3, q[2] + 5), l);
            },
            seed,
          );
        slab(v, -1400, 1400 + y - r * 0.4, c);
        each(v, step, (i, x, h) => fill(circ(...at1(i, x, h)), c), seed);
        if (l)
          each(
            v,
            step,
            (i, x, h) => {
              const [X, Y, R] = at1(i, x, h);
              for (let j = 0; j < 4; j++) {
                const a = X + (j - 1.7) * R * 0.34,
                  b = Y + R * (0.5 - (j % 2) * 0.34);
                curve([a - 15, b], [a, b + 13], [a + 15, b], 7, l);
              }
            },
            seed,
          );
      };
      const trunk = (x, y, w, c, sd, big) => {
        const q = new Path2D(),
          b = 14 * (hash(sd, 1) - 0.5);
        q.moveTo(x - w * 1.9, y + 20);
        q.quadraticCurveTo(x - w * 1.05, y - 26, x - w + b, y - 190);
        q.lineTo(x - w * 0.86, -300);
        q.lineTo(x + w * 0.86, -300);
        q.lineTo(x + w + b, y - 190);
        q.quadraticCurveTo(x + w * 1.05, y - 26, x + w * 2, y + 20);
        q.quadraticCurveTo(x + w * 0.9, y + 6, x + w * 0.4, y + 16);
        q.quadraticCurveTo(x - w * 0.4, y + 4, x - w * 1.9, y + 20);
        q.closePath();
        if (!big) {
          fill(q, c);
          return;
        }
        form(q, c, { s: w * 0.5, r: 6 });
        const d = mix(B.amb(c), B.light.shade, 0.38);
        for (let j = 0; j < 7; j++) {
          const Y = 40 + j * 112 + hash(sd, j + 2) * 50,
            X = x + (hash(sd, j + 12) - 0.5) * w;
          curve([X, Y], [X + 7, Y + 34], [X - 2, Y + 66], 6, d);
        }
        if (hash(sd, 30) > 0.4) {
          form(ell(x + w * 0.1, 470, w * 0.36, w * 0.5), d, { s: 0, r: 4 });
          fill(ell(x + w * 0.1, 474, w * 0.22, w * 0.34), mix(d, "#1B0F4A", 0.5));
          if (dark(p))
            for (const e of [-1, 1]) {
              fill(circ(x + w * 0.1 + e * 8, 470, 6), "#FFD257");
              fill(circ(x + w * 0.1 + e * 8, 470, 2.6), B.INK);
            }
        }
        const by = 250 + hash(sd, 31) * 90,
          dr = hash(sd, 32) > 0.5 ? 1 : -1;
        form(
          limb(
            [x + dr * w * 0.7, by],
            [x + dr * (w + 46), by - 20],
            [x + dr * (w + 104), by - 92],
            w * 0.32,
            w * 0.14,
          ),
          c,
          { s: 8, r: 4 },
        );
      };
      return [
        [
          0,
          () => {
            const g = B.g,
              q = g.createLinearGradient(0, 0, 0, 900);
            [0, 0.55, 1].forEach((a, i) => q.addColorStop(a, G[[2, 1, 0][i]]));
            g.fillStyle = q;
            g.fillRect(-400, -1400, 2800, 3200);
          },
        ],
        [0.14, (v) => each(v, 900, (i, x) => B.glow(x + 500, 520, 620, G[0], 0.8))],
        [
          0.25,
          (v) => {
            each(v, 118, (i, x, h) =>
              trunk(x + h(1) * 70, 800, 11 + h(2) * 9, mix(f1, G[1], 0.3), i),
            );
            leaves(v, 210, 150, 120, mix(f1, G[1], 0.2), null, 3);
            hill(v, (x) => 772 + 20 * s(x / 190), f1, mix(f1, G[0], 0.5), 7);
          },
        ],
        [
          0.45,
          (v) => {
            each(v, 215, (i, x, h) => trunk(x + h(1) * 120, 840, 20 + h(2) * 12, tr2, i));
            leaves(v, 140, 190, 140, f2, mix(f2, G[0], 0.3), 7);
            const f = (x) => 828 + 18 * s(x / 230 + 2);
            hill(v, f, f2, mix(f2, G[0], 0.35), 8);
            each(
              v,
              170,
              (i, x, h) => {
                if (h(1) > 0.3)
                  fern(
                    x + h(2) * 90,
                    f(x + h(2) * 90) + 14,
                    0.55 + h(3) * 0.3,
                    mix(f2, f3, 0.6),
                    t,
                  );
              },
              15,
            );
          },
        ],
        [
          0.55,
          (v) => {
            if (p.star < 0.6)
              B.screen(() =>
                each(
                  v,
                  480,
                  (i, x, h) => {
                    const a = (0.17 + 0.05 * s(t * 0.7 + i * 2)) * (1 - p.star),
                      X = x + h(1) * 200,
                      w = 60 + h(2) * 90,
                      g = B.g,
                      q = g.createLinearGradient(X + 340, 0, X - 60, 860);
                    q.addColorStop(0, B.rgba("#FFF6C8", a * 1.6));
                    q.addColorStop(1, B.rgba("#FFF6C8", 0));
                    fill(
                      poly([
                        [X + 420, -100],
                        [X + 420 + w, -100],
                        [X + w * 1.6 - 60, 900],
                        [X - 100, 900],
                      ]),
                      q,
                    );
                  },
                  19,
                ),
              );
          },
        ],
        [
          0.76,
          (v) => {
            const f = (x) => 872 + 13 * s(x / 250 + 1);
            each(v, 560, (i, x, h) => {
              const X = x + 90 + h(1) * 210;
              trunk(X, f(X) + 6, 46 + h(2) * 18, bark, i * 3 + 1, 1);
            });
            leaves(v, 62, 230, 150, f3, mix(f3, G[0], 0.28), 11);
            hill(v, f, f3, mix(f3, grT, 0.6), 9);
            each(
              v,
              300,
              (i, x, h) => {
                const X = x + h(1) * 190;
                fern(X, f(X) + 16, 0.95 + h(2) * 0.4, C("#3BC08A", "#C24A80", "#4B32A0"), t);
                if (h(3) > 0.55) mush(X + 90, f(X + 90) + 14, 0.95, C("#FF5D73"), t);
              },
              25,
            );
            each(v, 1700, (i, x) =>
              at(x + 930, f(x + 930) + 24, () => {
                B.alpha(0.3, () => fill(ell(0, 6, 190, 13), p.shade));
                const q = rrect(-170, -74, 330, 78, 36);
                form(q, bark, { s: 18, r: 5 });
                inside(q, () => {
                  for (let j = 0; j < 4; j++)
                    curve(
                      [-120 + j * 66, -48 + (j % 2) * 20],
                      [-96 + j * 66, -42 + (j % 2) * 20],
                      [-70 + j * 66, -50 + (j % 2) * 20],
                      5,
                      mix(B.amb(bark), p.shade, 0.4),
                    );
                  fill(
                    puff([
                      [-150, -60, 0],
                      [-120, -44, -0.4],
                      [-80, -48, -0.4],
                      [-40, -42, -0.4],
                      [10, -52, -0.4],
                      [40, -90, 0],
                      [-150, -90, 0],
                    ]),
                    C("#4CCB92", "#D4567C", "#6A4CCB"),
                  );
                });
                form(ell(152, -35, 26, 38), C("#F2C79A"), { s: 7, r: 3 });
                B.stroke(ell(152, -35, 15, 24), 4, C("#C98A5C"));
                B.stroke(ell(152, -35, 6, 10), 4, C("#C98A5C"));
              }),
            );
          },
        ],
        [
          1,
          (v) => {
            const f = (x) => 903 + 10 * s(x / 290 + 1.3) + 4 * s(x / 100),
              q = hill(v, f, gr, grT, 10);
            tufts(v, f, grT, t);
            inside(q, () => {
              each(
                v,
                300,
                (i, x, h) =>
                  fill(
                    ell(x + h(1) * 190, 985 + h(2) * 80, 66 + h(3) * 50, 15),
                    mix(gr, p.front, 0.3),
                  ),
                31,
              );
              each(
                v,
                74,
                (i, x, h) => {
                  const X = x + h(1) * 60,
                    y = 945 + h(2) * 110;
                  fill(
                    ell(X, y, 9, 4.5, h(3) * 3),
                    [C("#FF9A4C"), C("#FFC05E"), grT][Math.floor(h(4) * 3)],
                  );
                },
                33,
              );
            });
            each(
              v,
              430,
              (i, x, h) => {
                const X = x + h(1) * 260;
                if (h(2) > 0.4) {
                  mush(
                    X,
                    985 + h(3) * 30,
                    1,
                    C(["#FF5D73", "#FF9A4C", "#B98CFF"][Math.floor(h(4) * 3)]),
                    t,
                  );
                  mush(X + 42, 996 + h(3) * 30, 0.62, C("#FF5D73"), t);
                }
              },
              37,
            );
            if (p.star > 0.5)
              each(
                v,
                210,
                (i, x, h) => {
                  const X = x + h(1) * 150 + s(t * 0.8 + i) * 34,
                    Y = 430 + h(2) * 440 + s(t * 1.3 + i * 2) * 24,
                    a = (0.5 + 0.5 * s(t * 2.4 + i * 2)) * p.star;
                  B.screen(() => B.glow(X, Y, 44, "#FFE28A", a));
                  B.alpha(a, () => fill(circ(X, Y, 5), "#FFF3B0"));
                },
                41,
              );
          },
        ],
        [
          1.4,
          (v) => {
            each(v, 1950, (i, x) => {
              bush(x - 10, 1130, 1.1, p.front, t);
              bush(x + 1920, 1140, 1.2, p.front, t, -1);
            });
          },
        ],
      ];
    },
  };

  // ---- desert: dunes with a sharp shaded side, flat-topped rocks, cactuses, a tumbleweed
  const cactus = (x, y, k, c, fl) =>
    at(
      x,
      y,
      () => {
        const T = B.tones(c);
        form(limb([-10, -96], [-66, -92], [-62, -166], 17, 15), T, { s: 9, r: 4 });
        form(limb([10, -66], [62, -62], [58, -126], 16, 14), T, { s: 8, r: 4 });
        const b = rrect(-30, -236, 60, 246, 30);
        form(b, T, { s: 17, r: 5 });
        inside(b, () => {
          for (const d of [-10, 9])
            line(
              [
                [d, -214],
                [d, 6],
              ],
              4,
              T.s,
            );
        });
        for (let i = 0; i < 6; i++)
          for (const d of [-20, 0, 19])
            line(
              [
                [d - 4, -200 + i * 36 + d * 0.4],
                [d + 4, -204 + i * 36 + d * 0.4],
              ],
              3,
              "#FFF3D0",
            );
        if (fl)
          for (const q of [
            [0, -238],
            [-62, -178],
            [58, -138],
          ]) {
            for (let i = 0; i < 5; i++) {
              const a = (i / 5) * B.TAU;
              fill(circ(q[0] + Math.cos(a) * 9, q[1] + s(a) * 7, 7), "#FF7DA8");
            }
            fill(circ(q[0], q[1], 5), "#FFD257");
          }
      },
      k,
    );
  L.desert = {
    ground: 915,
    time: "day",
    layers: (p, t, o) => {
      const C = tint(p),
        far = C("#E8A08E", "#C2407E", "#5A2C92"),
        farD = C("#C9788A", "#962E78", "#43227E"),
        d1 = C("#FFCBA0", "#FF8F6E", "#6E40A8"),
        d1s = C("#EFA184", "#CF507A", "#4C2A8C"),
        d2 = C("#FFBE92", "#EE7470", "#5C3598"),
        d2s = C("#E08C74", "#B03A78", "#3E2280"),
        sand = C("#FFD6AE", "#E8808A", "#5A3896"),
        sandT = C("#FFEBCF", "#FFB596", "#8E66CC"),
        sandD = C("#EDA98A", "#BE5080", "#43287E"),
        cac = C("#2FAE7E", "#7A3A80", "#2E3A86");
      // a dune: one side in the light, the other in shade, with an edge that winds down
      const dune = (x, y, w, h, a, b) => {
        const q = new Path2D();
        q.moveTo(x - w, y);
        q.bezierCurveTo(x - w * 0.55, y - h * 0.1, x - w * 0.3, y - h, x, y - h);
        q.bezierCurveTo(x + w * 0.3, y - h * 0.9, x + w * 0.6, y - h * 0.12, x + w, y);
        q.lineTo(x + w, y + 700);
        q.lineTo(x - w, y + 700);
        q.closePath();
        fill(q, a);
        inside(q, () => {
          const e = new Path2D();
          e.moveTo(x - 6, y - h - 6);
          e.bezierCurveTo(
            x - w * 0.02,
            y - h * 0.55,
            x - w * 0.28,
            y - h * 0.5,
            x - w * 0.16,
            y - h * 0.1,
          );
          e.bezierCurveTo(
            x - w * 0.08,
            y + h * 0.2,
            x - w * 0.34,
            y + h * 0.35,
            x - w * 0.3,
            y + 700,
          );
          e.lineTo(x - w - 9, y + 700);
          e.lineTo(x - w - 9, y - h - 60);
          e.closePath();
          fill(e, b);
          B.stroke(q, 9, mix(a, sandT, 0.7));
          fill(e, b);
        });
      };
      const mesa = (x, y, w, h, sd) => {
        const q = blob(
          [
            [x - w, y],
            [x - w * 0.8, y - h * 0.5],
            [x - w * 0.72, y - h * 0.94],
            [x - w * 0.5, y - h],
            [x + w * 0.52, y - h * 1.02],
            [x + w * 0.7, y - h * 0.92],
            [x + w * 0.76, y - h * 0.46],
            [x + w, y],
          ],
          0.4,
        );
        form(q, { b: far, s: farD, r: mix(far, sandT, 0.6) }, { s: w * 0.3, r: 5 });
        inside(q, () => {
          for (const u of [0.24, 0.45, 0.7])
            B.stroke(
              new Path2D(
                `M${x - w} ${y - h * u}q${w * 0.5} ${10 + hash(sd, u) * 10} ${w} 0t${w} 0`,
              ),
              8,
              mix(far, farD, 0.6),
            );
        });
      };
      return [
        [0, () => sky(p)],
        [0.1, (v) => stars(v, p, t, 1.4, 700)],
        [0.16, (v) => bars(v, p, t, 100, 0.3)],
        [
          0.2,
          (v) =>
            each(
              v,
              1100,
              (i, x, h) => {
                if (p.star < 0.6)
                  cloud(
                    x + h(1) * 500 + t * 6,
                    140 + h(2) * 130,
                    0.5 + h(3) * 0.3,
                    mix(p.cloud, p.sky[2], 0.4),
                    p.cloud2,
                  );
              },
              4,
            ),
        ],
        [
          0.32,
          (v) => {
            each(v, 2000, (i, x) => {
              mesa(x + 300, 790, 210, 270, i);
              mesa(x + 560, 790, 120, 170, i + 1);
              mesa(x + 1660, 790, 170, 320, i + 2);
              const a = x + 1150,
                q = new Path2D();
              q.moveTo(a - 210, 790);
              q.bezierCurveTo(a - 210, 640, a - 190, 560, a - 100, 530);
              q.bezierCurveTo(a, 496, a + 130, 520, a + 160, 600);
              q.bezierCurveTo(a + 184, 680, a + 190, 740, a + 206, 790);
              q.lineTo(a + 100, 790);
              q.bezierCurveTo(a + 104, 690, a + 70, 624, a - 10, 624);
              q.bezierCurveTo(a - 84, 624, a - 104, 700, a - 100, 790);
              q.closePath();
              form(q, { b: far, s: farD, r: mix(far, sandT, 0.6) }, { s: 24, r: 5 });
              inside(q, () => {
                for (const y of [580, 660, 730])
                  B.stroke(
                    new Path2D(`M${a - 230} ${y}q60 14 120 0t120 0t120 0t120 0`),
                    7,
                    mix(far, farD, 0.6),
                  );
              });
            });
            slab(v, 780, 900, d1s);
          },
        ],
        [
          0.45,
          (v) =>
            each(
              v,
              760,
              (i, x, h) =>
                dune(x + 200 + h(1) * 240, 800, 470 + h(2) * 160, 92 + h(3) * 60, d1, d1s),
              8,
            ),
        ],
        [
          0.62,
          (v) => {
            each(
              v,
              1040,
              (i, x, h) =>
                dune(x + 420 + h(1) * 300, 856, 640 + h(2) * 160, 128 + h(3) * 50, d2, d2s),
              13,
            );
          },
        ],
        [
          0.8,
          (v) => {
            const f = (x) => 868 + 14 * s(x / 300 + 2);
            hill(v, f, mix(sand, d2, 0.5), sandT, 9);
            each(
              v,
              700,
              (i, x, h) => {
                const X = x + 120 + h(1) * 330;
                B.alpha(0.28, () => fill(ell(X - 56, f(X) + 12, 120, 11), p.shade));
                cactus(X, f(X) + 14, 0.95 + h(2) * 0.45, cac, h(3) > 0.4 && p.star < 0.6);
                if (h(4) > 0.4) rock(X + 170, f(X + 170) + 14, 0.75, farD, i);
              },
              17,
            );
            const sp = 2600,
              X = (t * 230) % sp,
              b0 = Math.floor(v[0] / sp) * sp;
            for (let k = 0; k < 3; k++) {
              const x = b0 + X + k * sp,
                hp = Math.abs(s(t * 3.4)),
                y = 868 - hp * 60;
              B.alpha(0.25, () => fill(ell(x, 884, 50 - hp * 14, 8), p.shade));
              at(
                x,
                y - 30,
                () => {
                  const c = C("#B9784F");
                  for (let j = 0; j < 8; j++) {
                    B.g.rotate(0.79);
                    B.stroke(
                      ell((j % 3) * 5, 0, 44, 22 + j * 3),
                      4.5,
                      j % 2 ? c : mix(B.amb(c), p.shade, 0.35),
                    );
                  }
                },
                1,
                1,
                t * 5.5,
              );
            }
          },
        ],
        [
          1,
          (v) => {
            const f = (x) => 912 + 10 * s(x / 300 + 1),
              q = hill(v, f, sand, sandT, 9);
            inside(q, () => {
              each(
                v,
                420,
                (i, x, h) => {
                  for (let j = 0; j < 4; j++) {
                    const X = x + h(j) * 260,
                      y = 950 + j * 32;
                    B.stroke(
                      new Path2D(`M${X} ${y}q32 -13 64 0t64 0t64 0`),
                      6,
                      mix(sand, sandD, 0.55),
                    );
                  }
                },
                22,
              );
              each(
                v,
                90,
                (i, x, h) =>
                  fill(
                    circ(x + h(1) * 80, 940 + h(2) * 120, 2.5 + h(3) * 3),
                    h(4) > 0.5 ? sandD : sandT,
                  ),
                24,
              );
            });
            each(v, 1450, (i, x) => {
              at(
                x + 1020,
                985,
                () => {
                  const c = "#FFF3DC",
                    T = B.tones(c);
                  B.alpha(0.3, () => fill(ell(0, 14, 66, 9), p.shade));
                  for (const d of [-1, 1])
                    form(limb([d * 22, -36], [d * 66, -34], [d * 74, -78], 10, 3), T, {
                      s: 5,
                      r: 3,
                    });
                  form(
                    blob(
                      [
                        [-32, -40],
                        [0, -54],
                        [32, -40],
                        [26, -10],
                        [14, 14],
                        [-14, 14],
                        [-26, -10],
                      ],
                      0.8,
                    ),
                    T,
                    { s: 9, r: 4 },
                  );
                  for (const d of [-1, 1]) fill(ell(d * 14, -22, 8, 10, d * 0.3), "#5B2A7E");
                  fill(ell(0, 4, 5, 4), "#5B2A7E");
                },
                0.82,
                0.82,
                -0.12,
              );
              rock(x + 330, 1000, 0.5, farD, i);
              at(x + 1500, 1000, () => {
                for (let j = 0; j < 7; j++)
                  curve(
                    [0, 0],
                    [(j - 3) * 10, -26],
                    [(j - 3) * 19 + 2 * s(t * 2 + j), -44 + Math.abs(j - 3) * 6],
                    6,
                    cac,
                  );
              });
            });
          },
        ],
        [
          1.4,
          (v) =>
            each(v, 1950, (i, x) => {
              const c = p.star > 0.1 ? p.front : mix("#0E6E66", p.shade, 0.45);
              bush(x - 10, 1138, 0.95, c, t);
              bush(x + 1922, 1146, 1.05, c, t, -1);
            }),
        ],
      ];
    },
  };

  // ---- snow: mountains, a cabin with its light on, a snowman, snow coming down at three depths
  L.snow = {
    ground: 915,
    time: "day",
    layers: (p, t, o) => {
      const C = tint(p),
        S = C("#F4FAFF", "#FFC9C4", "#A79AF0"),
        Sd = C("#C3DCF7", "#E2809E", "#6E5CD0"),
        St = C("#FFFFFF", "#FFE6D6", "#DAD0FF"),
        m1 = C("#7FA8E0", "#A8488E", "#4A3AA8"),
        m1d = C("#5C84CC", "#7E347E", "#372A8A"),
        pn = C("#1F8C7E", "#6E2E7C", "#2C2478"),
        tr = C("#8A4B48");
      const fall = (v, n, r0, r1, sp, a, sd) =>
        each(
          v,
          130,
          (i, x, h) => {
            for (let j = 0; j < n; j++) {
              const u = (t * sp * (0.8 + h(j) * 0.4) + h(j + 5) * 1200) % 1200,
                X = x + h(j + 9) * 130 + s(t * 1.1 + i + j) * 22;
              B.alpha(a, () => fill(circ(X, u - 100, lerp(r0, r1, h(j + 13))), St));
            }
          },
          sd,
        );
      const mount = (x, y, w, h, sd) => {
        const q = poly([
          [x - w, y],
          [x - w * 0.42, y - h * 0.56],
          [x - w * 0.3, y - h * 0.52],
          [x, y - h],
          [x + w * 0.26, y - h * 0.62],
          [x + w * 0.4, y - h * 0.66],
          [x + w, y],
        ]);
        fill(q, m1);
        inside(q, () => {
          fill(
            poly([
              [x - w - 9, y],
              [x - w - 9, y - h - 9],
              [x + 4, y - h - 9],
              [x - w * 0.06, y - h * 0.66],
              [x + w * 0.08, y - h * 0.42],
              [x - w * 0.12, y - h * 0.2],
              [x, y],
            ]),
            m1d,
          );
          const cap = (b) =>
            poly([
              [x - w * 0.56, y - h * 0.46],
              [x - w * 0.4, y - h * 0.53],
              [x - w * 0.3, y - h * 0.46],
              [x - w * 0.19, y - h * 0.66],
              [x - w * 0.08, y - h * 0.56],
              [x + w * 0.05, y - h * 0.7],
              [x + w * 0.15, y - h * 0.58],
              [x + w * 0.27, y - h * 0.6],
              [x + w * 0.46, y - h * 0.5],
              [x + w * 0.6, y - h * 1.1],
              [x - w * 0.6, y - h * 1.1],
            ]);
          const c0 = cap();
          fill(c0, S);
          inside(c0, () =>
            fill(
              poly([
                [x - w, y],
                [x - w, y - h - 9],
                [x + 4, y - h - 9],
                [x - w * 0.06, y - h * 0.66],
                [x + w * 0.08, y - h * 0.42],
                [x - w * 0.12, y - h * 0.2],
              ]),
              Sd,
            ),
          );
        });
      };
      return [
        [0, () => sky(p)],
        [0.1, (v) => stars(v, p, t, 1.2, 640)],
        [
          0.14,
          (v) => {
            if (p.star > 0.5)
              B.screen(() => {
                for (let k = 0; k < 2; k++) {
                  const g = B.g,
                    q = g.createLinearGradient(0, 40 + k * 90, 0, 420 + k * 60);
                  q.addColorStop(0, "rgba(60,240,190,0)");
                  q.addColorStop(0.75, k ? "rgba(170,110,255,.6)" : "rgba(50,245,180,.62)");
                  q.addColorStop(1, "rgba(60,240,190,0)");
                  const f = (x) =>
                    300 + k * 70 + 50 * s(x / 260 + t * 0.22 + k * 2) + 26 * s(x / 90 - t * 0.3);
                  const w = new Path2D();
                  w.moveTo(v[0], f(v[0]));
                  for (let x = v[0]; x <= v[1] + 30; x += 30) w.lineTo(x, f(x));
                  for (let x = v[1] + 30; x >= v[0]; x -= 30) w.lineTo(x + 40, f(x) - 260);
                  w.closePath();
                  B.alpha(p.star, () => fill(w, q));
                }
              });
            else
              each(v, 720, (i, x, h) =>
                cloud(
                  x + h(1) * 300 + t * 7,
                  150 + h(2) * 190,
                  0.6 + h(3) * 0.5,
                  mix(p.cloud, p.sky[2], 0.3),
                  p.cloud2,
                ),
              );
          },
        ],
        [
          0.24,
          (v) =>
            each(
              v,
              760,
              (i, x, h) => mount(x + 200 + h(1) * 200, 800, 420 + h(2) * 90, 370 + h(3) * 170, i),
              3,
            ),
        ],
        [
          0.42,
          (v) => {
            const f = (x) => 772 + 24 * s(x / 260 + 1);
            hill(v, f, Sd, S, 8);
            each(
              v,
              96,
              (i, x, h) => {
                if (h(1) > 0.25)
                  pine(
                    x + h(2) * 60,
                    f(x) + 14,
                    0.36 + h(3) * 0.2,
                    mix(pn, m1, 0.45),
                    mix(tr, m1, 0.4),
                    t,
                    S,
                  );
              },
              6,
            );
          },
        ],
        [0.48, (v) => fall(v, 4, 2, 3.5, 60, 0.75, 41)],
        [
          0.62,
          (v) => {
            const f = (x) => 822 + 26 * s(x / 330 + 0.4);
            hill(v, f, mix(Sd, S, 0.5), St, 9);
            each(v, 1700, (i, x) => {
              const X = x + 1190,
                y = f(X) + 22;
              at(
                X,
                y,
                () => {
                  const wd = C("#C9774A"),
                    rf = C("#8A3F5C");
                  B.alpha(0.3, () => fill(ell(0, 0, 190, 14), p.shade));
                  form(rrect(70, -290, 44, 110, 5), C("#9A6A8A"), { s: 11, r: 4 });
                  for (let k = 0; k < 4; k++) {
                    const u = (t * 0.16 + k / 4) % 1;
                    B.alpha(0.5 * (1 - u), () =>
                      fill(circ(92 + s(u * 5) * 18, -306 - u * 150, 14 + u * 28), St),
                    );
                  }
                  form(rrect(-150, -150, 300, 154, 8), wd, { s: 24, r: 5 });
                  for (let k = 1; k < 5; k++)
                    line(
                      [
                        [-146, -150 + k * 31],
                        [146, -150 + k * 31],
                      ],
                      5,
                      mix(B.amb(wd), p.shade, 0.35),
                    );
                  form(
                    poly([
                      [-186, -138],
                      [-104, -246],
                      [104, -246],
                      [186, -138],
                    ]),
                    rf,
                    { s: 14, r: 0 },
                  );
                  form(
                    puff(
                      [
                        [-190, -150, 0],
                        [-112, -262, 0],
                        [112, -262, 0],
                        [190, -150, -0.0],
                        [150, -140, -0.35],
                        [96, -156, -0.35],
                        [40, -146, -0.35],
                        [-20, -160, -0.35],
                        [-80, -146, -0.35],
                        [-140, -156, -0.35],
                        [-190, -150, 0],
                      ].reverse(),
                    ),
                    S,
                    { s: 12, r: 5 },
                  );
                  form(rrect(68, -230 - 66, 52, 16, 8), St, { s: 4, r: 0 });
                  for (const w of [-112, 48]) {
                    form(
                      rrect(w, -112, 64, 60, 8),
                      {
                        b: dark(p) ? "#FFD257" : p.win,
                        s: mix(p.win, "#FF8F45", 0.35),
                        r: "#FFFFFF",
                      },
                      { s: 8, r: 3 },
                    );
                    line(
                      [
                        [w + 32, -110],
                        [w + 32, -54],
                      ],
                      5,
                      "#FFF0D6",
                    );
                    line(
                      [
                        [w + 3, -82],
                        [w + 61, -82],
                      ],
                      5,
                      "#FFF0D6",
                    );
                    form(rrect(w - 7, -54, 78, 13, 6), St, { s: 3, r: 0 });
                    if (dark(p)) B.screen(() => B.glow(w + 32, -80, 120, "#FFB64C", 0.5));
                  }
                  form(rrect(-28, -104, 58, 108, 12), C("#5B2A7E"), { s: 10, r: 4 });
                  fill(circ(18, -48, 5), "#FFD257");
                },
                1.1,
              );
            });
            each(
              v,
              330,
              (i, x, h) => {
                if (h(1) > 0.3) {
                  const X = x + h(2) * 180;
                  if (Math.abs(((((X - 1190) % 1700) + 1700) % 1700) - 850) < 540)
                    pine(X, f(X) + 18, 0.78 + h(3) * 0.4, pn, tr, t, S);
                }
              },
              16,
            );
          },
        ],
        [
          0.8,
          (v) => {
            const f = (x) => 878 + 14 * s(x / 280 + 2.2);
            hill(v, f, mix(Sd, S, 0.72), St, 9);
            each(v, 1800, (i, x) => {
              const X = x + 940,
                y = f(X) + 22;
              at(
                X,
                y,
                () => {
                  const T = { b: S, s: Sd, r: St };
                  B.alpha(0.35, () => fill(ell(0, 2, 88, 12), p.shade));
                  line(
                    [
                      [-52, -124],
                      [-122, -168],
                    ],
                    8,
                    tr,
                  );
                  line(
                    [
                      [-104, -157],
                      [-112, -186],
                    ],
                    6,
                    tr,
                  );
                  line(
                    [
                      [52, -124],
                      [120, -160 + 8 * s(t * 3)],
                    ],
                    8,
                    tr,
                  );
                  form(circ(0, -50, 62), T, { s: 24, r: 5 });
                  form(circ(0, -126, 48), T, { s: 18, r: 5 });
                  form(circ(0, -194, 38), T, { s: 14, r: 5 });
                  for (const q of [-140, -118, -96]) fill(circ(6, q, 5.5), B.INK);
                  for (const d of [-1, 1]) {
                    fill(circ(d * 13 + 5, -202, 5.5), B.INK);
                    fill(circ(d * 13 + 7, -204, 2), "#FFFFFF");
                  }
                  form(
                    poly([
                      [4, -194],
                      [46, -186],
                      [4, -182],
                    ]),
                    "#FF8F45",
                    { s: 4, r: 2 },
                  );
                  B.arc(6, -186, 17, 0.5, 2.3, 4, B.INK);
                  const sc = C("#FF4F5E");
                  form(limb([-36, -162], [0, -148], [36, -162], 11, 11), sc, { s: 5, r: 3 });
                  form(limb([24, -156], [34, -128], [28 + 3 * s(t * 2), -98], 10, 11), sc, {
                    s: 5,
                    r: 3,
                  });
                  form(rrect(-44, -234, 88, 13, 6), C("#3A2570"), { s: 4, r: 3 });
                  form(rrect(-28, -280, 56, 50, 6), C("#3A2570"), { s: 9, r: 3 });
                  fill(rrect(-28, -246, 56, 11, 0), sc);
                },
                1.02,
              );
            });
            each(
              v,
              1800,
              (i, x, h) => {
                for (const q of [120, 1560, 1745]) {
                  const X = x + q + h(q) * 60;
                  pine(X, f(X) + 20, 1.3 + h(q + 1) * 0.35, pn, tr, t, S);
                }
              },
              26,
            );
          },
        ],
        [0.9, (v) => fall(v, 3, 3.5, 6, 105, 0.9, 43)],
        [
          1,
          (v) => {
            const f = (x) => 912 + 11 * s(x / 300 + 1),
              q = hill(v, f, S, St, 10);
            inside(q, () => {
              each(
                v,
                340,
                (i, x, h) =>
                  fill(ell(x + h(1) * 200, 985 + h(2) * 80, 90 + h(3) * 60, 15), mix(S, Sd, 0.55)),
                31,
              );
              each(
                v,
                300,
                (i, x, h) => {
                  for (let j = 0; j < 2; j++)
                    curve(
                      [x + h(j) * 200, 950 + h(j + 3) * 90],
                      [x + h(j) * 200 + 24, 940 + h(j + 3) * 90],
                      [x + h(j) * 200 + 52, 953 + h(j + 3) * 90],
                      6,
                      Sd,
                    );
                  if (h(7) > 0.4)
                    B.alpha(0.5 + 0.5 * s(t * 3 + i), () =>
                      B.spark(x + h(8) * 260, 960 + h(9) * 80, 13, "#FFFFFF"),
                    );
                },
                34,
              );
            });
          },
        ],
        [
          1.35,
          (v) => {
            fall(v, 1, 7, 11, 190, 0.85, 47);
            each(v, 1950, (i, x) => {
              const c = p.star > 0.1 ? p.front : mix("#0E5E7E", p.shade, 0.4);
              bush(x - 10, 1138, 1, c, t);
              bush(x + 1920, 1146, 1.1, c, t, -1);
            });
          },
        ],
      ];
    },
  };
  // ---- cave: dark rock with a mouth that shows the time of day outside, crystals, a pool, bats
  const crystal = (x, y, k, c, t) => {
    B.screen(() => B.glow(x, y - 46 * k, 150 * k, c, 0.42 + 0.1 * s(t * 1.6 + x)));
    at(
      x,
      y,
      () => {
        for (const [d, h, w, r] of [
          [-30, 62, 13, -0.36],
          [30, 74, 14, 0.34],
          [-8, 116, 18, -0.06],
          [16, 50, 11, 0.12],
        ]) {
          B.g.save();
          B.g.translate(d * 0.7, 6);
          B.g.rotate(r);
          const q = poly([
            [-w, 0],
            [-w, -h * 0.72],
            [0, -h],
            [w, -h * 0.72],
            [w, 0],
          ]);
          fill(q, c);
          inside(q, () => {
            fill(
              poly([
                [-w - 2, 4],
                [-w - 2, -h],
                [0, -h],
                [-w * 0.2, -h * 0.66],
                [-w * 0.2, 4],
              ]),
              mix(c, "#2A1470", 0.38),
            );
            fill(
              poly([
                [w * 0.3, 4],
                [w * 0.3, -h * 0.66],
                [0, -h],
                [w + 2, -h],
                [w + 2, 4],
              ]),
              mix(c, "#FFFFFF", 0.5),
            );
          });
          B.g.restore();
        }
      },
      k,
    );
  };
  const bat = (x, y, k, c, t) =>
    at(
      x,
      y,
      () => {
        const u = s(t * 13 + x) * 26;
        for (const d of [-1, 1]) {
          const w = new Path2D();
          w.moveTo(d * 6, -4);
          w.quadraticCurveTo(d * 34, -34 - u, d * 78, -14 - u);
          w.quadraticCurveTo(d * 62, -4 - u * 0.6, d * 58, 12 - u * 0.5);
          w.quadraticCurveTo(d * 44, 0, d * 34, 14 - u * 0.2);
          w.quadraticCurveTo(d * 22, 4, d * 6, 12);
          w.closePath();
          fill(w, c);
        }
        fill(
          poly([
            [-12, -10],
            [-13, -28],
            [-2, -17],
            [2, -17],
            [13, -28],
            [12, -10],
          ]),
          c,
        );
        fill(ell(0, 0, 15, 18), c);
        for (const d of [-1, 1]) fill(circ(d * 5.5, -5, 3.6), "#FFD257");
      },
      k,
    );
  L.cave = {
    ground: 920,
    time: "day",
    layers: (p, t, o) => {
      const C = tint(p),
        r1 = C("#7D70B8", "#9A3F86", "#3C2A8C"),
        r2 = C("#5B4E9C", "#742C78", "#2C1D70"),
        r3 = C("#443880", "#571F66", "#201456"),
        fl = C("#6A5CA6", "#84347C", "#332278"),
        flT = C("#9C90D6", "#C85A8E", "#5C48B4"),
        wat = C("#3FC0E0", "#E8607E", "#3A5CD0"),
        cy = "#4FE3D8",
        pk = "#FF8AC8";
      const M = (x, y) =>
        blob(
          [
            [x - 390, y + 390],
            [x - 420, y + 160],
            [x - 350, y - 40],
            [x - 230, y - 160],
            [x - 60, y - 230],
            [x + 130, y - 214],
            [x + 290, y - 120],
            [x + 380, y + 50],
            [x + 410, y + 220],
            [x + 370, y + 390],
          ],
          0.9,
        );
      const teeth = (v, y, d, step, h0, h1, w, c, seed, lit) =>
        each(
          v,
          step,
          (i, x, h) => {
            const X = x + h(1) * step * 0.5,
              H = lerp(h0, h1, h(2)),
              W = w * (0.7 + h(3) * 0.6),
              q = new Path2D();
            q.moveTo(X - W, y - d * 30);
            q.quadraticCurveTo(X - W * 0.34, y + d * H * 0.4, X + W * 0.05, y + d * H);
            q.quadraticCurveTo(X + W * 0.4, y + d * H * 0.36, X + W, y - d * 30);
            q.closePath();
            if (lit) {
              form(q, c, { s: W * 0.5, r: 4 });
              for (const u of [0.18, 0.36])
                curve(
                  [X - W * 0.5 * (1 - u), y + d * H * u],
                  [X, y + d * H * u + 8],
                  [X + W * 0.5 * (1 - u), y + d * H * u],
                  4,
                  mix(B.amb(c), B.light.shade, 0.35),
                );
            } else fill(q, c);
          },
          seed,
        );
      return [
        [0, () => sky(p)],
        [0.08, (v) => stars(v, p, t, 1.3, 760)],
        [
          0.14,
          (v) =>
            each(
              v,
              700,
              (i, x, h) => {
                if (p.star < 0.6)
                  cloud(
                    x + 420 + h(1) * 200 + t * 6,
                    300 + h(2) * 80,
                    0.55 + h(3) * 0.3,
                    mix(p.cloud, p.sky[2], 0.3),
                    p.cloud2,
                  );
              },
              4,
            ),
        ],
        [
          0.24,
          (v) => {
            hill(v, (x) => 690 + 40 * s(x / 210 + 1), p.far, p.farT, 8);
            hill(v, (x) => 750 + 24 * s(x / 160 + 3), p.mid, p.midT, 8);
            each(
              v,
              150,
              (i, x, h) => {
                if (h(1) > 0.3)
                  roundTree(
                    x + h(2) * 90,
                    760 + 24 * s((x + h(2) * 90) / 160 + 3),
                    0.6 + h(3) * 0.35,
                    p.leafA,
                    p.leafB,
                    0.02 * s(t * 2 + i),
                    h(4) > 0.6 ? 1 : 0,
                  );
              },
              7,
            );
          },
        ],
        [
          0.42,
          (v) => {
            const q = new Path2D();
            q.rect(v[0] - 80, -1400, v[1] - v[0] + 160, 3200);
            const ms = [];
            each(v, 2100, (i, x) => {
              ms.push(M(x + 1010, 470));
              q.addPath(M(x + 1010, 470));
            });
            const g = B.g;
            g.save();
            g.clip(q, "evenodd");
            slab(v, -1400, 3200, r1);
            for (const m of ms) B.stroke(m, 40, mix(r1, p.sky[4], 0.5));
            each(
              v,
              330,
              (i, x, h) => {
                fill(
                  ell(x + h(1) * 200, 140 + h(2) * 560, 90 + h(3) * 80, 40 + h(4) * 40),
                  mix(r1, r2, 0.3),
                );
              },
              9,
            );
            g.restore();
          },
        ],
        [
          0.56,
          (v) => {
            slab(v, -1400, 1450, r2);
            teeth(v, 50, 1, 230, 70, 250, 100, r2, 13);
            slab(v, 830, 800, r2);
            each(
              v,
              520,
              (i, x, h) => {
                if (h(1) > 0.25) {
                  const X = x + h(2) * 300;
                  form(
                    blob(
                      [
                        [X - 130, 850],
                        [X - 110, 700 - h(3) * 70],
                        [X - 20, 650 - h(3) * 90],
                        [X + 80, 730],
                        [X + 140, 850],
                      ],
                      0.8,
                    ),
                    r2,
                    { s: 26, r: 5 },
                  );
                }
              },
              15,
            );
            each(
              v,
              700,
              (i, x, h) => {
                const u = t * (0.5 + h(1) * 0.3) + h(2) * 6;
                bat(
                  x + 300 + s(u) * 240,
                  330 + s(u * 1.7) * 90 + h(3) * 60,
                  0.62 + h(4) * 0.25,
                  r3,
                  t + i,
                );
              },
              16,
            );
          },
        ],
        [
          0.78,
          (v) => {
            slab(v, -1400, 1412, r3);
            teeth(v, 12, 1, 330, 70, 270, 104, C("#54479A", "#6A2874", "#281A68"), 19, 1);
            const f = (x) => 872 + 12 * s(x / 230 + 1);
            hill(v, f, r3, mix(r3, flT, 0.5), 8);
            each(
              v,
              390,
              (i, x, h) => {
                const X = x + 60 + h(1) * 200;
                if (h(2) > 0.42) {
                  const H = 130 + h(3) * 130,
                    q = new Path2D();
                  q.moveTo(X - 66, f(X) + 24);
                  q.quadraticCurveTo(X - 22, f(X) - H * 0.4, X - 4, f(X) - H);
                  q.quadraticCurveTo(X + 26, f(X) - H * 0.4, X + 70, f(X) + 24);
                  q.closePath();
                  form(q, C("#5E50A4", "#7A2E7C", "#2E2074"), { s: 24, r: 5 });
                  for (const u of [0.25, 0.5])
                    curve(
                      [X - 32 * (1.2 - u), f(X) - H * u],
                      [X, f(X) - H * u + 10],
                      [X + 34 * (1.2 - u), f(X) - H * u],
                      5,
                      mix(B.amb(r3), p.shade, 0.25),
                    );
                }
                crystal(X + 128, f(X + 128) + 14, 0.9 + h(4) * 0.5, h(5) > 0.5 ? cy : pk, t);
                if (h(6) > 0.5) crystal(X + 186, f(X + 186) + 16, 0.55, h(5) > 0.5 ? pk : cy, t);
              },
              23,
            );
          },
        ],
        [
          0.9,
          (v) =>
            each(v, 2100, (i, x) => {
              const X = x + 1090,
                y = 916;
              fill(ell(X, y, 330, 34), mix(r3, p.shade, 0.3));
              const q = ell(X, y + 3, 312, 27);
              fill(q, wat);
              inside(q, () => {
                fill(ell(X - 60, y - 14, 200, 14), mix(wat, "#FFFFFF", 0.4));
                for (let j = 0; j < 5; j++) {
                  const u = (t * 0.4 + j / 5) % 1;
                  B.alpha(1 - u, () => B.stroke(ell(X + 90, y + 4, 160 * u, 15 * u), 4, "#FFFFFF"));
                }
              });
              const d = (t * 0.4 * 1) % 1;
              if (d < 0.5)
                B.alpha(1 - d, () => fill(ell(X + 90, 230 + d * d * 2700, 5, 9), "#CFF6FF"));
            }),
        ],
        [
          1,
          (v) => {
            const f = (x) => 918 + 10 * s(x / 280 + 1) + 4 * s(x / 110),
              q = hill(v, f, fl, flT, 9);
            inside(q, () => {
              each(
                v,
                280,
                (i, x, h) =>
                  fill(ell(x + h(1) * 170, 990 + h(2) * 70, 60 + h(3) * 46, 13), mix(fl, r3, 0.6)),
                31,
              );
              each(
                v,
                130,
                (i, x, h) => {
                  form(
                    ell(x + h(1) * 90, 960 + h(2) * 90, 10 + h(3) * 12, 6 + h(3) * 6),
                    mix(fl, flT, 0.4),
                    { s: 4, r: 2 },
                  );
                },
                32,
              );
            });
            each(
              v,
              980,
              (i, x, h) => {
                rock(x + 220 + h(1) * 200, 1000, 0.62, C("#7D70B8", "#9A3F86", "#4A3799"), i);
                crystal(x + 760 + h(2) * 90, 1000 + h(3) * 16, 0.62, h(4) > 0.5 ? cy : pk, t);
              },
              34,
            );
          },
        ],
        [
          1.4,
          (v) => {
            each(v, 1950, (i, x) => {
              const c = mix(r3, "#0E0A3C", 0.6);
              for (const [X, w, H] of [
                [-30, 150, 260],
                [110, 80, 130],
                [1850, 90, 150],
                [1990, 170, 300],
              ]) {
                const q = new Path2D();
                q.moveTo(x + X - w, 1300);
                q.quadraticCurveTo(x + X - w * 0.3, 1160 - H * 0.5, x + X, 1160 - H);
                q.quadraticCurveTo(x + X + w * 0.4, 1160 - H * 0.4, x + X + w, 1300);
                q.closePath();
                fill(q, c);
              }
            });
          },
        ],
      ];
    },
  };

  // ---- village: round huts with thatched roofs, a well, a big old tree, washing on a line
  const thatch = (x, y, w, h, c) => {
    const q = puff(
      [
        [-w, 0, -0.12],
        [-w * 0.72, 6, -0.12],
        [-w * 0.4, 10, -0.12],
        [0, 12, -0.12],
        [w * 0.4, 10, -0.12],
        [w * 0.72, 6, -0.12],
        [w, 0, 0],
        [w * 0.56, -h * 0.62, 0],
        [w * 0.1, -h, 0],
        [-w * 0.1, -h, 0],
        [-w * 0.56, -h * 0.62, 0],
      ].reverse(),
      0,
    );
    at(x, y, () => {
      form(q, c, { s: w * 0.22, r: 5 });
      inside(q, () => {
        const d = mix(B.amb(c), B.light.shade, 0.3);
        for (let r = 0; r < 3; r++)
          for (let j = -6; j < 7; j++) {
            const u = 0.22 + r * 0.27,
              X = j * w * 0.17 * (1 - u * 0.5) + (r % 2) * w * 0.08;
            line(
              [
                [X * 0.92, -h * u - 14],
                [X, -h * u + 8],
              ],
              5,
              d,
            );
          }
      });
      form(rrect(-w * 0.14, -h - 9, w * 0.28, 20, 9), mix(c, "#8A4B48", 0.4), { s: 5, r: 3 });
    });
  };
  L.village = {
    ground: 915,
    time: "day",
    layers: (p, t, o) => {
      const C = tint(p),
        mud = C("#E8A878", "#C95C74", "#6A3E96"),
        mud2 = C("#F2C49A", "#DE7A7C", "#7A4CA6"),
        th = C("#DDA56E", "#B85A6E", "#5E3A8C"),
        dirt = C("#E2A97C", "#B44E74", "#4C2A80"),
        dirtT = C("#F7CFA2", "#EE8478", "#7448AE"),
        dirtD = C("#C4865E", "#8E3468", "#3A1F6C"),
        lf = C("#3DBE85", "#D4567C", "#7A4AC8"),
        lfD = C("#1F9A7C", "#9A3478", "#5830A2"),
        bark = C("#8A5A4E"),
        wd = C("#B0714A");
      const hut = (x, y, w, h, c, k, door) =>
        at(
          x,
          y,
          () => {
            B.alpha(0.3, () => fill(ell(0, 6, w * 1.25, 13), p.shade));
            form(rrect(-w, -h, w * 2, h + 6, 12), c, { s: w * 0.36, r: 5 });
            inside(rrect(-w, -h, w * 2, h + 6, 12), () => {
              slab([-w, w], -30, 40, mix(B.amb(c), B.light.shade, 0.28));
              for (let j = -6; j < 7; j++) {
                fill(
                  poly([
                    [j * 26 - 11, -34],
                    [j * 26, -54],
                    [j * 26 + 11, -34],
                  ]),
                  "#FFF3DC",
                );
                fill(circ(j * 26 + 13, -48, 3.5), "#FFF3DC");
              }
              line(
                [
                  [-w, -64],
                  [w, -64],
                ],
                4,
                "#FFF3DC",
              );
            });
            form(rrect(door - 31, -112, 62, 116, 28), C("#5B2A5E", "#4A1E5E", "#1E1250"), {
              s: 0,
              r: 0,
            });
            if (dark(p)) {
              fill(rrect(door - 24, -104, 48, 108, 24), "#FFC45E");
              B.screen(() => B.glow(door, -50, 170, "#FFB64C", 0.5));
            }
            B.stroke(rrect(door - 31, -112, 62, 118, 28), 7, mix(wd, "#FFFFFF", 0.15));
            const wx = door > 0 ? -w * 0.52 : w * 0.52;
            form(rrect(wx - 21, -110, 42, 38, 8), dark(p) ? "#FFD257" : C("#5B2A5E"), {
              s: 0,
              r: 0,
            });
            B.stroke(rrect(wx - 21, -110, 42, 38, 8), 6, mix(wd, "#FFFFFF", 0.15));
            line(
              [
                [wx, -108],
                [wx, -74],
              ],
              4,
              wd,
            );
            thatch(0, -h + 12, w * 1.42, h * 0.92, th);
          },
          k,
        );
      return [
        [0, () => sky(p)],
        [0.12, (v) => stars(v, p, t, 1, 560)],
        [0.16, (v) => bars(v, p, t, 110, 0.35)],
        [
          0.24,
          (v) =>
            each(
              v,
              700,
              (i, x, h) => {
                if (p.star < 0.6)
                  cloud(
                    x + h(1) * 300 + t * 8,
                    150 + h(2) * 160,
                    0.6 + h(3) * 0.5,
                    mix(p.cloud, p.sky[2], 0.3),
                    p.cloud2,
                  );
              },
              5,
            ),
        ],
        [
          0.38,
          (v) => {
            hill(v, (x) => 690 + 46 * s(x / 280 + 2) + 18 * s(x / 100), p.far, p.farT, 9);
            each(
              v,
              230,
              (i, x, h) => {
                if (h(1) > 0.45)
                  palm(
                    x + h(2) * 130,
                    740,
                    0.5 + h(3) * 0.16,
                    (d) => mix(C(d), p.far, 0.5),
                    t,
                    h(4) > 0.5 ? 1 : -1,
                  );
              },
              6,
            );
          },
        ],
        [
          0.56,
          (v) => {
            const f = (x) => 792 + 20 * s(x / 320 + 0.4);
            const q = hill(v, f, p.mid, p.midT, 9);
            inside(q, () => {
              for (let r = 0; r < 4; r++) {
                const c = r % 2 ? mix(p.mid, p.midT, 0.65) : mix(p.midT, "#FFE28A", 0.22);
                each(v, 90, (i, x) =>
                  curve(
                    [x, f(x) + 26 + r * 24],
                    [x + 45, f(x + 45) + 32 + r * 24],
                    [x + 94, f(x + 92) + 26 + r * 24],
                    10,
                    c,
                  ),
                );
              }
            });
            each(v, 1500, (i, x) => {
              hut(x + 250, f(x + 250) + 14, 84, 120, mix(mud, p.mid, 0.18), 0.72, 26);
              hut(x + 1290, f(x + 1290) + 14, 84, 120, mix(mud2, p.mid, 0.18), 0.78, -24);
              at(
                x + 1080,
                f(x + 1080) + 16,
                () => {
                  form(
                    blob(
                      [
                        [-60, 0],
                        [-52, -56],
                        [0, -112],
                        [52, -56],
                        [60, 0],
                      ],
                      0.8,
                    ),
                    mix(th, "#FFD98A", 0.2),
                    { s: 18, r: 4 },
                  );
                  for (const q of [-30, 0, 28])
                    curve([q, -20], [q + 5, -44], [q * 0.6, -66], 4, th);
                  line(
                    [
                      [0, -106],
                      [0, -132],
                    ],
                    5,
                    wd,
                  );
                },
                0.8,
              );
            });
            each(
              v,
              420,
              (i, x, h) => {
                if (h(1) > 0.35) {
                  const X = x + h(2) * 200;
                  if (Math.abs((((X % 1500) + 1500) % 1500) - 250) > 160)
                    roundTree(X, f(X) + 12, 1 + h(3) * 0.4, p.leafA, p.leafB, 0.02 * s(t * 2 + i));
                }
              },
              9,
            );
          },
        ],
        [
          0.8,
          (v) => {
            const f = (x) => 872 + 12 * s(x / 260 + 2);
            hill(v, f, mix(dirt, p.near, 0.28), dirtT, 9);
            each(v, 2100, (i, x) => {
              hut(x + 300, f(x + 300) + 18, 150, 190, mud2, 1.06, -56);
              hut(x + 1630, f(x + 1630) + 18, 158, 200, mud, 1.1, 60);
              // the washing
              const a = [x + 540, f(x + 540) - 236],
                b = [x + 900, f(x + 900) - 226];
              for (const q of [a, b])
                line(
                  [
                    [q[0], q[1] - 8],
                    [q[0], q[1] + 250],
                  ],
                  11,
                  wd,
                );
              curve(a, [(a[0] + b[0]) / 2, a[1] + 38], b, 4, "#FFF3DC");
              ["#FF7DA8", "#FFC93C", "#1CC9BE", "#FFF3DC", "#8E6BE8"].forEach((c, j) => {
                const u = 0.14 + j * 0.17,
                  q = B.bez(a, [(a[0] + b[0]) / 2, a[1] + 38], b, u),
                  w = s(t * 2.2 + j) * 7,
                  W = j % 2 ? 44 : 54,
                  H = j % 2 ? 92 : 64,
                  k = new Path2D();
                k.moveTo(q[0] - W / 2, q[1] - 2);
                k.lineTo(q[0] + W / 2, q[1] + 1);
                k.quadraticCurveTo(q[0] + W / 2 + 4, q[1] + H * 0.5, q[0] + W / 2 + w, q[1] + H);
                k.quadraticCurveTo(q[0] + w, q[1] + H + 8, q[0] - W / 2 + w, q[1] + H - 2);
                k.closePath();
                form(k, C(c), { s: 8, r: 3 });
                if (j % 2)
                  for (const r of [0.7, 0.84])
                    line(
                      [
                        [q[0] - W / 2 + w * r + 2, q[1] + H * r],
                        [q[0] + W / 2 + w * r - 2, q[1] + H * r],
                      ],
                      4,
                      "#FFF3DC",
                    );
              });
              // the well
              at(x + 1115, f(x + 1115) + 34, () => {
                B.alpha(0.32, () => fill(ell(0, 4, 128, 14), p.shade));
                for (const d of [-74, 74]) form(rrect(d - 8, -236, 16, 190, 5), wd, { s: 6, r: 3 });
                form(
                  poly([
                    [-122, -218],
                    [0, -292],
                    [122, -218],
                  ]),
                  C("#FF6B5E"),
                  { s: 12, r: 5 },
                );
                line(
                  [
                    [-74, -196],
                    [74, -196],
                  ],
                  11,
                  wd,
                );
                B.arc(0, -196, 13, 0, 6.3, 8, mix(B.amb(wd), p.shade, 0.3));
                const yb = -112 + s(t * 0.8) * 16;
                line(
                  [
                    [0, -190],
                    [0, yb],
                  ],
                  4,
                  "#FFF3DC",
                );
                form(
                  poly([
                    [-19, yb],
                    [19, yb],
                    [14, yb + 34],
                    [-14, yb + 34],
                  ]),
                  C("#8E6BE8"),
                  { s: 6, r: 3 },
                );
                const q = new Path2D("M-98 -78L-88 0Q0 16 88 0L98 -78Z");
                form(q, C("#C9BBD8", "#B4608C", "#6A54B0"), { s: 24, r: 5 });
                inside(q, () => {
                  const d = C("#A294C0", "#8E3F7C", "#4C3A94");
                  for (let r = 0; r < 3; r++) {
                    line(
                      [
                        [-110, -52 + r * 24],
                        [110, -52 + r * 24],
                      ],
                      5,
                      d,
                    );
                    for (let j = -3; j < 4; j++)
                      line(
                        [
                          [j * 38 + (r % 2) * 18, -76 + r * 24],
                          [j * 38 + (r % 2) * 18, -52 + r * 24],
                        ],
                        5,
                        d,
                      );
                  }
                });
                form(rrect(-108, -92, 216, 22, 10), C("#E3D9EE", "#DE7A9A", "#8A74CC"), {
                  s: 7,
                  r: 4,
                });
              });
            });
          },
        ],
        [
          0.88,
          (v) =>
            each(v, 2100, (i, x) => {
              const X = x + 2010,
                y = 915;
              at(X, y, () => {
                B.alpha(0.3, () => fill(ell(0, 6, 150, 14), p.shade));
                form(limb([0, 10], [-16, -140], [10, -300], 44, 27), bark, { s: 22, r: 6 });
                form(limb([-4, -170], [-70, -214], [-120, -290], 21, 11), bark, { s: 9, r: 4 });
                form(limb([8, -190], [70, -226], [120, -300], 19, 11), bark, { s: 9, r: 4 });
                for (const [a, b, l] of [
                  [-96, -280, 130],
                  [-60, -250, 110],
                  [92, -280, 150],
                  [60, -262, 104],
                ])
                  curve(
                    [a, b],
                    [a + 6 * s(t + a), b + l * 0.5],
                    [a + 9 * s(t * 1.1 + a), b + l],
                    4.5,
                    bark,
                  );
                const c = puff([
                  [-190, -270, 0.36],
                  [-244, -344, 0.36],
                  [-196, -434, 0.36],
                  [-96, -486, 0.36],
                  [20, -500, 0.36],
                  [130, -470, 0.36],
                  [222, -400, 0.36],
                  [236, -312, 0.36],
                  [170, -262, 0.36],
                  [70, -272, 0.3],
                  [-40, -262, 0.3],
                  [-120, -274, 0.3],
                ]);
                form(c, lf, { s: 44, r: 7 });
                inside(c, () => {
                  fill(
                    puff([
                      [-60, -390, 0.4],
                      [0, -450, 0.4],
                      [110, -440, 0.4],
                      [170, -370, 0.4],
                      [110, -330, 0.4],
                      [20, -340, 0.4],
                    ]),
                    mix(lf, "#FFFFFF", 0.18),
                  );
                  for (let j = 0; j < 9; j++) {
                    const a = -170 + j * 42,
                      b = -300 - ((j * 53) % 130);
                    curve([a - 15, b], [a, b + 12], [a + 15, b], 6, lfD);
                  }
                });
              });
            }),
        ],
        [
          1,
          (v) => {
            const f = (x) => 912 + 9 * s(x / 290 + 1),
              q = hill(v, f, dirt, dirtT, 9);
            inside(q, () => {
              each(
                v,
                300,
                (i, x, h) =>
                  fill(
                    ell(x + h(1) * 180, 985 + h(2) * 80, 80 + h(3) * 50, 13),
                    mix(dirt, dirtD, 0.5),
                  ),
                31,
              );
              crackle(v, 950, 1060, 190, dirtD, 32);
              each(
                v,
                110,
                (i, x, h) =>
                  fill(
                    ell(x + h(1) * 90, 945 + h(2) * 110, 6 + h(3) * 7, 4 + h(3) * 3),
                    h(4) > 0.5 ? dirtD : dirtT,
                  ),
                33,
              );
            });
            tufts(v, (x) => f(x) + 2, p.nearT, t, 64, 3);
            each(v, 1500, (i, x) => {
              at(
                x + 960,
                1000,
                () => {
                  B.alpha(0.3, () => fill(ell(20, 4, 92, 11), p.shade));
                  for (const [a, z, c] of [
                    [-30, 1, "#C9704A"],
                    [44, 0.74, "#E89058"],
                  ])
                    at(
                      a,
                      0,
                      () => {
                        const q = blob(
                          [
                            [-40, -22],
                            [-34, -56],
                            [-17, -70],
                            [17, -70],
                            [34, -56],
                            [40, -22],
                            [24, 0],
                            [-24, 0],
                          ],
                          0.8,
                        );
                        form(q, C(c), { s: 14, r: 4 });
                        form(rrect(-24, -84, 48, 15, 7), C(c), { s: 4, r: 3 });
                        for (let j = -2; j < 3; j++) fill(circ(j * 13, -42, 3.4), "#FFF3DC");
                      },
                      z,
                    );
                },
                0.95,
              );
            });
          },
        ],
        [
          1.4,
          (v) =>
            each(v, 1950, (i, x) => {
              const c = p.star > 0.1 ? p.front : mix("#0E6E66", p.shade, 0.35);
              bush(x - 10, 1138, 1, c, t);
              bush(x + 1920, 1146, 1.1, c, t, -1);
            }),
        ],
      ];
    },
  };

  // ---- castle: towers with pointed roofs and flags, a long wall with torches and banners, a gate
  L.castle = {
    ground: 925,
    time: "day",
    layers: (p, t, o) => {
      const C = tint(p),
        st = C("#CFC3E6", "#C0588E", "#54409E"),
        st2 = C("#B9AADB", "#A0457F", "#43318C"),
        stD = C("#9A8AC6", "#7E3274", "#32236F"),
        rf = C("#5B5FD8", "#7A3AA0", "#3A2E9C"),
        fl = C("#A99AC8", "#8E4A86", "#3F2E82"),
        flT = C("#D9CFEC", "#D0709A", "#6A54B0"),
        wn = dark(p) ? "#FFD257" : C("#4A3A86");
      const bricks = (x, y, w, h, c, sd, n = 6) => {
        for (let j = 0; j < n; j++) {
          const X = x + hash(sd, j) * (w - 44),
            Y = y + 20 + hash(sd, j + 9) * (h - 50);
          fill(rrect(X, Y, 34 + hash(sd, j + 3) * 14, 17, 5), c);
        }
      };
      const battle = (x, y, w, c, m = 34) => {
        const n = Math.max(2, Math.round(w / (m * 1.7))),
          W = w / (n * 2 - 1);
        for (let j = 0; j < n; j++)
          form(rrect(x + j * W * 2, y - m * 0.9, W, m, 4), c, { s: 7, r: 4 });
      };
      const flag = (x, y, c, k = 1) =>
        at(
          x,
          y,
          () => {
            line(
              [
                [0, 0],
                [0, -84],
              ],
              6,
              stD,
            );
            const w = (q) => s(t * 4 + q * 3 + x) * 6 * q,
              a = new Path2D();
            a.moveTo(2, -82);
            a.quadraticCurveTo(30, -88 + w(0.5), 66, -74 + w(1));
            a.lineTo(46, -62 + w(0.8));
            a.lineTo(64, -46 + w(1));
            a.quadraticCurveTo(30, -52 + w(0.5), 2, -44);
            a.closePath();
            form(a, c, { s: 6, r: 3 });
            fill(circ(0, -86, 6), "#FFD257");
          },
          k,
        );
      const slit = (x, y, k = 1) => {
        form(rrect(x - 13 * k, y, 26 * k, 50 * k, 13 * k), wn, { s: 0, r: 0 });
        B.stroke(rrect(x - 13 * k, y, 26 * k, 50 * k, 13 * k), 5, stD);
        if (dark(p)) B.screen(() => B.glow(x, y + 24 * k, 70 * k, "#FFB64C", 0.5));
      };
      const tower = (x, y, w, h, c, col, sd, f) => {
        const q = rrect(x - w / 2, y - h, w, h + 60, 6);
        form(q, c, { s: w * 0.3, r: 5 });
        inside(q, () => bricks(x - w / 2, y - h + 50, w, h - 60, mix(B.amb(c), stD, 0.3), sd, 7));
        form(rrect(x - w / 2 - 13, y - h - 18, w + 26, 34, 8), c, { s: 9, r: 4 });
        battle(x - w / 2 - 13, y - h - 14, w + 26, c, 28);
        const r = new Path2D();
        r.moveTo(x - w / 2 - 6, y - h - 26);
        r.quadraticCurveTo(x - w * 0.16, y - h - w * 0.7, x, y - h - w * 1.35);
        r.quadraticCurveTo(x + w * 0.16, y - h - w * 0.7, x + w / 2 + 6, y - h - 26);
        r.closePath();
        form(r, rf, { s: w * 0.24, r: 5 });
        inside(r, () => {
          for (let j = 1; j < 5; j++)
            curve(
              [x - w, y - h - j * w * 0.25],
              [x, y - h - j * w * 0.25 + 16],
              [x + w, y - h - j * w * 0.25],
              4,
              mix(B.amb(rf), p.shade, 0.4),
            );
        });
        if (f) flag(x, y - h - w * 1.3, col, 0.9);
        slit(x, y - h + 66);
        if (h > 330) slit(x - w * 0.08, y - h + 190);
      };
      return [
        [0, () => sky(p)],
        [0.12, (v) => stars(v, p, t, 1.2, 640)],
        [0.16, (v) => bars(v, p, t, 120, 0.4)],
        [
          0.22,
          (v) =>
            each(
              v,
              760,
              (i, x, h) => {
                if (p.star < 0.6)
                  cloud(
                    x + h(1) * 300 + t * 8,
                    140 + h(2) * 190,
                    0.6 + h(3) * 0.5,
                    mix(p.cloud, p.sky[2], 0.3),
                    p.cloud2,
                  );
              },
              5,
            ),
        ],
        [
          0.34,
          (v) => {
            hill(v, (x) => 740 + 50 * s(x / 300 + 1) + 20 * s(x / 110), p.far, p.farT, 9);
            each(
              v,
              140,
              (i, x, h) => {
                if (h(1) > 0.35) {
                  const X = x + h(2) * 80;
                  roundTree(
                    X,
                    748 + 50 * s(X / 300 + 1) + 20 * s(X / 110),
                    0.55 + h(3) * 0.3,
                    p.farT,
                    mix(p.far, p.shade, 0.25),
                    0,
                    1,
                  );
                }
              },
              7,
            );
          },
        ],
        [
          0.52,
          (v) =>
            each(v, 2100, (i, x) => {
              const y = 900;
              tower(x + 700, y, 150, 420, st2, C("#FF5D73"), 3 + i, 1);
              tower(x + 1420, y, 160, 470, st2, C("#FFC93C", "#FF9A55"), 5 + i, 1);
              const q = rrect(x + 760, y - 400, 610, 460, 8);
              form(q, st, { s: 40, r: 6 });
              inside(q, () =>
                bricks(x + 760, y - 380, 610, 300, mix(B.amb(st), stD, 0.22), 11 + i, 16),
              );
              battle(x + 756, y - 396, 618, st, 38);
              tower(x + 1065, y - 330, 190, 210, st, C("#1CC9BE"), 7 + i, 1);
              for (const d of [-190, -95, 95, 190]) slit(x + 1065 + d, y - 300, 1.15);
              const r = circ(x + 1065, y - 268, 44);
              form(r, dark(p) ? "#FFD257" : C("#8DE8F2"), { s: 9, r: 0 });
              B.stroke(r, 9, stD);
              for (let j = 0; j < 4; j++) {
                const a = (j * Math.PI) / 4;
                line(
                  [
                    [x + 1065 - Math.cos(a) * 40, y - 268 - s(a) * 40],
                    [x + 1065 + Math.cos(a) * 40, y - 268 + s(a) * 40],
                  ],
                  4,
                  stD,
                );
              }
              if (dark(p)) B.screen(() => B.glow(x + 1065, y - 268, 150, "#FFB64C", 0.45));
              tower(x + 180, y, 120, 300, st2, C("#8E6BE8"), 9 + i, 0);
              tower(x + 1920, y, 130, 340, st2, C("#FF7DA8"), 13 + i, 1);
            }),
        ],
        [
          0.8,
          (v) => {
            slab(v, 664, 900, st);
            each(v, 116, (i, x) => form(rrect(x, 622, 66, 54, 5), st, { s: 9, r: 5 }));
            slab(v, 664, 9, mix(st, "#FFFFFF", 0.4));
            slab(v, 712, 9, stD);
            each(
              v,
              260,
              (i, x, h) => {
                for (let j = 0; j < 5; j++)
                  fill(
                    rrect(x + h(j) * 210, 738 + h(j + 6) * 130, 46 + h(j + 12) * 20, 22, 6),
                    mix(st, stD, 0.28),
                  );
              },
              21,
            );
            each(v, 2100, (i, x) => {
              // the gate
              const X = x + 1060;
              form(rrect(X - 176, 560, 352, 380, 10), st2, { s: 34, r: 6 });
              battle(X - 184, 560, 368, st2, 42);
              inside(rrect(X - 176, 560, 352, 380, 10), () =>
                bricks(X - 176, 560, 352, 330, mix(B.amb(st2), stD, 0.35), 31, 9),
              );
              const g = new Path2D();
              g.moveTo(X - 100, 940);
              g.lineTo(X - 100, 760);
              g.arc(X, 760, 100, Math.PI, 0);
              g.lineTo(X + 100, 940);
              g.closePath();
              fill(g, C("#3A2570", "#3A1450", "#140B40"));
              B.stroke(g, 18, stD);
              const wd = C("#8A4B48");
              inside(g, () => {
                for (let j = -4; j < 5; j++)
                  line(
                    [
                      [X + j * 24, 640],
                      [X + j * 24, 830],
                    ],
                    8,
                    wd,
                  );
                for (let j = 0; j < 4; j++)
                  line(
                    [
                      [X - 100, 690 + j * 42],
                      [X + 100, 690 + j * 42],
                    ],
                    8,
                    wd,
                  );
                for (let j = -4; j < 5; j++)
                  fill(
                    poly([
                      [X + j * 24 - 7, 828],
                      [X + j * 24 + 7, 828],
                      [X + j * 24, 850],
                    ]),
                    wd,
                  );
              });
              for (const d of [-1, 1]) {
                const a = X + d * 330;
                form(rrect(a - 5, 728, 10, 60, 4), wd, { s: 3, r: 2 });
                form(
                  poly([
                    [a - 17, 716],
                    [a + 17, 716],
                    [a + 10, 742],
                    [a - 10, 742],
                  ]),
                  stD,
                  { s: 5, r: 3 },
                );
                flame(a, 716, 0.95, t);
              }
              [
                [-520, "#FF5D73"],
                [530, "#5B5FD8"],
                [-760, "#FFC93C"],
                [770, "#1CC9BE"],
              ].forEach(([d, c], j) => {
                const a = X + d,
                  w = s(t * 1.3 + j) * 4,
                  q = new Path2D();
                q.moveTo(a - 42, 704);
                q.lineTo(a + 42, 704);
                q.lineTo(a + 42 + w, 852);
                q.lineTo(a + w, 822);
                q.lineTo(a - 42 + w, 852);
                q.closePath();
                form(rrect(a - 52, 694, 104, 14, 6), wd, { s: 4, r: 2 });
                form(q, C(c), { s: 11, r: 4 });
                const cr = poly([
                  [a - 21, 776],
                  [a - 24, 744],
                  [a - 11, 758],
                  [a, 738],
                  [a + 11, 758],
                  [a + 24, 744],
                  [a + 21, 776],
                ]);
                fill(cr, "#FFF0D6");
              });
            });
            hill(v, (x) => 896 + 5 * s(x / 200), fl, flT, 7);
          },
        ],
        [
          1,
          (v) => {
            const q = hill(v, (x) => 922, fl, flT, 9);
            inside(q, () => {
              for (let r = 0; r < 5; r++)
                each(
                  v,
                  108,
                  (i, x, h) => {
                    const w = 84 + h(r) * 14,
                      y = 944 + r * 36;
                    form(
                      rrect(x + (r % 2) * 54, y, w, 26, 12),
                      mix(fl, flT, 0.18 + h(r + 6) * 0.35),
                      { s: 5, r: 2 },
                    );
                  },
                  41 + r,
                );
            });
            each(v, 1650, (i, x) => {
              at(x + 175, 958, () => {
                B.alpha(0.3, () => fill(ell(0, 2, 58, 9), p.shade));
                const q = blob(
                    [
                      [-40, 0],
                      [-50, -46],
                      [-40, -92],
                      [40, -92],
                      [50, -46],
                      [40, 0],
                    ],
                    0.7,
                  ),
                  w = C("#C9774A");
                form(q, w, { s: 15, r: 5 });
                inside(q, () => {
                  for (const d of [-24, 0, 24])
                    curve([d, -96], [d * 1.4, -46], [d, 4], 4, mix(B.amb(w), p.shade, 0.35));
                  for (const y of [-78, -18])
                    line(
                      [
                        [-60, y],
                        [60, y],
                      ],
                      10,
                      C("#6A5AA8"),
                    );
                });
                fill(ell(0, -92, 38, 8), mix(w, "#FFE3B8", 0.4));
              });
            });
          },
        ],
        [
          1.4,
          (v) =>
            each(v, 1950, (i, x) => {
              const c = p.star > 0.1 ? p.front : mix("#0E6E66", p.shade, 0.4);
              bush(x - 10, 1138, 1, c, t);
              bush(x + 1920, 1146, 1.1, c, t, -1);
            }),
        ],
      ];
    },
  };

  // ================= indoors =================
  const skirt = (v, y, c, p) => {
    slab(v, y, 44, c);
    slab(v, y, 8, mix(c, "#FFFFFF", 0.35));
  };
  const checks = (v, y0, a, b) => {
    const R = [0, 40, 92, 158, 240];
    slab(v, y0, 1200, a);
    for (let r = 0; r < 4; r++)
      each(v, 260, (i, x) => {
        const X = x + (r % 2) * 130;
        fill(
          poly([
            [X - r * 14, y0 + R[r]],
            [X + 130 - r * 14, y0 + R[r]],
            [X + 130 - (r + 1) * 14, y0 + R[r + 1]],
            [X - (r + 1) * 14, y0 + R[r + 1]],
          ]),
          b,
        );
      });
    slab(v, y0, 7, mix(a, "#FFFFFF", 0.45));
  };
  const planks = (v, y0, c, p) => {
    slab(v, y0, 1200, c);
    slab(v, y0, 8, mix(c, "#FFFFFF", 0.3));
    const d = mix(c, p.shade, 0.26);
    for (const y of [y0 + 54, y0 + 126])
      line(
        [
          [v[0] - 80, y],
          [v[1] + 80, y],
        ],
        5,
        d,
        "butt",
      );
    each(v, 300, (i, x) => {
      line(
        [
          [x, y0 + 8],
          [x, y0 + 52],
        ],
        5,
        d,
      );
      line(
        [
          [x + 150, y0 + 56],
          [x + 150, y0 + 124],
        ],
        5,
        d,
      );
      line(
        [
          [x, y0 + 128],
          [x, y0 + 330],
        ],
        5,
        d,
      );
    });
  };
  const corner = (v, p, t) =>
    each(v, 2050, (i, x) =>
      bush(x + 1950, 1150, 1.1, p.star > 0.1 ? p.front : mix("#0E6E66", p.shade, 0.35), t, -1),
    );
  const clock = (x, y, r, t, c) => {
    form(circ(x, y, r), c, { s: r * 0.2, r: 4 });
    fill(circ(x, y, r * 0.78), "#FFF9EE");
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * B.TAU;
      line(
        [
          [x + Math.cos(a) * r * 0.62, y + s(a) * r * 0.62],
          [x + Math.cos(a) * r * 0.69, y + s(a) * r * 0.69],
        ],
        r * 0.07,
        B.INK,
      );
    }
    line(
      [
        [x, y],
        [x + r * 0.3, y - r * 0.26],
      ],
      r * 0.11,
      B.INK,
    );
    const a = -1.57 + t * 0.1;
    line(
      [
        [x, y],
        [x + Math.cos(a) * r * 0.54, y + s(a) * r * 0.54],
      ],
      r * 0.08,
      B.INK,
    );
    const q = -1.57 + (Math.floor(t) * B.TAU) / 60;
    line(
      [
        [x, y],
        [x + Math.cos(q) * r * 0.58, y + s(q) * r * 0.58],
      ],
      r * 0.04,
      "#FF4F5E",
    );
    fill(circ(x, y, r * 0.09), "#FF4F5E");
  };

  // ---- school: a blackboard full of chalk, letters on a string, desks, a globe
  L.school = {
    ground: 950,
    time: "day",
    layers: (p, t, o) => {
      const C = tint(p, 1),
        W = C("#FFE2C4", "#C95C80", "#46288E"),
        low = C("#FF9C7E", "#A83F78", "#3A1F78"),
        wd = C("#C9774A"),
        wd2 = C("#E89A5C"),
        bd = C("#1F7F6C", "#4A3A78", "#1E3A6E"),
        ch = "#F4FFF4",
        k = (a, b, c, w = 5) => curve(a, b, c, w, ch);
      const desk = (x, y, c) =>
        at(x, y, () => {
          B.alpha(0.3, () => fill(ell(6, 0, 128, 11), p.shade));
          const m = C("#7A6AA8");
          for (const d of [-92, 92]) {
            line(
              [
                [d, -100],
                [d, -4],
              ],
              10,
              m,
            );
            line(
              [
                [d - 22, -3],
                [d + 22, -3],
              ],
              9,
              m,
            );
          }
          form(rrect(-112, -108, 224, 50, 9), wd, { s: 9, r: 3 });
          form(rrect(-128, -126, 256, 24, 9), wd2, { s: 7, r: 4 });
          form(rrect(-86, -146, 74, 20, 4), C(c), { s: 5, r: 3 });
          form(rrect(-78, -162, 62, 17, 4), C("#FFF3DC"), { s: 4, r: 2 });
          form(rrect(52, -158, 32, 33, 6), C("#1CC9BE"), { s: 6, r: 3 });
          for (const [a, q] of [
            ["#FF5D73", -0.2],
            ["#FFC93C", 0.05],
            ["#8E6BE8", 0.25],
          ]) {
            B.g.save();
            B.g.translate(68, -154);
            B.g.rotate(q);
            fill(rrect(-3.5, -36, 7, 38, 2), C(a));
            fill(
              poly([
                [-3.5, -36],
                [3.5, -36],
                [0, -46],
              ]),
              "#FFE3B8",
            );
            B.g.restore();
          }
        });
      return [
        [
          0.45,
          (v) => {
            slab(v, -1400, 2400, W);
            each(v, 240, (i, x) => fill(rrect(x, -1400, 120, 2400, 0), mix(W, low, 0.07)));
          },
        ],
        [
          0.55,
          (v) => {
            B.tile(p.id && "sc" + p.id, v, 2100, 0, 860, () => {
              slab([0, 2060], 640, 260, low);
              slab([0, 2060], 640, 12, mix(low, "#FFFFFF", 0.35));
              for (let i = 0; i < 14; i++)
                form(rrect(16 + i * 150, 672, 118, 140, 10), low, { s: 8, r: 3 });
              form(rrect(462, 146, 976, 452, 16), wd2, { s: 12, r: 5 });
              form(rrect(488, 172, 924, 400, 6), bd, { s: 0, r: 0 });
              inside(rrect(488, 172, 924, 400, 6), () => {
                B.alpha(0.1, () => {
                  fill(ell(760, 480, 300, 60, -0.2), ch);
                  fill(ell(1200, 250, 240, 40, -0.15), ch);
                });
              });
              B.text("A B C", 640, 268, 66, ch, "center", 600);
              B.text("2 + 3 = 5", 1206, 272, 60, "#FFF3CC", "center", 600);
              line(
                [
                  [536, 298],
                  [744, 298],
                ],
                5,
                ch,
              );
              B.stroke(circ(620, 420, 40), 6, "#FFF3CC");
              for (let i = 0; i < 8; i++) {
                const a = (i / 8) * B.TAU;
                line(
                  [
                    [620 + Math.cos(a) * 54, 420 + s(a) * 54],
                    [620 + Math.cos(a) * 72, 420 + s(a) * 72],
                  ],
                  6,
                  "#FFF3CC",
                );
              }
              line(
                [
                  [860, 524],
                  [860, 430],
                  [930, 376],
                  [1000, 430],
                  [1000, 524],
                  [860, 524],
                ],
                6,
                ch,
              );
              line(
                [
                  [912, 522],
                  [912, 470],
                  [948, 470],
                  [948, 522],
                ],
                6,
                ch,
              );
              B.stroke(
                B.puff([
                  [1040, 440, 0.4],
                  [1050, 396, 0.4],
                  [1096, 376, 0.4],
                  [1138, 400, 0.4],
                  [1144, 440, 0.4],
                  [1096, 456, 0.4],
                ]),
                6,
                "#CFFBDD",
              );
              line(
                [
                  [1094, 456],
                  [1094, 524],
                ],
                6,
                "#CFFBDD",
              );
              k([800, 530], [960, 520], [1190, 530]);
              line(
                [
                  [1238, 372],
                  [1364, 372],
                  [1300, 484],
                  [1238, 372],
                ],
                6,
                "#FFD3E2",
              );
              B.text("?", 1301, 428, 44, "#FFD3E2", "center", 600);
              form(rrect(462, 596, 976, 20, 7), wd, { s: 6, r: 3 });
              for (const [x, c] of [
                [560, "#FFFFFF"],
                [600, "#FFE28A"],
                [1270, "#FFD3E2"],
              ])
                fill(rrect(x, 588, 30, 9, 4), c);
              form(rrect(1320, 574, 70, 24, 6), C("#5B2A7E"), { s: 5, r: 2 });
              // a map of nowhere
              form(rrect(108, 200, 270, 210, 8), C("#7FD8F2"), { s: 0, r: 4 });
              inside(rrect(108, 200, 270, 210, 8), () => {
                fill(
                  blob([
                    [140, 250],
                    [190, 226],
                    [230, 262],
                    [206, 320],
                    [160, 330],
                  ]),
                  C("#4CCB92"),
                );
                fill(
                  blob([
                    [270, 230],
                    [340, 236],
                    [352, 300],
                    [300, 316],
                    [262, 280],
                  ]),
                  C("#FFB64C"),
                );
                fill(
                  blob([
                    [236, 356],
                    [300, 344],
                    [320, 384],
                    [250, 392],
                  ]),
                  C("#FF7DA8"),
                );
              });
              for (const y of [196, 410]) form(rrect(96, y - 8, 294, 16, 8), wd, { s: 5, r: 3 });
              form(rrect(110, 560, 270, 18, 7), wd, { s: 6, r: 3 });
              bookRow(126, 560, 9, 4, C, wd, 56);
              const bn = [
                [430, 62],
                [960, 134],
                [1470, 62],
              ];
              curve(...bn, 4, "#5B2A7E");
              "LEARN AND PLAY".split("").forEach((q, i) => {
                if (q === " ") return;
                const u = 0.06 + i * 0.068,
                  a = B.bez(...bn, u);
                form(
                  poly([
                    [a[0] - 24, a[1]],
                    [a[0] + 24, a[1]],
                    [a[0] + 21, a[1] + 38],
                    [a[0], a[1] + 54],
                    [a[0] - 21, a[1] + 38],
                  ]),
                  C(COL[i % 6]),
                  { s: 6, r: 3 },
                );
                B.text(q, a[0], a[1] + 35, 32, "#FFF9EE", "center", 600);
              });
            });
            each(v, 2100, (i, x) => {
              pane(x + 1560, 190, 330, 350, p, t);
              clock(x + 1990, 200, 52, t, C("#FF5D73"));
              lamp(x + 240, 24, "#1CC9BE", p, t);
            });
          },
        ],
        [
          0.75,
          (v) => {
            skirt(v, 834, mix(low, p.shade, 0.2), p);
            each(v, 2100, (i, x) => {
              at(x + 1660, 886, () => {
                B.alpha(0.3, () => fill(ell(0, 0, 210, 12), p.shade));
                form(rrect(-180, -150, 360, 152, 12), wd, { s: 18, r: 5 });
                for (const d of [-100, 100]) {
                  form(rrect(d - 62, -126, 124, 46, 8), wd2, { s: 6, r: 3 });
                  form(rrect(d - 62, -70, 124, 46, 8), wd2, { s: 6, r: 3 });
                  for (const y of [-103, -47]) fill(circ(d, y, 7), "#FFD257");
                }
                form(rrect(-202, -172, 404, 28, 10), wd2, { s: 7, r: 4 });
                line(
                  [
                    [-96, -174],
                    [-96, -192],
                  ],
                  10,
                  wd,
                );
                fill(ell(-96, -174, 34, 7), wd);
                B.arc(-96, -242, 60, -0.7, 2.2, 7, C("#FFC93C"));
                form(circ(-96, -242, 48), C("#5DB4FB"), { s: 14, r: 5 });
                inside(circ(-96, -242, 48), () => {
                  const o2 = (t * 22) % 130;
                  for (const q of [-130, 0]) {
                    fill(
                      blob([
                        [-120 + o2 + q, -272],
                        [-88 + o2 + q, -278],
                        [-76 + o2 + q, -244],
                        [-104 + o2 + q, -226],
                      ]),
                      C("#3BD08A"),
                    );
                    fill(
                      blob([
                        [-60 + o2 + q, -232],
                        [-34 + o2 + q, -240],
                        [-30 + o2 + q, -208],
                        [-56 + o2 + q, -204],
                      ]),
                      C("#3BD08A"),
                    );
                  }
                });
                const ap = blob(
                  [
                    [20, -196],
                    [30, -216],
                    [50, -210],
                    [70, -216],
                    [80, -196],
                    [70, -174],
                    [30, -174],
                  ],
                  0.9,
                );
                form(ap, C("#FF4F5E"), { s: 8, r: 4 });
                line(
                  [
                    [50, -210],
                    [54, -226],
                  ],
                  4,
                  wd,
                );
                fill(ell(66, -224, 12, 6, -0.4), C("#3BD08A"));
                form(rrect(100, -192, 84, 20, 4), C("#8E6BE8"), { s: 5, r: 3 });
                form(rrect(108, -210, 70, 19, 4), C("#FFC93C"), { s: 5, r: 3 });
              });
            });
          },
        ],
        [
          0.88,
          (v) => {
            planks(v, 880, C("#D99A6E", "#8E4070", "#40246E"), p);
            each(v, 700, (i, x) => desk(x + 150, 930, COL[((i % 6) + 6) % 6]));
          },
        ],
        [
          1,
          (v) => {
            planks(v, 924, C("#D99A6E", "#8E4070", "#40246E"), p);
            each(v, 2100, (i, x) => {
              form(ell(x + 960, 1000, 520, 42), C("#5DB4FB"), { s: 8, r: 4 });
              B.stroke(ell(x + 960, 998, 466, 32), 7, "#FFF3DC");
            });
          },
        ],
        [1.4, (v) => corner(v, p, t)],
      ];
    },
  };

  // ---- office: a wall of glass with the city behind it, screens, a whiteboard with notes
  L.office = {
    ground: 950,
    time: "day",
    layers: (p, t, o) => {
      const C = tint(p, 1),
        W = C("#C3CCF2", "#9A4F96", "#3A2C8A"),
        W2 = C("#9FACE4", "#7A3A88", "#2C2070"),
        fr = C("#4C4A9A", "#4A2272", "#1E1556"),
        wd = C("#E0A070"),
        m = C("#8A86C8", "#8E4A92", "#5A4AA8"),
        cp = C("#7C86CC", "#6E387E", "#33287C");
      const deskSet = (x, y, k, sd) =>
        at(
          x,
          y,
          () => {
            B.alpha(0.3, () => fill(ell(0, 2, 206, 12), p.shade));
            const cc = C(COL[sd % 6]); // the chair is behind, then the desk, then what's on it
            form(rrect(-58 + 60, -214, 92, 108, 22), cc, { s: 12, r: 4 });
            line(
              [
                [106, -108],
                [106, -30],
              ],
              11,
              m,
            );
            for (const d of [-32, 0, 32]) {
              line(
                [
                  [106, -34],
                  [106 + d, -8],
                ],
                8,
                m,
              );
              fill(circ(106 + d, -4, 7), fr);
            }
            for (const d of [-176, 168]) form(rrect(d, -124, 14, 126, 4), m, { s: 5, r: 3 });
            form(rrect(-190, -140, 372, 22, 8), wd, { s: 7, r: 4 });
            form(rrect(-172, -118, 96, 86, 7), "#F2EDFF", { s: 9, r: 3 });
            for (const q of [-104, -64]) {
              form(rrect(-164, q, 80, 32, 5), W, { s: 4, r: 2 });
              line(
                [
                  [-134, q + 14],
                  [-114, q + 14],
                ],
                5,
                fr,
              );
            }
            form(rrect(-46, -166, 18, 28, 3), m, { s: 4, r: 2 });
            form(rrect(-72, -146, 70, 9, 4), m, { s: 3, r: 2 });
            form(rrect(-112, -268, 150, 104, 10), fr, { s: 6, r: 4 });
            const sc = rrect(-103, -260, 132, 86, 5);
            fill(sc, dark(p) ? "#BFF2F5" : C("#E9F4FF"));
            inside(sc, () => {
              fill(rrect(-103, -260, 132, 15, 0), C("#FF7DA8"));
              if (sd % 2)
                for (let j = 0; j < 5; j++) {
                  const h = 14 + 34 * hash(sd, j) + 5 * s(t * 1.5 + j);
                  fill(rrect(-92 + j * 23, -182 - h, 15, h, 3), C(COL[j]));
                }
              else
                for (let j = 0; j < 4; j++)
                  line(
                    [
                      [-92, -232 + j * 14],
                      [-92 + 40 + hash(sd, j) * 66, -232 + j * 14],
                    ],
                    6,
                    j % 2 ? C("#8E6BE8") : C("#1CC9BE"),
                  );
            });
            if (dark(p)) B.screen(() => B.glow(-37, -218, 170, "#8DE8F2", 0.3));
            form(rrect(-82, -149, 88, 10, 4), "#F2EDFF", { s: 3, r: 2 });
            form(rrect(112, -172, 32, 34, 6), C("#FF8F45"), { s: 6, r: 3 });
            B.stroke(ell(148, -156, 9, 10), 5, C("#FF8F45"));
            for (let j = 0; j < 2; j++) {
              const u = (t * 0.4 + j * 0.5) % 1;
              B.alpha(0.5 * s(u * Math.PI), () =>
                curve(
                  [122 + j * 10, -178 - u * 30],
                  [130 + j * 10, -190 - u * 30],
                  [122 + j * 10, -204 - u * 30],
                  4,
                  "#FFFFFF",
                ),
              );
            }
          },
          k,
        );
      const block = (v, step, y0, h0, h1, c, sd, lit) =>
        each(
          v,
          step,
          (i, x, h) => {
            const H = lerp(h0, h1, h(1)),
              w = step * (0.72 + h(2) * 0.2);
            fill(rrect(x, y0 - H, w, H + 500, 5), c);
            if (h(3) > 0.5)
              line(
                [
                  [x + w / 2, y0 - H],
                  [x + w / 2, y0 - H - 46],
                ],
                6,
                c,
              );
            for (let a = 0; a < Math.floor(w / 28) - 0; a++)
              for (let b = 0; b < Math.floor(H / 34); b++)
                if (hash(i * 7 + a, b + sd) > 0.42)
                  fill(rrect(x + 10 + a * 27, y0 - H + 14 + b * 34, 14, 19, 3), lit);
          },
          sd,
        );
      return [
        [0, () => sky(p)],
        [0.1, (v) => stars(v, p, t, 1, 520)],
        [
          0.16,
          (v) => {
            bars(v, p, t, 120, 0.35);
            each(
              v,
              700,
              (i, x, h) => {
                if (p.star < 0.6)
                  cloud(
                    x + h(1) * 300 + t * 8,
                    200 + h(2) * 150,
                    0.6 + h(3) * 0.4,
                    mix(p.cloud, p.sky[2], 0.3),
                    p.cloud2,
                  );
              },
              5,
            );
          },
        ],
        [
          0.24,
          (v) =>
            block(v, 118, 800, 180, 440, mix(p.far, p.sky[2], 0.4), 7, mix(p.win, p.far, 0.45)),
        ],
        [
          0.34,
          (v) => block(v, 166, 820, 130, 380, mix(p.mid, p.far, 0.4), 17, mix(p.win, p.mid, 0.25)),
        ],
        [
          0.55,
          (v) => {
            slab(v, -1400, 1490, W);
            slab(v, 660, 600, W);
            slab(v, 648, 24, mix(W, "#FFFFFF", 0.5));
            slab(v, 82, 14, fr);
            each(v, 350, (i, x) => {
              form(rrect(x - 9, 84, 18, 566, 4), fr, { s: 6, r: 4 });
            });
            slab(v, 250, 9, fr);
            B.screen(() =>
              each(v, 700, (i, x) => {
                B.alpha(0.1, () => {
                  fill(
                    poly([
                      [x + 200, 96],
                      [x + 290, 96],
                      [x + 60, 648],
                      [x - 30, 648],
                    ]),
                    "#FFFFFF",
                  );
                  fill(
                    poly([
                      [x + 316, 96],
                      [x + 344, 96],
                      [x + 114, 648],
                      [x + 86, 648],
                    ]),
                    "#FFFFFF",
                  );
                });
              }),
            );
            each(v, 2100, (i, x) => {
              // a solid stretch of wall with the whiteboard
              form(rrect(x + 1400, -300, 560, 1300, 0), W, { s: 0, r: 5 });
              fill(rrect(x + 1400, -300, 14, 1300, 0), W2);
              form(rrect(x + 1462, 176, 440, 300, 12), m, { s: 7, r: 4 });
              fill(rrect(x + 1476, 190, 412, 272, 6), "#FBF9FF");
              const X = x + 1476;
              line(
                [
                  [X + 30, 420],
                  [X + 30, 228],
                ],
                6,
                B.INK,
              );
              line(
                [
                  [X + 30, 420],
                  [X + 214, 420],
                ],
                6,
                B.INK,
              );
              line(
                [
                  [X + 44, 392],
                  [X + 86, 352],
                  [X + 122, 370],
                  [X + 160, 300],
                  [X + 200, 250],
                ],
                7,
                "#FF4F5E",
              );
              fill(
                poly([
                  [X + 212, 232],
                  [X + 204, 262],
                  [X + 186, 244],
                ]),
                "#FF4F5E",
              );
              [
                ["#FFD257", 252, 214, -0.06],
                ["#FF9AC0", 322, 220, 0.07],
                ["#8DE8F2", 254, 294, 0.05],
                ["#B6F2A0", 326, 300, -0.05],
              ].forEach(([c, a, b, r]) =>
                at(
                  X + a + 28,
                  b + 28,
                  () => {
                    form(rrect(-28, -28, 56, 56, 3), c, { s: 5, r: 0 });
                    for (const q of [-9, 3, 14])
                      line(
                        [
                          [-17, q],
                          [q === 14 ? 4 : 16, q],
                        ],
                        4,
                        mix(c, B.INK, 0.55),
                      );
                  },
                  1,
                  1,
                  r,
                ),
              );
              line(
                [
                  [X + 246, 392],
                  [X + 384, 392],
                ],
                5,
                "#8E6BE8",
              );
              line(
                [
                  [X + 246, 414],
                  [X + 340, 414],
                ],
                5,
                "#8E6BE8",
              );
              form(rrect(x + 1560, 474, 240, 14, 6), m, { s: 4, r: 3 });
              for (const [a, c] of [
                [1590, "#FF4F5E"],
                [1636, "#3D8BFF"],
                [1682, "#3BD08A"],
              ])
                form(rrect(x + a, 464, 36, 11, 5), c, { s: 3, r: 2 });
              clock(x + 1540, 112, 42, t, fr);
            });
            each(v, 700, (i, x) => lamp(x + 330, 40, "#FFB64C", p, t));
          },
        ],
        [
          0.78,
          (v) => {
            skirt(v, 846, W2, p);
            each(v, 2100, (i, x) => {
              pot(x + 1905, 896, 1.5, C("#FF8F6B"), t);
              at(x + 1490, 896, () => {
                B.alpha(0.3, () => fill(ell(0, 0, 62, 9), p.shade));
                form(rrect(-46, -178, 92, 180, 10), "#F2EDFF", { s: 14, r: 4 });
                form(rrect(-34, -156, 68, 54, 6), fr, { s: 0, r: 0 });
                for (const [d, c] of [
                  [-14, "#3D8BFF"],
                  [14, "#FF4F5E"],
                ])
                  fill(rrect(d - 6, -150, 12, 15, 3), c);
                form(
                  rrect(-38, -280, 76, 102, 20),
                  { b: "#9BE0F5", s: "#6BB8E8", r: "#FFFFFF" },
                  { s: 12, r: 4 },
                );
                for (let j = 0; j < 3; j++) {
                  const u = (t * 0.5 + j / 3) % 1;
                  B.alpha(1 - u, () =>
                    B.stroke(circ(-12 + j * 12, -190 - u * 70, 5), 3, "#FFFFFF"),
                  );
                }
              });
            });
          },
        ],
        [
          0.88,
          (v) => {
            slab(v, 890, 900, cp);
            slab(v, 890, 7, mix(cp, "#FFFFFF", 0.3));
            each(v, 1050, (i, x) => {
              deskSet(x + 210, 936, 0.98, (((i % 2) + 2) % 2) + 1);
            });
            each(v, 2100, (i, x) => deskSet(x + 850, 934, 0.98, 4));
          },
        ],
        [
          1,
          (v) => {
            slab(v, 934, 900, cp);
            slab(v, 934, 6, mix(cp, "#FFFFFF", 0.28));
            each(v, 220, (i, x) => {
              for (let r = 0; r < 2; r++)
                if ((i + r) % 2)
                  fill(
                    poly([
                      [x, 940 + r * 74],
                      [x + 220, 940 + r * 74],
                      [x + 196, 1014 + r * 90],
                      [x - 24, 1014 + r * 90],
                    ]),
                    mix(cp, p.shade, 0.12),
                  );
            });
          },
        ],
        [1.4, (v) => corner(v, p, t)],
      ];
    },
  };

  // ---- hospital: a bed, a drip, a screen with a heartbeat, curtains
  L.hospital = {
    ground: 950,
    time: "day",
    layers: (p, t, o) => {
      const C = tint(p, 1),
        W = C("#E6F6F4", "#C67A9E", "#4A3A9E"),
        low = C("#8FDCD2", "#A0508E", "#33307E"),
        wh = C("#FFFFFF", "#FFD9D6", "#A79AF0"),
        m = C("#A9B4DC", "#A05A9A", "#6A5CC0"),
        te = C("#1CB5AE"),
        cu = C("#7FD8E6", "#D8708E", "#4A56B8");
      const drape = (x, y, w, h, c) => {
        const n = 5,
          W1 = w / n;
        for (let j = 0; j < n; j++) {
          const q = new Path2D(),
            a = x + j * W1,
            sw = s(t * 0.9 + j * 0.7) * 4;
          q.moveTo(a, y);
          q.lineTo(a + W1 + 3, y);
          q.quadraticCurveTo(a + W1 + 5 + sw, y + h * 0.6, a + W1 + 3 + sw, y + h);
          q.quadraticCurveTo(a + W1 / 2 + sw, y + h + 12, a + sw, y + h);
          q.closePath();
          form(q, j % 2 ? c : mix(c, "#FFFFFF", 0.16), { s: 13, r: 4 });
        }
      };
      return [
        [
          0.45,
          (v) => {
            slab(v, -1400, 2400, W);
            each(v, 360, (i, x) => fill(rrect(x, -1400, 180, 2400, 0), mix(W, low, 0.1)));
          },
        ],
        [
          0.55,
          (v) => {
            slab(v, 590, 300, low);
            slab(v, 576, 18, te);
            slab(v, 604, 6, wh);
            each(v, 130, (i, x) => {
              for (let r = 0; r < 3; r++)
                line(
                  [
                    [x + (r % 2) * 65, 624 + r * 72],
                    [x + (r % 2) * 65, 692 + r * 72],
                  ],
                  4,
                  mix(low, "#FFFFFF", 0.4),
                );
            });
            for (const y of [692, 764])
              line(
                [
                  [v[0] - 60, y],
                  [v[1] + 60, y],
                ],
                4,
                mix(low, "#FFFFFF", 0.4),
              );
            each(v, 2100, (i, x) => {
              pane(x + 1010, 170, 360, 300, p, t, C("#F4F8FF", "#FFD9D6", "#C3B6F5"));
              // a poster about hearts
              form(rrect(x + 700, 176, 210, 270, 10), wh, { s: 10, r: 4 });
              const X = x + 805,
                h = (z) => {
                  const q = new Path2D();
                  q.moveTo(X, 356);
                  q.bezierCurveTo(X - 94 * z, 300, X - 60 * z, 226, X, 268);
                  q.bezierCurveTo(X + 60 * z, 226, X + 94 * z, 300, X, 356);
                  q.closePath();
                  return q;
                };
              form(h(1 + 0.05 * s(t * 5)), C("#FF5D73"), { s: 12, r: 4 });
              line(
                [
                  [X - 60, 306],
                  [X - 24, 306],
                  [X - 10, 282],
                  [X + 8, 330],
                  [X + 22, 306],
                  [X + 60, 306],
                ],
                6,
                "#FFFFFF",
              );
              line(
                [
                  [X - 70, 390],
                  [X + 70, 390],
                ],
                7,
                low,
              );
              line(
                [
                  [X - 70, 412],
                  [X + 30, 412],
                ],
                7,
                low,
              );
              // the cabinet
              form(rrect(x + 150, 170, 330, 290, 14), wh, { s: 14, r: 5 });
              form(rrect(x + 172, 192, 286, 246, 8), mix(low, W, 0.4), { s: 10, r: 0 });
              for (let r = 0; r < 2; r++) {
                form(rrect(x + 172, 302 + r * 122, 286, 14, 4), wh, { s: 4, r: 2 });
                for (let j = 0; j < 6; j++) {
                  const c = C(COL[(j + r * 2) % 6]),
                    H = 42 + hash(j, r + 3) * 32,
                    a = x + 186 + j * 45;
                  form(rrect(a, 302 + r * 122 - H, 32, H, 8), c, { s: 7, r: 3 });
                  fill(rrect(a + 3, 302 + r * 122 - H - 9, 26, 12, 4), "#FFFFFF");
                  fill(rrect(a + 4, 302 + r * 122 - H * 0.62, 24, H * 0.3, 3), "#FFFFFF");
                }
              }
              line(
                [
                  [x + 315, 192],
                  [x + 315, 438],
                ],
                9,
                wh,
              );
              B.alpha(0.25, () => {
                fill(
                  poly([
                    [x + 200, 192],
                    [x + 240, 192],
                    [x + 190, 438],
                    [x + 172, 438],
                    [x + 172, 360],
                  ]),
                  "#FFFFFF",
                );
                fill(
                  poly([
                    [x + 372, 192],
                    [x + 420, 192],
                    [x + 350, 438],
                    [x + 322, 438],
                  ]),
                  "#FFFFFF",
                );
              });
              form(circ(x + 590, 250, 58), te, { s: 14, r: 5 });
              fill(rrect(x + 577, 214, 26, 72, 7), "#FFFFFF");
              fill(rrect(x + 554, 237, 72, 26, 7), "#FFFFFF");
              clock(x + 590, 420, 46, t, m);
              line(
                [
                  [x + 1440, 128],
                  [x + 2060, 128],
                ],
                12,
                m,
              );
              drape(x + 1470, 132, 250, 640, cu);
              drape(x + 1900, 132, 130, 640, cu);
              for (let j = 0; j < 7; j++) B.stroke(circ(x + 1480 + j * 40, 128, 9), 4, wh);
            });
          },
        ],
        [
          0.8,
          (v) => {
            skirt(v, 834, mix(low, p.shade, 0.15), p);
            slab(v, 876, 500, C("#CFE4F2", "#A85E92", "#3C3488"));
            each(v, 2100, (i, x) => {
              const X = x + 960,
                y = 912; // the bed
              at(X, y, () => {
                B.alpha(0.3, () => fill(ell(0, 4, 330, 15), p.shade));
                for (const d of [-250, 246]) {
                  line(
                    [
                      [d, -110],
                      [d, -18],
                    ],
                    13,
                    m,
                  );
                  form(circ(d, -11, 14), C("#4C4A9A"), { s: 5, r: 3 });
                  fill(circ(d, -11, 5), wh);
                }
                form(rrect(-282, -126, 564, 26, 10), m, { s: 8, r: 4 });
                form(rrect(-300, -262, 34, 236, 14), wh, { s: 9, r: 5 });
                form(rrect(268, -196, 32, 170, 14), wh, { s: 9, r: 5 });
                form(rrect(-266, -176, 534, 56, 20), wh, { s: 14, r: 4 });
                form(
                  blob(
                    [
                      [-262, -178],
                      [-248, -224],
                      [-190, -236],
                      [-136, -218],
                      [-128, -182],
                      [-160, -168],
                      [-236, -166],
                    ],
                    0.9,
                  ),
                  "#FFFFFF",
                  { s: 13, r: 4 },
                );
                const bl = new Path2D();
                bl.moveTo(-96, -196);
                bl.quadraticCurveTo(60, -212, 262, -190);
                bl.quadraticCurveTo(276, -150, 270, -86);
                bl.quadraticCurveTo(226, -74, 180, -88);
                bl.quadraticCurveTo(130, -74, 84, -88);
                bl.quadraticCurveTo(30, -74, -20, -88);
                bl.quadraticCurveTo(-60, -78, -100, -88);
                bl.quadraticCurveTo(-112, -140, -96, -196);
                bl.closePath();
                const bc = C("#5DB4FB");
                form(bl, bc, { s: 18, r: 5 });
                inside(bl, () => {
                  for (let a = 0; a < 7; a++)
                    line(
                      [
                        [-60 + a * 52, -220],
                        [-68 + a * 52, -60],
                      ],
                      5,
                      mix(B.amb(bc), "#FFFFFF", 0.3),
                    );
                  for (const q of [-156, -118])
                    line(
                      [
                        [-120, q],
                        [290, q],
                      ],
                      5,
                      mix(B.amb(bc), "#FFFFFF", 0.3),
                    );
                });
                const f = new Path2D("M-108 -204Q-60 -214 -34 -206L-36 -82Q-70 -72 -110 -84Z");
                form(f, wh, { s: 8, r: 4 });
              });
              at(X - 372, y - 4, () => {
                // the drip
                line(
                  [
                    [0, -430],
                    [0, -8],
                  ],
                  9,
                  m,
                );
                for (const d of [-36, 0, 36]) {
                  line(
                    [
                      [0, -26],
                      [d, -4],
                    ],
                    7,
                    m,
                  );
                  fill(circ(d, 0, 7), C("#4C4A9A"));
                }
                line(
                  [
                    [-40, -420],
                    [40, -420],
                  ],
                  8,
                  m,
                );
                form(
                  rrect(-60, -414, 48, 88, 12),
                  { b: "#BFF0F7", s: "#8CCDE8", r: "#FFFFFF" },
                  { s: 8, r: 4 },
                );
                fill(rrect(-55, -380, 38, 50, 8), "#5CC4E8");
                curve([-36, -326], [-40, -180], [60, -170], 4, "#BFF0F7");
                const u = (t * 1.3) % 1;
                fill(ell(-36, -322 + u * 26, 3.5, 5), "#5CC4E8");
              });
              at(X + 408, y - 4, () => {
                // the heartbeat
                B.alpha(0.3, () => fill(ell(0, 4, 80, 10), p.shade));
                form(rrect(-7, -240, 14, 240, 4), m, { s: 4, r: 3 });
                form(rrect(-56, -14, 112, 18, 8), m, { s: 5, r: 3 });
                form(rrect(-50, -112, 100, 20, 6), wh, { s: 5, r: 3 });
                form(rrect(-96, -372, 192, 150, 14), wh, { s: 13, r: 5 });
                const sc = rrect(-82, -358, 164, 98, 6);
                fill(sc, "#1E1556");
                inside(sc, () => {
                  const f2 = (q) => {
                      q = ((q % 1) + 1) % 1;
                      return q < 0.1
                        ? 0
                        : q < 0.16
                          ? -9
                          : q < 0.2
                            ? 0
                            : q < 0.24
                              ? 8
                              : q < 0.29
                                ? -40
                                : q < 0.34
                                  ? 20
                                  : q < 0.38
                                    ? 0
                                    : q < 0.5
                                      ? -8 * s(((q - 0.38) / 0.12) * Math.PI)
                                      : 0;
                    },
                    pts = [];
                  for (let a = 0; a <= 82; a++)
                    pts.push([-82 + a * 2, -302 + f2(a / 41 - t * 0.9)]);
                  line(pts, 5, "#4FE3A0");
                  line(
                    [
                      [-70, -276],
                      [-20, -276],
                    ],
                    6,
                    "#FFD257",
                  );
                  line(
                    [
                      [-4, -276],
                      [30, -276],
                    ],
                    6,
                    "#8DE8F2",
                  );
                });
                if (dark(p)) B.screen(() => B.glow(0, -310, 190, "#4FE3A0", 0.25));
                for (const [d, c] of [
                  [-60, "#FF5D73"],
                  [-30, "#FFC93C"],
                  [0, "#3BD08A"],
                ])
                  fill(circ(d, -241, 8), c);
              });
            });
          },
        ],
        [
          1,
          (v) => {
            const f = C("#DCECF6", "#B86E9C", "#463C96"),
              g = C("#C3DCEE", "#A45A90", "#3A3086");
            checks(v, 912, f, g);
            each(v, 700, (i, x) =>
              B.alpha(0.35, () => {
                fill(
                  poly([
                    [x + 160, 930],
                    [x + 230, 930],
                    [x + 150, 1100],
                    [x + 70, 1100],
                  ]),
                  "#FFFFFF",
                );
              }),
            );
          },
        ],
        [1.4, (v) => corner(v, p, t)],
      ];
    },
  };

  // ---- kitchen: a pot on the stove, tiles, hanging pans, a fridge
  L.kitchen = {
    ground: 950,
    time: "day",
    layers: (p, t, o) => {
      const C = tint(p, 1),
        W = C("#FFC9C2", "#C24E7C", "#4A2690"),
        til = C("#FFF1E4", "#F0A0A0", "#7A62C4"),
        tl2 = C("#FFD9CE", "#DC7E92", "#6650B4"),
        cb = C("#23B5AC", "#8E3F8C", "#33307E"),
        cbT = C("#49D0C4", "#B2589A", "#46429C"),
        top = C("#FFE3B8", "#FFB08C", "#A586DC"),
        m = C("#C3BCE4", "#B4709E", "#7A6CC8"),
        mD = C("#6A5FA8", "#6E347E", "#3A2E86"),
        wd = C("#C9774A"),
        rd = C("#FF5D6E", "#D83E72", "#7E2F8E");
      return [
        [
          0.45,
          (v) => {
            slab(v, -1400, 2400, W);
            each(v, 220, (i, x) => fill(rrect(x, -1400, 110, 2400, 0), mix(W, "#B0306A", 0.08)));
          },
        ],
        [
          0.55,
          (v) => {
            B.tile(p.id && "kt" + p.id, v, 2100, 0, 860, () => {
              slab([0, 2060], 432, 480, tl2);
              for (let r = 0; r < 4; r++)
                for (let j = 0; j < 29; j++)
                  form(
                    rrect(j * 74 + (r % 2) * 37 - 20, 438 + r * 56, 68, 50, 6),
                    (j * 5 + r * 3) % 11 === 0 ? C("#8DE8F2") : til,
                    { s: 4, r: 3 },
                  );
              slab([0, 2060], 418, 18, mix(W, "#FFFFFF", 0.5));
              // pans on a rail
              line(
                [
                  [150, 176],
                  [590, 176],
                ],
                12,
                mD,
              );
              for (const d of [150, 590]) form(circ(d, 176, 12), mD, { s: 4, r: 3 });
              [
                [210, 48, "#8A86C8"],
                [330, 58, "#FF8F45"],
                [458, 44, "#8A86C8"],
                [548, 34, "#FFC93C"],
              ].forEach(([a, r, c]) => {
                line(
                  [
                    [a, 178],
                    [a, 236],
                  ],
                  11,
                  mD,
                );
                form(circ(a, 236 + r, r), C(c), { s: r * 0.36, r: 5 });
                B.stroke(circ(a, 236 + r, r * 0.68), 5, mix(B.amb(C(c)), p.shade, 0.28));
              });
              // plates and jars
              for (const y of [250, 376]) form(rrect(1420, y, 330, 18, 7), wd, { s: 6, r: 3 });
              for (let j = 0; j < 5; j++) {
                form(
                  circ(1456 + j * 58, 216, 33),
                  ["#FFF9EE", C("#8DE8F2"), "#FFF9EE", C("#FFB0C4"), "#FFF9EE"][j],
                  { s: 9, r: 4 },
                );
                B.stroke(circ(1456 + j * 58, 216, 19), 4, mix(tl2, "#B0306A", 0.2));
              }
              for (let j = 0; j < 6; j++) {
                const c = C(COL[(j * 2 + 1) % 6]),
                  H = 48 + hash(j, 5) * 26,
                  a = 1434 + j * 52;
                form(rrect(a, 376 - H, 40, H, 9), c, { s: 8, r: 3 });
                fill(rrect(a + 3, 366 - H, 34, 13, 5), "#FFE3B8");
                fill(rrect(a + 6, 376 - H * 0.62, 28, H * 0.3, 4), "#FFF6EA");
              }
            });
            each(v, 2100, (i, x) => {
              pane(x + 1010, 130, 340, 240, p, t); // the hood
              form(rrect(x + 730, -40, 90, 180, 4), m, { s: 14, r: 4 });
              form(
                poly([
                  [x + 726, 138],
                  [x + 824, 138],
                  [x + 890, 236],
                  [x + 660, 236],
                ]),
                m,
                { s: 18, r: 5 },
              );
              form(rrect(x + 650, 232, 250, 26, 8), mix(m, "#FFFFFF", 0.3), { s: 6, r: 4 });
              lamp(x + 1390, 26, "#FF5D73", p, t);
            });
          },
        ],
        [
          0.8,
          (v) => {
            skirt(v, 846, mix(cb, p.shade, 0.4), p);
            each(v, 2100, (i, x) => {
              const y = 892,
                T = 648;
              form(rrect(x + 110, T, 1560, y - T - 18, 6), cb, { s: 14, r: 4 });
              fill(rrect(x + 122, y - 24, 1536, 22, 0), mix(cb, p.shade, 0.55));
              for (const a of [128, 310, 492, 960, 1142, 1324, 1486]) {
                form(rrect(x + a, T + 34, 166, 176, 12), cbT, { s: 11, r: 4 });
                form(rrect(x + a + 22, T + 56, 122, 132, 8), cb, { s: 7, r: 3 });
                form(circ(x + a + (a % 364 === 128 % 364 ? 146 : 20), T + 118, 8), "#FFD257", {
                  s: 3,
                  r: 2,
                });
              }
              // the oven
              form(rrect(x + 672, T - 6, 278, y - T + 6, 10), "#F4EEFF", { s: 20, r: 5 });
              form(rrect(x + 698, T + 74, 226, 126, 14), mD, { s: 8, r: 3 });
              const ov = rrect(x + 712, T + 88, 198, 98, 9);
              fill(ov, C("#5B2A5E", "#4A1450", "#2A1050"));
              inside(ov, () => {
                B.glow(x + 811, T + 190, 130, "#FF8F3C", 0.75 + 0.1 * s(t * 7));
                line(
                  [
                    [x + 712, T + 146],
                    [x + 912, T + 146],
                  ],
                  5,
                  m,
                );
                form(
                  blob(
                    [
                      [x + 770, T + 146],
                      [x + 776, T + 112],
                      [x + 811, T + 100],
                      [x + 848, T + 112],
                      [x + 854, T + 146],
                    ],
                    0.8,
                  ),
                  "#E89A5C",
                  { s: 9, r: 4 },
                );
              });
              line(
                [
                  [x + 712, T + 62],
                  [x + 910, T + 62],
                ],
                9,
                m,
              );
              for (let j = 0; j < 5; j++)
                form(circ(x + 712 + j * 49, T + 32, 13), rd, { s: 4, r: 3 });
              form(rrect(x + 92, T - 20, 1596, 28, 10), top, { s: 8, r: 5 });
              form(rrect(x + 680, T - 30, 262, 16, 6), mD, { s: 4, r: 3 });
              // a pot boiling, lid jumping
              for (const d of [-1, 0, 1]) {
                const w = 8 + 3 * s(t * 17 + d * 2);
                fill(
                  blob([
                    [x + 752 + d * 20 - 7, T - 28],
                    [x + 752 + d * 20, T - 28 - w * 1.6],
                    [x + 752 + d * 20 + 7, T - 28],
                  ]),
                  "#5DB4FB",
                );
              }
              const j0 = Math.abs(s(t * 9)) * 5;
              form(rrect(x + 694, T - 118, 116, 80, 12), rd, { s: 16, r: 5 });
              for (const d of [688, 816])
                form(rrect(x + d - 10, T - 96, 20, 14, 6), mD, { s: 3, r: 2 });
              at(
                x + 752,
                T - 118 - j0,
                () => {
                  form(
                    blob(
                      [
                        [-64, 0],
                        [-54, -20],
                        [0, -32],
                        [54, -20],
                        [64, 0],
                      ],
                      0.7,
                    ),
                    mix(rd, "#FFFFFF", 0.22),
                    { s: 7, r: 4 },
                  );
                  form(circ(0, -36, 9), mD, { s: 3, r: 2 });
                },
                1,
                1,
                0.03 * s(t * 9),
              );
              for (let j = 0; j < 4; j++) {
                const u = (t * 0.45 + j / 4) % 1;
                B.alpha(0.5 * s(u * Math.PI), () =>
                  fill(
                    circ(x + 740 + j * 12 + s(u * 6 + j) * 14, T - 160 - u * 150, 14 + u * 22),
                    "#FFFFFF",
                  ),
                );
              }
              form(ell(x + 886, T - 44, 52, 15), mD, { s: 5, r: 3 });
              line(
                [
                  [x + 934, T - 48],
                  [x + 994, T - 60],
                ],
                10,
                wd,
              );
              fill(ell(x + 886, T - 49, 40, 8), mix(mD, "#1B0F4A", 0.4));
              fill(ell(x + 882, T - 50, 24, 7), "#FFF9EE");
              fill(circ(x + 880, T - 52, 6), "#FFC93C");
              // the sink and what's on the counter
              const k = new Path2D();
              k.moveTo(x + 1200, T - 18);
              k.lineTo(x + 1200, T - 92);
              k.bezierCurveTo(x + 1200, T - 142, x + 1130, T - 142, x + 1130, T - 96);
              B.stroke(k, 17, mD);
              B.stroke(k, 9, m);
              form(rrect(x + 1090, T - 22, 200, 14, 5), mD, { s: 3, r: 2 });
              const dr = (t * 0.8) % 1;
              B.alpha(1 - dr, () => fill(ell(x + 1130, T - 88 + dr * 62, 4, 7), "#8DE8F2"));
              form(rrect(x + 300, T - 32, 210, 16, 6), wd, { s: 5, r: 3 });
              for (const [a, r, c] of [
                [340, 26, "#FF4F5E"],
                [392, 22, "#FF4F5E"],
              ]) {
                form(circ(x + a, T - 32 - r, r), C(c), { s: 8, r: 4 });
                for (const d of [-1, 0, 1])
                  line(
                    [
                      [x + a, T - 32 - r * 1.9],
                      [x + a + d * 9, T - 36 - r * 2.1],
                    ],
                    4,
                    C("#3BD08A"),
                  );
              }
              form(
                blob(
                  [
                    [x + 424, T - 38],
                    [x + 440, T - 52],
                    [x + 500, T - 44],
                    [x + 502, T - 34],
                    [x + 440, T - 32],
                  ],
                  0.7,
                ),
                C("#FF8F45"),
                { s: 5, r: 3 },
              );
              for (const d of [-8, 0, 8])
                line(
                  [
                    [x + 428, T - 44],
                    [x + 410, T - 50 + d],
                  ],
                  4,
                  C("#3BD08A"),
                );
              B.THINGS &&
                B.drawThing(
                  B.thing({ what: "cup", face: "none", colour: "yellow" }),
                  x + 1400,
                  T - 60,
                  42,
                  t,
                );
              pot(x + 180, T - 14, 0.8, C("#FF8F6B"), t);
              form(rrect(x + 1488, T - 100, 78, 82, 10), C("#8E6BE8"), { s: 10, r: 4 });
              for (const [d, r] of [
                [-20, -0.24],
                [0, 0.02],
                [20, 0.2],
              ]) {
                B.g.save();
                B.g.translate(x + 1527 + d * 0.6, T - 96);
                B.g.rotate(r);
                form(rrect(-4, -50, 8, 52, 3), wd, { s: 3, r: 2 });
                form(ell(0, -60, 13, 18), wd, { s: 4, r: 3 });
                B.g.restore();
              }
              // the fridge
              at(x + 1830, 906, () => {
                B.alpha(0.3, () => fill(ell(0, 0, 140, 12), p.shade));
                const f = C("#8DDCF0", "#E2708E", "#5A5AC8");
                form(rrect(-118, -590, 236, 590, 26), f, { s: 30, r: 7 });
                line(
                  [
                    [-114, -392],
                    [114, -392],
                  ],
                  7,
                  mix(B.amb(f), p.shade, 0.35),
                );
                for (const [a, b] of [
                  [-500, 80],
                  [-350, 130],
                ])
                  form(rrect(-96, a, 16, b, 8), "#FFF9EE", { s: 5, r: 3 });
                form(rrect(-30, -340, 84, 96, 4), "#FFF9EE", { s: 5, r: 2 });
                fill(circ(12, -308, 14), "#FFC93C");
                fill(
                  poly([
                    [-20, -258],
                    [6, -290],
                    [26, -258],
                  ]),
                  "#3BD08A",
                );
                fill(circ(12, -340, 7), rd);
                fill(circ(70, -470, 9), "#FF7DA8");
                fill(circ(46, -520, 9), "#FFC93C");
                B.spark(20, -470, 15, "#FFF9EE");
              });
            });
          },
        ],
        [
          1,
          (v) => {
            checks(v, 896, C("#FFF0E2", "#E08A98", "#6A54B4"), C("#FF9C96", "#B84878", "#4C348E"));
            each(v, 2100, (i, x) => {
              form(ell(x + 960, 1000, 440, 38), cbT, { s: 8, r: 4 });
              B.stroke(ell(x + 960, 998, 392, 28), 7, "#FFF3DC");
            });
          },
        ],
        [1.4, (v) => corner(v, p, t)],
      ];
    },
  };

  B.alias.place = {
    volcano: "field",
    snow: "field",
    park_bench: "field",
    jungle: "field",
    woods: "field",
    wood: "field",
    countryside: "field",
    grass: "field",
    beach: "field",
    desert: "field",
    river: "field",
    sea: "sky",
    ocean: "sky",
    island: "field",
    path: "field",
    cave: "night_hills",
    palace: "room",
    castle: "room",
    hospital: "room",
    hotel: "room",
    restaurant: "room",
    cafe: "room",
    hall: "room",
    train: "room",
    station: "city_street",
    bridge: "city_street",
    moon: "space",
    galaxy: "space",
    brain: "inside_body",
    heart: "inside_body",
    lungs: "inside_body",
    night: "night_hills",
    hills: "night_hills",
    hill: "night_hills",
    mountains: "night_hills",
    mountain: "night_hills",
    moor: "night_hills",
    forest: "field",
    farm: "field",
    park: "field",
    garden: "field",
    village: "field",
    meadow: "field",
    outside: "field",
    clouds: "sky",
    air: "sky",
    heaven: "sky",
    universe: "space",
    planet: "space",
    stars: "space",
    city: "city_street",
    street: "city_street",
    town: "city_street",
    market: "city_street",
    road: "city_street",
    house: "room",
    home: "room",
    shop: "room",
    store: "room",
    office: "room",
    school: "room",
    classroom: "room",
    kitchen: "room",
    bedroom: "room",
    library: "room",
    bank: "room",
    body: "inside_body",
    blood: "inside_body",
    stomach: "inside_body",
    inside_the_body: "inside_body",
    inside: "inside_body",
    cell: "inside_body",
  };
  Object.assign(B.alias.place, {
    jungle: "forest",
    woods: "forest",
    wood: "forest",
    trees: "forest",
    sea: "beach",
    ocean: "beach",
    island: "beach",
    seaside: "beach",
    shore: "beach",
    coast: "beach",
    harbour: "beach",
    under_the_sea: "underwater",
    under_water: "underwater",
    seabed: "underwater",
    reef: "underwater",
    deep_sea: "underwater",
    aquarium: "underwater",
    palace: "castle",
    fort: "castle",
    fortress: "castle",
    kingdom: "castle",
    dungeon: "cave",
    tunnel: "cave",
    mine: "cave",
    den: "cave",
    classroom: "school",
    college: "school",
    university: "school",
    workplace: "office",
    work: "office",
    meeting_room: "office",
    clinic: "hospital",
    ward: "hospital",
    hospital_room: "hospital",
    restaurant: "kitchen",
    cafe: "kitchen",
    bakery: "kitchen",
    hut: "village",
    countryside_village: "village",
    sahara: "desert",
    dunes: "desert",
    sand: "desert",
    ice: "snow",
    winter: "snow",
    arctic: "snow",
    north_pole: "snow",
    antarctica: "snow",
    snowy_mountain: "snow",
  });
  const SHOPS = { shop: 1, store: 1, market_stall: 1, bank: 1, kitchen: 0 };
  B.place = (d) => {
    const raw = d.place && typeof d.place === "object" ? d.place.name : d.place,
      k = B.pick(L, raw, "night_hills", "place");
    const key = String(raw || "")
      .toLowerCase()
      .trim();
    return {
      name: k,
      kind: B.pick(L.room.kinds, d.kind, SHOPS[key] ? "shop" : "home", "kind of room"),
      ground: L[k].ground,
      floaty: !!L[k].floaty,
      def: L[k].time,
    };
  };

  // ---- draw it. cam = {x, y, z}: things far away move less. who() draws the people, at depth 1.
  B.layer = (cam, f, fn) => {
    const z = 1 + (cam.z - 1) * f,
      g = B.g,
      cx = cam.x * f,
      cy = cam.y * f;
    g.save();
    g.translate(960, 540);
    g.scale(z, z);
    g.translate(-960 - cx, -540 - cy);
    fn([960 + cx - 960 / z - 30, 960 + cx + 960 / z + 30]);
    g.restore();
  };
  B.toScreen = (cam, x, y, f = 1) => {
    const z = 1 + (cam.z - 1) * f;
    return [(x - 960 - cam.x * f) * z + 960, (y - 540 - cam.y * f) * z + 540, z];
  };
  B.drawPlace = (pl, pal, t, cam, who, opt = {}) => {
    const P = L[pl.name];
    if (P.light) B.setLight(P.light);
    else B.useLight(pal);
    if (B.seen) {
      for (const b of Object.values(opt.behind || {})) b();
      who && who();
      return;
    } // the camera is only looking for faces
    const Ls = P.layers(pal, t, { kind: pl.kind });
    let done = false;
    for (const [f, fn] of Ls) {
      if (f > 1 && !done) {
        done = true;
        who && who();
      }
      if (opt.noFront && f > 1) continue;
      if (opt.behind && f < 1) {
        const b = opt.behind[f];
        b && b();
      }
      B.layer(cam, f, fn);
    }
    if (!done && who) who();
  };
})(typeof window !== "undefined" ? window : globalThis);
