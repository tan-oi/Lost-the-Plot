// Records the films of the landing page from our own engine:
//   node backstage/scripts/landing-films.mjs
// It opens the engine page in a hidden Chrome, so the site must be running (npm run dev).
// It also needs ffmpeg, a program that makes videos.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";

const site = process.env.SITE_URL ?? "http://localhost:3000";
const project = join(import.meta.dirname, "../..");
const output = join(project, "public/films");
const framesPerSecond = 25;

// One scene, without words and sound. It plays from `from` to `to`.
// Then it moves back to `calm` and forward again, so the picture stays alive.
const scenes = [
  { name: "sea-84-days", kit: "paper", film: "sea", from: 4.1, calm: 6.6, to: 7.5 },
  { name: "sea-boat", kit: "paper", film: "sea", from: 8.75, calm: 9.6, to: 11.1 },
  { name: "sea-fish", kit: "paper", film: "sea", from: 16.1, calm: 18, to: 18.7 },
  { name: "sea-pull", kit: "paper", film: "sea", from: 19.2, calm: 20.6, to: 22.2 },
  { name: "sea-sharks", kit: "paper", film: "sea", from: 23, calm: 24.6, to: 25.3 },
  { name: "elephant-paper", kit: "paper", film: "80-days", from: 24.3, calm: 24.8, to: 27.2 },
  { name: "elephant-color", kit: "color", film: "80-days", from: 20.4, calm: 20.6, to: 24.4 },
  { name: "kabuliwala", kit: "color", film: "kabuliwala", from: 5.8, calm: 6.6, to: 9.6 },
  { name: "sleeping-fish", kit: "color", film: "why-we-sleep", from: 30.3, calm: 30.6, to: 32.4 },
];

// Whole films, with words and sound.
const wholeFilms = [
  { name: "sea", kit: "paper", film: "sea" },
  { name: "sea-day-1", kit: "paper", film: "sea-day-1" },
  { name: "sea-day-2", kit: "paper", film: "sea-day-2" },
  { name: "kabuliwala-film", kit: "color", film: "kabuliwala" },
  { name: "80-days-film", kit: "color", film: "80-days" },
];

mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", args: ["--mute-audio"] });
const page = await browser.newPage();
await page.goto(`${site}/engine`);
await page.waitForFunction(() => globalThis.filmEngine);

for (const scene of scenes) await recordScene(scene);
for (const film of wholeFilms) await recordFilm(film);
await browser.close();
makeVideo(["-i", join(output, "sea.mp4"), "-vn", "-c:a", "aac", "-b:a", "96k"], "sea.m4a");

async function recordScene({ name, kit, film, from, calm, to }) {
  const folder = mkdtempSync(join(tmpdir(), "scene-"));
  await openFilm(kit, film);
  const seconds = [...walk(from, to), ...walk(to, calm), ...walk(calm, to)];
  for (const [i, second] of seconds.entries()) {
    const picture = await page.evaluate(drawFrame, second);
    writeFileSync(
      join(folder, `${String(i).padStart(4, "0")}.jpg`),
      Buffer.from(picture, "base64"),
    );
  }
  const frames = ["-framerate", String(framesPerSecond), "-i", join(folder, "%04d.jpg")];
  makeVideo([...frames, ...videoSettings(26), "-an"], `${name}.mp4`);
  makeVideo(["-sseof", "-0.2", "-i", join(output, `${name}.mp4`), "-frames:v", "1"], `${name}.jpg`);
  rmSync(folder, { recursive: true });
}

async function recordFilm({ name, kit, film }) {
  await openFilm(kit, film);
  const big = join(tmpdir(), `${name}.mp4`);
  writeFileSync(big, Buffer.from(await page.evaluate(saveFilm), "base64"));
  makeVideo(["-i", big, ...videoSettings(27), "-c:a", "aac", "-b:a", "96k"], `${name}.mp4`);
  rmSync(big);
}

/** All moments between two seconds, forwards or backwards. */
function walk(from, to) {
  const count = Math.round(Math.abs(to - from) * framesPerSecond);
  return Array.from({ length: count }, (_, i) => from + ((to - from) * i) / count);
}

function videoSettings(quality) {
  const size = ["-vf", "scale=1280:720"];
  const format = ["-c:v", "libx264", "-preset", "slow", "-pix_fmt", "yuv420p"];
  return [...size, ...format, "-crf", String(quality), "-movflags", "+faststart"];
}

function makeVideo(settings, file) {
  execFileSync("ffmpeg", ["-v", "error", "-y", ...settings, join(output, file)]);
  console.log(file);
}

async function openFilm(kit, film) {
  const json = readFileSync(join(project, "backstage/samples", kit, `${film}.json`), "utf8");
  await page.evaluate(
    async ([kit, json]) => {
      globalThis.film = await globalThis.filmEngine.openFilm(kit, json);
    },
    [kit, json],
  );
}

// These two run inside the browser page, not here.
function drawFrame(second) {
  globalThis.film.draw(second, { words: false });
  return globalThis.film.canvas.toDataURL("image/jpeg", 0.92).split(",")[1];
}

async function saveFilm() {
  const file = await globalThis.filmEngine.saveMp4(globalThis.film);
  const reader = new FileReader();
  await new Promise((done) => {
    reader.onload = done;
    reader.readAsDataURL(file);
  });
  return reader.result.split(",")[1];
}
