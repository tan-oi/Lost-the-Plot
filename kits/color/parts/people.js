// people.js: one body, many options. Big head, small body, eyes that look AT things.
(function (root) {
  const B = root.B,
    { mix, lerp, cl, hash, limb, blob, puff, circ, ell, form, fill, at, inside, line, curve } = B;
  const S = (B.PEOPLE = {}),
    pr = B.pr;

  S.age = {
    kid: { body: 0.74, head: 0.95, arm: 0.92 },
    teen: { body: 0.9, head: 0.97, arm: 1 },
    adult: { body: 1, head: 1, arm: 1 },
    old: { body: 0.93, head: 1, arm: 1, stoop: 13 },
  };
  S.build = {
    regular: { sh: 56, wa: 52, hip: 52, lim: 1 },
    thin: { sh: 48, wa: 41, hip: 43, lim: 0.86 },
    broad: { sh: 71, wa: 58, hip: 54, lim: 1.16 },
    round: { sh: 61, wa: 77, hip: 68, lim: 1.1 },
  };
  // tall and short people. The same bones, longer or shorter, and no wider for it
  S.height = {
    regular: 1,
    tall: { body: 1.4, wide: 0.8, head: 0.95, arm: 0.95 },
    short: { body: 0.62, wide: 1.28, head: 0.96, arm: 1.03 },
  };
  const shapes = new Map(),
    shape = (p) => {
      const h = S.height[p.height];
      if (!h || h === 1) return [S.age[p.age], S.build[p.build]];
      const k = p.age + p.build + p.height;
      let v = shapes.get(k);
      if (!v) {
        const a = S.age[p.age],
          b = S.build[p.build],
          m = p.age === "kid" ? Math.sqrt(h.body) : h.body;
        v = [
          Object.assign({}, a, { body: a.body * m, head: a.head * h.head, arm: a.arm * h.arm }),
          { sh: b.sh * h.wide, wa: b.wa * h.wide, hip: b.hip * h.wide, lim: b.lim * h.wide },
        ];
        shapes.set(k, v);
      }
      return v;
    };
  B.frame = (p) => shape(p)[0];
  S.skin = { light: "#FFC79C", tan: "#F2A56B", brown: "#C97B4A", deep: "#9A5638", dark: "#74402F" };
  S.hairColour = {
    black: "#2B1B4D",
    brown: "#6A3350",
    ginger: "#E0623C",
    blonde: "#F7BE4F",
    grey: "#A79CC9",
    white: "#EDE6FA",
    teal: "#18A7A8",
    pink: "#F0609A",
  };
  S.colour = {
    teal: "#1CC9BE",
    red: "#FF5D73",
    yellow: "#FFC93C",
    orange: "#FF8F45",
    purple: "#8E6BE8",
    blue: "#3F8CFF",
    green: "#35C98A",
    pink: "#FF7DA8",
    white: "#F6EEFF",
    navy: "#3D2E8C",
    plum: "#5B2A7E",
    brown: "#8A4B48",
  };

  // face: brows [inner lift, outer lift, arch], lids 0..1 (top, bottom), mouth name
  S.face = {
    happy: { bi: 2, bo: 0, ar: 9, lt: 0, lb: 0, m: "smile" },
    calm: { bi: 0, bo: 0, ar: 7, lt: 0.16, lb: 0, m: "soft" },
    delighted: { bi: 9, bo: 7, ar: 11, lt: 0, lb: 0, m: "open" },
    surprised: { bi: 17, bo: 13, ar: 12, lt: -0.1, lb: 0, m: "o" },
    worried: { bi: 13, bo: -6, ar: 3, lt: 0.1, lb: 0, sl: -0.7, m: "wobble" },
    sad: { bi: 12, bo: -9, ar: 2, lt: 0.24, lb: 0, sl: -1, m: "frown" },
    angry: { bi: -13, bo: 7, ar: 2, lt: 0.22, lb: 0.07, sl: 1.1, m: "grit" },
    thinking: { bi: -4, bo: 3, ar: 8, lt: 0.14, lb: 0, sl: 0.15, m: "side", up: 1 },
    sly: { bi: -6, bo: 6, ar: 6, lt: 0.27, lb: 0.07, sl: 0.75, m: "smirk" },
    asleep: { bi: 0, bo: -3, ar: 6, lt: 1, lb: 0, m: "soft" },
    laughing: { bi: 6, bo: 3, ar: 11, lt: 0, lb: 0, m: "big", squeeze: 1 },
  };

  // ---- hair. Each is ONE chunky piece at the front, sometimes one behind the head.
  // fr(o) and bk(o) return a shape; x is the head-turn shift.
  const H = (S.hair = {
    none: {},
    short: {
      fr: (x) =>
        puff([
          [-98, 12, 0],
          [-104, -34, 0.22],
          [-92, -86, 0.34],
          [-44, -122, 0.34],
          [22, -130, 0.34],
          [78, -100, 0.34],
          [102, -48, 0.24],
          [97, 6, 0],
          [86, -10, 0],
          [80 + x * 0.4, -38, -0.12],
          [40 + x, -46, -0.2],
          [-8 + x, -38, -0.2],
          [-52 + x, -44, -0.18],
          [-78 + x * 0.4, -34, 0],
          [-84, 0, 0],
        ]),
    },
    swoop: {
      fr: (x) =>
        blob(
          [
            [-97, 14],
            [-108, -40],
            [-92, -96],
            [-40, -132],
            [34, -138],
            [92, -108],
            [108, -52],
            [96, 8],
            [86, -16],
            [76 + x * 0.5, -52],
            [30 + x, -44],
            [-26 + x, -34],
            [-66 + x * 0.6, -50],
            [-82, -18],
          ],
          0.95,
        ),
    },
    curly: {
      fr: (x) =>
        puff([
          [-99, 22, 0.42],
          [-116, -26, 0.44],
          [-104, -78, 0.46],
          [-62, -118, 0.46],
          [-6, -134, 0.46],
          [52, -120, 0.46],
          [98, -82, 0.46],
          [114, -28, 0.44],
          [98, 22, 0],
          [86, -4, -0.3],
          [70 + x * 0.6, -40, -0.42],
          [28 + x, -48, -0.42],
          [-14 + x, -44, -0.42],
          [-56 + x * 0.7, -40, -0.36],
          [-84, -4, 0],
        ]),
      bk: () =>
        puff([
          [-104, 40, 0.4],
          [-120, -20, 0.4],
          [-90, -90, 0.4],
          [0, -120, 0.4],
          [90, -90, 0.4],
          [120, -20, 0.4],
          [104, 40, 0.1],
        ]),
    },
    afro: {
      even: 1,
      bk: () =>
        puff([
          [-112, 44, 0.34],
          [-150, -8, 0.34],
          [-150, -76, 0.34],
          [-112, -132, 0.34],
          [-52, -164, 0.34],
          [16, -168, 0.34],
          [84, -148, 0.34],
          [134, -100, 0.34],
          [150, -36, 0.34],
          [126, 30, 0.2],
          [90, 60, 0],
          [-86, 60, 0],
        ]),
      fr: (x) =>
        puff([
          [-95, 0, 0],
          [-104, -50, 0.1],
          [-74, -104, 0.1],
          [0, -122, 0.1],
          [74, -104, 0.1],
          [104, -50, 0.1],
          [95, 0, 0],
          [82, -28, -0.24],
          [46 + x, -62, -0.24],
          [0 + x, -68, -0.24],
          [-46 + x, -62, -0.24],
          [-82, -28, 0],
        ]),
    },
    bob: {
      bk: () =>
        blob([
          [-104, 70],
          [-124, 10],
          [-112, -70],
          [-50, -126],
          [50, -126],
          [112, -70],
          [124, 10],
          [106, 74],
          [60, 86],
          [-60, 86],
        ]),
      fr: (x) =>
        blob(
          [
            [-112, 62],
            [-122, 0],
            [-104, -76],
            [-44, -124],
            [40, -126],
            [104, -80],
            [122, 0],
            [112, 62],
            [90, 58],
            [86, 0],
            [70 + x * 0.6, -38],
            [14 + x, -46],
            [-46 + x, -42],
            [-82 + x * 0.2, -8],
            [-90, 56],
          ],
          0.9,
        ),
    },
    long: {
      bk: (x, w) =>
        blob([
          [-106, 60],
          [-126, 0],
          [-112, -72],
          [-50, -126],
          [50, -126],
          [112, -72],
          [126, 0],
          [120, 90],
          [134 + w, 176],
          [92 + w, 196],
          [30 + w, 178],
          [-34 + w, 192],
          [-104 + w, 184],
          [-130 + w, 158],
        ]),
      fr: (x) =>
        blob(
          [
            [-104, 66],
            [-119, 0],
            [-104, -76],
            [-44, -126],
            [44, -126],
            [104, -76],
            [119, 0],
            [106, 66],
            [94, 40],
            [86, -14],
            [48 + x, -68],
            [8 + x, -84],
            [-34 + x, -64],
            [-84, -10],
            [-93, 42],
          ],
          0.9,
        ),
    },
    bun: {
      bk: (x, w) =>
        puff([
          [-46 + w * 0.3, -112, 0.42],
          [-50 + w * 0.3, -152, 0.42],
          [-10 + w * 0.3, -184, 0.42],
          [36 + w * 0.3, -168, 0.42],
          [48 + w * 0.3, -128, 0.3],
          [20, -100, 0],
        ]),
      fr: (x) =>
        blob(
          [
            [-97, 14],
            [-107, -40],
            [-86, -96],
            [-36, -124],
            [36, -124],
            [86, -96],
            [107, -40],
            [97, 14],
            [86, -16],
            [60 + x * 0.6, -60],
            [6 + x, -74],
            [-50 + x * 0.8, -56],
            [-84, -14],
          ],
          0.95,
        ),
    },
    spiky: {
      fr: (x) =>
        blob(
          [
            [-97, 12],
            [-112, -28],
            [-126, -72],
            [-88, -86],
            [-84, -136],
            [-40, -116],
            [-14, -160],
            [22, -120],
            [66, -144],
            [76, -100],
            [122, -96],
            [106, -44],
            [97, 10],
            [86, -14],
            [66 + x * 0.6, -48],
            [44 + x, -36],
            [20 + x, -58],
            [-8 + x, -36],
            [-30 + x, -58],
            [-56 + x, -34],
            [-82, -16],
          ],
          0.5,
        ),
    },
    bald: { fr: () => null, side: 1 },
    balding: {
      side: 1,
      bk: () =>
        puff([
          [-88, 58, 0.4],
          [-112, 28, 0.42],
          [-112, -8, 0.42],
          [-84, -34, 0],
          [84, -34, 0.42],
          [112, -8, 0.42],
          [112, 28, 0.4],
          [88, 58, 0],
        ]),
    },
  });
  B.alias.hair = {
    ponytail: "bun",
    wavy: "curly",
    fringe: "swoop",
    straight: "long",
    shaved: "bald",
    no_hair: "bald",
    messy: "spiky",
    big: "afro",
  };
  B.alias.face = {
    terrified: "worried",
    frightened: "worried",
    nervous: "worried",
    anxious: "worried",
    crying: "sad",
    unhappy: "sad",
    heartbroken: "sad",
    furious: "angry",
    annoyed: "angry",
    joyful: "delighted",
    amazed: "surprised",
    astonished: "surprised",
    puzzled: "thinking",
    unsure: "thinking",
    dead: "asleep",
    bored: "calm",
    serious: "calm",
    suspicious: "sly",
    evil: "sly",
    laugh: "laughing",
    grin: "delighted",
    smile: "happy",
    smiling: "happy",
    scared: "worried",
    afraid: "worried",
    shocked: "surprised",
    curious: "thinking",
    confused: "thinking",
    excited: "delighted",
    neutral: "calm",
    sleepy: "asleep",
    sleeping: "asleep",
    guilty: "sly",
    mad: "angry",
    upset: "sad",
    proud: "happy",
  };
  B.alias.age = {
    child: "kid",
    young: "teen",
    girl: "kid",
    boy: "kid",
    elderly: "old",
    grandma: "old",
    grandpa: "old",
    man: "adult",
    woman: "adult",
    baby: "kid",
  };
  B.alias.build = {
    fat: "round",
    big: "broad",
    strong: "broad",
    slim: "thin",
    skinny: "thin",
    normal: "regular",
    average: "regular",
    medium: "regular",
    chubby: "round",
    small: "thin",
  };
  B.alias.skin = {
    fair: "light",
    pale: "light",
    white: "light",
    wheat: "tan",
    olive: "tan",
    medium: "brown",
    black: "dark",
  };
  B.alias.doing = {
    dance: "cheer",
    danse: "cheer",
    jump: "cheer",
    celebrate: "cheer",
    chase: "run",
    escape: "run",
    sleep: "sit",
    kneel: "sit",
    eat: "hold",
    drink: "hold",
    cry: "stand",
    speak: "talk",
    tell: "talk",
    shout: "talk",
    travel: "walk",
    wander: "walk",
    carry: "hold",
    show: "hold",
    tremble: "shiver",
    shivering: "shiver",
    cold: "shiver",
    freezing: "shiver",
    shaking: "shiver",
    ill: "shiver",
    sick: "shiver",
    waving: "wave",
    pointing: "point",
    walking: "walk",
    running: "run",
    standing: "stand",
    thinking: "think",
    cheering: "cheer",
    holding: "hold",
    giving: "give",
    paying: "give",
    taking: "take",
    sitting: "sit",
    shrugging: "shrug",
    looking_up: "look_up",
    looking: "look_up",
    listening: "stand",
    talking: "talk",
    explaining: "talk",
    reading: "read",
    idle: "stand",
    nothing: "stand",
    showing: "hold",
    jumping: "cheer",
    dancing: "cheer",
  };

  Object.assign(B.alias.doing, {
    sleep: "lie_down",
    sleeping: "lie_down",
    lie: "lie_down",
    lying: "lie_down",
    lying_down: "lie_down",
    lay: "lie_down",
    rest: "lie_down",
    dead: "lie_down",
    faint: "fall",
    trip: "fall",
    slip: "fall",
    tumble: "fall",
    collapse: "fall",
    falling: "fall",
    fall_down: "fall",
    crying: "cry",
    weep: "cry",
    weeping: "cry",
    sob: "cry",
    fighting: "fight",
    punch: "fight",
    box: "fight",
    wrestle: "fight",
    battle: "fight",
    argue: "fight",
    hugging: "hug",
    embrace: "hug",
    cuddle: "hug",
    swimming: "swim",
    dive: "swim",
    climbing: "climb",
    riding: "ride",
    cycle: "ride",
    cycling: "ride",
    bike: "ride",
    gallop: "ride",
  });

  // ---- what they're doing. Hands are where the hands go, from the shoulders' midpoint. f = feet [x, lift].
  // face: where a hand touches the face, from the middle of the head, so it fits every age. touch = how much it does, 0 to 1.
  // duck: how far the head sinks between the shoulders. stretch: how much longer the arms may get, like in a cartoon.
  // loose: the elbow follows the hand smoothly between hanging and raised.
  const s = Math.sin;
  const D = (S.doing = {
    stand: (t) => ({ L: [-71, 116 + s(t * 2)], R: [71, 116 + s(t * 2)] }),
    // walk and run are drawn from the side, see stride() below
    walk: () => ({ L: [-60, 108], R: [60, 108], gait: "walk" }),
    run: () => ({ L: [-60, 90], R: [60, 90], gait: "run" }),
    // eR keeps both elbows low. Without it an elbow can jump from one side to the other
    // the elbow stays put and only the forearm swings: three easy waves, a rest, then again
    // the arm goes up once, then the elbow stays put. Only the forearm swings, and the hand follows a bit later
    wave: (t) => {
      const c = t % 3.4,
        calm = B.sm(pr(c, 2, 2.5)) * (1 - B.sm(pr(c, 2.9, 3.4))),
        k = 1 - 0.6 * calm, // sometimes smaller, but it never stops
        q = t * 8.4;
      return {
        L: [-71, 116],
        R: [150, -30],
        raise: B.sm(pr(t, 0.3, 0.8)),
        swing: 0.55 + 0.2 * k * s(q),
        wR: 0.36 * k * s(q - 0.8),
        tilt: 0.03 + 0.012 * k * s(q - 1.2),
        open: 1,
        late: 1,
      };
    },
    point: (t) => ({ L: [-71, 116], R: [156 + 4 * s(t * 3), 2 + 3 * s(t * 3)], point: 1, late: 1 }),
    // elbowAt: where the right elbow is, from the shoulder
    think: (t) => ({
      L: [44, 92],
      R: [30, -6 + 2 * s(t * 2)],
      face: { R: [30, 107 + 2 * s(t * 2)] },
      touch: 1,
      elbowAt: [26, 72],
      eR: 1,
      front: 1,
      tilt: 0.07,
    }),
    cheer: (t) => ({
      L: [-134 + 9 * s(t * 9), -112 + 5 * s(t * 9 + 1)],
      R: [134 - 9 * s(t * 9 + 0.7), -112 + 5 * s(t * 9 + 1.7)],
      stretch: 0.42,
      up: 10,
      bob: Math.abs(s(t * 5)) * 26,
      open: 1,
      late: 1,
      f: [
        [-32, 0],
        [32, 0],
      ],
    }),
    hold: (t) => ({
      L: [2, 66 + 2 * s(t * 2)],
      R: [70, 62 + 2 * s(t * 2)],
      front: 1,
      grip: [38, 50 + 2 * s(t * 2)],
    }),
    give: (t) => ({
      L: [-70, 100],
      R: [136 + 5 * s(t * 2.4), 26],
      grip: [112 + 5 * s(t * 2.4), 22],
      one: 1,
      lean: 0.05,
    }),
    take: (t) => ({
      L: [96, 52],
      R: [132, 34 + 3 * s(t * 2.6)],
      open: 1,
      lean: 0.07,
      front: 1,
      grip: [132, 14],
    }),
    // up, hold it, down, rest. Not a loop of flapping
    shrug: (t) => {
      const c = t % 3.6,
        k = B.sm(pr(c, 0.15, 0.5)) * (1 - B.sm(pr(c, 1.7, 2.15)));
      return {
        L: [-71 - 41 * k, 116 - 72 * k],
        R: [71 + 41 * k, 116 - 72 * k],
        open: k > 0.45,
        up: 11 * k,
        tilt: 0.07 * k,
        loose: 1,
      };
    },
    look_up: (t) => ({ L: [-71, 116], R: [71, 116], nod: -0.6 }),
    // one hand makes a point, holds it, drops, then the other. They rest in between, the way people really talk
    talk: (t) => {
      const c = (t + 0.1) % 5.2,
        r = B.sm(pr(c, 0.1, 0.42)) * (1 - B.sm(pr(c, 2.05, 2.5))),
        l = B.sm(pr(c, 2.75, 3.1)) * (1 - B.sm(pr(c, 4.2, 4.65))),
        beat = B.sm(pr(c, 1.05, 1.22)) * (1 - B.sm(pr(c, 1.3, 1.55)));
      return {
        L: [-71 - 17 * l, 116 - 70 * l],
        R: [71 + 25 * r, 116 - 76 * r + 14 * beat * r],
        open: r > 0.45 || l > 0.45,
        talk: 1,
        tilt: 0.02 * (r - l),
        loose: 1,
      };
    },
    read: (t) => ({ L: [-22, 56], R: [82, 56], front: 1, grip: [30, 58], nod: 0.45, read: 1 }),
    shiver: (t) => {
      const j = s(t * 41) * 2.6,
        q = s(t * 37 + 1) * 2.2;
      return {
        L: [46 + j, 52 + q],
        R: [-34 + j, 74 - q],
        front: 1,
        lean: 0.014 * s(t * 43),
        up: 7 + q,
        bob: q * 0.6,
      };
    },
    sit: (t) => ({ L: [22, 92 + s(t * 2)], R: [92, 88 + s(t * 2)], sit: 1, front: 1 }),
    // both fists rub the eyes. Then the hands come down for a moment, we see the wet face, and up they go again
    cry: (t) => {
      const c = t % 4.6,
        down = B.sm(pr(c, 2.7, 3.15)) * (1 - B.sm(pr(c, 3.9, 4.4))),
        sob = Math.pow(Math.max(0, s(t * 4.2)), 3), // a short jerk, then a rest
        q = t * 8.5,
        rub = 1 - down;
      return {
        L: [-30, 58 - 3 * sob],
        R: [34, 54 - 3 * sob],
        face: {
          L: [-42 + 6 * s(q), 32 + 5 * Math.cos(q)],
          R: [46 - 6 * s(q + 0.5), 32 + 5 * Math.cos(q + 0.5)],
        },
        touch: rub,
        duck: 13 + 5 * sob,
        late: 1,
        cry: 1,
        nod: 0.35,
        up: 12 + 9 * sob,
        bob: -3 * sob,
        tilt: 0.035 * s(t * 1.7),
        lean: 0.02,
      };
    },
    // fight and hug take two. On their own they shadow-box, or hold themselves. See B.pairUp
    fight: (t) => {
      const a = B.sm(pr(t % 1.5, 0.1, 0.24)) - B.sm(pr(t % 1.5, 0.3, 0.55)),
        b = B.sm(pr(t % 1.5, 0.78, 0.94)) - B.sm(pr(t % 1.5, 1.02, 1.3));
      return {
        L: [32 + 96 * a, 20 - 26 * a],
        R: [66 + 72 * b, 10 - 12 * b],
        front: 1,
        f: [
          [-46, 0],
          [44, 0],
        ],
        lean: 0.06 + 0.05 * (a + b),
        bob: Math.abs(s(t * 6.3)) * 7,
      };
    },
    hug: (t) => ({
      L: [50, 58 + s(t * 2) * 2],
      R: [-38, 74 + s(t * 2) * 2],
      front: 1,
      tilt: 0.06 * s(t * 1.4),
    }),
    // these are drawn from the side, with the whole body free to turn. See RIG
    fall: () => ({ L: [-60, 108], R: [60, 108], rig: 1 }),
    lie_down: () => ({ L: [-60, 108], R: [60, 108], rig: 1 }),
    swim: () => ({ L: [-60, 108], R: [60, 108], rig: 1 }),
    climb: () => ({ L: [-60, 108], R: [60, 108], rig: 1 }),
    ride: () => ({ L: [-60, 108], R: [60, 108], rig: 1 }),
  });

  S.defaults = {
    age: "adult",
    build: "regular",
    skin: "tan",
    hair: "short",
    hairColour: "black",
    face: "happy",
    doing: "stand",
    top: "teal",
    bottom: "navy",
    extra: null,
  };
  S.extra = { glasses: 1, moustache: 1, beard: 1 };
  // what they've got on. One for the body and one for the head. A jumper is what everybody wears unless the list says
  S.wears = {
    jumper: "body",
    dress: "body",
    coat: "body",
    suit: "body",
    uniform: "body",
    hoodie: "body",
    hat: "head",
    cap: "head",
    crown: "head",
  };
  B.alias.wears = {
    sweater: "jumper",
    shirt: "jumper",
    tshirt: "jumper",
    t_shirt: "jumper",
    top: "jumper",
    gown: "dress",
    frock: "dress",
    skirt: "dress",
    saree: "dress",
    sari: "dress",
    jacket: "coat",
    raincoat: "coat",
    cloak: "coat",
    cape: "coat",
    robe: "coat",
    lab_coat: "coat",
    overcoat: "coat",
    tuxedo: "suit",
    tux: "suit",
    tie: "suit",
    blazer: "suit",
    police: "uniform",
    soldier: "uniform",
    guard: "uniform",
    nurse: "uniform",
    school_uniform: "uniform",
    sweatshirt: "hoodie",
    hoody: "hoodie",
    top_hat: "hat",
    cowboy_hat: "hat",
    sun_hat: "hat",
    fedora: "hat",
    helmet: "cap",
    baseball_cap: "cap",
    beanie: "cap",
    tiara: "crown",
  };
  B.alias.height = {
    very_tall: "tall",
    giant: "tall",
    huge: "tall",
    long: "tall",
    small: "short",
    tiny: "short",
    little: "short",
    very_short: "short",
    normal: "regular",
    average: "regular",
    medium: "regular",
  };
  // fill gaps in a person's description. Same description always gives the same person.
  B.person = (d, i = 0) => {
    d = d && typeof d === "object" ? d : {};
    const T = S,
      pk = (k, tb, df) => B.pick(tb, d[k] === "???" ? null : d[k], df, k); // a face can be ???
    const age = pk("age", T.age, "adult"),
      sd = i * 7 + (String(d.who || "").length % 5);
    const hairDef = ["short", "long", "curly", "bob", "swoop", "bun"][sd % 6];
    const hc = d.hairColour || d.hairColor || d.hair_colour,
      sk = Object.keys(T.skin),
      tp = ["teal", "orange", "pink", "yellow", "purple", "green"];
    const ex = []
      .concat(d.extra || [])
      .map((e) => B.pick(T.extra, e, null, "extra"))
      .filter(Boolean);
    // clothes: "wears": "suit", or ["suit", "hat"]
    const on = { body: "jumper", head: null };
    for (const w of [].concat(d.wears || [], d.hat ? (d.hat === true ? "hat" : d.hat) : [])) {
      const k = B.pick(T.wears, w, null, "wears");
      if (k) on[T.wears[k]] = k;
    }
    const tp0 = { suit: ["navy", "plum", "brown"][sd % 3], uniform: "blue" }[on.body],
      own = d.top || d.colour || d.color;
    return Object.assign(
      {
        height: pk("height", T.height, "regular"),
        body: on.body,
        hat: on.head,
        wears: [on.body, on.head].filter((k) => k && k !== "jumper"),
      },
      {
        who: d.who || "someone",
        age,
        build: pk("build", T.build, "regular"),
        skin: pk("skin", T.skin, sk[(1 + sd) % 4]),
        hair: pk("hair", T.hair, hairDef),
        hairColour: B.pick(T.hairColour, hc, age === "old" ? "grey" : "black", "hairColour"),
        face: pk("face", T.face, "calm"),
        doing: pk("doing", T.doing, "stand"),
        top: B.pick(T.colour, own, tp0 || tp[sd % 6], "colour"),
        bottom: B.pick(
          T.colour,
          d.bottom,
          on.body === "suit" ? B.pick(T.colour, own, tp0, "colour") : "navy",
          "colour",
        ),
        extra: ex,
        holds: d.holds || null,
        unknown: !!d.unknown || d.face === "???",
      },
    );
  };

  for (const [k, c] of [
    ["skin", "#33206B"],
    ["hairColour", "#2A1458"],
    ["colour", "#2A1458"],
  ])
    Object.defineProperty(S[k], "shadow", { value: c, enumerable: false }); // not on the menu
  B.hide = (p) =>
    Object.assign(p, {
      unknown: true,
      skin: "shadow",
      hairColour: "shadow",
      top: "shadow",
      bottom: "shadow",
      hair: "bald",
      extra: [],
      build: "regular",
      height: "regular",
      body: "jumper",
      hat: null,
      wears: [],
      age: p.age === "kid" ? "kid" : "adult",
    });

  function mouth(k, x, y, t, c, talk) {
    const g = B.g,
      dk = "#4A1638";
    if (talk) {
      const o = 0.25 + 0.75 * Math.abs(s(t * 9) * s(t * 5.3 + 1));
      const p = ell(x, y + 3, 17 - 4 * o, 4 + 13 * o);
      fill(p, dk);
      inside(p, () => fill(ell(x, y + 6 + 13 * o, 12, 8), "#FF6F7E"));
      return;
    }
    if (k === "smile") curve([x - 24, y - 3], [x, y + 21], [x + 24, y - 4], 7, dk);
    else if (k === "soft") curve([x - 15, y + 2], [x, y + 11], [x + 15, y + 1], 7, dk);
    else if (k === "open" || k === "big") {
      const w = k === "big" ? 33 : 27,
        h = k === "big" ? 34 : 25,
        p = new Path2D();
      p.moveTo(x - w, y - 6);
      p.quadraticCurveTo(x, y + 1, x + w, y - 6);
      p.bezierCurveTo(x + w * 0.95, y + h, x - w * 0.95, y + h, x - w, y - 6);
      p.closePath();
      fill(p, dk);
      inside(p, () => {
        fill(ell(x, y + h * 0.72, w * 0.62, h * 0.42), "#FF6F7E");
        fill(B.rrect(x - w * 0.72, y - 9, w * 1.44, 10, 4), "#FFF8EC");
      });
    } else if (k === "o") {
      fill(ell(x, y + 5, 12, 15), dk);
      fill(ell(x, y + 13, 8, 5), "#FF6F7E");
    } else if (k === "frown") curve([x - 18, y + 12], [x, y - 5], [x + 18, y + 12], 7, dk);
    else if (k === "wobble") {
      const p = new Path2D();
      p.moveTo(x - 21, y + 7);
      p.quadraticCurveTo(x - 12, y - 5, x - 2, y + 4);
      p.quadraticCurveTo(x + 8, y + 12, x + 20, y + 3);
      B.stroke(p, 7, dk);
    } else if (k === "grit") {
      const p = B.rrect(x - 23, y - 5, 46, 18, 9);
      fill(p, "#FFF8EC");
      B.stroke(p, 6, dk);
    } else if (k === "side") curve([x + 2, y + 6], [x + 14, y + 8], [x + 25, y - 1], 7, dk);
    else if (k === "smirk") {
      curve([x - 18, y + 6], [x + 6, y + 12], [x + 24, y - 6], 7, dk);
    }
  }

  const skinTones = (c) => {
    const T = B.tones(c);
    return {
      b: T.b,
      s: mix(T.b, "#A3215E", 0.36),
      r: mix(T.b, B.light.rim, 0.8),
      l: mix(T.b, "#FFE3B0", 0.32),
    };
  };
  // ---- the head. (0,0) is its middle, about 100 tall each way. lx,ly = where they're looking, -1..1.
  function head(p, t, lx, ly, sd, talk, pass) {
    if (B.seen && pass !== "back") {
      const up = p.hat ? 212 : ["afro", "bun", "spiky", "curly"].includes(p.hair) ? 160 : 118,
        sd = p.hat === "hat" ? 168 : p.hair === "afro" ? 158 : 122;
      B.mark(-sd, -up, sd, 106);
    }
    const skin = S.skin[p.skin],
      F = S.face[p.face],
      hair = H[p.hair],
      hc = S.hairColour[p.hairColour];
    const T = skinTones(skin),
      hT = B.tones(hc),
      x = lx * 24,
      y = ly * 11 + (F.up ? -4 : 0),
      w = s(t * 1.7 + sd) * 4,
      kid = p.age === "kid";
    const hairTop = {
      b: hT.b,
      s: mix(hT.b, "#1A0B3E", 0.42),
      r: mix(
        hT.b,
        B.light.hair || B.light.rim,
        p.hairColour === "white" || p.hairColour === "grey" ? 0.85 : 0.8,
      ),
      l: mix(
        hT.b,
        {
          black: "#A66BEA",
          brown: "#E25FB2",
          ginger: "#FFB05C",
          blonde: "#FFEBA6",
          grey: "#EAE0FF",
          white: "#FFFFFF",
          teal: "#6FEBDD",
          pink: "#FFA3CB",
          shadow: "#4B35A0",
        }[p.hairColour],
        p.hairColour === "black" ? 0.28 : 0.32,
      ),
    };
    const cut = p.hat && p.hat !== "crown";
    if (pass === "back" && p.body === "hoodie") hood(p, x);
    if (pass === "back") {
      if (cut) {
        B.g.save();
        B.g.clip(B.rrect(-400, -78, 800, 900, 0));
      }
      if (hair.bk)
        form(
          hair.bk(x * 0.3, w),
          hair.even
            ? { b: hairTop.b, s: hairTop.s, r: hairTop.r }
            : { b: mix(hairTop.s, hT.b, 0.35), s: hairTop.s, r: hairTop.r },
          { s: hair.even ? 26 : 12, r: 7 },
        );
      if (cut) B.g.restore();
      return;
    }
    // ears: the far one tucks behind, the near one sits on the side of the head
    const near = lx >= 0 ? -1 : 1,
      ear = (d) => {
        const ex = d * 92 - lx * 11,
          ey = 14 - ly * 7;
        form(ell(ex, ey, 20, 26, d * -0.12), T, { s: 7, r: 4 });
        fill(ell(ex + d * 2, ey + 2, 9, 14, d * -0.12), mix(T.b, "#D0305A", 0.3));
      };
    ear(-near);
    if (Math.abs(lx) < 0.25) ear(near);
    const face = blob(
      [
        [-91, -22],
        [-74, -82],
        [0, -106],
        [74, -82],
        [91, -22],
        [87, 34],
        [58, 80],
        [0, 97],
        [-58, 80],
        [-87, 34],
      ],
      0.98,
    );
    form(face, { b: T.b, s: T.s, r: T.l }, { s: 26, r: 3.5 });
    inside(face, () => {
      // soft bright patch on the lit side, as in a painted face
      B.alpha(0.5, () => {
        const L = B.lightHere();
        fill(ell(L[0] * 46, L[1] * 26 + 6, 62, 74, -0.2), T.l);
      });
      if (!p.unknown)
        fill(ell(-60 + x * 0.8, 47 + y * 0.6, 20, 12.5, -0.06), mix(T.b, "#FF3F62", 0.52));
      if (!p.unknown)
        fill(ell(60 + x * 0.8, 47 + y * 0.6, 20, 12.5, 0.06), mix(T.b, "#FF3F62", 0.52));
      if (p.age === "old") {
        B.alpha(0.75, () => {
          for (const d of [-1, 1])
            curve(
              [d * 24 + x * 0.9, 50 + y],
              [d * 38 + x * 0.9, 56 + y],
              [d * 42 + x * 0.8, 70 + y],
              4,
              mix(T.b, "#7A1F4C", 0.38),
            );
          for (const d of [-1, 1])
            curve(
              [d * 24 + x, 34 + y],
              [d * 38 + x, 39 + y],
              [d * 54 + x, 32 + y],
              4,
              mix(T.b, "#7A1F4C", 0.3),
            );
        });
      }
      // shadow the hair throws on the forehead
      if (hair.fr) {
        const f = hair.fr(x * 0.55);
        if (f) B.alpha(0.4, () => at(0, 13, () => fill(f, mix(T.b, "#7A1F4C", 0.55))));
      }
    });
    if (Math.abs(lx) >= 0.25) ear(near);
    if (p.unknown) {
      B.qmark(0, 25, 0.92, t, 0);
    } else {
      // eyes
      const blinkT = (t * 0.9 + sd * 1.37) % 3.4,
        bl = !B.noBlink && blinkT < 0.13 ? Math.sin((blinkT / 0.13) * Math.PI) : 0;
      const ey = 9 + y; // far eye gets a touch narrower
      for (const d of [-1, 1]) {
        const far = d === Math.sign(lx) ? Math.abs(lx) : 0,
          ex = d * 39 + x * (1 - far * 0.22),
          rx = (kid ? 29 : 27) * (1 - far * 0.16),
          ry = kid ? 32 : 30;
        if (F.squeeze) {
          B.arc(ex, ey + 9, 19, Math.PI * 1.1, Math.PI * 1.9, 9, "#2A1247");
        } else if (F.lt >= 1 || p.eyesShut) {
          B.arc(ex, ey - 6, 19, Math.PI * 0.12, Math.PI * 0.88, 7, "#4A1638");
        } else {
          const lid = F.lt,
            sl = F.sl || 0,
            N = 26,
            tops = [],
            bots = [],
            cut = [];
          // the lids shape the eye itself, so skin shows around it. sl tilts them: + is cross, - is sad
          for (let i = 0; i <= N; i++) {
            const u = -Math.cos((i / N) * Math.PI),
              h = ry * Math.sqrt(1 - u * u),
              lt =
                lid > 0
                  ? ey - ry + ry * 2 * lid - u * d * sl * ry * 0.34 - (1 - u * u) * ry * 0.1
                  : -1e4,
              lb = F.lb > 0 ? ey + ry - ry * 2 * F.lb - (1 - u * u) * ry * 0.1 : 1e4,
              tp = Math.max(ey - h, lt),
              bt = Math.min(ey + h, lb);
            if (bt < tp) continue;
            tops.push([ex + u * rx, tp]);
            bots.unshift([ex + u * rx, bt]);
            if (lt > ey - h) cut.push([ex + u * rx, tp]);
          }
          const e = B.poly(tops.concat(bots));
          if (bl > 0.4) {
            B.arc(ex, ey - 6, 19, Math.PI * 0.12, Math.PI * 0.88, 7, "#4A1638");
          } else {
            fill(e, "#FFF9EE");
            inside(e, () => {
              fill(ell(ex, ey - ry * 1.25, rx * 1.3, ry * 0.62), "#E9D6EE");
              const px = ex + cl(lx * 1.25, -1, 1) * (rx - 15),
                py = ey + cl(ly * 1.3 + (F.up ? -0.35 : 0), -1, 1) * (ry - 17),
                pr = p.face === "surprised" ? 12 : kid ? 17.5 : 16;
              fill(circ(px, py, pr), "#2A1247");
              fill(circ(px, py + pr * 0.34, pr * 0.56), "#5B2A86");
              fill(circ(px + pr * 0.36, py - pr * 0.4, pr * 0.34), "#FFFFFF");
              fill(circ(px - pr * 0.38, py + pr * 0.42, pr * 0.16), "#FFFFFF");
            });
            if (cut.length > 2) line(cut, 7, "#4A1638");
          }
        }
        // thick eyebrow: a fat tapered stroke
        const by = ey - 45 - (p.face === "surprised" ? 4 : 0) + s(t * 0.8 + sd) * 1,
          bi = [ex - d * 21, by - F.bi + 3],
          bo = [ex + d * 25, by - F.bo + 6],
          bc = [ex + d * 3, by - F.ar - (F.bi + F.bo) / 2 - 3];
        fill(
          limb(bi, bc, bo, 7.6, 4.4),
          p.hairColour === "white" || p.hairColour === "grey"
            ? mix(hT.b, "#5B3A8C", 0.5)
            : mix(hT.b, "#2A1247", 0.3),
        );
      }
      // nose, mouth
      const nx = x * 1.42,
        ny = 33 + y * 1.3;
      fill(ell(nx, ny, 11, 8), mix(T.b, "#E8374F", 0.42));
      fill(ell(nx + B.light.x * 3, ny - 3, 4, 2.4), mix(T.b, "#FFFFFF", 0.45));
      if (p.extra.includes("beard")) {
        const q = blob(
          [
            [-88, 16],
            [-76, 30],
            [-46 + x * 0.5, 44],
            [x, 40],
            [46 + x * 0.5, 44],
            [76, 30],
            [88, 16],
            [86, 62],
            [56, 104],
            [0, 122],
            [-56, 104],
            [-86, 62],
          ],
          0.9,
        );
        form(q, hairTop, { s: 14, r: 5 });
        fill(ell(x * 1.1, 72 + y, 32, 17), T.b);
      }
      mouth(
        F.m,
        x * 1.15,
        60 + y * 1.1 + (p.extra.includes("moustache") || p.extra.includes("beard") ? 11 : 0),
        t,
        0,
        talk && F.lt < 1,
      );
      if (p.extra.includes("moustache") || p.extra.includes("beard")) {
        const m = x * 1.3,
          my = 42 + y * 1.2;
        form(
          blob(
            [
              [m, my - 4],
              [m + 20, my - 10],
              [m + 44, my + 4],
              [m + 56, my - 6],
              [m + 46, my + 16],
              [m + 20, my + 14],
              [m, my + 6],
              [m - 20, my + 14],
              [m - 46, my + 16],
              [m - 56, my - 6],
              [m - 44, my + 4],
              [m - 20, my - 10],
            ],
            0.9,
          ),
          hairTop,
          { s: 4, r: 3 },
        );
      }
      if (p.extra.includes("glasses")) {
        for (const d of [-1, 1]) {
          const far = d === Math.sign(lx) ? Math.abs(lx) : 0,
            ex = d * 40 + x * (1 - far * 0.22);
          B.alpha(0.16, () => fill(circ(ex, ey, 37), "#FFFFFF"));
          B.stroke(circ(ex, ey, 37), 6, "#3A1F6B");
        }
        curve([-6 + x, ey - 4], [x, ey - 11], [6 + x, ey - 4], 6, "#3A1F6B");
      }
    }
    // hair on top: one chunky piece, three flat tones. Under a hat only what sticks out shows
    if (cut) {
      B.g.save();
      B.g.clip(B.rrect(-400, -84, 800, 900, 0));
    }
    if (hair.fr) {
      const f = hair.fr(x * 0.55);
      if (f) {
        form(f, { b: hairTop.b, s: hairTop.s, r: hairTop.r }, { s: 0, r: 0 });
        inside(f, () => {
          const L = B.lightHere(),
            sg = L[0] > 0 ? 1 : -1;
          // big lighter mass on top
          if (!hair.even)
            fill(
              puff(
                [
                  [-112 * sg, -44, 0.1 * sg],
                  [-84 * sg, -120, 0.2 * sg],
                  [0, -190, 0.1 * sg],
                  [130 * sg, -170, 0],
                  [128 * sg, -58, 0.16 * sg],
                  [62 * sg, -76, 0.22 * sg],
                  [8 * sg, -72, 0.22 * sg],
                  [-52 * sg, -60, 0.16 * sg],
                ],
                0.2,
              ),
              hairTop.l,
            );
        });
        // lit edge
        if (!hair.even) {
          B.g.save();
          B.g.clip(f);
          const L = B.lightHere();
          const m = new Path2D(),
            nf = new Path2D();
          nf.rect(-400, -400, 800, 800);
          nf.addPath(face);
          B.g.clip(nf, "evenodd");
          const nb = new Path2D();
          nb.rect(-400, -400, 800, 800);
          nb.rect(-101, -34, 202, 300);
          B.g.clip(nb, "evenodd");
          m.rect(-400, -400, 800, 800);
          const q = new Path2D();
          q.addPath(f, { a: 1, b: 0, c: 0, d: 1, e: -L[0] * 9, f: -L[1] * 9 });
          m.addPath(q);
          fill2(m, hairTop.r);
          B.g.restore();
        }
        // two carved strands
        B.alpha(0.55, () => {
          curve([-70 + x * 0.3, -62], [-46 + x * 0.3, -92], [-4 + x * 0.3, -98], 6, hairTop.s);
          curve([26 + x * 0.3, -66], [46 + x * 0.3, -86], [70 + x * 0.3, -84], 6, hairTop.s);
        });
      }
    }
    if (cut) B.g.restore();
    if (p.hat) HATS[p.hat](p, x, t);
  }
  const fill2 = (p, c) => {
    B.g.fillStyle = c;
    B.g.fill(p, "evenodd");
  };

  // ---- hands. Every hand is ONE shape with one shadow. Fingers with their own edges get messy when they are small
  const one = (...parts) => {
    const p = new Path2D();
    parts.forEach((q) => p.addPath(q));
    return p;
  };
  const SOFT = { s: 6, r: 2 };
  // a child's hands are a bit big for the arms, or nobody would see them
  const handSize = (ak, li) => lerp(ak, 1, 0.45) * (li * 0.5 + 0.5);
  // a hand that hangs or swings
  const looseHand = () =>
    one(limb([-2, 0], [10, 3], [20, 2], 14, 14), limb([4, -8], [13, -17], [21, -13], 7.5, 6.5));
  // the part of a holding hand that is behind the thing. inw = which way the thing is from the palm
  const palm = (x, y, inw, T, sz) =>
    at(x, y, () => form(one(ell(-7, 0, 19, 21), ell(6, 0, 16, 18)), T, SOFT), sz * inw, sz);
  // the part in front of it: a short thumb on flat things, fingers around everything else
  const grip = (x, y, inw, T, sz, flat) =>
    at(
      x,
      y,
      () => {
        if (flat) return form(limb([-10, -5], [2, -12], [14, -11], 9.5, 8.5), T, { s: 4, r: 2 });
        form(
          one(
            limb([-9, -12], [2, -14], [13, -12], 8, 7.5),
            limb([-9, 0], [4, -1], [17, 0], 8, 7.5),
            limb([-9, 12], [2, 13], [12, 12], 8, 7),
          ),
          T,
          { s: 4, r: 2 },
        );
      },
      sz * inw,
      sz,
    );
  // where the left and right edge of a thing are, at the height of the hands, at size 100
  const edges = new Map();
  const edgesOf = (n) => {
    const key = [n.what, n.state, n.colour, !!n.face].join();
    if (edges.has(key)) return edges.get(key);
    const usual = [-B.gripWidth(n), B.gripWidth(n)];
    if (typeof document === "undefined") return usual;
    const c = document.createElement("canvas"),
      screen = B.g;
    c.width = c.height = 400;
    let found = usual;
    B.g = c.getContext("2d", { willReadFrequently: true });
    B.g.translate(200, 200);
    try {
      B.drawThing(n, 0, 0, 100, 0, { stiff: 1 });
      const low = n.face ? B.gripHeight(n) * 0.5 : 0, // under the face
        row = B.g.getImageData(0, 203 + low, 400, 12).data,
        xs = [];
      for (let i = 3; i < row.length; i += 4) if (row[i] > 200) xs.push(((i - 3) / 4) % 400);
      if (xs.length) found = [Math.min(...xs) - 200, Math.max(...xs) - 200];
    } catch {
      // a picture that is not ready yet: use the usual width
    }
    B.g = screen;
    edges.set(key, found);
    return found;
  };
  function hand(x, y, a, T, sz, o, d = 1) {
    const finger = (v, l, w = 8) =>
      limb(
        [8, 13 * s(v)],
        [24 * Math.cos(v), 26 * s(v)],
        [l * Math.cos(v), l * s(v)],
        w + 0.5,
        w - 0.5,
      );
    at(
      x,
      y,
      () => {
        if (o.open)
          form(
            one(
              limb([-6, 0], [2, 0], [10, 0], 14, 19),
              finger(-0.5, 41),
              finger(-0.04, 45),
              finger(0.42, 41),
              limb([4, 10], [8, 24], [20, 32], 8.5, 7),
            ),
            T,
            SOFT,
          );
        else if (o.point) {
          form(
            one(
              limb([-6, 0], [4, 0], [13, 2], 14, 17),
              limb([8, -8], [28, -9], [47, -8], 8.5, 7.5),
            ),
            T,
            SOFT,
          );
          form(limb([4, 6], [12, 3], [21, 3], 7.5, 7), T, { s: 4, r: 2 });
        } else {
          form(limb([-6, 0], [6, 0], [16, 0], 14, 16), T, SOFT);
          form(limb([2, 7], [10, 12], [20, 10], 7.5, 7), T, { s: 3, r: 0 });
        }
      },
      sz,
      sz * -d,
      a,
    );
  }

  // ---- walking and running. T = seconds for two steps, on = how much of that a foot is on the ground, A = half a step, up = how high it lifts
  const GAIT = {
    walk: { T: 1.06, on: 0.6, A: 47, up: 17, bob: 5, lean: 0.05, arm: 0.4, bend: 0.1 },
    run: { T: 0.62, on: 0.36, A: 60, up: 44, bob: 15, lean: 0.17, arm: 0.68, bend: 1.3 },
  };
  const gaitOf = (p) => {
    const g = Object.assign({}, GAIT[p.doing] || GAIT.walk);
    if (p.age === "old") {
      g.A *= 0.6;
      g.up *= 0.5;
      g.T *= 1.22;
      g.arm *= 0.5;
      g.bob *= 0.6;
      g.lean += 0.05;
    }
    if (p.age === "kid") {
      g.T *= 0.84;
      g.bob *= 1.7;
      g.up *= 1.3;
      g.arm *= 1.25;
    }
    if (p.face === "sad") {
      g.T *= 1.2;
      g.arm *= 0.45;
      g.lean += 0.05;
      g.up *= 0.7;
    }
    if (p.build === "round") {
      g.bob *= 1.2;
      g.A *= 0.9;
    }
    return g;
  };
  // how fast the ground has to go past so the feet don't slide, at size 1
  B.pace = (p) => {
    if (p.doing === "ride")
      return p.mount ? B.beastPace({ kind: p.mount.kind, doing: B.mountGait(p.mount) }) : 520;
    if (p.doing === "swim") return 210;
    const g = gaitOf(p);
    return (2 * g.A * B.frame(p).body) / (g.on * g.T);
  };
  // one foot at a moment: x, lift, and how it's tilted. Heel lands first, then flat, then it peels off the toe
  const step = (g, u) => {
    u = ((u % 1) + 1) % 1;
    if (u < g.on) {
      const q = u / g.on;
      return {
        x: g.A * (1 - 2 * q),
        y: 0,
        r: q < 0.16 ? -0.34 * (1 - q / 0.16) : q > 0.62 ? 0.75 * B.sm((q - 0.62) / 0.38) : 0,
      };
    }
    const q = (u - g.on) / (1 - g.on),
      e = B.sm(q);
    return {
      x: lerp(-g.A, g.A, e),
      y: g.up * Math.sin(Math.PI * Math.pow(q, 0.8)),
      r: lerp(0.75, -0.34, Math.min(1, q * 1.15)),
    };
  };
  // a leg or an arm with a real joint in it: where the middle bends to, given both ends and two bones. side = which way it bends
  const joint = (a, b, l1, l2, side) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      d = Math.min(l1 + l2 - 0.5, Math.hypot(dx, dy) || 1),
      q = (l1 * l1 - l2 * l2 + d * d) / (2 * d),
      h = Math.sqrt(Math.max(0, l1 * l1 - q * q)),
      ux = dx / d,
      uy = dy / d;
    return [a[0] + ux * q + uy * h * side, a[1] + uy * q - ux * h * side];
  };
  const through = (a, m, b, k = 0.82) => [
    lerp((a[0] + b[0]) / 2, 2 * m[0] - (a[0] + b[0]) / 2, k),
    lerp((a[1] + b[1]) / 2, 2 * m[1] - (a[1] + b[1]) / 2, k),
  ];
  Object.assign(B, { joint, through }); // the animals' legs bend the same way

  // halfway between two poses, so arms swing instead of jumping
  const blend = (a, b, k) => {
    const o = Object.assign({}, k < 0.5 ? a : b),
      v = (x, y) => (x || 0) + ((y || 0) - (x || 0)) * k,
      w = (x, y) => [v(x[0], y[0]), v(x[1], y[1])];
    o.L = w(a.L, b.L);
    o.R = w(a.R, b.R);
    for (const q of ["bob", "lean", "tilt", "nod", "up", "duck", "touch", "stretch"])
      o[q] = v(a[q], b[q]);
    o.face = Object.assign({}, a.face, b.face);
    // the arms go in front of the body early, or the hands disappear behind it on the way up
    if (b.cry ? k > 0.12 : a.cry && k < 0.88) o.cry = o.late = 1;
    const s0 = [
        [-27, 0],
        [27, 0],
      ],
      fa = a.f || s0,
      fb = b.f || s0;
    if (a.f || b.f) o.f = [w(fa[0], fb[0]), w(fa[1], fb[1])];
    if (a.grip && b.grip) o.grip = w(a.grip, b.grip);
    return o;
  };
  // a little timetable of poses: [[0,'stand'],[1.2,'take']] at time t gives the pose now, the one before, and how far between
  B.poseAt = (list, t, d = 0.28) => {
    let i = 0;
    while (i < list.length - 1 && t >= list[i + 1][0]) i++;
    return {
      doing: list[i][1],
      from: i ? list[i - 1][1] : null,
      k: i ? cl((t - list[i][0]) / d) : 1,
    };
  };
  // ================= clothes. Same light, same three tones, drawn over the same body =================
  const cuff = (p, T) =>
    ({
      suit: { b: "#FFF6EA", s: "#D9C9E8", r: "#FFFFFF" },
      uniform: { b: mix(T.b, "#FFD257", 0.72), s: T.s, r: T.r },
    })[p.body] || { b: mix(T.b, "#FFFFFF", 0.22), s: T.b, r: T.r };
  // cloth that hangs from the waist over both legs, wherever they are. to = how far down: 0 the middle of the thigh, 1 the shin
  const skirt = (T, { hip, wa, hipY, k, li, lg, t, side }, to, flare, open, plain) => {
    if (!lg || lg.length < 2) return null;
    const w = 25 * k * li,
      pt = (q) => [lerp(q[0][0], q[1][0], to), lerp(q[0][1], q[1][1], to)],
      P = lg.map(pt),
      M = lg.map((q) => q[0]),
      a = P[0][0] <= P[1][0] ? 0 : 1,
      b = 1 - a,
      sw = s(t * 2.3) * 2.5 * k,
      hx1 = Math.min(P[a][0] - w - flare * k, -hip * 0.7) + sw - (side ? 5 * k : 0),
      hx2 = Math.max(P[b][0] + w + flare * k, P[a][0] + w + 12 * k) + sw * 0.6,
      y1 = Math.max(P[a][1], hipY + 14 * k),
      y2 = Math.max(P[b][1], hipY + 14 * k),
      m1 = Math.min(M[a][0] - w * 1.05, -hip * 1.02),
      m2 = Math.max(M[b][0] + w * 1.05, hip * 1.02);
    const p = new Path2D();
    p.moveTo(-wa * 0.98, hipY - 34 * k);
    p.quadraticCurveTo(-hip * 1.1, hipY - 12 * k, m1, lerp(hipY, y1, 0.42));
    p.quadraticCurveTo(hx1 + 2 * k, lerp(hipY, y1, 0.8), hx1, y1);
    const n = 4;
    for (let i = 0; i < n; i++) {
      const u = (i + 1) / n,
        v = (i + 0.5) / n;
      p.quadraticCurveTo(
        lerp(hx1, hx2, v),
        lerp(y1, y2, v) + (plain ? 3 : 15) * k,
        lerp(hx1, hx2, u),
        lerp(y1, y2, u),
      );
    }
    p.quadraticCurveTo(hx2 - 2 * k, lerp(hipY, y2, 0.8), m2, lerp(hipY, y2, 0.42));
    p.quadraticCurveTo(hip * 1.1, hipY - 12 * k, wa * 0.98, hipY - 34 * k);
    p.closePath();
    form(p, T, { s: 16, r: 5 });
    inside(p, () => {
      const d = mix(T.b, T.s, 0.7);
      if (!plain)
        for (const u of [0.24, 0.5, 0.77])
          curve(
            [lerp(-hip * 0.7, hip * 0.7, u), hipY + 8 * k],
            [lerp(m1, m2, u), lerp(hipY, (y1 + y2) / 2, 0.5)],
            [lerp(hx1, hx2, u) + 2 * k, lerp(y1, y2, u) + 9 * k],
            5 * k,
            d,
          );
      if (open) open(hx1, hx2, y1, y2);
    });
    return p;
  };
  const front = ({ sh, side, lxl }) => (side ? sh * 0.46 : lxl * 7); // where the middle of the chest is, seen from here
  const button = (x, y, r, c) => form(circ(x, y, r), c, { s: r * 0.6, r: 1.5 });
  const OVER = {
    dress: (p, T, m) => {
      skirt(T, m, 0.95, 19, (a, b, y1, y2) => {
        const k = m.k;
        B.stroke(
          new Path2D(
            `M${a - 20} ${y1 - 14 * k}Q${(a + b) / 2} ${(y1 + y2) / 2 + 2 * k} ${b + 20} ${y2 - 14 * k}`,
          ),
          7 * k,
          mix(T.b, "#FFFFFF", 0.5),
        );
        for (let i = 0; i < 9; i++) {
          const u = (i + 0.5) / 9;
          fill(
            circ(lerp(a, b, u), lerp(m.hipY, (y1 + y2) / 2, i % 2 ? 0.28 : 0.56) + 4 * k, 4.2 * k),
            mix(T.b, "#FFFFFF", 0.55),
          );
        }
      });
    },
    coat: (p, T, m) => {
      const k = m.k,
        bot = B.tones(S.colour[p.bottom]);
      skirt(
        T,
        m,
        0.9,
        13,
        (a, b, y1, y2) => {
          const c = m.side ? lerp(a, b, 0.8) : (a + b) / 2,
            f = front(m);
          fill(
            B.poly([
              [f - 9 * k, m.hipY - 40 * k],
              [f + 9 * k, m.hipY - 40 * k],
              [c + 19 * k, y2 + 30 * k],
              [c - 19 * k, y1 + 30 * k],
            ]),
            bot.s,
          );
          for (const d of [-1, 1])
            line(
              [
                [f + d * 10 * k, m.hipY - 30 * k],
                [c + d * 21 * k, y1 + 24 * k],
              ],
              5 * k,
              d > 0 ? T.r : T.s,
            );
        },
        1,
      );
    },
    suit: (p, T, m) => {
      skirt(T, m, 0.1, 3, null, 1);
    },
  };
  const DETAIL = {
    dress: (p, T, m, torso) => {
      const { k, hipY, shY, wa } = m,
        f = front(m),
        w = "#FFF6EA";
      inside(torso, () => {
        B.stroke(
          new Path2D(
            `M${-wa * 1.3} ${hipY - 34 * k}Q${f} ${hipY - 22 * k} ${wa * 1.3} ${hipY - 34 * k}`,
          ),
          13 * k,
          mix(T.b, T.s, 0.85),
        );
      });
      form(
        blob(
          [
            [f - 3 * k, hipY - 28 * k],
            [f - 20 * k, hipY - 40 * k],
            [f - 22 * k, hipY - 18 * k],
          ],
          0.7,
        ),
        mix(T.b, "#FFFFFF", 0.5),
        { s: 4, r: 2 },
      );
      form(
        blob(
          [
            [f + 3 * k, hipY - 28 * k],
            [f + 20 * k, hipY - 40 * k],
            [f + 22 * k, hipY - 18 * k],
          ],
          0.7,
        ),
        mix(T.b, "#FFFFFF", 0.5),
        { s: 4, r: 2 },
      );
      button(f, hipY - 28 * k, 5.5 * k, w);
      for (const d of [-1, 1])
        form(
          blob(
            [
              [f * 0.5 + d * 2 * k, shY + 6 * k],
              [f * 0.5 + d * 14 * k, shY + 24 * k],
              [f * 0.5 + d * 34 * k, shY + 19 * k],
              [f * 0.5 + d * 40 * k, shY - 2 * k],
              [f * 0.5 + d * 22 * k, shY - 8 * k],
            ],
            0.9,
          ),
          w,
          { s: 6, r: 3 },
        );
      for (const y of [36, 54]) button(f, shY + y * k, 4.5 * k, w);
    },
    coat: (p, T, m, torso) => {
      const { k, hipY, shY, sh } = m,
        f = front(m),
        inn = B.tones(p.top === "white" ? "#5DB4FB" : "#FFF0D6"),
        dk = mix(T.b, T.s, 0.8);
      inside(torso, () => {
        form(
          B.poly([
            [f - 25 * k, shY - 20 * k],
            [f + 25 * k, shY - 20 * k],
            [f + 9 * k, hipY + 30 * k],
            [f - 9 * k, hipY + 30 * k],
          ]),
          inn,
          { s: 7, r: 0 },
        );
        line(
          [
            [f + 10 * k, hipY + 24 * k],
            [f + 25 * k, shY + 26 * k],
          ],
          5 * k,
          T.r,
        );
        line(
          [
            [f - 10 * k, hipY + 24 * k],
            [f - 25 * k, shY + 26 * k],
          ],
          5 * k,
          dk,
        );
      });
      for (const d of [-1, 1])
        form(
          B.poly([
            [f * 0.6 + d * 16 * k, shY - 10 * k],
            [f * 0.6 + d * 45 * k, shY - 4 * k],
            [f + d * 47 * k, shY + 25 * k],
            [f + d * 34 * k, shY + 27 * k],
            [f + d * 37 * k, shY + 38 * k],
            [f + d * 12 * k, shY + 60 * k],
          ]),
          { b: mix(T.b, "#FFFFFF", 0.13), s: T.s, r: T.r },
          { s: 6, r: 3 },
        );
      for (const y of [74, 96]) button(f - 17 * k, shY + y * k, 5 * k, "#FFD98A");
      if (!m.side || sh > 40)
        form(B.rrect(f + 19 * k, hipY - 24 * k, 25 * k, 9 * k, 3 * k), dk, { s: 2, r: 2 });
    },
    suit: (p, T, m, torso) => {
      const { k, hipY, shY } = m,
        f = front(m),
        w = B.tones("#FFF6EA"),
        tie = B.tones(["red", "pink", "plum"].includes(p.top) ? "#FFC93C" : "#FF5D73");
      inside(torso, () => {
        form(
          B.poly([
            [f - 30 * k, shY - 20 * k],
            [f + 30 * k, shY - 20 * k],
            [f + 3 * k, shY + 78 * k],
            [f - 3 * k, shY + 78 * k],
          ]),
          w,
          { s: 7, r: 0 },
        );
        line(
          [
            [f, shY + 74 * k],
            [f + 5 * k, hipY + 24 * k],
          ],
          4 * k,
          mix(T.b, T.s, 0.8),
        );
      });
      form(
        B.poly([
          [f - 9 * k, shY + 10 * k],
          [f + 9 * k, shY + 10 * k],
          [f + 6 * k, shY + 23 * k],
          [f - 6 * k, shY + 23 * k],
        ]),
        tie,
        { s: 3, r: 2 },
      );
      form(
        B.poly([
          [f - 6 * k, shY + 22 * k],
          [f + 6 * k, shY + 22 * k],
          [f + 9 * k, shY + 60 * k],
          [f, shY + 73 * k],
          [f - 9 * k, shY + 60 * k],
        ]),
        tie,
        { s: 4, r: 2 },
      );
      for (const d of [-1, 1])
        form(
          B.poly([
            [f * 0.6 + d * 3 * k, shY + 10 * k],
            [f * 0.6 + d * 15 * k, shY - 10 * k],
            [f * 0.6 + d * 27 * k, shY + 3 * k],
            [f + d * 15 * k, shY + 21 * k],
          ]),
          w,
          { s: 4, r: 2 },
        );
      for (const d of [-1, 1])
        form(
          B.poly([
            [f * 0.6 + d * 23 * k, shY - 6 * k],
            [f * 0.6 + d * 38 * k, shY - 3 * k],
            [f + d * 41 * k, shY + 22 * k],
            [f + d * 31 * k, shY + 25 * k],
            [f + d * 33 * k, shY + 34 * k],
            [f + d * 2 * k, shY + 80 * k],
          ]),
          { b: mix(T.b, "#FFFFFF", 0.16), s: T.s, r: T.r },
          { s: 5, r: 3 },
        );
      button(f + 2 * k, shY + 89 * k, 5 * k, mix(T.b, "#FFFFFF", 0.42));
      if (!m.side) {
        form(
          B.poly([
            [f + 30 * k, shY + 47 * k],
            [f + 34 * k, shY + 38 * k],
            [f + 39 * k, shY + 45 * k],
            [f + 44 * k, shY + 39 * k],
            [f + 46 * k, shY + 47 * k],
          ]),
          tie,
          { s: 0, r: 1 },
        );
        line(
          [
            [f + 28 * k, shY + 48 * k],
            [f + 47 * k, shY + 48 * k],
          ],
          4 * k,
          mix(T.b, T.s, 0.8),
        );
      }
    },
    uniform: (p, T, m, torso) => {
      const { k, hipY, shY, sh, wa } = m,
        f = front(m),
        g = "#FFD257",
        d0 = mix(T.b, T.s, 0.8),
        l = { b: mix(T.b, "#FFFFFF", 0.16), s: T.s, r: T.r };
      inside(torso, () => {
        slabs(-wa * 1.4, hipY - 24 * k, wa * 2.8, 17 * k, "#3A2570");
        line(
          [
            [f, shY],
            [f, hipY + 30 * k],
          ],
          4 * k,
          d0,
        );
      });
      form(B.rrect(f - 13 * k, hipY - 27 * k, 26 * k, 22 * k, 5 * k), g, { s: 4, r: 3 });
      fill(B.rrect(f - 6 * k, hipY - 20 * k, 12 * k, 8 * k, 2 * k), "#3A2570");
      for (const y of [32, 52, 70]) button(f, shY + y * k, 4.5 * k, g);
      for (const d of m.side ? [-1] : [-1, 1]) {
        form(B.rrect(f + d * 29 * k - 13 * k, shY + 42 * k, 26 * k, 23 * k, 4 * k), l, {
          s: 4,
          r: 2,
        });
        form(
          B.poly([
            [f + d * 29 * k - 15 * k, shY + 40 * k],
            [f + d * 29 * k + 15 * k, shY + 40 * k],
            [f + d * 29 * k, shY + 53 * k],
          ]),
          l,
          { s: 3, r: 2 },
        );
      }
      {
        const X = f + (m.side ? 22 : 29) * k,
          Y = shY + 27 * k;
        fill(
          blob(
            [...Array(10)].map((_, i) => {
              const a = (i / 10) * B.TAU - Math.PI / 2,
                q = (i % 2 ? 5 : 11.5) * k;
              return [X + Math.cos(a) * q, Y + s(a) * q];
            }),
            0.3,
          ),
          g,
        );
      }
      for (const d of m.side ? [0.1] : [-1, 1])
        form(B.rrect(d * sh * 0.74 - 17 * k, shY - 5 * k, 34 * k, 12 * k, 5 * k), g, {
          s: 3,
          r: 2,
        });
      for (const d of [-1, 1])
        form(
          B.poly([
            [f * 0.6 + d * 2 * k, shY + 14 * k],
            [f * 0.6 + d * 16 * k, shY - 10 * k],
            [f * 0.6 + d * 33 * k, shY],
            [f * 0.6 + d * 21 * k, shY + 24 * k],
          ]),
          l,
          { s: 4, r: 3 },
        );
    },
    hoodie: (p, T, m, torso) => {
      const { k, hipY, shY } = m,
        f = front(m),
        l = { b: mix(T.b, "#FFFFFF", 0.12), s: T.s, r: T.r },
        w = "#FFF6EA";
      inside(torso, () => {
        form(
          blob(
            [
              [f - 34 * k, hipY - 2 * k],
              [f - 31 * k, hipY - 26 * k],
              [f - 19 * k, hipY - 44 * k],
              [f + 19 * k, hipY - 44 * k],
              [f + 31 * k, hipY - 26 * k],
              [f + 34 * k, hipY - 2 * k],
            ],
            0.35,
          ),
          l,
          { s: 5, r: 3 },
        );
      });
      form(
        blob(
          [
            [f * 0.4 - 46 * k, shY - 10 * k],
            [f * 0.4 - 34 * k, shY + 14 * k],
            [f * 0.6, shY + 30 * k],
            [f * 0.4 + 34 * k, shY + 14 * k],
            [f * 0.4 + 46 * k, shY - 10 * k],
            [f * 0.4, shY + 8 * k],
          ],
          0.9,
        ),
        l,
        { s: 6, r: 3 },
      );
      for (const d of [-1, 1]) {
        const q = [f * 0.7 + d * 13 * k, shY + 20 * k],
          e = [q[0] + d * 3 * k + s(m.t * 2.4 + d) * 2 * k, q[1] + (d > 0 ? 34 : 40) * k];
        curve(q, [q[0] + d * 5 * k, (q[1] + e[1]) / 2], e, 4.5 * k, w);
        fill(circ(e[0], e[1], 4 * k), w);
      }
    },
  };
  const slabs = (x, y, w, h, c) => fill(B.rrect(x, y, w, h, 0), c);
  const hood = (p, x) => {
    const T = B.tones(S.colour[p.top]),
      q = blob(
        [
          [-96, 60],
          [-88, 104],
          [-40, 124],
          [40, 124],
          [88, 104],
          [96, 60],
          [60, 34],
          [-60, 34],
        ],
        0.9,
      );
    at(-x * 0.5, 0, () => form(q, { b: mix(T.b, T.s, 0.35), s: T.s, r: T.r }, { s: 14, r: 6 }));
  };
  const HATS = {
    hat: (p, x) => {
      const T = B.tones(S.colour[["brown", "plum", "navy"].find((c) => c !== p.top)]),
        rb = S.colour[p.top],
        u = x * 0.55;
      at(
        u,
        -74,
        () => {
          const c = new Path2D();
          c.moveTo(-82, 4);
          c.bezierCurveTo(-88, -60, -80, -104, -48, -108);
          c.bezierCurveTo(-22, -110, -14, -92, 4, -93);
          c.bezierCurveTo(22, -94, 34, -110, 54, -106);
          c.bezierCurveTo(82, -98, 88, -58, 82, 4);
          c.quadraticCurveTo(0, 26, -82, 4);
          c.closePath();
          form(c, T, { s: 24, r: 6 });
          inside(c, () => {
            B.stroke(new Path2D("M-100 -12Q0 14 100 -12"), 24, rb);
            B.stroke(new Path2D("M-100 -24Q0 2 100 -24"), 3, mix(rb, "#FFFFFF", 0.4));
          });
          const b = new Path2D();
          b.moveTo(-150, -4);
          b.bezierCurveTo(-120, -20, -84, -2, 0, 2);
          b.bezierCurveTo(84, -2, 120, -20, 150, -4);
          b.bezierCurveTo(140, 24, 70, 36, 0, 36);
          b.bezierCurveTo(-70, 36, -140, 24, -150, -4);
          b.closePath();
          form(b, { b: mix(T.b, "#FFFFFF", 0.08), s: T.s, r: T.r }, { s: 11, r: 5 });
        },
        1,
        1,
        -0.05,
      );
    },
    cap: (p, x) => {
      const uni = p.body === "uniform",
        c = uni ? S.colour[p.top] : S.colour[["red", "blue", "yellow"].find((q) => q !== p.top)],
        T = B.tones(c),
        u = x * 0.55,
        d = x < 0 ? -1 : 1;
      at(u, -70, () => {
        B.g.scale(d, 1);
        const q = new Path2D();
        q.moveTo(-101, 10);
        q.bezierCurveTo(-110, -56, -62, -82, 0, -82);
        q.bezierCurveTo(62, -82, 108, -56, 100, 8);
        q.quadraticCurveTo(0, 22, -101, 10);
        q.closePath();
        form(q, T, { s: 24, r: 6 });
        inside(q, () => {
          curve([-8, -84], [-46, -48], [-40, 20], 5, mix(T.b, T.s, 0.8));
          curve([10, -84], [72, -52], [66, 20], 5, mix(T.b, T.s, 0.8));
          if (uni) B.stroke(new Path2D("M-120 -6Q0 10 120 -8"), 22, "#3A2570");
        });
        form(circ(2, -84, 9), T, { s: 4, r: 3 });
        const v = new Path2D();
        v.moveTo(-14, 10);
        v.bezierCurveTo(30, -4, 90, -6, 110, 0);
        v.bezierCurveTo(150, 8, 166, 22, 158, 30);
        v.bezierCurveTo(120, 24, 60, 26, 8, 32);
        v.bezierCurveTo(-12, 30, -20, 18, -14, 10);
        v.closePath();
        form(v, uni ? B.tones("#3A2570") : { b: mix(T.b, T.s, 0.45), s: T.s, r: T.r }, {
          s: 8,
          r: 5,
        });
        if (uni)
          fill(
            blob(
              [...Array(10)].map((_, i) => {
                const a = (i / 10) * B.TAU - Math.PI / 2,
                  m = i % 2 ? 9 : 20;
                return [30 + Math.cos(a) * m, -26 + s(a) * m];
              }),
              0.3,
            ),
            "#FFD257",
          );
        else form(ell(28, -34, 21, 19), "#FFF6EA", { s: 5, r: 2 });
      });
    },
    crown: (p, x, t) => {
      const T = { b: "#FFC93C", s: "#F0893A", r: "#FFF3B0" },
        up = { afro: -34, curly: -10, bun: -8, spiky: -14, bald: 6 }[p.hair] || 0;
      at(
        x * 0.55,
        -98 + up,
        () => {
          const q = B.poly([
            [-68, 12],
            [-80, -56],
            [-42, -26],
            [-30, -78],
            [0, -34],
            [30, -78],
            [42, -26],
            [80, -56],
            [68, 12],
          ]);
          form(q, { b: mix(T.b, T.s, 0.5), s: T.s, r: T.b }, { s: 0, r: 0 });
          const c = new Path2D();
          c.moveTo(-68, 10);
          c.lineTo(-80, -56);
          c.lineTo(-42, -24);
          c.lineTo(-30, -80);
          c.lineTo(0, -30);
          c.lineTo(30, -80);
          c.lineTo(42, -24);
          c.lineTo(80, -56);
          c.lineTo(68, 10);
          c.quadraticCurveTo(0, 28, -68, 10);
          c.closePath();
          form(c, T, { s: 14, r: 5 });
          inside(c, () => {
            B.stroke(new Path2D("M-90 -2Q0 18 90 -2"), 5, "#F0893A");
          });
          for (const [a, b, z] of [
            [-80, -58, 8],
            [-30, -82, 9],
            [30, -82, 9],
            [80, -58, 8],
          ])
            form(circ(a, b, z), T, { s: 4, r: 3 });
          form(ell(0, 0, 11, 13), "#FF4F5E", { s: 5, r: 3 });
          for (const d of [-1, 1]) form(circ(d * 38, -6, 8), "#1CC9BE", { s: 4, r: 2 });
          const g = (t * 0.5) % 1;
          if (g < 0.25) B.spark(44, -52, 16 * s(g * 4 * Math.PI), "#FFFFFF");
        },
        1,
        1,
        -0.04,
      );
    },
  };
  // the jumper: one piece, with a hem and a collar
  const trunk = (p, top, m) => {
    const { sh, wa, hip, hipY, shY, k, hx, lxl } = m;
    if (OVER[p.body]) OVER[p.body](p, top, m);
    const bl = wa - (sh + hip) / 2,
      torso = new Path2D();
    torso.moveTo(-sh * 0.52, shY - 6);
    torso.bezierCurveTo(-sh * 0.95, shY - 4, -sh * 1.06, shY + 14 * k, -sh * 1.04, shY + 34 * k);
    torso.bezierCurveTo(
      -wa * 1.05 - bl * 0.25,
      shY + 62 * k,
      -wa * 1.06 - bl * 0.2,
      hipY - 26 * k,
      -hip * 1.05,
      hipY + 4 * k,
    );
    torso.quadraticCurveTo(0, hipY + 20 * k, hip * 1.05, hipY + 4 * k);
    torso.bezierCurveTo(
      wa * 1.06 + bl * 0.3,
      hipY - 26 * k,
      wa * 1.05 + bl * 0.35,
      shY + 62 * k,
      sh * 1.04,
      shY + 34 * k,
    );
    torso.bezierCurveTo(sh * 1.06, shY + 14 * k, sh * 0.95, shY - 4, sh * 0.52, shY - 6);
    torso.closePath();
    form(torso, top, { s: 17, r: 5 });
    inside(torso, () => {
      fill(ell(hx * 0.4 + lxl * 4, shY - 16 * k, 60 * k, 40 * k), mix(top.b, top.s, 0.75));
      if (!OVER[p.body])
        B.stroke(
          new Path2D(
            `M${-hip * 1.2} ${hipY - 5 * k}Q0 ${hipY + 11 * k} ${hip * 1.2} ${hipY - 5 * k}`,
          ),
          6 * k,
          mix(top.b, top.s, 0.55),
        );
    });
    if (DETAIL[p.body]) {
      DETAIL[p.body](p, top, m, torso);
      return;
    }
    B.stroke(
      new Path2D(`M${-32 * k} ${shY - 4}Q0 ${shY + 27 * k} ${32 * k} ${shY - 4}`),
      11 * k,
      mix(top.b, "#FFFFFF", 0.32),
    );
  };
  // a face that fits, when the list didn't give one
  const FEEL = {
    cry: "sad",
    fight: "angry",
    hug: "happy",
    fall: "surprised",
    ride: "happy",
    swim: "happy",
  };
  // tears: they well up, roll down the cheeks and drip off. Drawn in the head's own space
  const tears = (p, t, lx, ly) => {
    const x = lx * 24,
      y = ly * 11,
      W = { b: "#8DDCFF", s: "#4BA6F0", r: "#E4F8FF" };
    for (const d of [-1, 1]) {
      const ex = d * 39 + x,
        sw = 1 + 0.16 * s(t * 5 + d);
      form(
        limb(
          [ex + d * 9, 34 + y],
          [ex + d * 15, 52 + y],
          [ex + d * 13, 78 + y],
          6.5 * sw,
          8.5 * sw,
        ),
        W,
        { s: 3, r: 2.5 },
      );
      for (let i = 0; i < 2; i++) {
        const u = (t * 1.15 + i * 0.5 + (d > 0 ? 0.27 : 0)) % 1,
          X = ex + d * (13 + 46 * u),
          Y = 80 + y - 34 * s(Math.min(1, u * 2.2) * Math.PI) * (u < 0.46 ? 1 : 0) + 190 * u * u,
          z = (1 - u * 0.35) * Math.min(1, u * 6);
        if (z > 0.05)
          B.at(
            X,
            Y,
            () => {
              const q = new Path2D();
              q.moveTo(0, -17);
              q.bezierCurveTo(4, -7, 10, -1, 10, 6);
              q.arc(0, 6, 10, 0, Math.PI);
              q.bezierCurveTo(-10, -1, -4, -7, 0, -17);
              form(q, W, { s: 4, r: 2.5 });
            },
            z,
            z,
            -d * 0.5 * (1 - u),
          );
      }
    }
  };

  // ---- the side-on body, for anything where the feet leave the floor. Everything hangs off the hip:
  // hip [x, y] (y up is minus, 0 is the ground), a = how far the back tips forward, ha = how far the head does, off = which way the neck points.
  // legs and arms go [far, near]. A foot is { x, y, r } at the ankle, a hand is { x, y }. Knees and elbows find themselves.
  const turn = (a, x, y) => {
    const c = Math.cos(a),
      q = s(a);
    return [x * c - y * q, x * q + y * c];
  };
  const within = (a, b, m) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      d = Math.hypot(dx, dy);
    return d <= m ? b : [a[0] + (dx / d) * m, a[1] + (dy / d) * m];
  };
  // poses at times, and everything in between
  const tween = (K, t) => {
    let i = 0;
    while (i < K.length - 1 && t >= K[i + 1][0]) i++;
    const a = K[i],
      b = K[Math.min(i + 1, K.length - 1)],
      u = a === b ? 0 : (b[2] || B.sm)((t - a[0]) / (b[0] - a[0])),
      m = (p, q) =>
        typeof p === "number"
          ? lerp(p, q, u)
          : Array.isArray(p)
            ? p.map((v, j) => m(v, q[j]))
            : Object.fromEntries(Object.keys(p).map((k) => [k, m(p[k], q[k])]));
    return m(a[1], b[1]);
  };
  const RIG = {
    // arms take turns over the top, legs flutter. The shot brings the water
    swim: (p, t) => {
      const f = t * 3.6,
        a = 1.3 + 0.05 * s(f),
        leg = (d) => ({
          x: -146,
          y: -120 + 15 * s(t * 11 + d),
          r: a + 0.75 + 0.25 * s(t * 11 + d + 0.9),
          side: 1,
        }),
        arm = (d) => {
          const q = f + d,
            up = s(q) < 0 ? -s(q) : 0;
          return {
            x: 66 + 96 * Math.cos(q) * (1 - 0.12 * up),
            y: -168 + (78 - 4 * up) * s(q),
            side: s(q) < -0.15 ? 1 : -1,
            a: q + 1.2,
          };
        };
      return {
        hip: [-50, -145 + 3 * s(f)],
        a,
        ha: 0.2 + 0.05 * s(f),
        off: 0.62,
        legs: [leg(Math.PI), leg(0)],
        arms: [arm(Math.PI), arm(0)],
        wet: 1,
      };
    },
    // o.up = how high they've got. Hands and feet stay on their rung until it's their turn
    climb: (p, t, o) => {
      const g = 40,
        H = (o.up === undefined ? t * 46 : o.up) / B.frame(p).body,
        u = H / (2 * g),
        at1 = (f) => {
          const q = (((u + f) % 1) + 1) % 1,
            e = B.sm(pr(q, 0.6, 1));
          return 2 * g * (e - q) + 0.6 * g;
        },
        lift = (f) => s(pr((((u + f) % 1) + 1) % 1, 0.6, 1) * Math.PI),
        y = -122 - H;
      return {
        hip: [6, y + 3 * Math.cos(u * 4 * Math.PI)],
        a: -0.1 + 0.03 * s(u * 2 * Math.PI),
        ha: 0.02,
        off: -0.08,
        lookUp: 1,
        late: 1,
        legs: [
          { x: 108, y: y + 46 - at1(0) - 5 * lift(0), r: -0.1 },
          {
            x: 88 - 18 * lift(0.5),
            y: y + 46 - at1(0.5) - 6 * lift(0.5),
            r: -0.06 + 0.3 * lift(0.5),
          },
        ],
        arms: [
          { x: 126, y: y - 132 - at1(0.5) },
          { x: 97 - 12 * lift(0), y: y - 132 - at1(0) },
        ],
        behind: () => {
          const D = B.tones("#C9774A");
          form(B.rrect(120, -1500, 13, 1504, 5), D, { s: 5, r: 3 });
          for (let i = 0; i < 34; i++)
            form(B.rrect(96, -(i * g) - 17, 32, 10, 4), "#E89A5C", { s: 4, r: 2 });
        },
        mid: () => form(B.rrect(90, -1500, 14, 1506, 5), "#E89A5C", { s: 6, r: 3 }),
      };
    },
    // on a bicycle, or on whatever o.mount says. o.dist = how far they've gone
    ride: (p, t, o) => {
      if (o.mount) {
        const m = o.mount,
          b = m.beat;
        const e = m.x || 0;
        return {
          hip: [e, m.y - 24],
          a: 0.1 + 0.05 * s(b),
          ha: 0.03 * s(b + 0.6),
          off: 0.06,
          legs: [
            { x: e + 26, y: m.y + 66, r: 0.12 },
            { x: e + 22, y: m.y + 68 + 2 * s(b), r: 0.12 },
          ],
          arms: [
            { x: e + 74, y: m.y - 70 + 4 * s(b + 0.5), grip: 1 },
            { x: e + 64, y: m.y - 64 + 4 * s(b + 0.5), grip: 1 },
          ],
          behind: m.behind,
          mid: m.mid,
          front: m.front,
          bare: 1,
        };
      }
      const d = (o.dist === undefined ? t * B.pace(p) : o.dist) / B.frame(p).body,
        w = d / 58,
        c = w / 2.3,
        pd = (q) => [-4 + 24 * Math.cos(c + q), -76 + 24 * s(c + q)],
        ft = (q) => {
          const v = pd(q);
          return { x: v[0] - 7, y: v[1] - 25, r: 0.12 + 0.22 * s(c + q - 0.5) };
        },
        f1 = pd(Math.PI),
        f0 = pd(0),
        fr = B.amb("#FF5D73"),
        T = B.tones("#FF5D73"),
        mt = B.tones("#8E86C0"),
        dk = "#3A2570";
      const wheel = (X) =>
        at(X, -58, () => {
          B.stroke(circ(0, 0, 52), 13, dk);
          B.arc(0, 0, 52, -1.4, -0.1, 4, mix(dk, B.light.rim, 0.45));
          B.stroke(circ(0, 0, 43), 4, "#CDB9FF");
          for (let i = 0; i < 8; i++) {
            const a = w + (i * Math.PI) / 4;
            line(
              [
                [Math.cos(a) * 6, s(a) * 6],
                [Math.cos(a) * 43, s(a) * 43],
              ],
              2.6,
              "#CDB9FF",
            );
          }
          form(circ(0, 0, 8), mt, { s: 3, r: 2 });
        });
      const crank = (v, near) => {
          line([[-4, -76], v], 8, near ? mt.b : mt.s);
          form(B.rrect(v[0] - 15, v[1] - 4, 30, 9, 4), dk, { s: 2, r: 2 });
        },
        tube = (a, b, q = 11) =>
          form(limb(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b, q * 0.55, q * 0.55), T, {
            s: 4,
            r: 2.5,
          });
      return {
        hip: [-36, -170 + 2 * s(c * 2)],
        a: 0.3 + 0.025 * s(c),
        ha: 0.03,
        off: 0.16,
        legs: [ft(Math.PI), ft(0)],
        arms: [
          { x: 74, y: -197, grip: 1 },
          { x: 66, y: -200, grip: 1 },
        ],
        behind: () => {
          crank(f1, 0);
        },
        mid: () => {
          wheel(-100);
          wheel(102);
          tube([-100, -58], [-4, -76]);
          tube([-100, -58], [-34, -138]);
          tube([-4, -76], [-36, -146], 12);
          tube([-30, -132], [64, -140], 13);
          tube([-4, -76], [66, -132], 13);
          tube([66, -150], [102, -58], 12);
          line(
            [
              [-34, -136],
              [-38, -156],
            ],
            8,
            mt.b,
          );
          form(
            blob(
              [
                [-70, -160],
                [-60, -170],
                [-20, -166],
                [-8, -158],
                [-30, -152],
                [-62, -150],
              ],
              0.8,
            ),
            dk,
            { s: 4, r: 3 },
          );
          form(circ(-4, -76, 15), mt, { s: 5, r: 3 });
          line(
            [
              [66, -148],
              [62, -186],
            ],
            9,
            mt.b,
          );
          curve([62, -186], [64, -202], [86, -198], 9, dk);
          form(circ(84, -164, 9), "#FFD257", { s: 3, r: 2 });
          crank(f0, 1);
        },
        bare: 1,
      };
    },
    // feet go out from under them, down they come, and they sit there seeing stars. With nothing under them they just keep tumbling
    fall: (p, t, o) => {
      if (o.air) {
        const w = (q) => s(t * 7 + q);
        return {
          hip: [-6 + 10 * s(t * 1.3), -205 + 9 * s(t * 2.1)],
          a: -0.75 + 0.22 * s(t * 1.7),
          ha: -0.32 + 0.16 * s(t * 2.3),
          off: -0.5,
          legs: [
            { x: 62 + 14 * w(1), y: -250 + 26 * w(0), r: -0.8 },
            { x: 74 + 12 * w(3), y: -196 + 28 * w(2.2), r: -0.7 },
          ],
          arms: [
            { x: -36 + 22 * w(1), y: -384 + 18 * w(0.4), open: 1, side: 1 },
            { x: -146 + 16 * w(2), y: -330 + 26 * w(2.6), open: 1, side: 1 },
          ],
          air: 1,
          behind: () => {
            for (let i = 0; i < 6; i++) {
              const u = (t * 1.9 + hash(i, 3)) % 1,
                X = -190 + i * 74 + hash(i, 5) * 26;
              B.alpha(0.5 * s(u * Math.PI), () =>
                line(
                  [
                    [X, 60 - u * 620],
                    [X, -20 - u * 620 - 60 * hash(i, 7)],
                  ],
                  7,
                  "#FFFFFF",
                ),
              );
            }
          },
        };
      }
      const K = (hip, a, ha, off, F, N, HF, HN) => ({
          hip,
          a,
          ha,
          off,
          legs: [
            { x: F[0], y: F[1], r: F[2] },
            { x: N[0], y: N[1], r: N[2] },
          ],
          arms: [
            { x: HF[0], y: HF[1] },
            { x: HN[0], y: HN[1] },
          ],
        }),
        wob = s(t * 15),
        q = t - 0.35;
      const P = tween(
        [
          [0, K([0, -122], 0, 0, 0, [8, -21, 0], [-8, -21, 0], [48, -128], [-40, -124])],
          [
            0.18,
            K(
              [4, -120],
              0.2,
              0.12,
              0.1,
              [10, -21, 0],
              [-10, -23, 0.15],
              [92, -196 + 12 * wob],
              [-84, -190],
            ),
          ],
          [
            0.42,
            K(
              [-12, -116],
              -0.34,
              -0.2,
              -0.25,
              [36, -30, -0.4],
              [54, -46, -0.55],
              [30, -300 - 12 * wob],
              [-104, -262 + 14 * wob],
            ),
          ],
          [
            0.66,
            K(
              [-30, -86],
              -0.78,
              -0.42,
              -0.55,
              [52, -112, -1],
              [66, -92, -0.95],
              [-8, -262],
              [-134, -196],
            ),
          ],
          [
            0.84,
            K(
              [-34, -33],
              -0.5,
              0.06,
              -0.2,
              [62, -40, -1.15],
              [70, -28, -1.1],
              [-96, -40],
              [-122, -12],
            ),
            (x) => x * x,
          ],
          [
            0.97,
            K(
              [-34, -50],
              -0.42,
              -0.1,
              -0.25,
              [62, -52, -1.25],
              [72, -44, -1.2],
              [-92, -30],
              [-116, -16],
            ),
            B.out,
          ],
          [
            1.12,
            K(
              [-34, -33],
              -0.34,
              0.1,
              -0.1,
              [66, -26, -1.05],
              [66, -21, -1.0],
              [-86, -12],
              [-112, -10],
            ),
            (x) => x * x,
          ],
          [
            1.5,
            K(
              [-34, -33],
              -0.3,
              0,
              -0.12,
              [66, -26, -1.05],
              [66, -21, -1.0],
              [-86, -12],
              [-112, -10],
            ),
          ],
        ],
        q,
      );
      const dz = pr(q, 1.05, 1.5);
      if (dz) {
        P.ha += 0.1 * s(t * 3.1) * dz;
        P.off += 0.05 * s(t * 3.1) * dz;
      }
      P.open = 1;
      P.face = q > 0.97 ? "worried" : "surprised";
      const hit = pr(q, 0.84, 1.4);
      P.behind = () => {
        if (hit > 0 && hit < 1)
          for (let i = 0; i < 6; i++) {
            const d = i % 2 ? 1 : -1,
              e = B.out(hit);
            B.alpha(0.7 * (1 - hit), () =>
              fill(
                circ(-34 + d * (46 + (34 + i * 13) * e), -12 - (i % 3) * 13 * e, 9 + 15 * e),
                "#FFF3E0",
              ),
            );
          }
      };
      P.over = (hx, hy) => {
        if (dz)
          for (let i = 0; i < 4; i++) {
            const a = t * 3.4 + (i * B.TAU) / 4,
              b = s(a);
            B.alpha(dz * (0.55 + (0.45 * (b + 1)) / 2), () =>
              B.spark(
                hx + Math.cos(a) * 92,
                hy - 112 + b * 20,
                (15 + 5 * b) * dz,
                i % 2 ? "#FFD257" : "#FFFFFF",
              ),
            );
          }
      };
      return P;
    },
    // flat on their back, one knee up, looking at the ceiling or fast asleep
    lie_down: (p, t, o) => {
      const b = s(t * 1.7),
        z = p.face === "asleep",
        up = o.bed ? -104 : 0;
      return {
        hip: [96, -33 + up],
        a: -1.47,
        ha: -1.2 + 0.02 * b,
        off: -1.12,
        flat: 1,
        bed: o.bed,
        lookUp: !z,
        legs: [
          { x: 190, y: -24 + up, r: -1.25 },
          { x: 144, y: -21 + up, r: 0.06 * s(t * 3) * (z ? 0 : 1) },
        ],
        arms: [
          { x: -76, y: -26 + up, side: 1 },
          { x: 44, y: -72 - 3 * b + up, side: 1 },
        ],
        late: 1,
        over: (hx, hy) => {
          if (z)
            for (let i = 0; i < 3; i++) {
              const u = (t * 0.38 + i / 3) % 1,
                X = hx - 6 + u * 66 + 9 * s(u * 7),
                Y = hy - 104 - u * 118,
                q = 9 + u * 15;
              B.alpha(s(u * Math.PI), () =>
                line(
                  [
                    [X - q, Y - q],
                    [X + q, Y - q],
                    [X - q, Y + q],
                    [X + q, Y + q],
                  ],
                  7,
                  "#FFF6E6",
                ),
              );
            }
        },
        behind:
          o.bed &&
          o.bed !== "set" &&
          (() => {
            const wd = "#C9774A",
              wd2 = "#E89A5C",
              sh = B.tones("#FFF6E6");
            for (const d of [-226, 236]) form(B.rrect(d - 9, -40, 18, 42, 6), wd, { s: 6, r: 3 });
            form(B.rrect(-262, -210, 34, 178, 15), wd2, { s: 10, r: 5 });
            form(B.rrect(236, -156, 30, 124, 13), wd2, { s: 9, r: 5 });
            form(B.rrect(-240, -62, 490, 30, 10), wd, { s: 9, r: 4 });
            form(B.rrect(-234, -106, 476, 50, 20), sh, { s: 13, r: 4 });
            form(
              blob(
                [
                  [-232, -112],
                  [-226, -146],
                  [-170, -160],
                  [-96, -148],
                  [-74, -118],
                  [-100, -100],
                  [-206, -98],
                ],
                0.9,
              ),
              { b: "#FFFFFF", s: "#D9C9F2", r: "#FFFFFF" },
              { s: 13, r: 4 },
            );
          }),
        front:
          o.bed &&
          (() => {
            const c = B.amb("#5DB4FB"),
              q = new Path2D();
            q.moveTo(74, -186 - 2 * b);
            q.bezierCurveTo(108, -196, 128, -206, 152, -196);
            q.bezierCurveTo(196, -178, 226, -156, 246, -138);
            q.quadraticCurveTo(254, -96, 248, -54);
            q.quadraticCurveTo(206, -42, 164, -54);
            q.quadraticCurveTo(122, -42, 84, -54);
            q.quadraticCurveTo(62, -112, 74, -186 - 2 * b);
            q.closePath();
            form(q, "#5DB4FB", { s: 17, r: 5 });
            B.inside(q, () => {
              for (const v of [112, 160, 208])
                line(
                  [
                    [v + 6, -230],
                    [v, -40],
                  ],
                  6,
                  mix(c, "#FFFFFF", 0.3),
                );
              for (const v of [-136, -92])
                line(
                  [
                    [50, v],
                    [270, v + 6],
                  ],
                  6,
                  mix(c, "#FFFFFF", 0.3),
                );
              fill(
                blob(
                  [
                    [56, -196],
                    [104, -204],
                    [98, -120],
                    [104, -44],
                    [60, -44],
                    [52, -120],
                  ],
                  0.5,
                ),
                "#FFF6E6",
              );
            });
          }),
      };
    },
  };
  B.rigs = (k) => !!RIG[k];
  B.feel = (p) => (p.face === "calm" && FEEL[p.doing]) || p.face;
  const rigged = (p, x, y, z, t, o) => {
    if (p.mount && p.doing === "ride" && !o.mount)
      o = Object.assign({}, o, { mount: B.saddle(p, t, o) });
    const [A, Bd] = shape(p),
      dir = o.dir || 1,
      sd = o.seed || 0,
      k = A.body,
      li = Bd.lim * (p.age === "kid" ? 0.95 : 1),
      ak = k * A.arm,
      R = RIG[p.doing](p, t, o),
      skin = skinTones(S.skin[p.skin]),
      top = B.tones(S.colour[p.top]),
      bot = B.tones(S.colour[p.bottom]),
      shoe = B.tones("#4A2A7C"),
      hipY = -122 * k,
      shY = hipY - 112 * k;
    if (R.face && ["surprised", "calm", "happy"].includes(p.face))
      p = Object.assign({}, p, { face: R.face });
    const farC = (T) => ({ b: mix(T.b, T.s, 0.6), s: T.s, r: mix(T.b, T.s, 0.35) }),
      plus = (a, b) => [a[0] + b[0], a[1] + b[1]],
      H = [R.hip[0] * k, R.hip[1] * k],
      neck = plus(H, turn(R.a, 0, -112 * k)),
      C = plus(neck, turn(R.off, 0, -103 * A.head));
    let lx = 0.72,
      ly = R.lookUp ? -0.55 : 0;
    const HX = x + dir * C[0] * z,
      HY = y + C[1] * z;
    if (o.look && !R.lookUp) {
      const dx = o.look[0] - HX,
        dy = o.look[1] - HY,
        l = Math.hypot(dx, dy) || 1,
        m = Math.min(1, l / (190 * z)),
        q = turn(-R.ha, (dx / l) * m * dir, (dy / l) * m);
      lx = q[0];
      ly = q[1];
    }
    lx = R.flat ? (p.face === "asleep" ? 0.25 : 0.45) : cl(Math.max(0.55, lx), -1, 1);
    ly = cl(ly, -0.6, 0.6);
    B.at(
      x,
      y,
      () => {
        if (!o.noShadow && !R.wet && !R.air && R.bed !== "set") {
          const w = R.flat ? 196 : p.doing === "ride" ? 150 : p.doing === "climb" ? 62 : 104,
            X = R.flat ? 0 : p.doing === "climb" ? 70 : 0;
          if (!o.mount)
            B.alpha(0.32, () =>
              fill(
                ell(X * k, 3, (R.bed ? 270 : w) * k, 12),
                B.light.shade === "#3A1A86" ? "#1B0B47" : B.light.shade,
              ),
            );
        }
        const prop = (f) => f && (o.mount ? f() : at(0, 0, f, k)),
          sh = Bd.sh * k * 0.8,
          hip = Bd.hip * k * 0.84,
          wa = Bd.wa * k * 0.88,
          w = Bd.hip / 52;
        const lg = [],
          leg = (near) => {
            const f = R.legs[near],
              T = near ? bot : farC(bot),
              hp = plus(H, turn(R.a, (near ? -7 : 8) * k * w, -4 * k)),
              an = within(hp, [f.x * k, f.y * k], 101 * k),
              kn = joint(hp, an, 51 * k, 51 * k, f.side || 1),
              Q = through(hp, kn, an);
            lg.push(
              [0.34, 0.68].map((u) => {
                const q = B.bez(hp, Q, an, u),
                  v = turn(-R.a, q[0] - H[0], q[1] - H[1]);
                return [v[0], v[1] + hipY];
              }),
            );
            at(an[0], an[1], () => shoeAt(-2 * k, 21 * k, k, near ? shoe : farC(shoe)), 1, 1, f.r);
            form(limb(hp, through(hp, kn, an), an, 25 * k * li, 15.5 * k * li), T, { s: 9, r: 3 });
            at(
              an[0],
              an[1],
              () =>
                form(
                  B.rrect(-17.5 * k * li, -8 * k, 35 * k * li, 13 * k, 5 * k),
                  { b: mix(T.b, "#FFFFFF", 0.14), s: T.s, r: T.r },
                  { s: 6, r: 3 },
                ),
              1,
              1,
              f.r * 0.6,
            );
          };
        const arm = (near) => {
          const f = R.arms[near],
            T = near ? top : farC(top),
            HT = near
              ? skin
              : { b: mix(skin.b, skin.s, 0.6), s: skin.s, r: mix(skin.b, skin.s, 0.3) },
            S0 = plus(H, turn(R.a, (near ? -9 : 13) * k, -85 * k)),
            h = within(S0, [f.x * k, f.y * k], 116 * ak),
            e = joint(S0, h, 60 * ak, 57 * ak, f.side || -1),
            Q = through(S0, e, h, 0.74),
            ang = Math.atan2(h[1] - Q[1], h[0] - Q[0]),
            hs = handSize(ak, li);
          at(
            h[0],
            h[1],
            () => {
              if (f.open || R.open) hand(0, 0, 0, HT, 1, { open: 1 });
              else form(looseHand(), HT, SOFT);
            },
            hs,
            hs,
            ang,
          );
          const cu = B.bez(S0, Q, h, 0.93);
          form(limb(S0, Q, cu, 21 * k * li, 14 * k * li), T, { s: 7, r: 4 });
          at(
            cu[0],
            cu[1],
            () =>
              form(B.rrect(-4 * k, -16 * k * li, 13 * k, 32 * k * li, 6 * k), cuff(p, T), {
                s: 5,
                r: 2,
              }),
            1,
            1,
            ang,
          );
        };
        const hd = (pass) =>
          at(
            C[0],
            C[1],
            () => head(p, t, lx, ly, sd, o.talk, pass),
            A.head,
            A.head,
            R.ha + lx * 0.03,
          );
        if (R.bed) prop(R.behind);
        if (R.flat && p.hair === "long")
          at(
            C[0],
            C[1],
            () => {
              B.g.scale(1, 0.62);
              head(p, t, 0, 0, sd, 0, "back");
            },
            A.head,
            A.head,
            1.36,
          );
        else hd("back");
        if (!R.bed) prop(R.behind);
        leg(0);
        arm(0);
        prop(R.mid);
        leg(1);
        form(
          limb(
            plus(C, turn(R.ha, 0, 76 * A.head)),
            neck,
            plus(H, turn(R.a, 0, -96 * k)),
            25 * k,
            27 * k,
          ),
          { b: skin.s, s: mix(skin.s, "#5A1A5A", 0.2), r: skin.s },
          { s: 8, r: 0 },
        );
        at(
          H[0],
          H[1],
          () => {
            B.g.translate(0, -hipY);
            trunk(p, top, { sh, wa, hip, hipY, shY, k, hx: 0, lxl: lx, li, lg, side: 1, t });
          },
          1,
          1,
          R.a,
        );
        if (R.late) {
          hd();
          arm(1);
        } else {
          arm(1);
          hd();
        }
        prop(R.front);
        if (R.over) R.over(C[0], C[1]);
      },
      z * dir,
      z,
    );
    B.lastThumbs = B.lastArms = null;
    return { head: [HX, HY], hand: [HX, HY] };
  };
  // ---- the whole person. (x,y) = the ground between their feet, z = size (1 is about 470 tall).
  // o: look [x,y] on the picture = the thing their eyes are on. t = seconds. dir 1 faces right, -1 left.
  B.drawPerson = (p, x, y, z, t, o = {}) => {
    if (p.face === "calm" && FEEL[p.doing]) p = Object.assign({}, p, { face: FEEL[p.doing] });
    if (RIG[p.doing]) return rigged(p, x, y, z, t, o);
    const [A, Bd] = shape(p),
      pose = o.from && o.k < 1 ? blend(D[o.from](t), D[p.doing](t), B.sm(o.k)) : D[p.doing](t),
      dir = o.dir || 1,
      sd = o.seed || 0,
      G = pose.gait && !(o.from && o.k < 1) ? gaitOf(p) : null,
      gu = G ? t / G.T + sd * 0.13 : 0,
      side = !!G,
      k = A.body,
      li = Bd.lim * (p.age === "kid" ? 0.95 : 1);
    // nothing in their hands: they show it with an open hand
    if (p.doing === "hold" && !o.held && !o.reach)
      Object.assign(pose, { L: [-71, 116], R: [116, 46], open: 1, elbowAt: [34, 46], front: 0 });
    if (o.pose) Object.assign(pose, o.pose);
    const skin = skinTones(S.skin[p.skin]),
      top = B.tones(S.colour[p.top]),
      bot = B.tones(S.colour[p.bottom]),
      shoe = B.tones("#4A2A7C");
    const br = s(t * 2.1 + sd) * 2,
      sit = pose.sit ? 30 * k : 0,
      bob = G
        ? G.bob *
          (p.doing === "run"
            ? Math.abs(s((gu + 0.07) * B.TAU))
            : 0.5 - 0.5 * Math.cos((gu * 2 - 0.22) * B.TAU)) *
          A.body
        : pose.bob || 0;
    if (G) {
      pose.lean = G.lean;
      pose.tilt = 0;
    }
    const hipY = -122 * k + sit,
      shY = hipY - 112 * k - br,
      hx = (pose.lean || 0) * 150 + (A.stoop || 0),
      hdY = shY - 103 * A.head - br * 0.5 - (p.build === "broad" ? 3 : 0) + (pose.duck || 0);
    // where the eyes point, worked out from the real position of the head on the picture
    let lx = 0.45 * dir,
      ly = 0;
    const HX = x + dir * hx * z,
      HY = y + (hdY - bob) * z;
    if (o.look) {
      const dx = o.look[0] - HX,
        dy = o.look[1] - HY,
        l = Math.hypot(dx, dy) || 1,
        m = Math.min(1, l / (190 * z));
      lx = (dx / l) * m;
      ly = (dy / l) * m;
    }
    if (side) {
      lx = dir * cl(Math.max(0.72, lx * dir), -1, 1);
      ly = cl(ly, -0.5, 0.5);
    } // eyes on the road
    ly = cl(ly + (pose.nod || 0), -1, 1);
    const lxl = lx * dir; // in the person's own (maybe flipped) space
    B.at(
      x,
      y,
      () => {
        if (!o.noShadow)
          B.alpha(0.32, () =>
            fill(
              ell(0, 3, 92 * k * (Bd.hip / 52), 13),
              B.light.shade === "#3A1A86" ? "#1B0B47" : B.light.shade,
            ),
          );
        B.g.translate(0, -bob);
        const sh = Bd.sh * k * (side ? 0.8 : 1),
          hip = Bd.hip * k * (side ? 0.84 : 1),
          wa = Bd.wa * k * (side ? 0.88 : 1);
        const farC = (T) => ({ b: mix(T.b, T.s, 0.6), s: T.s, r: mix(T.b, T.s, 0.35) });
        B.at(
          hx,
          hdY,
          () => head(p, t, lxl, ly, sd, 0, "back"),
          A.head,
          A.head,
          (pose.tilt || 0) + lxl * 0.035 + (pose.lean || 0) * 0.5,
        );
        // legs, from the side: the far one first and a bit darker
        const lg = [],
          hang = (a, c, b) =>
            lg.push(
              [B.bez(a, c, b, 0.34), B.bez(a, c, b, 0.68)].map((q) => [q[0] - hx * 0.5, q[1]]),
            );
        if (side)
          for (const near of [0, 1]) {
            const f = step(G, gu + (near ? 0 : 0.5)),
              w = Bd.hip / 52,
              fx = f.x * k + (near ? -3 : 7) * k,
              fy = -f.y * k + bob,
              C = near ? bot : farC(bot),
              hp = [(near ? -7 : 8) * k * w + hx * 0.12, hipY - 4],
              piv = f.r > 0 ? 27 * k : -16 * k; // rolls over the toe or the heel
            const c = Math.cos(f.r),
              q = s(f.r),
              an = [fx + piv + (2 * k - piv) * c + 21 * k * q, fy + (2 * k - piv) * q - 21 * k * c],
              kn = joint(hp, an, 51 * k, 51 * k, 1);
            B.g.save();
            B.g.translate(fx + piv, fy);
            B.g.rotate(f.r);
            B.g.translate(-piv, 0);
            shoeAt(0, 0, k, near ? shoe : farC(shoe));
            B.g.restore();
            hang(hp, through(hp, kn, an), an);
            form(limb(hp, through(hp, kn, an), an, 25 * k * li, 15.5 * k * li), C, { s: 9, r: 3 });
            at(
              an[0],
              an[1],
              () =>
                form(
                  B.rrect(-17.5 * k * li, -8 * k, 35 * k * li, 13 * k, 5 * k),
                  { b: mix(C.b, "#FFFFFF", 0.14), s: C.s, r: C.r },
                  { s: 6, r: 3 },
                ),
              1,
              1,
              f.r * 0.6,
            );
          }
        // legs
        const ft = pose.f || [
          [-27, 0],
          [27, 0],
        ];
        if (sit) {
          // on a round stool: thighs come forward, knees bend, feet flat on the floor
          const sy = hipY + 20 * k,
            w = 23 * k * li,
            far = { b: mix(bot.b, bot.s, 0.55), s: bot.s, r: mix(bot.b, bot.s, 0.3) };
          form(B.rrect(-hip - 10 * k, sy + 4, hip * 2 + 4 * k, -sy - 4, 12 * k), "#FF8F6B", {
            s: 14,
            r: 4,
          });
          for (const q of [0.4, 0.72])
            curve(
              [-hip - 8 * k, sy - sy * q],
              [-8 * k, sy - sy * q + 10 * k],
              [hip - 8 * k, sy - sy * q],
              5 * k,
              mix(B.amb("#FF8F6B"), "#8E2A5E", 0.35),
            );
          form(B.rrect(-hip - 18 * k, sy - 6 * k, hip * 2 + 20 * k, 20 * k, 10 * k), "#FFC39A", {
            s: 6,
            r: 4,
          });
          const leg = (hx0, kx, T, up) => {
            const ky = hipY - 2 * k - up;
            hang([hx0, hipY], [kx * 1.25, ky - 26 * k], [kx + 4 * k, -21 * k]);
            shoeAt(kx + 7 * k, -up * 0.4, k, shoe);
            form(
              limb(
                [kx - 2 * k, ky + 6 * k],
                [kx + 7 * k, ky * 0.5],
                [kx + 2 * k, -21 * k - up * 0.4],
                w * 0.82,
                w * 0.66,
              ),
              T,
              { s: 8, r: 3 },
            );
            form(
              B.rrect(kx + 2 * k - w * 0.74, -25 * k - up * 0.4, w * 1.48, 13 * k, 5 * k),
              { b: mix(T.b, "#FFFFFF", 0.14), s: T.s, r: T.r },
              { s: 6, r: 3 },
            );
            form(
              limb(
                [hx0, hipY + 1 * k],
                [(hx0 + kx) / 2, hipY - 9 * k],
                [kx, ky],
                w * 1.16,
                w * 0.95,
              ),
              T,
              { s: 10, r: 4 },
            );
          };
          leg(hip * 0.35, hip * 0.35 + 84 * k, far, 7 * k);
          leg(-hip * 0.42, -hip * 0.42 + 92 * k, bot, 0);
        } else if (!side)
          [0, 1].forEach((i) => {
            const f = ft[i],
              d = i ? 1 : -1,
              fx = f[0] * k * (Bd.hip / 52),
              fy = -f[1] * k + (bob && !pose.f ? 0 : 0);
            shoeAt(fx + 4, fy, k, shoe);
            hang(
              [d * hip * 0.46, hipY - 6],
              [(d * hip * 0.5 + fx) / 2, (hipY + fy) / 2],
              [fx, fy - 21 * k],
            );
            form(
              limb(
                [d * hip * 0.46, hipY - 6],
                [(d * hip * 0.5 + fx) / 2 + (f[1] ? 14 : 0), (hipY + fy) / 2],
                [fx, fy - 21 * k],
                27 * k * li,
                16.5 * k * li,
              ),
              bot,
              { s: 9, r: 3 },
            );
            form(
              B.rrect(fx - 18.5 * k * li, fy - 25 * k, 37 * k * li, 13 * k, 5 * k),
              { b: mix(bot.b, "#FFFFFF", 0.14), s: bot.s, r: bot.r },
              { s: 6, r: 3 },
            );
          });
        B.g.save();
        B.g.translate(hx * 0.5, 0);
        // arms
        const up = pose.up || 0,
          headTurn = (pose.tilt || 0) + lxl * 0.035 + (pose.lean || 0) * 0.5,
          SL = [-sh * 0.86, shY + 24 * k - up],
          SR = [sh * 0.86, shY + 24 * k - up],
          ak = k * A.arm;
        const openR = pose.open && !(pose.loose && pose.R[1] > 90); // a hanging hand stays closed
        const thumbs = [],
          grab = {};
        const arm = (S0, h, d, a, opt, eb) => {
          const H1 = [h[0] * ak * (Bd.sh / 56) ** 0.5, shY + 6 + h[1] * ak - up],
            waves = d > 0 && pose.swing !== undefined,
            elbow = [0, 0],
            G = grab[d < 0 ? "L" : "R"]; // where the thing in this hand is
          let grips = 0;
          if (waves) {
            // from hanging down to up beside the head. lean 0 = the forearm points straight up
            const w = lerp(ak, 1, 0.25),
              u = pose.raise,
              lean = lerp(2.9, pose.swing, u),
              l = lerp(72, 82, u) * w;
            elbow[0] = lerp(S0[0] + 16 * w, Math.max(S0[0] + 56 * w, 92 * A.head), u); // past the cheek
            elbow[1] = S0[1] + lerp(54, -8, u) * w; // the hand ends up next to the eyes
            H1[0] = elbow[0] + s(lean) * l;
            H1[1] = elbow[1] - Math.cos(lean) * l;
          }
          const onFace = !G && pose.touch > 0 && pose.face?.[d < 0 ? "L" : "R"];
          if (onFace) {
            const [u, v] = turn(headTurn, onFace[0] * A.head, onFace[1] * A.head);
            H1[0] = lerp(H1[0], hx * (pose.cry ? 1 : 0.5) + u, pose.touch);
            H1[1] = lerp(H1[1], hdY + v, pose.touch);
          }
          // an arm is only so long. A bit longer when it crosses the body, because the shoulder comes along
          const longest = (h[0] * d < 0 ? 150 : 116) * ak * (1 + (pose.stretch || 0));
          if (!G && !waves && !(pose.touch > 0.5 && onFace)) {
            const near = within(S0, H1, longest);
            H1[0] = near[0];
            H1[1] = near[1];
          }
          if (G) {
            H1[0] = lerp(H1[0], G.x, G.w);
            H1[1] = lerp(H1[1], G.y, G.w);
            const ex = H1[0] - S0[0],
              ey = H1[1] - S0[1],
              q = Math.hypot(ex, ey),
              M = 150 * ak;
            if (q > M) {
              H1[0] = S0[0] + (ex / q) * M;
              H1[1] = S0[1] + (ey / q) * M;
            }
            grips = G.hold && G.w > 0.97 && q < M + 14 ? G.inw : 0;
            if (G.w > 0.3 && !grips && !G.hold) opt = G.fist ? {} : { open: 1 };
          }
          const mx = (S0[0] + H1[0]) / 2,
            my = (S0[1] + H1[1]) / 2,
            dx = H1[0] - S0[0],
            dy = H1[1] - S0[1],
            l = Math.hypot(dx, dy),
            L = 112 * ak * (1 + (pose.stretch || 0)),
            bend = Math.sqrt(Math.max(0, L * L - l * l)) * 0.5 + 6;
          let nx = -dy / (l || 1),
            ny = dx / (l || 1);
          if (
            eb ? ny < 0 : (nx * d < 0 && Math.abs(nx) > 0.25) || (Math.abs(nx) <= 0.25 && ny < 0)
          ) {
            nx = -nx;
            ny = -ny;
          }
          // loose: the elbow moves smoothly from beside the body to below the hand, and never jumps
          if (pose.loose && !G) {
            const side = nx * d + ny * 0.9,
              swing = Math.sign(side) * cl(Math.abs(side) / 0.35);
            nx *= swing * 0.6;
            ny *= swing;
          }
          if (d > 0 && pose.elbowAt && !G) {
            elbow[0] = S0[0] + pose.elbowAt[0] * ak;
            elbow[1] = S0[1] + pose.elbowAt[1] * ak;
          }
          // the elbow: a pose can say where it is, or it follows from how long the arm is
          const E =
              waves || (d > 0 && pose.elbowAt && !G)
                ? elbow
                : [mx + nx * bend * (grips ? 0.7 : 0.92), my + ny * bend * (grips ? 0.7 : 0.92)],
            ang = Math.atan2(H1[1] - E[1], H1[0] - E[0]);
          const hs = handSize(ak, li);
          if (grips) {
            palm(H1[0] - grips * 5, H1[1], grips, skin, hs);
            thumbs.push([H1[0] - grips * 5, H1[1], grips, hs]);
          } else {
            // skin on skin: a darker edge behind the hand, or it disappears in the face
            if (onFace)
              B.alpha(pose.touch * 0.75, () =>
                hand(
                  H1[0] + Math.cos(ang) * 6,
                  H1[1] + Math.sin(ang) * 6 + 2,
                  ang + (a || 0),
                  { b: skin.s, s: skin.s, r: skin.s },
                  hs * 1.24,
                  opt,
                  d,
                ),
              );
            hand(
              H1[0] + Math.cos(ang) * 7,
              H1[1] + Math.sin(ang) * 7,
              ang + (a || 0),
              skin,
              hs,
              opt,
              d,
            );
          }
          // the sleeve: a straight upper arm, a round corner, a straight forearm
          const on = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)],
            cu = on(E, H1, 0.86),
            e1 = on(S0, E, 0.72),
            e2 = on(E, cu, 0.28),
            w = (n) => n * k * li;
          form(
            one(
              limb(S0, on(S0, e1, 0.5), e1, w(22), w(18.5)),
              limb(e1, E, e2, w(18.5), w(17.5)),
              limb(e2, on(e2, cu, 0.5), cu, w(17.5), w(14.5)),
            ),
            top,
            { s: 7, r: 4 },
          );
          at(
            cu[0],
            cu[1],
            () =>
              form(B.rrect(-4 * k, -16.5 * k * li, 13 * k, 33 * k * li, 6 * k), cuff(p, top), {
                s: 5,
                r: 2,
              }),
            1,
            1,
            ang,
          );
          return H1;
        };
        // holding: palm and fingers go behind the thing, the thing is drawn, then the thumbs go over it
        const hd = o.held,
          back0 = hx * 0.5;
        let item = null,
          frontArms = pose.front;
        if (hd) {
          const g0 = pose.grip || [38, 58],
            [left, right] = edgesOf(hd.n).map((x) => (x * hd.s) / 100),
            hw = -left,
            thin = right - left < 44, // too thin for two hands
            one = pose.one,
            gx = one ? g0[0] * ak + hw : g0[0] * ak * (p.doing === "read" ? 0.4 : 0.25),
            gy = shY + 14 + Math.max(g0[1] * ak, (B.gripHeight(hd.n) * hd.s) / 100);
          frontArms = 1;
          const hy2 = gy + 5 + (hd.n.face ? ((B.gripHeight(hd.n) * hd.s) / 100) * 0.5 : 0);
          if (!one && !thin) grab.L = { x: gx - hw, y: hy2, w: 1, inw: 1, hold: 1 };
          grab.R = one
            ? { x: gx - hw, y: hy2, w: 1, inw: 1, hold: 1 }
            : { x: gx + right, y: hy2, w: 1, inw: -1, hold: 1 };
          // the right arm waves, points or wipes a tear, so the left hand holds it alone
          if (pose.late) {
            delete grab.R;
            grab.L = { x: gx - hw, y: hy2, w: 1, inw: 1, hold: 1 };
          } else if (thin && !one) pose.L = [-71, 116];
          item = () => B.at(gx, gy, () => B.drawThing(hd.n, 0, 0, hd.s, t, { stiff: 1 }), dir, 1);
        }
        if (o.reach)
          for (const sd2 of ["left", "right"]) {
            const q = o.reach[sd2];
            if (!q || q.w <= 0) continue;
            frontArms = 1;
            grab[(sd2 === "left") === dir > 0 ? "L" : "R"] = {
              x: ((q.x - x) * dir) / z - back0,
              y: (q.y - y) / z + bob,
              w: q.w,
              inw: q.inw * dir,
              hold: q.hold,
              fist: q.fist,
              after: q.after,
            };
          }
        // swinging arms: the far one behind the body, the near one in front, always opposite to the legs
        const swing = side && !hd && !o.reach,
          sway = (near) => {
            const a = -Math.cos((gu + (near ? 0 : 0.5)) * B.TAU + 0.25) * G.arm,
              up1 = 55 * ak,
              up2 = 50 * ak,
              sx = (near ? -9 : 13) * k,
              sy = shY + 27 * k,
              run = p.doing === "run",
              th = a + (run ? -0.22 : 0),
              el = G.bend + (run ? a * 0.35 : B.sm(cl((a / G.arm + 0.5) / 1.5)) * 0.3),
              e = [sx + s(th) * up1, sy + Math.cos(th) * up1],
              h = [e[0] + s(th + el) * up2, e[1] + Math.cos(th + el) * up2],
              S0 = [sx, sy],
              C = through(S0, e, h, 0.74),
              ang = Math.atan2(h[1] - e[1], h[0] - e[0]),
              T = near ? top : farC(top),
              hs = handSize(ak, li),
              HT = near
                ? skin
                : { b: mix(skin.b, skin.s, 0.6), s: skin.s, r: mix(skin.b, skin.s, 0.3) };
            at(
              h[0],
              h[1],
              () => {
                form(looseHand(), HT, SOFT);
              },
              hs,
              hs,
              ang - (run ? 0.25 : 0.12),
            ); // a loose hand, thumb to the front
            const cu = B.bez(S0, C, h, 0.93);
            form(limb(S0, C, cu, 21 * k * li, 14 * k * li), T, { s: 7, r: 4 });
            at(
              cu[0],
              cu[1],
              () =>
                form(B.rrect(-4 * k, -16 * k * li, 13 * k, 32 * k * li, 6 * k), cuff(p, T), {
                  s: 5,
                  r: 2,
                }),
              1,
              1,
              ang,
            );
          };
        if (swing) sway(0);
        const useL =
            !swing &&
            frontArms &&
            (grab.L ||
              (pose.front &&
                ["think", "take", "hold", "read", "sit", "shiver", "fight", "hug"].includes(
                  p.doing,
                ))),
          useR = !swing && frontArms && (grab.R || pose.front);
        if (!swing && !useL && !(pose.late && (pose.cry || p.doing === "cheer")))
          arm(
            SL,
            pose.L,
            -1,
            0,
            { open: pose.open && pose.L[1] < 90 && p.doing !== "wave" },
            pose.eR,
          );
        if (!swing && !useR && !pose.late)
          arm(SR, pose.R, 1, pose.wR, { open: openR, point: pose.point }, pose.eR);
        // neck
        form(
          limb([hx * 0.4, hdY + 78], [hx * 0.3, shY - 8], [0, shY + 16], 25 * k, 27 * k),
          { b: skin.s, s: mix(skin.s, "#5A1A5A", 0.2), r: skin.s },
          { s: 8, r: 0 },
        );
        // top
        trunk(p, top, { sh, wa, hip, hipY, shY, k, hx, lxl, li, lg, side, t });
        if (swing) sway(1);
        const wait = [];
        for (const [use, q, go] of [
          [useR, "R", () => arm(SR, pose.R, 1, pose.wR, { open: pose.open }, 1)],
          [useL, "L", () => arm(SL, pose.L, -1, 0, { open: p.doing === "take" }, 1)],
        ])
          if (use) grab[q] && grab[q].after ? wait.push(go) : go();
        B.lastArms = wait.length
          ? () =>
              B.at(
                x,
                y,
                () => {
                  B.g.translate(back0, -bob);
                  wait.forEach((q) => q());
                },
                z * dir,
                z,
              )
          : null;
        const flat = !hd || ["letter", "money", "book"].includes(hd.n.what),
          over = () => thumbs.forEach((q) => grip(q[0], q[1], q[2], skin, q[3], flat));
        if (item) {
          item();
          over();
        }
        B.lastThumbs = item
          ? null
          : () =>
              B.at(
                x,
                y,
                () => {
                  B.g.translate(back0, -bob);
                  over();
                },
                z * dir,
                z,
              );
        B.g.restore();
        // head on top of everything. Eyes close while the fists rub them
        const faceNow = pose.cry && pose.touch > 0.35 ? Object.assign({ eyesShut: 1 }, p) : p;
        B.at(
          hx,
          hdY,
          () => head(faceNow, t, lxl, ly, sd, pose.talk || o.talk),
          A.head,
          A.head,
          (pose.tilt || 0) + lxl * 0.035 + s(t * 1.3 + sd) * 0.012 + (pose.lean || 0) * 0.5,
        );
        if (pose.late) {
          B.g.translate(hx * 0.5, 0);
          if (pose.cry) B.g.translate(-hx * 0.5, 0);
          if (p.doing === "cheer" && !hd) arm(SL, pose.L, -1, 0, { open: 1 });
          if (!pose.cry) arm(SR, pose.R, 1, pose.wR, { open: openR, point: pose.point });
        }
        if (pose.cry && !p.unknown)
          B.at(
            hx,
            hdY,
            () => tears(p, t, lxl, ly),
            A.head,
            A.head,
            (pose.tilt || 0) + lxl * 0.035 + (pose.lean || 0) * 0.5,
          );
        if (pose.cry && !useL) arm(SL, pose.L, -1, 0, {});
        if (pose.cry && !useR) arm(SR, pose.R, 1, 0, {});
        if (p.doing === "think" && !hd) {
          B.g.translate(hx * 0.5, 0);
          arm(SR, pose.R, 1, 0, {}, 1);
        }
      },
      z * dir,
      z,
    );
    return {
      head: [HX, HY],
      hand: [
        x + dir * (pose.grip || pose.R)[0] * k * z,
        y + (shY + 6 + (pose.grip || pose.R)[1] * k - bob) * z,
      ],
    };
  };
  // ---- two people really touching. pa stands on the left, pb on the right, cx is the middle between them.
  // Whoever is reaching is drawn last, and a hand that goes round somebody's back is drawn over both.
  const spot = (p, x, y, z, dir, ps) => {
    const [A, Bd] = shape(p),
      k = A.body,
      hx = (ps.lean || 0) * 150 + (A.stoop || 0),
      sy = -234 * k - (ps.bob || 0);
    return {
      k,
      x,
      dir,
      w: Math.max(Bd.sh * 1.04, Bd.wa * 1.06, Bd.hip) * k * z,
      head: [x + dir * (hx + 0) * z, y + (sy - 103 * A.head) * z],
      r: 91 * A.head * z,
      sh: (q) => [x + dir * (hx * 0.5 + q * Bd.sh * 0.86 * k) * z, y + (sy + 24 * k) * z],
      at: (u, v) => [x + dir * (hx * 0.5 + u * k) * z, y + (sy + v * k) * z],
    };
  };
  B.pairs = { fight: 1, hug: 1 };
  const HITS = [
    [0.6, 0, 0],
    [1.12, 0, 1],
    [2.1, 1, 0],
    [2.62, 1, 1],
  ]; // when, who throws it, 0 = into the guard 1 = on the cheek
  B.pairWidth = (kind, pa, pb, z) => {
    const [a, a2] = shape(pa),
      [b, b2] = shape(pb);
    if (kind === "fight")
      return ((184 * (a.head + b.head)) / 2 + 92 * Math.min(a.body * a.arm, b.body * b.arm)) * z;
    const wa = Math.max(a2.sh, a2.wa) * a.body,
      wb = Math.max(b2.sh, b2.wa) * b.body;
    return ((wa + wb) * 1.02 + (Math.abs(a.body - b.body) > 0.12 ? 34 : 62)) * z;
  };
  B.drawPair = (kind, pa, pb, cx, y, z, t, o = {}) => {
    const W = B.pairWidth(kind, pa, pb, z),
      P = [pa, pb],
      dirs = [1, -1],
      small = B.frame(pa).body < B.frame(pb).body ? 0 : 1,
      sd = [o.seed || 1, (o.seed || 1) + 3];
    if (kind === "hug") {
      const sq = 0.5 + 0.5 * s(t * 2.1),
        sway = s(t * 1.25),
        inn = B.sm(pr(t, 0.1, 0.75)),
        dh = B.frame(P[1 - small]).body - B.frame(P[small]).body,
        X = (i) => cx + (i ? 1 : -1) * (W / 2 + (1 - inn) * 70 * z);
      const ps = [0, 1].map((i) => ({
          lean: (-0.02 + 0.02 * sq + (i !== small ? dh * 0.42 : 0)) * inn,
          tilt: (i !== small && dh > 0.12 ? 0.14 : -0.07 - 0.03 * sq) * inn,
          bob: 0,
          up: 3 * sq,
        })),
        Q = [0, 1].map((i) => spot(P[i], X(i), y, z, dirs[i], ps[i]));
      const hands = (i) => {
        const q = Q[1 - i],
          lo = i === 1 ? 1 : 0,
          pat = i ? 0 : 5 * Math.max(0, s(t * 5)),
          near = q.at(20, i !== small && dh > 0.12 ? 30 : lo ? 88 : 62),
          far = q.at(-26, (i !== small && dh > 0.12 ? 44 : lo ? 92 : 40) - pat);
        const [L, R] = [
          { x: near[0], y: near[1], w: inn, inw: 1 },
          { x: far[0], y: far[1], w: inn, inw: 1, after: inn > 0.5 },
        ];
        return i ? { left: R, right: L } : { left: L, right: R };
      };
      B.g.save();
      B.g.translate(cx, y);
      B.g.rotate(0.022 * sway * inn);
      B.g.translate(-cx, -y);
      const late = [];
      for (const i of [1 - small, small]) {
        const f = P[i].face;
        B.drawPerson(
          Object.assign({}, P[i], {
            doing: "hug",
            face: ["calm", "happy"].includes(f) ? "happy" : f,
          }),
          X(i),
          y,
          z,
          t,
          {
            seed: sd[i],
            look:
              inn < 0.6 || !["calm", "happy", "delighted"].includes(f)
                ? Q[1 - i].head
                : [Q[1 - i].head[0], Q[1 - i].head[1] + 60 * z],
            dir: dirs[i],
            pose: ps[i],
            reach: hands(i),
          },
        );
        if (i !== small && dh > 0.2) B.lastArms && B.lastArms();
        else late.push(B.lastArms);
      }
      // the arms that go round: under the chins, over the backs
      late.forEach((f) => f && f());
      B.g.restore();
      return;
    }
    const T = 5.2,
      q = t % T,
      g = B.sm(pr(q, 3.1, 3.4)) * (1 - B.sm(pr(q, 4.75, 5.05))),
      push = s(q * 5.2) * g,
      hop = Math.abs(s(t * 6.4)) * 6 * (1 - g);
    const kick = [0, 0],
      jab = [
        [0, 0, 0],
        [0, 0, 0],
      ]; // how hard each was just hit, and how far each fist is out: [front hand, back hand, winding up]
    for (const [th, who, hard] of HITS) {
      if (q > th)
        kick[1 - who] += (hard ? 1 : 0.4) * Math.exp(-(q - th) * 5.5) * B.sm(pr(q, th, th + 0.05));
      const wind = B.sm(pr(q, th - 0.34, th - 0.13)) * (1 - pr(q, th - 0.13, th)),
        out = Math.pow(pr(q, th - 0.13, th), 2) * (1 - B.sm(pr(q, th + 0.1, th + 0.38)));
      jab[who][hard] = Math.max(jab[who][hard], out);
      jab[who][2] = Math.max(jab[who][2], wind * (hard ? 1 : 0.6));
    }
    const lunge = (i) => 30 * jab[i][1] + 14 * jab[i][0],
      X = (i) => cx + (i ? 1 : -1) * (W / 2 - 10 * z * g - lunge(i) * z),
      ps = [0, 1].map((i) => ({
        lean:
          0.06 +
          0.07 * Math.max(jab[i][0], jab[i][1]) -
          0.05 * jab[i][2] -
          0.19 * kick[i] +
          g * (0.05 + (i ? -0.05 : 0.05) * push),
        tilt: -0.16 * kick[i],
        bob: hop * (i ? 0.8 : 1),
        f: [
          [-48 - lunge(i) * 0.9, 0],
          [42 + lunge(i) * 0.3, 16 * s(Math.min(1, lunge(i) / 30) * Math.PI)],
        ],
      })),
      Q = [0, 1].map((i) => spot(P[i], X(i), y, z, dirs[i], ps[i]));
    const mid = [(X(0) + X(1)) / 2 + push * 9 * z, (Q[0].sh(1)[1] + Q[1].sh(1)[1]) / 2 + 34 * z],
      mixp = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    const guard = (i, n) => Q[i].at(n ? 62 : 92, (n ? 8 : -8) + 4 * s(t * 6.4 + n * 2)),
      hands = (i) => {
        const u = 1 - i,
          d = dirs[i],
          ck = [Q[u].head[0] - d * Q[u].r * 0.93, Q[u].head[1] + Q[u].r * 0.42],
          gd = guard(u, 0),
          back = Q[i].at(66, 26);
        let F = mixp(
            mixp(
              mixp(guard(i, 0), back, jab[i][2]),
              [gd[0] - d * 26 * z, gd[1] + 4 * z],
              jab[i][0],
            ),
            ck,
            jab[i][1],
          ),
          N = guard(i, 1);
        F = mixp(F, Q[u].at(48, 12), g);
        N = mixp(N, [mid[0] - d * 9 * z, mid[1]], g);
        return [
          { x: F[0], y: F[1], w: 1, inw: 1, fist: g < 0.5, after: g > 0.5 && i === 1 },
          { x: N[0], y: N[1], w: 1, inw: 1, fist: 1 },
        ];
      };
    const HD = [hands(0), hands(1)],
      att = q > 1.6 && q < 3.1 ? 1 : 0,
      late = [];
    const burst = () => {
      for (const [th, who, hard] of HITS) {
        const u = pr(q, th, th + 0.3);
        if (u <= 0 || u >= 1) continue;
        const h = HD[who][0],
          d = dirs[who],
          c = [h.x + d * (hard ? 40 : 26) * z, h.y];
        B.alpha(1 - u * u, () =>
          at(
            c[0],
            c[1],
            () => {
              const n = hard ? 9 : 7,
                R = hard ? 1 : 0.7;
              if (u < 0.45) {
                fill(
                  B.poly(
                    [...Array(n * 2)].map((_, j) => {
                      const a = (j / n) * Math.PI + 0.2,
                        m = (j % 2 ? 26 : 56) * R * (0.6 + u);
                      return [Math.cos(a) * m, s(a) * m];
                    }),
                  ),
                  "#FFF3C4",
                );
              }
              for (let j = 0; j < n; j++) {
                const a = (j / n) * B.TAU + 0.4,
                  m = (52 + 74 * B.out(u)) * R;
                line(
                  [
                    [Math.cos(a) * m, s(a) * m],
                    [Math.cos(a) * (m + 26 * (1 - u)), s(a) * (m + 26 * (1 - u))],
                  ],
                  8,
                  j % 2 ? "#FFD257" : "#FFFFFF",
                );
              }
            },
            z,
          ),
        );
      }
    };
    for (const i of [1 - att, att]) {
      if (i === att) burst();
      const [F, N] = HD[i],
        f = P[i].face;
      B.drawPerson(
        Object.assign({}, P[i], {
          doing: "fight",
          face: ["calm", "angry"].includes(f) ? (kick[i] > 0.3 ? "worried" : "angry") : f,
        }),
        X(i),
        y,
        z,
        t,
        {
          seed: sd[i],
          look: Q[1 - i].head,
          dir: dirs[i],
          pose: ps[i],
          reach: i ? { left: F, right: N } : { left: N, right: F },
        },
      );
      late.push(B.lastArms);
    }
    late.forEach((f) => f && f());
  };
  function shoeAt(x, y, k, T) {
    const p = new Path2D();
    p.moveTo(x - 24 * k, y);
    p.bezierCurveTo(x - 27 * k, y - 26 * k, x - 6 * k, y - 32 * k, x + 8 * k, y - 25 * k);
    p.bezierCurveTo(x + 22 * k, y - 23 * k, x + 38 * k, y - 18 * k, x + 36 * k, y);
    p.closePath();
    form(p, T, { s: 6, r: 3 });
    fill(B.rrect(x - 26 * k, y - 5 * k, 64 * k, 8 * k, 4 * k), B.mix(T.b, "#FFFFFF", 0.72));
  }
  B.drawHead = (p, x, y, z, t, lx, ly) =>
    B.at(
      x,
      y,
      () => {
        head(p, t, lx, ly, 0, 0, "back");
        head(p, t, lx, ly, 0);
      },
      z,
    );
})(typeof window !== "undefined" ? window : globalThis);
