// The books of the landing page. Every film here was made by the app.
// backstage/scripts/landing-films.mjs records them into public/films.

export const oldMan = {
  title: "The Old Man and the Sea",
  scene: "sea-boat",
  focus: 0.54,
  words: "He rows out alone, way too far. Eighty-four days without a fish does that to you.",
};
const kabuliwala = {
  title: "Kabuliwala",
  scene: "kabuliwala",
  focus: 0.36,
  words: "This huge man from Kabul shows up. She is terrified of him. For about five minutes.",
};
const eightyDays = {
  title: "Around the World in 80 Days",
  scene: "elephant-color",
  focus: 0.55,
  words: "The train tracks just stop. So he buys an elephant. As you do.",
};
const whyWeSleep = {
  title: "Why We Sleep",
  scene: "sleeping-fish",
  focus: 0.42,
  words: "Everybody sleeps. Even fish. So it has to be doing something important.",
};

export const anyBooks = [oldMan, kabuliwala, eightyDays, whyWeSleep];

export const finishedBooks = [
  { ...kabuliwala, film: "kabuliwala-film" },
  { ...oldMan, film: "sea" },
  { ...eightyDays, film: "80-days-film" },
];
