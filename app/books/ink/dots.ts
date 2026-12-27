import { clamp, mix, scatter, smooth } from "./math";

// A few thousand dots of ink. The same dots are the book and the orb:
// when the screen changes, they fly from one shape to the other.

/** Puts dot number `index` in its place: x, y, size, red, green, blue. */
export type Shape = (index: number, dot: Float32Array) => void;

export const flightSeconds = 1.1;
const numbersPerDot = 6;

export type Dots = ReturnType<typeof createDots>;

export function createDots(count: number) {
  const start = new Float32Array(count * numbersPerDot);
  const now = new Float32Array(count * numbersPerDot);
  const dot = new Float32Array(numbersPerDot);
  const early = Float32Array.from({ length: count }, (_, i) => scatter(i));
  const swirl = Float32Array.from({ length: count }, (_, i) => scatter(i + 7000));
  let flownFor = flightSeconds;

  return { count, flyFrom, land, move, paint, isFlying: () => flownFor < flightSeconds };

  /** The dots are now in this shape, and will fly to the next one. */
  function flyFrom(shape: Shape) {
    if (flownFor >= flightSeconds) {
      for (let i = 0; i < count; i++) {
        shape(i, dot);
        now.set(dot, i * numbersPerDot);
      }
    }
    start.set(now);
    flownFor = 0;
  }

  /** Ends the flight right now. */
  function land() {
    flownFor = flightSeconds;
  }

  function move(seconds: number) {
    flownFor = Math.min(flightSeconds, flownFor + seconds);
  }

  function paint(brush: CanvasRenderingContext2D, shape: Shape, middle: { x: number; y: number }) {
    const part = flownFor / flightSeconds;
    for (let i = 0; i < count; i++) {
      shape(i, dot);
      if (part < 1) {
        fly(i, part, middle);
        now.set(dot, i * numbersPerDot);
      }
      if (dot[2] < 0.12) continue;
      brush.fillStyle = `rgb(${dot[3] | 0},${dot[4] | 0},${dot[5] | 0})`;
      brush.beginPath();
      brush.arc(dot[0], dot[1], dot[2], 0, Math.PI * 2);
      brush.fill();
    }
  }

  /** Moves the dot back towards where it came from. On the way it turns around the middle. */
  function fly(index: number, part: number, middle: { x: number; y: number }) {
    const own = smooth(clamp(part * 1.55 - early[index] * 0.35 - swirl[index % 37] * 0.2));
    if (own >= 1) return;
    const from = index * numbersPerDot;
    const halfway = Math.sin(own * Math.PI);
    const x = mix(start[from], dot[0], own) - middle.x;
    const y = mix(start[from + 1], dot[1], own) - middle.y;
    const angle = halfway * (0.5 + swirl[index] * 0.7);
    const spread = 1 - halfway * 0.18 + halfway * (early[index] - 0.4) * 0.5;
    dot[0] = middle.x + (x * Math.cos(angle) - y * Math.sin(angle)) * spread;
    dot[1] = middle.y + (x * Math.sin(angle) + y * Math.cos(angle)) * spread;
    dot[2] = mix(start[from + 2], dot[2], own) * (1 - halfway * 0.42);
    for (let colour = 3; colour < 6; colour++) {
      dot[colour] = mix(start[from + colour], dot[colour], own);
    }
  }
}
