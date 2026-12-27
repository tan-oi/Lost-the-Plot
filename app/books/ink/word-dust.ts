import type { OrbPlace } from "./orb";

// Words come out of the orb as small specks, and go back into it.
// Use it as a ref: <span ref={dustWord}>. It works when a word appears and when it leaves.

type Speck = {
  x: number;
  y: number;
  /** Below 0 it still waits. From 0 to 1 it flies. */
  part: number;
  isComing: boolean;
  swirl: number;
  speed: number;
  size: number;
};

const specks: Speck[] = [];
const specksPerWord = 110;
const listeners = new Set<() => void>();

export const isCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function dustWord(word: HTMLElement | null) {
  if (!word || isCalm()) return;
  bringWord(word);
  return () => takeWord(word);
}

function bringWord(word: HTMLElement) {
  addSpecks(word, true);
  word.animate([{ opacity: 0 }, { opacity: 0, offset: 0.95 }, { opacity: 1 }], 900);
}

function takeWord(word: HTMLElement) {
  addSpecks(word, false);
  listeners.forEach((tell) => tell());
}

/** Runs when the orb eats a word. */
export function onWordEaten(tell: () => void) {
  listeners.add(tell);
  return () => void listeners.delete(tell);
}

export const clearDust = () => void (specks.length = 0);

/** One speck for some of the dark points in the letters. */
function addSpecks(word: HTMLElement, isComing: boolean) {
  const box = word.getBoundingClientRect();
  const points = darkPoints(word, Math.ceil(box.width) + 4, Math.ceil(box.height));
  const step = Math.max(1, points.length / specksPerWord);
  for (let i = 0; i < points.length; i += step) {
    const [x, y] = points[Math.floor(i)];
    specks.push({
      x: box.left + x,
      y: box.top + y,
      part: -Math.random() * 0.25,
      isComing,
      swirl: 1.4 + Math.random() * 0.7,
      speed: 1 / (0.62 + Math.random() * 0.22),
      size: 1 + Math.random() * 1.2,
    });
  }
}

function darkPoints(word: HTMLElement, width: number, height: number) {
  if (width < 5 || height === 0) return [];
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const brush = canvas.getContext("2d", { willReadFrequently: true })!;
  const { fontWeight, fontSize, fontFamily, letterSpacing } = getComputedStyle(word);
  brush.font = `${fontWeight} ${fontSize} ${fontFamily}`;
  brush.letterSpacing = letterSpacing;
  brush.textBaseline = "middle";
  brush.fillText(word.textContent, 0, height / 2);

  const { data } = brush.getImageData(0, 0, width, height);
  const points: [number, number][] = [];
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      if (data[(y * width + x) * 4 + 3] > 110) points.push([x, y]);
    }
  }
  return points;
}

export function paintDust(brush: CanvasRenderingContext2D, orb: OrbPlace, seconds: number) {
  brush.fillStyle = "#0b0b0b";
  for (let i = specks.length - 1; i >= 0; i--) {
    const speck = specks[i];
    speck.part += seconds * (speck.part < 0 ? 1 : speck.speed);
    if (speck.part >= 1) specks.splice(i, 1);
    else if (speck.part >= 0 || !speck.isComing) paintSpeck(brush, orb, speck);
  }
}

function paintSpeck(brush: CanvasRenderingContext2D, orb: OrbPlace, speck: Speck) {
  const part = Math.max(0, speck.part);
  const away = speck.isComing ? 1 - (1 - part) ** 3 : (1 - part) ** 0.55;
  const dx = speck.x - orb.x;
  const dy = speck.y - orb.y;
  const angle = Math.atan2(dy, dx) - speck.swirl * (1 - away) ** 1.5;
  const edge = orb.radius * 0.8;
  const distance = edge + (Math.hypot(dx, dy) - edge) * away;
  brush.fillRect(
    orb.x + Math.cos(angle) * distance,
    orb.y + Math.sin(angle) * distance,
    speck.size,
    speck.size,
  );
}
