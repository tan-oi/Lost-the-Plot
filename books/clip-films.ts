import { openFilm, type Film, type KitName } from "@/engine";
import { whatHappenedIn, type Before } from "./before";
import type { Book, Clip } from "./book";
import { joinFilms } from "./movie";
import { loadPicture } from "./pictures";

// From words to a clip, and from clips to films we can play.

const pictureWidth = 640;
const pictureHeight = 360;

const openFilms = new Map<string, Promise<Film>>();

export type ClipOrder = { words: string; style: KitName; earlier: Clip[] };

/** Words and the days before → our server writes the film → we open it and take a picture of it. */
export async function makeClip({ words, style, earlier }: ClipOrder): Promise<Clip> {
  const list = await askForFilm(words, style, whatHappenedIn(earlier, style));
  const id = crypto.randomUUID();
  const film = await remember(id, () => openFilm(style, list));
  const picture = takePicture(film);
  await loadPicture(picture);
  return { id, words, film: list, picture };
}

async function askForFilm(words: string, style: KitName, before: Before): Promise<object> {
  const response = await fetch("/api/film", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: words, kit: style, before }),
  });
  const answer = await response.json();
  if (!response.ok) throw new Error(answer.problem);
  return answer.film;
}

export const openClip = (clip: Clip, style: KitName) =>
  remember(clip.id, () => openFilm(style, clip.film));

/** Opens the days one by one, so the page stays smooth. */
export async function openMovie(book: Book) {
  const films: Film[] = [];
  for (const clip of book.clips) films.push(await openClip(clip, book.style));
  return joinFilms(book.title, films);
}

/** Opening a film takes a few seconds, so we do it only once. */
function remember(id: string, open: () => Promise<Film>) {
  const earlier = openFilms.get(id);
  if (earlier) return earlier;
  const opening = open();
  openFilms.set(id, opening);
  opening.catch(() => openFilms.delete(id));
  return opening;
}

export function takePicture(film: Film) {
  film.draw(film.cover.from, { words: false });
  const small = document.createElement("canvas");
  small.width = pictureWidth;
  small.height = pictureHeight;
  small.getContext("2d")!.drawImage(film.canvas, 0, 0, pictureWidth, pictureHeight);
  return small.toDataURL("image/jpeg", 0.8);
}

/** The colour at the top of a picture, made darker so white words are easy to read on it. */
export function colourOf(picture: CanvasImageSource) {
  const one = document.createElement("canvas");
  one.width = one.height = 1;
  const brush = one.getContext("2d")!;
  brush.imageSmoothingQuality = "high";
  brush.drawImage(picture, 0, 0, pictureWidth, pictureHeight / 4, 0, 0, 1, 1);
  const [red, green, blue] = brush.getImageData(0, 0, 1, 1).data;
  return `rgb(${[red, green, blue].map((part) => Math.round(part * 0.5 + 8)).join(" ")})`;
}
