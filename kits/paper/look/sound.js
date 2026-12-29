// The sound of the paper film: the kit's own music, plus a noise for everything that lands.

// layouts.js says what lands and when: ["pop", second, side]. Here is how each one sounds.
const oldNoises = B.noisesMore;
B.noisesMore = (S, tools) => {
  oldNoises(S, tools);
  const { put, no, ring, thump } = tools;
  const fall = (u) => (1 - u) ** 3;
  S.paper_kick = (t) => thump(t, 0.75, 54);
  S.paper_thup = (t, side) => {
    thump(t, 0.24, 105);
    no(t, 0.09, 0.4, 0.65, 0.3, side, fall);
  };
  // a small bubble that goes up
  S.paper_pop = (t, side) =>
    put(
      t,
      0.09,
      side,
      0,
      (x) => 0.2 * Math.sin(tools.TAU * (380 * x + 3200 * x * x)) * Math.exp(-x * 26),
    );
  S.paper_wsh = (t, side) => no(t, 0.5, 0.3, 0.08, 0.5, side);
  S.paper_pen = (t) => S.scratch(t, 1);
  S.paper_low = (t) => thump(t, 0.6, 40);
  S.paper_chime = (t) => {
    ring(t, 1568, 0.09, 5, -0.2);
    ring(t + 0.09, 2093, 0.07, 5, 0.2);
  };
  S.paper_rust = (t, side) => no(t, 0.14, 0.5, 0.3, 0.22, side, fall);
};

function makeSound(film, list) {
  const mood = B.pick(B.MOODS, list.mood, "suspense", "mood");
  const shots = list.scenes.map((scene, i) => ({
    start: film.starts[i],
    dur: scene.s,
    feel: scene.feel ?? "calm",
  }));
  const events = film.sounds().map(([kind, t, side]) => ({
    kind: `paper_${kind}`,
    t,
    v: Math.max(-0.8, Math.min(0.8, side)),
  }));
  // Every new sheet of paper that comes in
  for (const start of film.starts.slice(1))
    events.push({ kind: "paper", t: Math.max(0, start - 0.32) });

  // The music gets quiet while somebody speaks.
  const voices = list.scenes.flatMap(({ voice }, i) =>
    voice ? [{ at: film.starts[i] + VOICE_LEAD, clip: voice }] : [],
  );
  const speaking = voices.map(({ at, clip }) => [at, at + clip.seconds]);
  const music = B.score(mood, film.seconds, { shots, events, silences: [], voices: speaking });
  return B.addVoices(music, voices);
}
