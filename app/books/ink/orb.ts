import type { Shape } from "./dots";
import { between, clamp } from "./math";

// The orb: a turning ball of black ink. It gets bigger bumps when the voice is loud.

const ink = 11;

export type OrbPlace = { x: number; y: number; radius: number };

export function createOrb(count: number) {
  const ball = Array.from({ length: count }, (_, i) => pointOnBall(i, count));
  let gulp = 0;
  let time = 0;

  return { swallow, move, makeShape };

  /** The orb gets bigger for a moment, like after eating something. */
  function swallow() {
    gulp = 1;
  }

  function move(seconds: number) {
    time += seconds;
    gulp *= Math.exp(-seconds * 5);
  }

  function makeShape(place: OrbPlace, loudness: number): Shape {
    const radius = place.radius * (1 + gulp * 0.12);
    const size = radius * Math.sqrt(12.57 / count);
    const [cosTurn, sinTurn] = [Math.cos(time * 0.42), Math.sin(time * 0.42)];
    const [cosLean, sinLean] = [Math.cos(-0.32), Math.sin(-0.32)];

    return function putDot(index, dot) {
      const [px, py, pz] = ball[index];
      const turnedX = px * cosTurn + pz * sinTurn;
      const z = pz * cosTurn - px * sinTurn;
      const y = py * cosLean - turnedX * sinLean * 0.6;
      const x = turnedX + py * sinLean * 0.6;

      const bump =
        Math.sin(px * 4.2 + time * 2.6) * Math.sin(py * 5.1 - time * 3.1) +
        0.6 * Math.sin(pz * 7 + time * 4.3);
      const reach = radius * (1 + loudness * 0.125 * bump);
      const light = clamp(-0.52 * x - 0.62 * y + 0.6 * z);

      dot[0] = place.x + x * reach;
      dot[1] = place.y + y * reach;
      // Small dots look bright, big dots look dark.
      dot[2] = size * between(z, -0.12, 0.25) * (0.16 + 0.5 * (1 - light) ** 1.25);
      dot[3] = dot[4] = dot[5] = ink;
    };
  }
}

/** Spreads points evenly over a ball. */
function pointOnBall(index: number, count: number) {
  const y = 1 - (2 * (index + 0.5)) / count;
  const ring = Math.sqrt(1 - y * y);
  const angle = index * 2.399963;
  return [Math.cos(angle) * ring, y, Math.sin(angle) * ring];
}
