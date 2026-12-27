// pictures.js: for anything the boiler can't draw itself. Small flat pictures by name: key, ship, dog, crown.
// Only the ones a film uses get loaded.
(function (root) {
  const B = root.B,
    T = B.THINGS.def,
    C = B.CREATURES.kind;
  const SAME = {
    berries: "blueberries",
    berry: "blueberries",
    water: "droplet",
    sword: "dagger",
    blade: "dagger",
    knife: "kitchen-knife",
    map: "world-map",
    paper: "page-facing-up",
    toilet_paper: "toilet-roll",
    lamp: "light-bulb",
    lantern: "red-paper-lantern",
    car: "automobile",
    taxi: "automobile",
    boat: "sailboat",
    phone: "mobile-phone",
    wheat: "sheaf-of-rice",
    crop: "sheaf-of-rice",
    rice: "cooked-rice",
    hat: "top-hat",
    crow: "bird",
    raven: "bird",
    hound: "wolf",
    diamond: "gem-stone",
    jewel: "gem-stone",
    treasure: "gem-stone",
    gold: "coin",
    clock: "mantelpiece-clock",
    time: "hourglass-done",
    hourglass: "hourglass-done",
    bomb: "bomb",
    medicine: "pill",
    poison: "test-tube",
    potion: "test-tube",
    potato: "potato",
    plane: "airplane",
    bike: "bicycle",
    truck: "delivery-truck",
    temple: "hindu-temple",
    palace: "castle",
    mansion: "derelict-house",
    haunted_house: "derelict-house",
    grave: "headstone",
    tomb: "headstone",
    necklace: "prayer-beads",
    shoes: "mans-shoe",
    shoe: "mans-shoe",
    dress: "dress",
    radio: "radio",
    tv: "television",
    computer: "laptop",
    fire: "fire",
    flame: "fire",
    storm: "cloud-with-lightning",
    rain: "cloud-with-rain",
    wave: "water-wave",
    sea: "water-wave",
    ocean: "water-wave",
    monkey: "monkey",
    ape: "gorilla",
    chimp: "monkey",
    shark: "shark",
    flower: "rose",
    prison: "locked",
    lock: "locked",
    chain: "chains",
    microscope: "microscope",
    science: "alembic",
    paint: "artist-palette",
    food: "pot-of-food",
    wine: "wine-glass",
    beer: "beer-mug",
    trophy: "trophy",
    medal: "sports-medal",
    football: "soccer-ball",
    skeleton: "skull",
    dna: "dna",
    suitcase: "luggage",
    bag: "backpack",
    file: "file-folder",
    scale: "balance-scale",
    justice: "balance-scale",
    factory: "factory",
    robot: "laptop",
  };
  B.picName = (all, name) => {
    // a plain word -> the picture that fits, or nothing
    const k = String(name)
        .toLowerCase()
        .trim()
        .replace(/[\s_]+/g, "-")
        .replace(/^(a|an|the)-/, ""),
      has = (q) => Object.prototype.hasOwnProperty.call(all, q),
      S = (q) => {
        const v = SAME[q.replace(/-/g, "_")];
        return v && has(v) ? v : null;
      };
    for (const q of [k, k.replace(/ies$/, "y"), k.replace(/es$/, ""), k.replace(/s$/, "")]) {
      if (has(q)) return q;
      if (S(q)) return S(q);
    }
    const w = k.replace(/s$/, ""),
      near = Object.keys(all)
        .filter((q) => q.split("-").includes(w) || q.split("-").includes(k))
        .sort((a, b) => a.length - b.length)[0];
    if (near) return near;
    if (k.includes("-"))
      for (const q of k.split("-").reverse())
        if (q.length > 2) {
          const m = has(q) ? q : S(q);
          if (m) return m;
        }
    return null;
  };
  // names in a list that the boiler can't draw
  B.missing = (list) => B.missingAll(list).filter((w) => !B.PICS[slug(w)]);
  const slug = (v) =>
    String(v)
      .toLowerCase()
      .trim()
      .replace(/[\s-]+/g, "_");
  // the same, but counting the ones that already have a picture
  B.missingAll = (list) => {
    if (B.isPaper && B.isPaper(list)) return B.paperPictures(list);
    const out = new Set(),
      arr = (v) => (v === undefined || v === null || v === false ? [] : Array.isArray(v) ? v : [v]),
      key = (v) =>
        String(v)
          .toLowerCase()
          .trim()
          .replace(/[\s-]+/g, "_"),
      drawn = (w) => {
        const c = B.closest(C, String(w).replace(/s$/, ""), "kind");
        return !!c && c.how !== "near" && B.isBeast({ kind: c.key });
      },
      thing = (n, h) => {
        const w = typeof n === "string" ? n : n && n.what;
        if (typeof w === "string" && (h === 1 || !drawn(w)) && (!T[key(w)] || T[key(w)].pic))
          out.add(w);
      },
      cr = (c) => {
        const w = typeof c === "string" ? c : c && c.kind;
        if (
          typeof w === "string" &&
          !drawn(w) &&
          (!C[key(w)] || C[key(w)].pic) &&
          !B.CREATURES.colour[key(w)]
        )
          out.add(w);
      };
    for (const p of Object.values((list && list.cast) || {})) if (p && p.holds) thing(p.holds, 1);
    for (const d of arr(list && list.shots)) {
      if (!d || typeof d !== "object") continue;
      arr(d.things !== undefined ? d.things : d.thing).forEach((n) => thing(n));
      arr(d.creatures !== undefined ? d.creatures : d.creature).forEach(cr);
      if (d.meets) cr(d.meets);
      arr(d.people !== undefined ? d.people : d.person).forEach(
        (p) => p && p.holds && thing(p.holds, 1),
      );
      if (d.becomes && typeof d.becomes === "object")
        arr(d.becomes).forEach((b) => b && (b.kind ? cr(b) : thing(b)));
    }
    return [...out];
  };
  B.PICS = {};
  // our own pictures are 32 wide. A drawing brings its own box, and a big one stands on the ground
  const boxOf = ({ box, g, low }) =>
    box ? `${box[0]} ${g ? low - box[2] * 0.96 : box[1]} ${box[2]} ${box[2]}` : "0 0 32 32";
  B.addPic = (name, p) => {
    const k = String(name)
      .toLowerCase()
      .trim()
      .replace(/[\s-]+/g, "_");
    if (B.PICS[k]) return;
    const q = (B.PICS[k] = { img: null, big: !!p.g, src: p });
    T[k] = { col: "white", size: p.g ? 240 : 140, pic: k };
    if (!p.g) T[k].small = 1;
    if (!C[k] || C[k].pic)
      C[k] = { col: "white", eye: [0, 0], shape: () => B.circ(0, 0, 90), pic: k };
    if (typeof Image !== "undefined") {
      q.ready = new Promise((done) => {
        const i = new Image();
        i.onload = () => {
          q.img = i;
          done();
        };
        i.onerror = done;
        i.src =
          "data:image/svg+xml;charset=utf-8," +
          encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="${boxOf(p)}">${p.b}</svg>`,
          );
      });
    }
  };
  // a drawing made for this film. The kit's own things (book, letter, moon) keep their own drawing
  B.replacePic = (name, p) => {
    const k = slug(name);
    if (T[k] && !T[k].pic) return false;
    delete B.PICS[k];
    for (const q in lit) if (q.startsWith(k + ",")) delete lit[q];
    B.addPic(name, p);
    return true;
  };
  B.picsReady = () => Promise.all(Object.values(B.PICS).map((p) => p.ready));
  // lit like everything else: tinted by the place, shaded on the dark side, bright on the lit edge
  const lit = {};
  const make = (k, L) => {
    const id = [k, L.amb, L.ak, L.rim, L.shade].join();
    if (lit[id]) return lit[id];
    const N = 560,
      m = 24,
      img = B.PICS[k].img,
      cut = (dx, dy, c, a) => {
        const e = B.newCanvas(N, N),
          h = e.getContext("2d");
        h.drawImage(img, m, m, 512, 512);
        h.globalCompositeOperation = "source-in";
        h.fillStyle = c;
        h.fillRect(0, 0, N, N);
        h.globalCompositeOperation = "destination-out";
        h.drawImage(img, m + dx, m + dy, 512, 512);
        return [e, a];
      };
    const c = B.newCanvas(N, N),
      g = c.getContext("2d");
    g.drawImage(img, m, m, 512, 512);
    g.globalCompositeOperation = "source-atop";
    if (L.ak && L.amb) {
      g.globalAlpha = Math.min(0.4, L.ak * 2.4);
      g.fillStyle = L.amb;
      g.fillRect(0, 0, N, N);
    }
    for (const [e, a] of [
      cut(L.x * 34, L.y * 34, L.shade, 0.3),
      cut(-L.x * 13, -L.y * 13, L.rim, 0.75),
    ]) {
      g.globalAlpha = a;
      g.drawImage(e, 0, 0);
    }
    if (Object.keys(lit).length > 60) for (const q in lit) delete lit[q];
    return (lit[id] = c);
  };
  B.drawPic = (k, r = 100) => {
    if (!B.PICS[k] || !B.PICS[k].img) return;
    const s = (r * 2.2 * 560) / 512;
    B.g.drawImage(make(k, B.light), -s / 2, -s / 2, s, s);
  };
})(typeof window !== "undefined" ? window : globalThis);
