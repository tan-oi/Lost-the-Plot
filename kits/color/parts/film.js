// film.js: turns a list of shots into one film. film.draw(seconds) paints that moment.
(function (root) {
  const B = root.B,
    { cl, pr, sm, fill } = B;
  const TR = 0.42; // half of a change of shot

  // ---- rain, storm and snow, over any place outdoors
  B.WEATHER = ["rain", "storm", "snow"];
  const INDOORS = new Set(
    (
      "room home hospital kitchen school office workshop lab feast jail stage " +
      "bedroom barn palace church train shop cave underwater space inside_body"
    ).split(" "),
  );
  const chance = (n) => {
    const v = Math.sin(n * 91.7 + 4.1) * 43758.5453;
    return v - Math.floor(v);
  };

  function snow(g, t) {
    g.fillStyle = "#FFFFFF";
    for (let i = 0; i < 130; i++) {
      const size = 0.5 + chance(i) * 0.9,
        x = chance(i + 600) * 2000 + 40 * Math.sin(t * 0.9 + i) - 40,
        y = ((chance(i + 300) * 1160 + t * 95 * size) % 1160) - 40;
      g.globalAlpha = 0.55 + 0.4 * chance(i + 9);
      g.beginPath();
      g.arc(x, y, 5.5 * size, 0, 7);
      g.fill();
    }
  }

  function rain(g, t, isStorm) {
    // the whole picture gets darker, and in a storm it flashes twice
    const q = t % 4.3,
      flash = isStorm
        ? Math.max(0, 1 - Math.abs(q - 1.1) / 0.09, 0.7 - Math.abs(q - 1.34) / 0.16)
        : 0;
    g.globalCompositeOperation = "multiply";
    g.fillStyle = isStorm ? "#6F78AD" : "#95A1CB";
    g.fillRect(0, 0, B.W, B.H);
    g.globalCompositeOperation = "source-over";
    if (flash > 0) {
      g.globalAlpha = 0.5 * flash;
      g.fillStyle = "#EAF0FF";
      g.fillRect(0, 0, B.W, B.H);
    }
    // small drops far away, big ones near
    g.lineCap = "round";
    g.strokeStyle = "#DCE8FF";
    const lean = isStorm ? 0.34 : 0.16;
    for (const [n, length, speed, width, alpha] of [
      [isStorm ? 110 : 80, 46, 1500, 3, 0.35],
      [isStorm ? 60 : 40, 84, 2100, 5, 0.55],
    ]) {
      g.globalAlpha = alpha;
      g.lineWidth = width;
      g.beginPath();
      for (let i = 0; i < n; i++) {
        const k = i + n,
          y = ((chance(k) * 1300 + t * speed * (0.85 + 0.3 * chance(k + 7))) % 1300) - 110,
          x = chance(k + 50) * 2500 - y * lean;
        g.moveTo(x, y);
        g.lineTo(x - length * lean, y + length);
      }
      g.stroke();
    }
    // rings where the drops hit the ground
    g.lineWidth = 4;
    for (let i = 0; i < 16; i++) {
      const c = t * 1.9 + chance(i + 80),
        u = c % 1,
        m = Math.floor(c),
        x = chance(i * 7 + m) * B.W,
        y = 890 + chance(i * 5 + m + 3) * 170;
      g.globalAlpha = 0.6 * (1 - u);
      g.beginPath();
      g.ellipse(x, y, 8 + 34 * u, 3 + 9 * u, 0, 0, 7);
      g.stroke();
    }
  }

  function drawWeather(kind, t) {
    const g = B.g;
    g.save();
    g.globalAlpha = 1;
    if (kind === "snow") snow(g, t);
    else rain(g, t, kind === "storm");
    g.restore();
  }
  // how one shot gives way to the next. The name sits on the shot that's arriving.
  B.TRANSITIONS = { ring: TR, wipe: 0.34, fade: 0.55, cut: 0 };
  B.alias.transition = {
    circle: "ring",
    iris: "ring",
    normal: "ring",
    default: "ring",
    slide: "wipe",
    swipe: "wipe",
    push: "wipe",
    next: "wipe",
    dissolve: "fade",
    crossfade: "fade",
    fade_in: "fade",
    fade_out: "fade",
    fade_to_black: "fade",
    black: "fade",
    slow: "fade",
    hard: "cut",
    hard_cut: "cut",
    jump: "cut",
    jump_cut: "cut",
    smash: "cut",
    smash_cut: "cut",
    none: "cut",
    sudden: "cut",
  };
  // q = 0 when the picture is fully covered, 1 when it's fully clear. arriving = is this the shot coming in?
  const COVER = {
    ring: (q, arriving) => {
      const hole = (r, c) => {
        const p = new Path2D();
        p.rect(-5, -5, 1930, 1090);
        p.arc(960, 540, Math.max(0, r), 0, B.TAU, true);
        fill(p, c);
      };
      q = B.io(q);
      if (arriving) {
        hole(1120 * q, "#FFD257");
        hole(1120 * Math.max(0, q * 1.18 - 0.1), "#FF5D73");
        hole(1140 * Math.max(0, q * 1.32 - 0.02), "#2A1458");
      } else {
        hole(1140 * Math.min(1, q * 1.2), "#FFD257");
        hole(1140 * Math.min(1, q * 1.1 + 0.06), "#FF5D73");
        hole(1160 * Math.min(1, q + 0.14), "#2A1458");
        if (q < 0.02) {
          B.g.fillStyle = "#2A1458";
          B.g.fillRect(0, 0, 1920, 1080);
        }
      }
    },
    wipe: (q, arriving) => {
      q = B.sm(q);
      const W = 2700,
        x = arriving ? -W * q - 340 : 2260 * q - 340,
        slab = (a, w, c) =>
          fill(
            B.poly([
              [a + 260, -10],
              [a + w + 260, -10],
              [a + w, 1090],
              [a, 1090],
            ]),
            c,
          );
      slab(x, W, "#2A1458");
      slab(arriving ? x + W - 10 : x - 60, 70, "#1CC9BE");
      slab(arriving ? x + W + 54 : x - 116, 64, "#FFD257");
    },
    fade: (q) => {
      B.g.globalAlpha = 1 - B.sm(q);
      B.g.fillStyle = "#0C0626";
      B.g.fillRect(0, 0, 1920, 1080);
      B.g.globalAlpha = 1;
    },
  };
  const wrap = (str, size, max) => {
    const out = [];
    let l = "";
    for (const w of str.split(/\s+/)) {
      const q = l ? l + " " + w : w;
      if (l && B.textW(q, size, 600) > max) {
        out.push(l);
        l = w;
      } else l = q;
    }
    if (l) out.push(l);
    return out;
  };
  B.caption = (str, t, dur, voice) => {
    // words arrive one at a time, as if someone is telling it
    const size = 50,
      g = B.g,
      lines = wrap(str, size, 1500),
      n = str.split(/\s+/).length,
      per = voice ? ((voice[1] - voice[0]) * 0.94) / n : Math.min(0.24, (dur * 0.62) / n),
      from = voice ? voice[0] - 0.05 : 0.3;
    let k = 0;
    g.save();
    g.lineJoin = "round";
    lines.forEach((l, i) => {
      const w = B.textW(l, size, 600),
        y = 1016 - (lines.length - 1 - i) * 60;
      let x = 960 - w / 2;
      for (const wd of l.split(" ")) {
        const a = pr(t, from + k * per, from + k * per + 0.2);
        k++;
        if (a > 0) {
          g.globalAlpha = a;
          const yy = y + (1 - B.out(a)) * 16;
          g.font = `600 ${size}px ${B.FONT}`;
          g.textAlign = "left";
          g.lineWidth = 13;
          g.strokeStyle = "#1B0F4A";
          g.strokeText(wd, x, yy);
          g.fillStyle = /^\?+$/.test(wd) ? B.Q.c : "#FFF6E6";
          g.fillText(wd, x, yy);
        }
        x += B.textW(wd + " ", size, 600);
      }
    });
    g.restore();
  };
  // a list often arrives wrapped in ``` or with a stray comma. This gets the list out of the text. It throws if there's no list in there.
  B.readList = (str) => {
    let q = String(str).replace(/^\uFEFF/, "");
    const m = q.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (m) q = m[1];
    try {
      return JSON.parse(q);
    } catch (e) {}
    const a = q.search(/[{[]/),
      b = Math.max(q.lastIndexOf("}"), q.lastIndexOf("]"));
    if (a >= 0 && b > a) {
      const cut = q.slice(a, b + 1);
      try {
        return JSON.parse(cut);
      } catch (e) {}
      let f = "",
        on = false;
      for (let i = 0; i < cut.length; i++) {
        const c = cut[i];
        if (on) {
          if (c === "\\") f += c + (cut[++i] || "");
          else {
            if (c === '"') on = false;
            f += c;
          }
          continue;
        }
        if (c === '"') on = true;
        if (c === "," && /^\s*[}\]]/.test(cut.slice(i + 1))) continue;
        f += c;
      }
      return JSON.parse(f);
    }
    return JSON.parse(q);
  };
  // ---- a voice reading a line. clips = { "name": { seconds, rate, L, R } }. A shot finds its clip by "voice": "name", or by its number: shot-3, line-3 or 3.
  const LEAD = 0.4,
    TAIL = 0.55, // a breath before the voice starts and after it stops
    LAST_TAIL = 2.5; // after the last word we stay on the picture, while the music fades out
  const clean = (n) =>
    String(n)
      .split(/[\\/]/)
      .pop()
      .replace(/\.(wav|mp3|m4a|ogg|oga|opus|webm|flac|aac)$/i, "")
      .toLowerCase()
      .trim();
  B.findClip = (clips, o, i) => {
    if (!clips) return null;
    const all = Object.keys(clips),
      k = o.voice
        ? all.find((q) => clean(q) === clean(o.voice))
        : all.find((q) => {
            const m = clean(q).match(/^(?:shot|line|voice)?[\s_-]*0*(\d+)$/);
            return m && +m[1] === i + 1;
          });
    const c = k !== undefined ? clips[k] : null;
    return c && +c.seconds > 0 ? c : null;
  };
  // what a shot needs to finish what it's doing, even if the voice is quicker
  const LEAST = {
    map: 3,
    shadow: 2.6,
    far: 2,
    close_face: 1.6,
    two_together: 3.4,
    crowd: 3,
    travel_through: 3.6,
    big_reveal: 3.6,
  };
  const card = (c, t, first, T) => {
    const g = B.g,
      D = c.seconds,
      size = c.asks.length > 2 ? 76 : 88,
      rows = c.asks.map((q) => wrap(q.trim(), size, 1480)),
      step = size * 1.28,
      gap = size * 0.62;
    g.save();
    g.beginPath();
    g.rect(0, 0, 1920, 1080);
    g.clip();
    g.globalAlpha = 1;
    const P = B.place({ place: "night hills" });
    B.drawPlace(P, B.palette("night", 0, P.def), T, { x: t * 9, y: 0, z: 1.06 }, null);
    g.globalAlpha = 0.5;
    g.fillStyle = "#150C45";
    g.fillRect(0, 0, 1920, 1080);
    let y = 540 - (rows.flat().length * step + (rows.length - 1) * gap) / 2 + size * 0.95;
    g.font = `600 ${size}px ${B.FONT}`;
    g.textAlign = "center";
    g.lineJoin = "round";
    rows.forEach((ls, i) => {
      const a = pr(t, 0.45 + i * 0.95, 0.95 + i * 0.95);
      ls.forEach((l) => {
        g.globalAlpha = a;
        g.fillStyle = "#FFF6E6";
        g.fillText(l, 960, y + (1 - B.out(a)) * 26);
        y += step;
      });
      y += gap;
    });
    const edge = Math.max(1 - t / 0.4, 1 - (D - t) / 0.5);
    if (edge > 0) {
      g.globalAlpha = edge;
      g.fillStyle = "#150C45";
      g.fillRect(0, 0, 1920, 1080);
    }
    g.restore();
  };
  B.film = (json, opt = {}) => {
    if (typeof json === "string") {
      try {
        json = B.readList(json);
      } catch (e) {
        B.notes.push("the list was not readable, so this is a stand-in shot");
        json = {};
      }
    }
    if (Array.isArray(json)) json = { shots: json };
    json = json && typeof json === "object" ? json : {};
    if (B.paperFilm && B.isPaper(json)) return B.paperFilm(json, opt);
    let list = Array.isArray(json.shots) ? json.shots : [];
    if (!list.length) list = [{ shot: "far" }];
    let at0 = 0;
    const shots = list.map((d, i) => {
      let o;
      try {
        o = B.readShot(d, json.cast && typeof json.cast === "object" ? json.cast : {});
      } catch (e) {
        if (B.strict) throw e;
        B.notes.push("shot " + (i + 1) + " could not be read, so this is a stand-in");
        o = B.readShot({
          shot: "far",
          says: d && typeof d.says === "string" ? d.says : "",
          seconds: d && d.seconds,
        });
      }
      const c = B.findClip(opt.clips, o, i);
      if (c) {
        o.clip = c;
        o.seconds = cl(
          LEAD + +c.seconds + (i === list.length - 1 ? LAST_TAIL : TAIL),
          Math.max(LEAST[o.shot] || 2, o.unknown ? 2.8 : 0),
          90,
        );
        o.said = [LEAD, LEAD + +c.seconds];
      } else if (o.voice && opt.clips)
        B.notes.push(
          `shot ${i + 1}: no voice clip called "${o.voice}", so it runs for ${o.seconds} seconds`,
        );
      if (o.people.some((p) => p.revealed)) {
        o.seconds = Math.max(o.seconds, 4.6);
        o.showAt = Math.max(1.5, Math.min(2.6, o.seconds * 0.4));
      }
      o.start = at0;
      at0 += o.seconds;
      o.i = i;
      return o;
    });
    // in a conversation everybody stays on their own side, whoever the shot is close on
    let side = null;
    for (const o of shots) {
      const who = o.people.map((p) => p.who).filter(Boolean),
        two =
          who.length === 2 && who[0] !== who[1] && ["two_together", "close_face"].includes(o.shot);
      if (side && (side.place !== o.place.name || !who.length || who.some((w) => !(w in side.at))))
        side = null;
      if (side && o.shot === "close_face") {
        if (two) o.flip = side.at[who[0]] > 0;
        else if (who.length === 1) o.toward = -side.at[who[0]];
      }
      if (two && (!side || o.shot === "two_together"))
        side = { place: o.place.name, at: { [who[0]]: -1, [who[1]]: 1 } };
    }
    const f = {
      title: json.title || "untitled",
      mood: json.mood,
      notes: json.notes || {},
      shots,
      seconds: at0,
      captions: json.captions !== false,
    };
    // the last card: what they said they forgot, in their own language. No list, no card.
    const asks = (Array.isArray(json.forgot) ? json.forgot : json.forgot ? [json.forgot] : [])
      .filter((q) => typeof q === "string" && q.trim())
      .slice(0, 3);
    if (asks.length) {
      f.card = { start: at0, seconds: 2.6 + asks.length * 1.1, asks };
      f.seconds += f.card.seconds;
    }
    f.voices = shots.filter((o) => o.clip).map((o) => ({ at: o.start + LEAD, clip: o.clip }));
    // when ??? is on the picture, the music stops
    f.silences = shots
      .filter((o) => o.unknown)
      .map((o) => [o.start + (o.unknown.on === "between" ? 0.3 : 0.1), o.start + o.seconds]);
    // the shadow steps into the light: quiet until we see who it is
    shots
      .filter((o) => o.showAt)
      .forEach((o) => f.silences.push([o.start + 0.1, o.start + o.showAt - 0.02]));
    f.silences.sort((a, b) => a[0] - b[0]);
    f.hits = shots
      .filter((o) => o.shot === "big_reveal")
      .map((o) => o.start + Math.min(1.9, o.seconds * 0.32))
      .concat(shots.filter((o) => o.showAt).map((o) => o.start + o.showAt))
      .sort((a, b) => a - b);
    // little moments the sound can land on: every knock, every hand-over
    f.events = [];
    shots.forEach((o) => {
      if (o.shot !== "travel_through") return;
      const S = o.start,
        D = o.seconds - 0.3;
      const bn = o.creatures.filter((c) => c.doing === "bounce");
      if (o.obstacle || !o.creatures.length) {
        bn.forEach((c, ci) => {
          const m = c.count || Math.round(8 / bn.length);
          for (let i = 0; i < m; i++)
            for (let k = 0; ; k++) {
              const t = 0.95 + i * 0.34 + ci * 0.2 + k * 0.46;
              if (t > D) break;
              if ((i + k) % 3 === 0) f.events.push({ t: S + t, kind: "pop", v: i * 3 + k });
            }
        });
        if (!o.creatures.length && o.things[0])
          for (let i = 0; ; i++) {
            const t = 1.05 + (i + 0.55) * 1.22;
            if (t > D) break;
            f.events.push({ t: S + t, kind: "pass", v: i });
          }
      }
    });
    shots.forEach((o) => {
      const cr = o.creatures,
        S = o.start,
        D = o.seconds;
      if (o.shot === "travel_through" && cr.some((c) => c.doing === "chase")) {
        let n = 0;
        cr.forEach((c) => {
          if (c.doing !== "chase") n += c.count || 5;
        });
        f.events = f.events.filter((e) => e.t < S || e.t > S + D);
        B.chaseTimes(Math.min(n || 1, 7), D).forEach((t, i) =>
          f.events.push({ t: S + t, kind: "gulp", v: i }),
        );
      } else if (o.shot === "crowd" && cr[0] && cr[0].doing === "multiply")
        for (let i = 0; i < 9; i++)
          f.events.push({ t: S + 0.7 + (i * (D - 1.6)) / 9, kind: "pop", v: i });
    });
    f.events.sort((a, b) => a.t - b.t);
    f.cuts = shots
      .slice(1)
      .filter((o) => o.transition === "ring" || o.transition === "wipe")
      .map((o) => o.start); // these two get a whoosh
    f.at = (t) => {
      for (let i = shots.length - 1; i > 0; i--) if (t >= shots[i].start) return shots[i];
      return shots[0];
    };
    f.draw = (t) => {
      B.left = 3;
      t = cl(t, 0, f.seconds - 0.001);
      if (f.card && t >= f.card.start) return card(f.card, t - f.card.start, shots[0], t);
      const o = f.at(t),
        g = B.g,
        lt = t - o.start,
        D = o.seconds,
        last = o.i === shots.length - 1;
      g.save();
      g.beginPath();
      g.rect(0, 0, 1920, 1080);
      g.clip();
      g.globalAlpha = 1;
      o.pal = B.palette(o.time, pr(lt, D * 0.22, D * 0.85), o.place.def);
      for (const n of o.things) if (n.stateTo) n.u = sm(pr(lt, D * 0.22, D * 0.85)); // ["white","red"] turns one into the other, like time does
      B.adrift(o.place.floaty);
      if (o.showAt)
        for (const p of o.people)
          if (p.revealed) {
            if (!p.real) {
              const r = Object.assign({}, p);
              p.dark = B.hide(Object.assign({}, r));
              p.real = r;
            }
            Object.assign(p, lt < o.showAt ? p.dark : p.real);
          }
      if (o.unknown && o.unknown.on === "why" && o.people[0])
        o.people[0].why = pr(lt, D * 0.5, D * 0.5 + 1.1); // as they say they forgot
      try {
        B.SHOTS[o.shot](o, lt, lt / D, D);
      } catch (e) {
        g.restore();
        g.save();
        B.notes.push("shot " + (o.i + 1) + " had a problem: " + e.message);
        if (B.strict) throw e;
        const p = { name: "night_hills", kind: "home" };
        B.drawPlace(p, B.palette("night", 0, "night"), t, { x: 0, y: 0, z: 1 }, null);
      }
      if (B.WEATHER.includes(o.weather) && !INDOORS.has(o.place.name)) drawWeather(o.weather, lt);
      if (o.showAt && lt > o.showAt && lt < o.showAt + 0.5) {
        const u = (lt - o.showAt) / 0.5;
        g.globalAlpha = 0.75 * (1 - u) * (1 - u);
        g.fillStyle = "#FFF3C4";
        g.fillRect(0, 0, 1920, 1080);
      }
      g.globalAlpha = 1;
      if (f.captions && o.says) B.caption(o.says, lt, D, o.said);
      // change of shot
      const nx = shots[o.i + 1],
        ti = B.TRANSITIONS[o.transition],
        tn = nx ? B.TRANSITIONS[nx.transition] : 0;
      if (o.i > 0 && lt < ti) COVER[o.transition](lt / ti, true);
      if (nx && D - lt < tn) COVER[nx.transition]((D - lt) / tn, false);
      if (o.i === 0 && lt < 0.35) {
        g.globalAlpha = 1 - lt / 0.35;
        g.fillStyle = "#150C45";
        g.fillRect(0, 0, 1920, 1080);
      }
      if (last && D - lt < 0.5) {
        g.globalAlpha = 1 - (D - lt) / 0.5;
        g.fillStyle = "#150C45";
        g.fillRect(0, 0, 1920, 1080);
      }
      g.restore();
    };
    return f;
  };
})(typeof window !== "undefined" ? window : globalThis);
