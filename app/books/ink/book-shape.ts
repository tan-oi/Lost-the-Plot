import type { Shape } from "./dots";
import { middleOf, type Box } from "./math";
import { readPixels, type Picture } from "./pixels";

// The dots as a book: a flat grid with the colours of the cover, turned a little.

export type Tilt = { sideways: number; upwards: number };

// The same numbers as in parts/book-3d.tsx, so the dots land exactly on the real book.
export const bookWidth = 168;
const bookHeight = 248;
const eyeDistance = 1100;
const halfThickness = 15;

type Options = { count: number; stage: Box; unit: number; cover: Picture; tilt: Tilt };

export function makeBookShape({ count, stage, unit, cover, tilt }: Options): Shape {
  const pixels = readPixels(cover, 56, 82);
  const columns = Math.round(Math.sqrt((count * bookWidth) / bookHeight));
  const rows = Math.floor(count / columns);
  const width = bookWidth * unit;
  const height = bookHeight * unit;
  const size = (width / columns) * 0.66;
  const middle = middleOf(stage);
  const [cosSide, sinSide] = [Math.cos(tilt.sideways), Math.sin(tilt.sideways)];
  const [cosUp, sinUp] = [Math.cos(tilt.upwards), Math.sin(tilt.upwards)];

  return function putDot(index, dot) {
    const row = rows - 1 - Math.floor(index / columns);
    if (row < 0) return hideDot(dot);
    const across = ((index % columns) + 0.5) / columns;
    const down = (row + 0.5) / rows;

    // Turn the page like CSS does: rotateX, then rotateY, then perspective.
    const flatX = (across - 0.5) * width;
    const flatY = (down - 0.5) * height;
    const depth = halfThickness * unit;
    const y = flatY * cosUp - depth * sinUp;
    const tilted = flatY * sinUp + depth * cosUp;
    const x = flatX * cosSide + tilted * sinSide;
    const near = -flatX * sinSide + tilted * cosSide;
    const zoom = (eyeDistance * unit) / (eyeDistance * unit - near);

    dot[0] = middle.x + x * zoom;
    dot[1] = middle.y + y * zoom;
    dot[2] = size * zoom;
    const at = ((down * pixels.height) | 0) * pixels.width + ((across * pixels.width) | 0);
    for (let colour = 0; colour < 3; colour++) dot[3 + colour] = pixels.colours[at * 4 + colour];
  };

  function hideDot(dot: Float32Array) {
    dot[0] = middle.x;
    dot[1] = middle.y;
    dot[2] = 0;
  }
}
