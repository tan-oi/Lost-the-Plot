// options.js: the menu. Every option, grouped, with a few words on when to use it.
// The names come from the same tables the films draw from. OPTIONS.md is written from this file, and build.js stops if a name is missing here.
(function (root) {
  const B = root.B,
    P = B.PEOPLE,
    C = B.CREATURES,
    T = B.THINGS;
  // what each thing can turn into. Anything can be normal
  B.STATES = {
    letter: ["open"],
    sun: ["white", "red"],
    money: ["plain", "coin"],
    book: ["open"],
    thermometer: ["hot"],
    brain: ["hot"],
  };
  // [heading, line under it, [setting, kind of option, table, notes]...]
  B.MENU = [
    [
      "people",
      '"people": a list, a number, or "everyone". Each one is { ... } or a name from the cast.',
      [
        ["age", "age", P.age, { kid: "", teen: "", adult: "", old: "stoops a little" }],
        ["build", "build", P.build, { regular: "", thin: "", broad: "", round: "" }],
        ["skin", "skin", P.skin, { light: "", tan: "", brown: "", deep: "", dark: "" }],
        [
          "hair",
          "hair",
          () => {
            const o = Object.assign({}, P.hair);
            delete o.none;
            return o;
          },
          {
            short: "",
            swoop: "",
            curly: "",
            afro: "",
            bob: "",
            long: "",
            bun: "",
            spiky: "",
            bald: "",
            balding: "",
          },
        ],
        [
          "hairColour",
          "hairColour",
          P.hairColour,
          { black: "", brown: "", ginger: "", blonde: "", grey: "", white: "", teal: "", pink: "" },
        ],
        [
          "top, bottom",
          "colour",
          P.colour,
          {
            teal: "",
            red: "",
            yellow: "",
            orange: "",
            purple: "",
            blue: "",
            green: "",
            pink: "",
            white: "",
            navy: "",
            plum: "",
            brown: "",
          },
        ],
        ["extra", "extra", P.extra, { glasses: "", moustache: "", beard: "" }],
        [
          "height",
          "height",
          P.height,
          { regular: "", tall: "really tall", short: "really short, not a kid" },
        ],
        [
          "wears",
          "wears",
          P.wears,
          {
            jumper: "default",
            dress: "",
            coat: "long, open at the front",
            suit: "with a tie: work, weddings, rich",
            uniform: "police, guard, soldier, nurse",
            hoodie: "",
            hat: "with a brim",
            cap: "with uniform it turns into a police cap",
            crown: "king, queen, prince, princess",
          },
        ],
      ],
      [
        '"wears": one thing, or one for the body and one for the head: ["suit", "hat"]. It takes the colour of "top". With several people in a shot, give each a different one, or a different height, so we can tell who is who',
        "holds: a thing they carry through the shot. book, letter, cup and money sit best in a hand",
        "looks_at: camera, person or up. Leave it out and they look at whatever matters",
        "If somebody holds a thing, don't also list it as the shot's thing",
      ],
    ],
    [
      "faces",
      'for people, creatures and things. "face": "happy". Add "turns_to": "surprised" and a person\'s face changes partway through the shot.',
      [
        [
          "face",
          "face",
          P.face,
          {
            happy: "the everyday one",
            calm: "nothing has happened yet",
            delighted: "it worked, a big win",
            surprised: "they just found out",
            worried: "something is off",
            sad: "a loss",
            angry: "a fight",
            thinking: "working it out",
            sly: "up to something, or guilty",
            asleep: "",
            laughing: "eyes squeezed shut",
          },
        ],
      ],
      [],
    ],
    [
      "actions",
      'what a person is "doing".',
      [
        [
          "doing",
          "doing",
          P.doing,
          {
            stand: "default",
            walk: "",
            run: "being late, being chased",
            wave: "hello or goodbye",
            point: "at whatever matters in the shot",
            think: "hand on chin",
            cheer: "arms up",
            hold: "shows a thing to us",
            give: "",
            take: "",
            shrug: "nobody knows",
            look_up: "at the sky or something big",
            talk: "explaining",
            read: 'needs "holds": "book"',
            sit: "on a stool",
            shiver: "cold, ill or scared",
            fight: "takes two people. They swing, block and shove",
            hug: "takes two people, arms round each other",
            cry: "tears, wiping their eyes",
            fall: "feet slip, down they go, seeing stars. In the sky they tumble",
            lie_down:
              'on their back, on a bed at home or in hospital. "face": "asleep" and they sleep',
            swim: "the water comes with them, anywhere",
            climb: "up a ladder",
            ride: "on a bicycle",
          },
        ],
      ],
      [
        "fight and hug: put both people in the shot, in far or two together. Climb, fall, lie down, swim and ride need both hands, so nothing can be held",
      ],
    ],
    [
      "creatures",
      'small friendly blobs that stand for anything. "creatures": [{ "kind": "germ", "count": 5 }]. count: a number, "few" or "many".',
      [
        [
          "kind",
          "kind",
          C.kind,
          {
            blob: "anyone or anything",
            colour: "a colour of light. Give a creature only a colour and it becomes this",
            germ: "illness, trouble",
            cell: "one of the body's own",
            coin: "money that moves",
            air: "a clear bubble: air, gas, atoms",
            star: "an idea, energy",
            letter: "lots of letters or messages",
            fluff: "cloud, wool, a dream",
            block: "a brick, data, a piece of something",
            dog: "an animal, whole body",
            cat: "an animal",
            lion: "an animal",
            cow: "an animal",
            horse: "an animal",
            elephant: "an animal",
            bird: 'an animal. "doing": "float" and it flies',
            fish: "an animal. In a bowl on dry land, unless it is told to float, then it swims",
          },
        ],
        [
          "doing",
          "creatureDoing",
          C.doing,
          {
            sit: "default for blobs",
            float: "also fly and swim",
            hop: "",
            bounce: "gets knocked everywhere (travel through, crowd)",
            run: "",
            sleep: "",
            wobble: "",
            multiply: "one becomes many (crowd only)",
            chase: "catches the others (travel through only)",
            stand: "animals only, their default",
            walk: "animals only",
            eat: "animals only: head down",
          },
        ],
        [
          "colour",
          "creatureColour",
          C.colour,
          {
            red: "",
            orange: "",
            yellow: "",
            green: "",
            blue: "",
            indigo: "",
            violet: "",
            pink: "",
            teal: "",
            white: "",
            gold: "",
            grey: "",
            brown: "",
            black: "",
          },
        ],
      ],
      [
        'the animals are drawn like the people, at their real size next to them, and take faces and colours. Leave the colour out and they look like themselves. "count" works too',
        'an animal beside somebody in travel through goes along with them. A person "doing": "ride" with a horse, elephant, cow or lion in the shot rides it',
      ],
    ],
    [
      "places",
      "where the shot happens. Pick one that suits the words, and come back to the first one at the end.",
      [
        [
          "place",
          "place",
          () => Object.assign({}, B.PLACES, { shop: 1 }),
          {
            ...Object.fromEntries(
              Object.entries(B.PLACES)
                .filter(([, v]) => v.from)
                .map(([k, v]) => [k, v.note]),
            ),
            field: "countryside, farms, any outdoors by day",
            night_hills: "soft night outdoors, bedtime, wonder",
            sky: "among the clouds, no floor",
            space: "planets, big ideas, no floor",
            city_street: "shops, crowds, everyday life",
            room: "home: shelves, a window, a lamp",
            shop: "a room with a counter: buying and selling",
            inside_body: "a soft tunnel for blood, germs, food",
            beach: "sea, sand, holidays, islands",
            underwater: "coral and a sunken ship, no floor",
            forest: "big trees, getting lost, fairy tales",
            desert: "heat, thirst, a long way to go",
            snow: "winter, mountains, cold",
            cave: "dark, hiding, treasure",
            village: "huts, a well, simple life",
            castle: "kings, queens, old stories",
            school: "a classroom: learning, children",
            office: "desks and screens: work",
            hospital: "a bed: ill, hurt, being born",
            kitchen: "cooking, family, food",
          },
        ],
        [
          "time",
          "time",
          B.TIMES,
          {
            day: "bright",
            night: "deep purple",
            sunset: "red and orange, endings",
            pale: "colour not switched on yet",
            hot: "fever, inside the body",
          },
        ],
        [
          "weather, only when they say so, in any outdoor place",
          "weather",
          () => Object.fromEntries(B.WEATHER.map((name) => [name, 1])),
          {
            rain: "getting wet, sad days",
            storm: "heavy rain, dark, lightning",
            snow: "falling snow",
          },
        ],
      ],
    ],
    [
      "things",
      'sun, moon, brain, cup and thermometer have faces already. Any thing can: "face": "happy", or "none".',
      [
        [
          "thing",
          "thing",
          T.def,
          {
            sun: "",
            moon: "",
            tree: "",
            book: "",
            letter: "an envelope, a message, news from someone",
            money: 'a note. "amount": 10 sets the number',
            cup: "tea, coffee, a drink",
            house: "home, a building",
            thermometer: "heat, fever",
            brain: "deciding, knowing",
          },
        ],
        [
          "state",
          "state",
          T.state,
          {
            normal: "any thing",
            white: "sun",
            red: "sun",
            plain: "money as blank paper",
            coin: "money",
            open: "book, letter",
            hot: "thermometer, brain",
          },
        ],
      ],
      [
        "colour: same list as creatures",
        'If you need a thing or an animal that is not listed, just name it in one or two plain words: "thing": "key", "thing": "ship", "creature": "tiger". There are about 800 pictures, so the real thing is better than the closest thing. No faces, states or colours on those',
      ],
    ],
    [
      "shots",
      "how we see it. Mix them. The boiler does all the placing.",
      [
        [
          "shot",
          "shot",
          B.SHOTS,
          {
            far: "start, end, or show where we are. Up to 6 people",
            map: 'where in the world. "from": "london", "to": ["india", "japan"], or only "to". Real places they said out loud, never a guess. A "thing" travels along',
            shadow:
              "somebody scared, and a big dark shape behind them. First the scared person, then who or what it is: a second person, a creature or a thing. For a scary dog say wolf",
            close_face: 'a feeling, or one thing meeting another ("meets": "germ")',
            two_together:
              "talking, giving, comparing. With money, a book, a letter or a cup, one hands it to the other. Exactly two people, or one person and one creature or thing",
            crowd: "everyone does it, it spreads. Fills itself up",
            travel_through:
              "a journey. Creatures stream past, a small thing goes hand to hand, or somebody walks",
            big_reveal: 'the surprise. One thing bursts into what it "becomes"',
          },
        ],
      ],
      [
        '"becomes" (big reveal only): a list of creatures, a thing, or a state. { "thing": "money", "becomes": "plain" }',
      ],
    ],
    [
      "camera",
      '"camera" goes on a shot. Leave it out and the shot moves a little by itself, which is right most of the time. One in four shots at most.',
      [
        [
          "camera",
          "camera",
          B.CAMERAS,
          {
            push_in: "slowly closer: it matters, it gets serious",
            pull_back: "starts close, shows more and more: alone, or the big picture",
            fast_zoom: "holds, then jumps in: a shock, a joke",
            shake: "an earthquake, a chase, a monster, fear",
            follow: "stays with whoever moves. If nobody does, it drifts past them",
            still: "does not move at all: calm, awkward, waiting",
          },
        ],
      ],
      [
        "It never cuts off a face or the words, so with a wide row of people it moves in less. In a crowd it keeps the front row",
      ],
    ],
    [
      "transitions",
      '"transition" goes on the shot that is arriving.',
      [
        [
          "transition",
          "transition",
          B.TRANSITIONS,
          {
            ring: "default. A bouncy circle closes and opens",
            wipe: 'a stripe sweeps past: "and then", lists, quick steps',
            fade: "through black: time passes, sad or tense",
            cut: "no warning: a shock, a joke",
          },
        ],
      ],
      [
        'Two values turn one into the other during a shot: "time": ["day", "sunset"], or "state": ["white", "red"]',
      ],
    ],
    [
      "moods",
      'one "mood" for the whole film. It picks the music.',
      [
        [
          "mood",
          "mood",
          B.MOODS,
          {
            science: "curious, bouncy: how things work",
            story: "plucked strings, rising tension, a gallop: fiction, danger, feelings",
            true_stories: "a steady beat, like a heist: money, history, real people",
          },
        ],
      ],
    ],
  ];
  const tb = (t) => (typeof t === "function" ? t() : t),
    nice = (k) => k.replace(/_/g, " ");
  B.table = (kind) => {
    for (const [, , rows] of B.MENU) for (const r of rows) if (r[1] === kind) return tb(r[2]);
    return {};
  };
  // names in the tables with no line here, or lines here with no part behind them. Should always be empty
  B.menuGaps = () => {
    const out = [];
    for (const [g, , rows] of B.MENU)
      for (const [f, , t, notes] of rows) {
        const a = Object.keys(tb(t)),
          b = Object.keys(notes);
        a.filter((k) => !b.includes(k)).forEach((k) =>
          out.push(`${g}: "${k}" (${f}) is in the box but not on the menu`),
        );
        b.filter((k) => !a.includes(k)).forEach((k) =>
          out.push(`${g}: "${k}" (${f}) is on the menu but not in the box`),
        );
      }
    return out;
  };
  B.menuText = () => {
    let s = `# Shot list options

You write a list of shots as JSON. Our code draws the film. Pick only from these names. Never give positions, sizes or anything not listed here.

\`\`\`json
{ "title": "A cup of tea", "mood": "story",
  "cast": { "gran": { "age": "old", "hair": "bun", "top": "red" } },
  "shots": [
    { "shot": "far", "place": "night hills", "people": [{ "who": "gran", "doing": "wave" }], "thing": "moon", "says": "she waited up all night", "seconds": 4 },
    { "shot": "close face", "place": "room", "people": [{ "who": "gran", "face": "worried" }], "thing": "cup", "says": "and her tea went cold", "seconds": 4, "transition": "fade" }
  ] }
\`\`\`

- says: the words on screen, one short line per shot, in the teller's own words
- seconds: 1.2 to 20. Most shots want 3 to 7
- voice: the name of this line's audio clip. The shot then lasts as long as the clip, and seconds is ignored
- cast: people you use more than once. Name them in "who"
- forgot: next to "shots", not inside one. Up to 3 short questions for what the teller said they forgot or don't know. They get a quiet card at the very end. Leave it out if they forgot nothing
- Only people, creatures and things that are in the shot get drawn. Leave a setting out and it gets a sensible value
`;
    // options with nothing to say about them share a line
    for (const [g, line, rows, more] of B.MENU) {
      s += `\n## ${g}\n${line}\n`;
      for (const [f, , t, notes] of rows) {
        const ks = Object.keys(tb(t)),
          said = ks.filter((k) => notes[k]),
          rest = ks
            .filter((k) => !notes[k])
            .map(nice)
            .join(", ");
        if (said.length < 2)
          s += `\n${f}: ${ks.map((k) => nice(k) + (notes[k] ? ` (${notes[k]})` : "")).join(", ")}\n`;
        else
          s += `\n${f}:\n${said.map((k) => `- ${nice(k)}: ${notes[k]}`).join("\n")}\n${rest ? `- ${rest}\n` : ""}`;
      }
      if (more) s += "\n" + more.map((m) => m + "\n").join("\n");
    }
    return s;
  };
})(typeof window !== "undefined" ? window : globalThis);
