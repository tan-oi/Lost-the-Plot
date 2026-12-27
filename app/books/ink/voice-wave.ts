import { between } from "./math";
import type { OrbPlace } from "./orb";

// The voice, as rows of small dots on both sides of the orb. New sound starts at the orb.

const longest = 300;
const lean = -0.13;

export function createVoiceWave() {
  const heard = new Float32Array(longest);
  let waiting = 0;

  return { hear, paint };

  function hear(loudness: number, seconds: number) {
    for (waiting += seconds * 60; waiting >= 1; waiting--) {
      heard.copyWithin(1, 0);
      heard[0] = loudness;
    }
  }

  function paint(brush: CanvasRenderingContext2D, orb: OrbPlace, width: number, strength: number) {
    const gap = width < 700 ? 6 : 9;
    const rows = Math.ceil((orb.radius * 1.2) / gap);
    const columns = Math.ceil(width / 2 / gap) + 1;
    brush.fillStyle = "#0b0b0b";
    brush.beginPath();
    for (let row = -rows; row <= rows; row++) {
      for (let column = -columns; column <= columns; column++) {
        const x = column * gap;
        const y = row * gap;
        const dark = strength * darknessAt(x, y, orb.radius, width);
        if (dark < 0.07) continue;
        const size = gap * (0.06 + 0.42 * dark);
        brush.moveTo(orb.x + x + size, orb.y + y);
        brush.arc(orb.x + x, orb.y + y, size, 0, Math.PI * 2);
      }
    }
    brush.fill();
  }

  function darknessAt(x: number, y: number, radius: number, width: number) {
    const distance = Math.hypot(x, y);
    if (distance < radius * 1.04) return 0;
    const along = Math.abs(x * Math.cos(lean) + y * Math.sin(lean));
    const away = -x * Math.sin(lean) + y * Math.cos(lean);
    const loudness = heard[Math.min(longest - 1, (along * 0.36) | 0)];
    const tall = 3 + loudness * radius * 0.55;
    return (
      Math.exp(-((away / tall) ** 2)) *
      Math.exp(-along / (36 + width * 0.3)) *
      between(distance, radius * 1.02, radius * 1.5)
    );
  }
}
