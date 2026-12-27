import colorEightyDays from "@/backstage/samples/color/80-days.json";
import colorKabuliwala from "@/backstage/samples/color/kabuliwala.json";
import whyWeSleep from "@/backstage/samples/color/why-we-sleep.json";
import paperEightyDays from "@/backstage/samples/paper/80-days.json";
import paperKabuliwala from "@/backstage/samples/paper/kabuliwala.json";
import seaDay1 from "@/backstage/samples/paper/sea-day-1.json";
import seaDay2 from "@/backstage/samples/paper/sea-day-2.json";
import seaDay3 from "@/backstage/samples/paper/sea-day-3.json";
import { newBook, type Book, type Clip } from "./book";

// A shelf with books in it, to show the app without making new films: /books?samples
// The pictures are made by backstage/scripts/sample-pictures.mjs

type SampleFilm = { scenes?: Line[]; shots?: Line[] };
type Line = { says?: string; lines?: string[] };

/** One book with three days. New visitors find it on their shelf. */
export const makeSampleBook = (): Book => ({
  ...newBook("The Old Man and the Sea", "Ernest Hemingway"),
  isSample: true,
  style: "paper",
  colour: "#1f4a5c",
  clips: [
    makeClip("paper-sea-day-1", seaDay1),
    makeClip("paper-sea-day-2", seaDay2),
    makeClip("paper-sea-day-3", seaDay3),
  ],
});

export function makeSampleBooks(): Book[] {
  return [
    makeSampleBook(),
    {
      ...newBook("Kabuliwala", "Rabindranath Tagore"),
      style: "color",
      colour: "#7a3b2a",
      clips: [makeClip("color-kabuliwala", colorKabuliwala)],
    },
    {
      ...newBook("Why We Sleep", "Matthew Walker"),
      style: "color",
      colour: "#2f2f66",
      clips: [makeClip("color-why-we-sleep", whyWeSleep)],
    },
    {
      ...newBook("Around the World in Eighty Days", "Jules Verne"),
      style: "paper",
      colour: "#8a5a1f",
      isFinished: true,
      clips: [makeClip("paper-80-days", paperEightyDays)],
    },
    {
      ...newBook("The Kabuliwala, again", "Rabindranath Tagore"),
      style: "paper",
      colour: "#4a2f57",
      isFinished: true,
      clips: [makeClip("paper-kabuliwala", paperKabuliwala)],
    },
    {
      ...newBook("Eighty Days", "Jules Verne"),
      style: "color",
      colour: "#22646b",
      isFinished: true,
      clips: [makeClip("color-80-days", colorEightyDays)],
    },
  ];
}

function makeClip(name: string, film: SampleFilm): Clip {
  return { id: name, words: wordsIn(film), film, picture: `/samples/${name}.jpg` };
}

/** Everything the film says, as if they had said it. The stars only mark the big words. */
function wordsIn({ scenes, shots }: SampleFilm) {
  const lines = (scenes ?? shots ?? []).map((line) => line.says ?? line.lines?.join(" ") ?? "");
  return `${lines.filter(Boolean).join(". ").replaceAll("*", "")}.`;
}
