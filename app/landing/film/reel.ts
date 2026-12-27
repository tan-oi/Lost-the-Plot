import { between, clamp, middleOf, mix } from "@/app/books/ink/math";
import { isCalm } from "@/app/books/ink/word-dust";
import { drawHole, newHole, sharpness } from "./black-hole";

// The big film at the top. The scroll is the projector:
// the dot of the headline eats the letters, grows, and opens onto the film.

/** The scenes, and the line that each of them says. `focus`: 0 = left, 1 = right. */
export const lines = [
  {
    scene: "sea-84-days",
    focus: 0.2,
    words: "So there’s this old fisherman. 84 days, and not a single fish.",
  },
  { scene: "sea-boat", focus: 0.54, words: "So he rows out. Alone. Way too far." },
  { scene: "sea-fish", focus: 0.5, words: "And then this huge fish bites." },
  { scene: "sea-pull", focus: 0.6, words: "It pulls his boat for days. He still won’t let go." },
  {
    scene: "sea-sharks",
    focus: 0.84,
    words: "He finally heads home. And then…",
  },
];
const lastLine = lines.length - 1;

const longestScroll = 7.4; // screens
const firstLineAt = 1.45;
const linesEndAt = 5.98;
const lineLength = 0.82;
const stillAt = 2.4; // seconds. For people who don't want motion.

const ease = (part: number) => part * part * (3 - 2 * part);

type Parts = {
  section: HTMLElement;
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  headline: HTMLElement;
  lead: HTMLElement;
  brain: HTMLElement;
};
type Listeners = {
  /** The line that is on the screen, or null. */
  onLine: (index: number | null) => void;
  /** The film covers the page now, so the bar on top must be white. */
  onDark: (isDark: boolean) => void;
};
type Letter = { element: HTMLElement; x: number; y: number; order: number };

/** Starts the film. Gives back a function that stops it. */
export function startReel(parts: Parts, { onLine, onDark }: Listeners) {
  const { section, stage, canvas } = parts;
  const calm = isCalm();
  const hole = newHole();
  let letters: Letter[] = [];
  let dot = { x: 0, y: 0, radius: 20 };
  let scrolled = 0;
  let line: number | null = null;
  let isDark = false;
  const videos = lines.map(({ scene }) => openVideo(scene));
  let before = performance.now();

  const resizer = new ResizeObserver(measure);
  resizer.observe(stage);
  void document.fonts.ready.then(measure);
  let nextFrame = requestAnimationFrame(drawFrame);

  return stop;

  function stop() {
    cancelAnimationFrame(nextFrame);
    resizer.disconnect();
    videos.forEach((video) => video.pause());
  }

  function measure() {
    canvas.width = stage.offsetWidth * sharpness();
    canvas.height = stage.offsetHeight * sharpness();
    ({ letters, dot } = measureHeadline(parts));
  }

  function drawFrame(now: number) {
    nextFrame = requestAnimationFrame(drawFrame);
    const seconds = Math.min(0.05, (now - before) / 1000);
    before = now;
    const top = section.getBoundingClientRect();
    if (top.bottom <= 0) return;

    const wanted = clamp(-top.top / stage.offsetHeight, 0, longestScroll);
    scrolled += (wanted - scrolled) * (calm ? 1 : Math.min(1, seconds * 9));
    // The film waits a moment while the page says the line about your brain.
    const place = scrolled < 1 ? scrolled : Math.max(1, scrolled - 0.7);

    moveHole(place);
    letters.forEach((letter) => moveLetter(letter, place));
    fadeWords(place);
    tellPage(place);
    drawHole(canvas, hole, now, calm);
  }

  function moveHole(place: number) {
    const pull = ease(between(place, 0.35, 1.05));
    hole.x = mix(dot.x, stage.offsetWidth / 2, pull);
    hole.y = mix(dot.y, stage.offsetHeight / 2, pull);
    hole.radius = mix(dot.radius, 46, pull) * (1 - between(place, 6.45, 6.65));
    hole.wide = between(place, 0.1, 0.5) * (1 - between(place, 1, 1.2));
    hole.cover = place < 3 ? ease(between(place, 1.02, 1.36)) : 1 - ease(between(place, 6.25, 6.5));
    hole.open = ease(between(place, 1.3, 1.72)) * (1 - ease(between(place, 5.95, 6.35)));
  }

  /** The letters fly around the dot and fall into it, the nearest ones first. */
  function moveLetter({ element, x, y, order }: Letter, place: number) {
    const part = clamp(between(place, 0.04, 1) * 1.7 - order * 0.7);
    const eaten = part * part;
    const [fromX, fromY] = [x - hole.x, y - hole.y];
    const angle = Math.atan2(fromY, fromX) + eaten * 2.6;
    const far = Math.hypot(fromX, fromY) * (1 - eaten);
    const moveX = hole.x + Math.cos(angle) * far - x;
    const moveY = hole.y + Math.sin(angle) * far - y;
    const size = Math.max(0, 1 - eaten * 1.02);
    element.style.transform = part
      ? `translate(${moveX}px, ${moveY}px) rotate(${eaten * 200}deg) scale(${size})`
      : "";
  }

  function fadeWords(place: number) {
    const strength = 1 - between(place, 0.05, 0.4);
    parts.lead.style.opacity = String(strength);
    parts.lead.inert = strength < 0.3;
    const comes = ease(between(scrolled, 0.95, 1.15));
    const goes = ease(between(scrolled, 1.62, 1.8));
    parts.brain.style.opacity = String(comes * (1 - goes));
  }

  /** Each film starts from the beginning, plays once, and then stays on its last picture. */
  function showFilm(index: number) {
    const video = videos[index];
    if (hole.video === video) return;
    hole.video?.pause();
    hole.video = video;
    hole.focus = lines[index].focus;
    video.currentTime = calm ? stillAt : 0;
    if (!calm) video.play().catch(() => {});
  }

  function tellPage(place: number) {
    const nextLine = lineAt(place);
    showFilm(nextLine ?? (place > 3 ? lastLine : 0));
    if (nextLine !== line) onLine((line = nextLine));
    if (hole.cover > 0.75 !== isDark) onDark((isDark = !isDark));
  }
}

function openVideo(scene: string) {
  const video = document.createElement("video");
  Object.assign(video, { muted: true, playsInline: true, preload: "auto" });
  video.src = `/films/${scene}.mp4`;
  return video;
}

function lineAt(place: number) {
  if (place < firstLineAt || place > linesEndAt) return null;
  return Math.min(lastLine, Math.floor((place - firstLineAt) / lineLength));
}

/** Finds where every letter is, and where the dot at the end of the headline goes. */
function measureHeadline({ stage, headline }: Parts) {
  const frame = stage.getBoundingClientRect();
  const place = (element: Element) => {
    const { x, y } = middleOf(element.getBoundingClientRect());
    return { x: x - frame.left, y: y - frame.top };
  };
  const elements = [...headline.querySelectorAll<HTMLElement>("[data-letter]")];
  elements.forEach((element) => (element.style.transform = ""));

  const size = parseFloat(getComputedStyle(headline).fontSize);
  const end = headline.querySelector("[data-dot]")!.getBoundingClientRect();
  const dot = {
    x: end.left - frame.left + size * 0.17,
    y: place(elements.at(-1)!).y + size * 0.235,
    radius: size * 0.105,
  };

  const far = ({ x, y }: { x: number; y: number }) => Math.hypot(x - dot.x, y - dot.y);
  const letters = elements
    .map((element) => ({ element, ...place(element) }))
    .sort((a, b) => far(a) - far(b))
    .map((letter, i) => ({ ...letter, order: i / elements.length }));
  return { letters, dot };
}
