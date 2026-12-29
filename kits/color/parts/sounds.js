// sounds.js: three moods, made of numbers. No audio files. It returns plain samples, so it can be checked without ears.
// science = curious and bouncy. story = plucked strings, rising tension, a gallop, sudden silence. true_stories = a steady beat, like a heist.
(function (root) {
  const B = root.B,
    TAU = Math.PI * 2,
    SR = 32000;
  B.SR = SR;
  B.MOODS = { science: 1, story: 1, true_stories: 1 };
  B.alias.mood = {
    spooky: "story",
    horror: "story",
    creepy: "story",
    dark: "story",
    dramatic: "story",
    romantic: "story",
    happy: "science",
    funny: "science",
    playful: "science",
    calm: "science",
    technology: "science",
    finance: "true_stories",
    business: "true_stories",
    documentary: "true_stories",
    serious: "true_stories",
    explain: "science",
    curious: "science",
    bouncy: "science",
    space: "science",
    body: "science",
    fiction: "story",
    scary: "story",
    tense: "story",
    sad: "story",
    gallop: "story",
    adventure: "story",
    heist: "true_stories",
    history: "true_stories",
    money: "true_stories",
    true: "true_stories",
    true_story: "true_stories",
    nonfiction: "true_stories",
    crime: "true_stories",
  };
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // How loud the music is around the voice: 1 = as always, HUSH = somebody speaks.
  // It is down before the first word. It comes back slowly, so a short pause only lifts it a little.
  const HUSH = 0.08,
    DOWN = 0.45, // seconds
    UP = 1.6;
  const ease = (u) => u * u * (3 - 2 * u);
  B.musicLevel = (t, talk) => {
    let away = 1;
    for (const [from, to] of talk)
      away = Math.min(away, t < from ? (from - t) / DOWN : t > to ? (t - to) / UP : 0);
    return HUSH + (1 - HUSH) * ease(away);
  };
  B.END_FADE = 2.5; // with a voice, the music fades out this slowly

  B.score = (mood, sec, o = {}) => {
    mood = B.pick(B.MOODS, mood, "science", "mood");
    const N = Math.ceil(sec * SR),
      L = new Float32Array(N),
      R = new Float32Array(N),
      WL = new Float32Array(N),
      WR = new Float32Array(N); // W = what goes to the room echo
    let sd = 12345;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 1073741823.5 - 1;
    const put = (t, len, pan, wet, fn) => {
      const i0 = Math.max(0, Math.round(t * SR)),
        n = Math.min(N - i0, Math.ceil(len * SR));
      const gl = Math.cos(((pan + 1) * Math.PI) / 4),
        gr = Math.sin(((pan + 1) * Math.PI) / 4);
      for (let i = 0; i < n; i++) {
        const v = fn(i / SR, i),
          a = v * gl,
          b = v * gr;
        L[i0 + i] += a;
        R[i0 + i] += b;
        if (wet) {
          WL[i0 + i] += a * wet;
          WR[i0 + i] += b * wet;
        }
      }
    };
    // ---- instruments
    const V = {
      mallet: (t, m, v = 0.3, pan = 0) => {
        const f = hz(m);
        put(
          t,
          0.7,
          pan,
          0.35,
          (x) =>
            v *
            Math.min(1, x * 900) *
            (Math.sin(TAU * f * x) * Math.exp(-x * 7) +
              0.32 * Math.sin(TAU * f * 3.98 * x) * Math.exp(-x * 24) +
              0.1 * Math.sin(TAU * f * 9.9 * x) * Math.exp(-x * 60)),
        );
      },
      bell: (t, m, v = 0.15, pan = 0) => {
        const f = hz(m);
        put(
          t,
          1.8,
          pan,
          0.7,
          (x) =>
            v *
            Math.min(1, x * 1200) *
            (Math.sin(TAU * f * x) * Math.exp(-x * 3) +
              0.45 * Math.sin(TAU * f * 2.76 * x) * Math.exp(-x * 5.5) +
              0.22 * Math.sin(TAU * f * 5.4 * x) * Math.exp(-x * 9)),
        );
      },
      vibe: (t, m, v = 0.14, pan = 0, len = 1.6) => {
        const f = hz(m);
        put(
          t,
          len,
          pan,
          0.5,
          (x) =>
            v *
            Math.min(1, x * 400) *
            Math.exp(-x * 2.2) *
            (1 + 0.25 * Math.sin(TAU * 5.2 * x)) *
            (Math.sin(TAU * f * x) + 0.28 * Math.sin(TAU * f * 4 * x) * Math.exp(-x * 9)),
        );
      },
      // a plucked string: noise going round and round a short loop, getting softer
      string: (t, m, v = 0.35, pan = 0, len = 1.5, bright = 0.5, wet = 0.35) => {
        const D = SR / hz(m) - (0.5 - bright * 0.3),
          n = Math.floor(D),
          fr = n + 1 - D,
          buf = new Float32Array(n + 1);
        let q = 0;
        for (let i = 0; i <= n; i++) {
          q += (rnd() - q) * (0.25 + 0.7 * bright);
          buf[i] = q;
        }
        let k = 0,
          last = 0;
        const d = Math.pow(0.001, 1 / (hz(m) * len * 1.15));
        put(t, len, pan, wet, (x) => {
          const a = buf[k],
            b = buf[(k + 1) % (n + 1)];
          const y = a + (b - a) * fr;
          const z = (y * (0.5 + bright * 0.3) + last * (0.5 - bright * 0.3)) * d;
          last = y;
          buf[k] = z;
          k = (k + 1) % (n + 1);
          return v * 1.5 * y * Math.min(1, x * 500) * Math.min(1, (len - x) * 30);
        });
      },
      pizz: (t, m, v = 0.35, pan = 0) => V.string(t, m, v, pan, 0.42, 0.28, 0.25),
      bass: (t, m, v = 0.4, len = 0.3) => {
        const f = hz(m);
        let y = 0,
          y2 = 0;
        put(t, len + 0.08, 0, 0.05, (x) => {
          const ph = (f * x) % 1,
            s = (ph < 0.5 ? 1 : -1) * 0.5 + (2 * ph - 1) * 0.5;
          const c = 0.05 + 0.16 * Math.exp(-x * 13);
          y += (s - y) * c;
          y2 += (y - y2) * c;
          return (
            v *
            1.3 *
            (y2 * 1.5 +
              0.32 * Math.sin(TAU * f * x) +
              0.22 * Math.sin(TAU * f * 2 * x) * Math.exp(-x * 6)) *
            Math.min(1, x * 300) *
            (x < len ? 1 : Math.max(0, 1 - (x - len) / 0.08))
          );
        });
      },
      kick: (t, v = 0.7) =>
        put(
          t,
          0.32,
          0,
          0.05,
          (x) =>
            v *
            Math.sin(TAU * (44 * x + 9 * (1 - Math.exp(-x * 34)))) *
            Math.exp(-x * 11) *
            Math.min(1, x * 900),
        ),
      tick: (t, v = 0.1, pan = 0.3, d = 90) => {
        let p = 0;
        put(t, 0.09, pan, 0.1, (x) => {
          const n = rnd(),
            h = n - p;
          p = n;
          return v * h * Math.exp(-x * d);
        });
      },
      shake: (t, v = 0.06, pan = -0.35) => {
        let p = 0;
        put(t, 0.11, pan, 0.12, (x) => {
          const n = rnd(),
            h = n - p;
          p = n;
          return v * h * Math.sin(Math.min(1, x / 0.11) * Math.PI);
        });
      },
      wood: (t, f = 900, v = 0.22, pan = 0) =>
        put(
          t,
          0.12,
          pan,
          0.3,
          (x) =>
            v * Math.exp(-x * 48) * (Math.sin(TAU * f * x) + 0.5 * Math.sin(TAU * f * 1.52 * x)),
        ),
      snap: (t, v = 0.3, pan = 0.1) => {
        let b = 0,
          l = 0;
        put(t, 0.16, pan, 0.55, (x) => {
          const n = rnd();
          l += (n - b * 0.35 - l) * 0.55;
          b += l * 0.55;
          return (
            v * (b * Math.exp(-x * 55) + 0.5 * Math.sin(TAU * 1900 * x) * Math.exp(-x * 90)) * 1.6
          );
        });
      },
      hoof: (t, v = 0.4, pan = 0, f = 330) => {
        let l = 0;
        put(t, 0.15, pan, 0.3, (x) => {
          l += (rnd() - l) * 0.16;
          return (
            v *
            (Math.sin(TAU * f * (1 + 0.7 * Math.exp(-x * 70)) * x) * Math.exp(-x * 38) +
              l * 1.1 * Math.exp(-x * 46) +
              0.45 * Math.sin(TAU * 82 * x) * Math.exp(-x * 26))
          );
        });
      },
      pad: (t, m, len, v = 0.06, pan = 0, grow = 0) => {
        const f = hz(m),
          d = [0.994, 1, 1.007];
        let y = 0,
          y2 = 0;
        put(t, len, pan, 0.6, (x) => {
          let s = 0;
          for (const q of d) s += 2 * ((f * q * x) % 1) - 1;
          const u = x / len,
            c = 0.03 + 0.05 * u * (1 + grow * 2);
          y += (s - y) * c;
          y2 += (y - y2) * c;
          return v * y2 * Math.min(1, x * 3) * Math.min(1, (len - x) * 4) * (1 + grow * u * 1.4);
        });
      },
      rise: (t, len, v = 0.2) => {
        let l = 0,
          b = 0;
        put(t, len, 0, 0.3, (x) => {
          const u = x / len,
            f = 0.02 + 0.3 * u * u;
          const n = rnd();
          l += f * b;
          const h = n - l - 0.5 * b;
          b += f * h;
          return v * b * u * u * u;
        });
      },
      boom: (t, v = 0.6) => {
        put(
          t,
          1.1,
          0,
          0.35,
          (x) =>
            v *
            Math.sin(TAU * (38 * x + 5 * (1 - Math.exp(-x * 20)))) *
            Math.exp(-x * 4.2) *
            Math.min(1, x * 400),
        );
        let p = 0;
        put(t, 0.9, 0, 0.5, (x) => {
          const n = rnd(),
            h = n - p * 0.7;
          p = n;
          return v * 0.16 * h * Math.exp(-x * 6);
        });
      },
      whoosh: (t, v = 0.11) => {
        let l = 0,
          b = 0;
        put(t - 0.32, 0.74, 0, 0.2, (x) => {
          const u = x / 0.74,
            f = 0.05 + 0.5 * Math.sin(u * Math.PI);
          l += f * b;
          const h = rnd() - l - 0.8 * b;
          b += f * h;
          return v * b * Math.sin(u * Math.PI) ** 2;
        });
      },
    };
    const sil = o.silences || [],
      quiet = (t) => sil.some((q) => t >= q[0] && t < q[1]),
      end = sec - 0.35;

    // ================= science: curious, bouncy
    if (mood === "science") {
      const b = 60 / 116,
        sw = (q) => {
          const f = Math.floor(q),
            r = q - f;
          return (f + (r === 0.5 ? 0.6 : r)) * b;
        };
      const ch = [
        [48, [64, 67, 71, 74]],
        [50, [66, 69, 74, 76]],
        [52, [67, 71, 74, 78]],
        [47, [66, 71, 74, 78]],
      ];
      const tune = [
        [0, 79],
        [0.5, 83],
        [1.5, 78],
        [2, 76],
        [3, 74],
        [3.5, 76],
        [4, 79],
        [5.5, 86],
        [6, 83],
        [7, 78],
        [7.5, 79],
      ];
      for (let q = 0; q * b < end; q += 0.5) {
        const t = sw(q),
          bar = Math.floor(q / 4),
          c = ch[bar % 4],
          k = q % 4,
          sec2 = bar % 8,
          full = bar > 0;
        if (Number.isInteger(k)) {
          V.pizz(t, c[0] - (k === 2 ? 5 : 0) + (k === 3 ? 7 : 0), k % 2 ? 0.3 : 0.5, -0.1);
          if (full && k % 2 === 0) V.kick(t, 0.34);
          if (full && k % 2) V.snap(t, 0.1, 0.25);
        } else {
          V.mallet(t, c[1][((q * 2 + bar) % 4) | 0], 0.13, 0.35);
          V.mallet(t, c[1][((q * 2 + bar + 2) % 4) | 0], 0.1, 0.4);
        }
        if (full) V.shake(t, Number.isInteger(k) ? 0.035 : 0.07, -0.4);
        if (bar % 2 && k === 3.5) V.wood(t, 1100, 0.12, -0.5);
        if (bar % 4 === 3 && k >= 3) V.wood(t + b * 0.25, 820, 0.1, -0.5);
        if (k === 0) {
          V.pad(t, c[1][0] - 12, 4 * b + 0.2, 0.05, -0.4);
          V.pad(t, c[1][2] - 12, 4 * b + 0.2, 0.045, 0.4);
        }
      }
      for (let r = 0; r * 8 * b < end; r++)
        for (const [q, m] of tune) {
          const t = sw(q + 0.0) + r * 8 * b;
          if (t > end) break;
          const up = [0, 0, 2, -1][r % 4],
            mm = m + (r % 4 === 1 && q > 5 ? -5 : 0) + (up === 2 ? 0 : 0);
          V.mallet(t, mm, 0.2, -0.15);
          if (r % 2) V.bell(t, mm + 12, 0.045, 0.3);
        }
    }
    // ================= story: plucked strings, rising tension, a gallop, sudden silence
    if (mood === "story") {
      // With a voice it doesn't stop dead. The gallop ends at the last word, and the first tune comes back.
      const lastWord = o.voices?.at(-1)?.[1];
      if (lastWord && !sil.length) sil.push([lastWord, lastWord]);
      const stop = sil.length ? sil[0][0] : sec - Math.min(1.7, sec * 0.1),
        big = (o.hits || []).find((h) => h > stop * 0.45 && h < stop * 0.8),
        G = big || stop * 0.66,
        A = G * 0.52,
        b0 = 0.56; // the gallop starts on the big reveal, if there is one
      const am = [50, 57, 62, 65, 69, 65, 62, 57],
        bm = [46, 53, 58, 62, 65, 62, 58, 53],
        gm = [43, 50, 55, 58, 62, 58, 55, 50],
        dm = [45, 52, 57, 61, 64, 61, 57, 52];
      let t = 0.1,
        i = 0;
      const pat = [am, bm, gm, dm];
      while (t < A) {
        const P = pat[Math.floor(i / 8) % 4],
          k = i % 8;
        V.string(t, P[k], k ? 0.26 : 0.42, -0.35 + k * 0.1, 1.9, 0.55, 0.5);
        if (k === 4 && i > 7) V.string(t + 0.02, P[4] + 12, 0.13, 0.4, 1.6, 0.7, 0.6);
        t += (b0 / 2) * (k === 7 ? 1.12 : 1);
        i++;
      }
      V.pad(0.3, 38, A + 0.4, 0.09, 0, 0.3);
      // tension: the same two notes, climbing a step at a time, quicker and louder
      i = 0;
      let step = 0.25;
      const T0 = t;
      while (t < G) {
        const u = (t - T0) / Math.max(0.1, G - T0),
          root0 = 50 + Math.floor(u * 7);
        V.string(
          t,
          root0 + [0, 1, 0, 3][i % 4],
          0.2 + 0.2 * u,
          i % 2 ? 0.3 : -0.3,
          0.5,
          0.4 + 0.4 * u,
          0.3,
        );
        if (i % 4 === 0) {
          V.string(t, root0 - 12, 0.4, 0, 0.9, 0.4, 0.3);
          V.kick(t, 0.2 + 0.3 * u);
        }
        t += step;
        step = 0.25 - 0.07 * u;
        i++;
      }
      V.pad(T0, 50, G - T0 + 0.3, 0.04, -0.3, 1.4);
      V.pad(T0, 57, G - T0 + 0.3, 0.03, 0.3, 1.5);
      V.pad(T0 + (G - T0) * 0.5, 63, (G - T0) * 0.5 + 0.3, 0.035, 0, 1.6);
      V.rise(Math.max(0, G - 1.6), 1.6, 0.3);
      // the gallop: da-da-DUM, da-da-DUM
      const g = 0.345,
        mel = [74, 74, 77, 76, 74, 73, 74, 69, 74, 74, 77, 81, 79, 77, 76, 73];
      const bs = [38, 38, 34, 34, 43, 43, 45, 45];
      V.boom(G, 0.5);
      i = 0;
      for (t = G; t < stop - 0.05; t += g) {
        const u = (t - G) / Math.max(0.1, stop - G),
          v = 1.1 + 0.4 * u;
        V.hoof(t + g * 0.5, 0.26 * v, -0.35, 300);
        V.hoof(t + g * 0.74, 0.3 * v, 0.35, 340);
        V.hoof(t, 0.55 * v, 0, 250);
        const B0 = bs[Math.floor(i / 4) % 8];
        V.string(t, B0, 0.7, 0, 0.4, 0.5, 0.2);
        V.string(t + g * 0.5, B0 + 12, 0.2, -0.4, 0.25, 0.6, 0.2);
        V.string(t + g * 0.74, B0 + 12, 0.24, 0.4, 0.25, 0.6, 0.2);
        V.string(t, mel[i % 16], 0.42 * v, 0.2, 0.7, 0.75, 0.4);
        if (i % 2)
          V.string(t + g * 0.5, mel[i % 16] + (i % 4 === 1 ? 3 : -2), 0.2 * v, -0.2, 0.4, 0.7, 0.4);
        if (i % 8 === 0) V.kick(t, 0.55);
        i++;
      }
      if (!sil.length)
        sil.push([stop, sec]); // it stops dead
      // whenever the story goes on after a silence, the first tune comes back. After the last one it's brighter
      else
        for (let q = 0; q < sil.length; q++) {
          const E = sil[q][1],
            nx = q + 1 < sil.length ? sil[q + 1][0] : sec - 0.6,
            end1 = q + 1 === sil.length;
          if (nx - E < 1.3) continue;
          t = E + 0.2;
          i = 0;
          const maj = [50, 57, 62, 66, 69, 74, 78, 81];
          while (t < nx - 0.1) {
            const k = i % 8,
              P = end1 ? maj : pat[Math.floor(i / 8) % 4];
            V.string(t, P[k], k ? 0.3 : 0.44, -0.35 + k * 0.1, 1.9, 0.6, 0.5);
            t += b0 / 2;
            i++;
          }
          V.pad(E + 0.15, 50, nx - E - 0.1, 0.06, 0, 0.2);
          V.pad(E + 0.15, 57, nx - E - 0.1, 0.05, 0.2, 0.2);
        }
    }
    // ================= true stories: a steady beat, like a heist
    if (mood === "true_stories") {
      const b = 60 / 104,
        riff = [
          [0, 40],
          [0.75, 40],
          [1.5, 43],
          [2, 40],
          [2.75, 46],
          [3, 45],
          [3.5, 43],
        ],
        riff2 = [
          [0, 40],
          [0.75, 40],
          [1.5, 43],
          [2, 47],
          [2.75, 46],
          [3, 45],
          [3.5, 38],
        ];
      for (let q = 0; q * b < end; q += 0.25) {
        const t = q * b + (q % 0.5 ? 0.012 : 0),
          bar = Math.floor(q / 4),
          k = q % 4;
        if (t > end) break;
        if (k % 1 === 0) V.kick(t, k % 2 ? 0.28 : 0.6);
        if (bar > 0 && (k === 1 || k === 3)) V.snap(t, 0.5, 0.15);
        V.tick(
          t,
          k % 1 === 0 ? 0.14 : k % 0.5 === 0 ? 0.2 : 0.07,
          k % 0.5 ? -0.3 : 0.35,
          k === 3.5 ? 26 : 95,
        );
        if (k % 1 === 0) V.wood(t, k % 2 ? 1500 : 1900, 0.09, -0.6); // a clock on the wall
        if (bar % 4 === 3 && k >= 3.25) V.hoof(t, 0.12, 0.4, 420);
      }
      for (let r = 0; r * 4 * b < end; r++) {
        for (const [q, m] of r % 4 === 3 ? riff2 : riff) {
          const t = (r * 4 + q) * b;
          if (t < end) V.bass(t, m, 0.34, q % 1 ? 0.13 : 0.22);
        }
        if (r > 1) {
          const c = r % 4 < 2 ? [64, 67, 71, 78] : [64, 67, 70, 76],
            t = (r * 4 + (r % 2 ? 1.5 : 0.5)) * b;
          if (t < end) c.forEach((m, i) => V.vibe(t + i * 0.012, m, 0.13, -0.3 + i * 0.2));
        }
        if (r > 0 && r % 2) {
          [
            [2.5, 76],
            [2.75, 79],
            [3, 78],
            [3.5, 71],
          ].forEach(([q, m]) => {
            const t = (r * 4 + q) * b;
            if (t < end) V.string(t, m, 0.34, 0.35, 0.9, 0.7, 0.5);
          });
        }
        if (r % 4 === 0) V.pad(r * 4 * b, 40, 16 * b, 0.06, 0, 0.5);
      }
    }
    // ---- moments in the film
    const scale =
      mood === "true_stories"
        ? [64, 67, 69, 71, 74, 76]
        : mood === "story"
          ? [62, 65, 69, 74, 77]
          : [79, 83, 86, 88, 91, 95];
    (o.hits || []).forEach((t) => {
      V.rise(Math.max(0, t - 1.4), 1.4, 0.34);
      V.boom(t, 0.5);
      if (mood !== "story")
        [0, 1, 2, 3, 4, 5].forEach((i) =>
          V.bell(
            t + i * 0.07,
            (mood === "science" ? [72, 76, 79, 83, 86, 91] : [64, 67, 71, 76, 79, 83])[i],
            0.1,
            -0.5 + i * 0.2,
          ),
        );
      else
        [50, 57, 62, 69].forEach((m, i) =>
          V.string(t + i * 0.02, m, 0.4, -0.3 + i * 0.2, 2, 0.7, 0.6),
        );
    });
    (o.cuts || []).forEach((t) => V.whoosh(t, 0.1));
    (o.events || []).forEach((e) => {
      if (e.kind === "gulp") {
        put(
          e.t - 0.03,
          0.2,
          0,
          0.15,
          (x) =>
            0.5 *
            Math.sin(TAU * (210 * x + 900 * x * x)) *
            Math.min(1, x * 300) *
            Math.exp(-x * 13),
        );
        V.wood(e.t + 0.11, 520, 0.3, 0);
      } else if (e.kind === "pop")
        V.mallet(e.t, scale[e.v % scale.length], 0.11, Math.sin(e.v * 2.1) * 0.7);
      else {
        V.shake(e.t - 0.25, 0.12, 0);
        V.vibe(e.t, scale[e.v % scale.length], 0.16, 0.1, 1);
        V.wood(e.t, 700, 0.12, 0);
      }
    });

    // ---- a small room: four loops and a smear, each side
    const room = (W, out, off) => {
      for (const [d, f] of [
        [0.0297, 0.77],
        [0.0371, 0.75],
        [0.0411, 0.73],
        [0.0437, 0.71],
      ]) {
        const n = Math.round((d + off) * SR),
          buf = new Float32Array(n);
        let k = 0,
          l = 0;
        for (let i = 0; i < N; i++) {
          const y = buf[k];
          l += (y - l) * 0.5;
          buf[k] = W[i] + l * f;
          k = k + 1 === n ? 0 : k + 1;
          out[i] += y * 0.2;
        }
      }
    };
    room(WL, L, 0);
    room(WR, R, 0.0011);
    // ---- even out the level, round off the peaks, fade the end, and drop to nothing at every ???
    let e2 = 0,
      n2 = 0;
    for (let i = 0; i < N; i += 4) {
      if (quiet(i / SR)) continue;
      e2 += L[i] * L[i] + R[i] * R[i];
      n2 += 2;
    }
    const gain = 0.15 / Math.sqrt(e2 / Math.max(1, n2) + 1e-9);
    let gt = 1;
    const talk = o.voices || [],
      fo = talk.length ? B.END_FADE : Math.min(0.8, sec * 0.1);
    for (let i = 0; i < N; i++) {
      const t = i / SR;
      gt += ((quiet(t) ? 0 : 1) - gt) * 0.0022;
      if (gt < 0.0008 && quiet(t)) gt = 0;
      const dk = talk.length ? B.musicLevel(t, talk) : 1;
      const a = gain * gt * dk * Math.min(1, (sec - t) / fo) * Math.min(1, t * 40);
      L[i] = Math.tanh(L[i] * a * 1.15) * 0.9;
      R[i] = Math.tanh(R[i] * a * 1.15) * 0.9;
    }
    return { mood, L, R, rate: SR };
  };
  B.soundPlan = (f) => ({
    silences: f.silences.map((q) => q.slice()),
    hits: f.hits,
    cuts: f.cuts,
    events: f.events,
    voices: (f.voices || []).map((v) => [v.at, v.at + v.clip.seconds]),
  });
  // lays the voice clips over the music. Every clip is brought to about the same loudness. The voice carries on through a ???, only the music stops.
  B.addVoices = (r, voices) => {
    const N = r.L.length;
    for (const v of voices || []) {
      const c = v.clip,
        A = c.L,
        Z = c.R || c.L;
      if (!A || !A.length) continue;
      let pk = 1e-6,
        e = 0,
        n = 0;
      for (let i = 0; i < A.length; i += 2) {
        const q = Math.abs(A[i]);
        if (q > pk) pk = q;
        if (q > 0.01) {
          e += q * q;
          n++;
        }
      }
      const g = Math.min(0.88 / pk, 0.2 / Math.sqrt(e / Math.max(1, n) + 1e-9)),
        k = (c.rate || r.rate) / r.rate,
        i0 = Math.round(v.at * r.rate),
        m = Math.min(N - i0, Math.floor(A.length / k));
      for (let i = 0; i < m; i++) {
        const x = i * k,
          a = Math.floor(x),
          f = x - a,
          b = Math.min(a + 1, A.length - 1);
        r.L[i0 + i] = Math.tanh(r.L[i0 + i] + g * (A[a] + (A[b] - A[a]) * f));
        r.R[i0 + i] = Math.tanh(r.R[i0 + i] + g * (Z[a] + (Z[b] - Z[a]) * f));
      }
    }
    return r;
  };
  B.noMusic = (sec) => ({
    mood: "off",
    L: new Float32Array(Math.ceil(sec * SR)),
    R: new Float32Array(Math.ceil(sec * SR)),
    rate: SR,
  });
  B.scoreFor = (film, mood) =>
    B.addVoices(B.score(mood || film.mood, film.seconds, B.soundPlan(film)), film.voices);
})(typeof window !== "undefined" ? window : globalThis);
