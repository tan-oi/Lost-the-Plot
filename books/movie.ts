import type { Film, Sound } from "@/engine";
import { fitText, pageFont } from "./lettering";

// Joins the films of all days into one movie. The result is a normal film,
// so our player and our MP4 maker can use it without knowing that it is a movie.

const titleSeconds = 2.8;

type Part = { film: Film; start: number };

export function joinFilms(title: string, films: Film[]): Film {
  const canvas = document.createElement("canvas");
  canvas.width = films[0].canvas.width;
  canvas.height = films[0].canvas.height;
  const brush = canvas.getContext("2d", { alpha: false })!;

  const parts = placeInTime(films);
  const last = parts.at(-1)!;

  return {
    title,
    canvas,
    seconds: last.start + last.film.seconds,
    problems: films.flatMap((film) => film.problems),
    cover: { from: last.start + last.film.cover.from, to: last.start + last.film.cover.to },
    scenes: parts.flatMap(({ film, start }) =>
      film.scenes.map((scene) => ({ ...scene, at: start + scene.at })),
    ),
    sound: () => joinSounds(parts),
    draw(second, options) {
      if (second < titleSeconds) return paintTitle(brush, title, films[0]);
      const part = parts.findLast(({ start }) => start <= second) ?? parts[0];
      part.film.draw(second - part.start, options);
      brush.drawImage(part.film.canvas, 0, 0);
    },
  };
}

function placeInTime(films: Film[]): Part[] {
  let start = titleSeconds;
  return films.map((film) => {
    const part = { film, start };
    start += film.seconds;
    return part;
  });
}

function paintTitle(brush: CanvasRenderingContext2D, title: string, film: Film) {
  const { width, height } = brush.canvas;
  film.draw(film.cover.from, { words: false });
  brush.drawImage(film.canvas, 0, 0);
  brush.fillStyle = "rgb(5 6 12 / 0.55)";
  brush.fillRect(0, 0, width, height);

  const { lines, size } = fitText(brush, title, {
    width: width * 0.86,
    mostLines: 3,
    biggest: 230,
  });
  brush.font = `500 ${size}px ${pageFont()}`;
  brush.fillStyle = "white";
  brush.textAlign = "center";
  brush.textBaseline = "middle";
  const lineHeight = size * 0.92;
  const top = height / 2 - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, i) => brush.fillText(line, width / 2, top + i * lineHeight));
}

function joinSounds(parts: Part[]): Sound {
  const sounds = parts.map(({ film, start }) => ({ start, sound: film.sound() }));
  const { rate } = sounds[0].sound;
  const last = parts.at(-1)!;
  const length = Math.ceil((last.start + last.film.seconds) * rate);
  const left = new Float32Array(length);
  const right = new Float32Array(length);
  for (const { start, sound } of sounds) {
    mixIn(left, sound.left, start * rate, sound.rate / rate);
    mixIn(right, sound.right, start * rate, sound.rate / rate);
  }
  return { left, right, rate };
}

/** Adds one sound into a longer one. `speed` is not 1 when the two have a different rate. */
function mixIn(target: Float32Array, sound: Float32Array, from: number, speed: number) {
  const start = Math.round(from);
  const length = Math.min(target.length - start, Math.floor(sound.length / speed));
  for (let i = 0; i < length; i++) target[start + i] += sound[Math.floor(i * speed)];
}
