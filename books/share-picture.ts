import type { Film, FilmScene } from "@/engine";
import type { Clip } from "./book";
import { fitText, pageFont } from "./lettering";

// The pictures that people send to their friends: one for a day, and a poster for a finished book.

export const shareSizes = {
  day: { width: 1080, height: 1920 },
  poster: { width: 1080, height: 1620 },
};

const ink = "#0b0b0b";
const paper = "#f1f1f0";
const soft = "#666664";
const edge = 70;
const textWidth = 940;

/**
 * The scenes they can choose from, and the words for each one. If there is something they didn't
 * know yet, that question comes first. Then their own lines, from the end of the film to its start.
 * Close scenes go before the others, because our pictures cut off the sides of a wide one.
 */
export function shareScenes(film: Film, clip: Clip): FilmScene[] {
  const lines = film.scenes.filter(({ says }) => says).reverse();
  const scenes = [
    ...lines.filter(({ isClose }) => isClose),
    ...lines.filter(({ isClose }) => !isClose),
  ];
  const best = scenes[0] ?? { says: film.title, at: film.cover.from, isClose: false, middle: 0.5 };
  const [question] = (clip.film as { forgot?: string[] }).forgot ?? [];
  if (question) return [{ ...best, says: question }, ...scenes];
  return scenes.length > 0 ? scenes : [best];
}

type Scene = Pick<FilmScene, "says" | "at" | "middle">;

type DayPicture = { film: Film; scene: Scene; day: number; title: string };

/** Their words, and the film inside the black dot. */
export function paintDay(canvas: HTMLCanvasElement, { film, scene, day, title }: DayPicture) {
  const brush = startPicture(canvas, "day", paper);
  const middle = { x: canvas.width / 2, y: 1150 };
  const radius = 432;

  brush.fillStyle = ink;
  writeLines(brush, scene.says, { mostLines: 4, biggest: 130, weight: 500, bottom: 610 });

  paintDots(brush, middle, radius);
  brush.save();
  brush.beginPath();
  brush.arc(middle.x, middle.y, radius, 0, Math.PI * 2);
  brush.clip();
  paintScene(brush, film, scene, {
    x: middle.x - radius,
    y: middle.y - radius,
    size: radius * 2,
  });
  brush.restore();

  brush.fillStyle = soft;
  brush.font = `500 42px ${pageFont()}`;
  brush.fillText(`Day ${day} of`, edge, 1706);
  brush.fillStyle = ink;
  paintName(brush, 1706);
  // A long title gets two smaller lines.
  const room = { width: textWidth, mostLines: 1, biggest: 90, smallest: 60 };
  const isLong = fitText(brush, title, room).lines.length > 1;
  const lines = isLong ? { mostLines: 2, biggest: 65 } : { mostLines: 1, biggest: 90 };
  writeLines(brush, title, { ...lines, weight: 600, top: 1710 });
}

type Poster = { film: Film; scene: Scene; title: string; director: string };

/** The scene melts into ink, so the title never covers a face. */
export function paintPoster(canvas: HTMLCanvasElement, { film, scene, title, director }: Poster) {
  const brush = startPicture(canvas, "poster", ink);
  const { width, height } = canvas;
  paintScene(brush, film, scene, { x: 0, y: 0, size: width });
  const shadeTop = width * 0.66;
  const shade = brush.createLinearGradient(0, shadeTop, 0, width);
  shade.addColorStop(0, "rgb(11 11 11 / 0)");
  shade.addColorStop(1, ink);
  brush.fillStyle = shade;
  brush.fillRect(0, shadeTop, width, width - shadeTop + 1);

  brush.fillStyle = "white";
  writeLines(brush, title, { mostLines: 3, biggest: 170, weight: 600, bottom: height - 196 });
  const by = `As remembered by ${director.trim() || "me"}`;
  const { size } = fitText(brush, by, { width: 620, mostLines: 1, biggest: 45 });
  brush.font = `500 ${size}px ${pageFont()}`;
  brush.fillText(by, edge, height - 78);
  paintName(brush, height - 78);
}

function startPicture(canvas: HTMLCanvasElement, kind: keyof typeof shareSizes, colour: string) {
  // A new size also clears the canvas.
  Object.assign(canvas, shareSizes[kind]);
  const brush = canvas.getContext("2d")!;
  brush.fillStyle = colour;
  brush.fillRect(0, 0, canvas.width, canvas.height);
  return brush;
}

type Square = { x: number; y: number; size: number };

/** Paints a part of one scene. A film is wide, and our place for it is a square. */
function paintScene(brush: CanvasRenderingContext2D, film: Film, scene: Scene, place: Square) {
  film.draw(scene.at, { words: false });
  const { width, height } = film.canvas;
  const { x, y, size } = place;
  const left = Math.max(0, Math.min(width - height, scene.middle * width - height / 2));
  brush.drawImage(film.canvas, left, 0, height, height, x, y, size, size);
}

type Lines = { mostLines: number; biggest: number; weight: number } & (
  | { top: number } // the lines start under here
  | { bottom: number } // the last line stands here
);

function writeLines(brush: CanvasRenderingContext2D, text: string, room: Lines) {
  brush.letterSpacing = `${room.biggest * -0.04}px`;
  const { lines, size } = fitText(brush, text, { width: textWidth, ...room });
  const step = size * 0.98;
  const first = "top" in room ? room.top + step : room.bottom - (lines.length - 1) * step;
  brush.font = `${room.weight} ${size}px ${pageFont()}`;
  lines.forEach((line, i) => brush.fillText(line, edge, first + i * step));
  brush.letterSpacing = "0px";
}

/** Our name and its dot, on the right side. */
function paintName(brush: CanvasRenderingContext2D, bottom: number) {
  const right = brush.canvas.width - edge;
  brush.font = `600 38px ${pageFont()}`;
  brush.textAlign = "right";
  brush.fillText("Lost the Plot", right - 24, bottom);
  brush.textAlign = "left";
  brush.beginPath();
  brush.arc(right - 9, bottom - 8, 9, 0, Math.PI * 2);
  brush.fill();
}

/** The black dot with small dots around it, and the wave of a voice on both sides. */
function paintDots(
  brush: CanvasRenderingContext2D,
  middle: { x: number; y: number },
  radius: number,
) {
  const step = 19;
  brush.fillStyle = ink;
  brush.beginPath();
  for (let row = -32; row <= 32; row++) {
    for (let column = -28; column <= 28; column++) {
      const [x, y] = [column * step, row * step];
      const far = Math.hypot(x, y);
      if (far < radius + 16) continue;
      const ripple = 0.72 + 0.28 * Math.sin(Math.atan2(y, x) * 5 + far * 0.03);
      const soften = Math.exp(-(far - radius - 10) / 46) * ripple;
      const wave = Math.exp(-((y / 44) ** 2)) * 0.8;
      const strength = Math.max(soften, wave);
      if (strength > 0.09) {
        addDot(brush, middle.x + x, middle.y + y, step * 0.46 * Math.min(1, strength));
      }
    }
  }
  addDot(brush, middle.x, middle.y, radius + 10);
  brush.fill();
}

function addDot(brush: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  brush.moveTo(x + radius, y);
  brush.arc(x, y, radius, 0, Math.PI * 2);
}
