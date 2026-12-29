import { finishDrawings, openFilm, type Film, type KitName, type Shapes } from "@/engine";
import { askServer } from "./ask-server";
import { whatHappenedIn, type Before } from "./before";
import { styleOf, type Book, type BookInfo, type Clip } from "./book";
import { chooseLook } from "./choose-look";
import { drawThings, type DrawingNews, type Thing } from "./draw-things";
import { joinFilms } from "./movie";
import { loadPicture } from "./pictures";
import { readAloud } from "./read-aloud";

// From words to a clip, and from clips to films we can play.

const pictureWidth = 640;
const pictureHeight = 360;
const longestFilm = 300_000; // milliseconds. Our server stops after 5 minutes.

const openFilms = new Map<string, Promise<Film>>();

export type ClipOrder = {
  words: string;
  /** Day one has no look yet. Then Sarvam picks one. */
  style: KitName | null;
  info?: BookInfo;
  earlier: Clip[];
  /** The drawings we already have. */
  drawings: Shapes;
  onStyle: (style: KitName) => void;
  onDrawing: (news: DrawingNews) => void;
};

/**
 * Words and the days before → our server writes the film → every special thing gets its drawing,
 * and every scene gets its voice → we open the film and take a picture of it.
 */
export async function makeClip(order: ClipOrder) {
  const { words, earlier, drawings, onDrawing } = order;
  const style = order.style ?? (await chooseLook(words, order.info));
  if (!order.style) order.onStyle(style);

  const { film: plan, toDraw } = await askForFilm(words, style, whatHappenedIn(earlier, style));
  const [shapes, voices] = await Promise.all([
    drawThings(toDraw, drawings, onDrawing),
    readAloud(plan),
  ]);
  const list = await finishDrawings(style, plan, shapes);
  const id = crypto.randomUUID();
  const film = await remember(id, () => openFilm(style, list, { voices }));
  const picture = takePicture(film);
  await loadPicture(picture);
  return { id, words, film: list, picture, voices } satisfies Clip;
}

type Plan = { film: object; toDraw: Thing[] };

async function askForFilm(words: string, style: KitName, before: Before): Promise<Plan> {
  const { ok, answer } = await askServer({
    path: "/api/film",
    body: { text: words, kit: style, before },
    name: "film",
    longestWait: longestFilm,
  });
  if (!ok) throw new Error(answer.problem);
  return answer;
}

export const openClip = (clip: Clip) =>
  remember(clip.id, () => openFilm(styleOf(clip), clip.film, { voices: clip.voices }));

/** Opens the days one by one, so the page stays smooth. */
export async function openMovie(book: Book) {
  const films: Film[] = [];
  for (const clip of book.clips) films.push(await openClip(clip));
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
