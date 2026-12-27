import { clamp } from "@/app/books/ink/math";
import { drawFilm } from "./draw-film";

// A black hole of ink. It grows over the page, and then a film opens inside it, like an eye.

const ink = "#0b0b0b";
export const sharpness = () => Math.min(1.5, devicePixelRatio || 1);

export type Hole = {
  x: number;
  y: number;
  /** The size of the black dot. 0 = no dot. */
  radius: number;
  /** 0 = only the dot, 1 = black covers everything. */
  cover: number;
  /** 0 = no film, 1 = the film fills everything. */
  open: number;
  /** 0 = calm dots around it, 1 = the dots spread out. */
  wide: number;
  /** The film in it, and where the important thing is: 0 = left, 1 = right. */
  video: HTMLVideoElement | null;
  focus: number;
};

export const newHole = (): Hole => ({
  x: 0,
  y: 0,
  radius: 0,
  cover: 0,
  open: 0,
  wide: 0,
  video: null,
  focus: 0.5,
});

/** `now` is in milliseconds. With `isCalm` nothing moves by itself. */
export function drawHole(canvas: HTMLCanvasElement, hole: Hole, now: number, isCalm: boolean) {
  const brush = canvas.getContext("2d")!;
  const scale = sharpness();
  const width = canvas.width / scale;
  const height = canvas.height / scale;
  brush.setTransform(scale, 0, 0, scale, 0, 0);
  brush.clearRect(0, 0, width, height);
  if (hole.radius <= 0 && hole.cover <= 0) return;

  const farthest = Math.hypot(Math.max(hole.x, width - hole.x), Math.max(hole.y, height - hole.y));
  if (hole.open < 1) drawInk(brush, hole, { width, farthest, time: isCalm ? 0 : now / 1000 });
  if (hole.open <= 0 || !hole.video) return;

  brush.save();
  if (hole.open < 1) {
    circle(brush, hole.x, hole.y, hole.open * farthest * 1.02);
    brush.clip();
  }
  drawFilm(brush, hole.video, hole.focus, { width, height });
  brush.restore();
}

type Room = { width: number; farthest: number; time: number };

function drawInk(brush: CanvasRenderingContext2D, hole: Hole, room: Room) {
  const size = hole.radius / 34;
  const dot = Math.max(0, hole.radius + hole.wide * 19 * Math.max(0.5, size));
  const radius = dot + hole.cover * 1.05 * room.farthest;
  brush.fillStyle = ink;
  if (hole.cover < 0.8) drawDotsAround(brush, hole, { radius, size, ...room });
  circle(brush, hole.x, hole.y, radius);
  brush.fill();
}

/** The small dots: a soft edge, and a thin line to the left and the right. */
function drawDotsAround(
  brush: CanvasRenderingContext2D,
  hole: Hole,
  { radius, size, width, time }: Room & { radius: number; size: number },
) {
  const step = size < 0.8 ? 5 : 7;
  const rows = Math.ceil((125 * size) / step);
  const columns = Math.ceil(Math.min(width, 1100) / 2 / step);
  const [cosLean, sinLean] = [Math.cos(-0.13), Math.sin(-0.13)];

  for (let row = -rows; row <= rows; row++) {
    for (let column = -columns; column <= columns; column++) {
      const x = column * step;
      const y = row * step;
      const far = Math.hypot(x, y);
      if (far < radius + 4) continue;
      const along = Math.abs(x * cosLean + y * sinLean);
      const beside = -x * sinLean + y * cosLean;

      const ripple = 0.78 + 0.22 * Math.sin(Math.atan2(y, x) * 3 - time * 2.4 + far * 0.09);
      const edge = Math.exp(-(far - radius - 4) / ((9 + hole.wide * 6) * size)) * ripple;
      const line =
        Math.exp(-((beside / ((2.6 + hole.wide * 2) * Math.max(0.6, size))) ** 2)) *
        Math.exp(-along / ((34 + hole.wide * 200) * size)) *
        (0.55 + 0.45 * hole.wide);
      const strength = clamp(Math.max(edge, line));
      if (strength < 0.07) continue;
      circle(brush, hole.x + x, hole.y + y, ((0.4 + strength * 3) * step) / 7);
      brush.fill();
    }
  }
}

function circle(brush: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  brush.beginPath();
  brush.arc(x, y, radius, 0, Math.PI * 2);
}
