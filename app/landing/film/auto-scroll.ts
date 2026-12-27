import { clamp, mix } from "@/app/books/ink/math";

// "Play with sound": the page scrolls by itself, one scene after the other.

type Step = { to: number; time: number }; // screens, milliseconds
const slowSteps: Step[] = [
  { to: 1.5, time: 3600 },
  { to: 1.62, time: 1500 },
  { to: 2.4, time: 2200 },
];
/** From here it jumps to the next scene, and then waits there. */
const jumps: Step[] = [
  { to: 2.95, time: 3000 },
  { to: 3.7, time: 3600 },
  { to: 4.55, time: 4000 },
  { to: 5.35, time: 4600 },
  { to: 5.9, time: 3000 },
];
const jumpTime = 600;
const steady = (part: number) => part;
const eased = (part: number) => part * part * (3 - 2 * part);

/** Any touch, wheel or key gives the page back to the reader. */
export async function playThrough(section: HTMLElement) {
  const stopper = new AbortController();
  const { signal } = stopper;
  for (const event of ["wheel", "touchstart", "keydown"]) {
    addEventListener(event, () => stopper.abort(), { signal, passive: true });
  }

  for (const { to, time } of slowSteps) await scrollToScreen(section, to, time, steady, signal);
  for (const { to, time } of jumps) {
    await scrollToScreen(section, to, jumpTime, eased, signal);
    if (!signal.aborted) await new Promise((done) => setTimeout(done, time - jumpTime));
  }
  stopper.abort();
}

async function scrollToScreen(
  section: HTMLElement,
  screen: number,
  time: number,
  curve: (part: number) => number,
  signal: AbortSignal,
) {
  const from = scrollY;
  const to = section.getBoundingClientRect().top + scrollY + screen * innerHeight;
  const start = performance.now();
  for (let part = 0; part < 1 && !signal.aborted;) {
    part = clamp((performance.now() - start) / time);
    scrollTo(0, mix(from, to, curve(part)));
    await new Promise(requestAnimationFrame);
  }
}
