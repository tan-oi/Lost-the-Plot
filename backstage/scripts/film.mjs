// Makes a video from a JSON file, without opening the page yourself:
//   npm run film -- color backstage/samples/color/kabuliwala.json kabuliwala.mp4
// It opens the engine page in a hidden Chrome, so the site must be running (npm run dev).
import { readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";

const site = process.env.SITE_URL ?? "http://localhost:3000";
const [kitName, jsonFile, videoFile] = process.argv.slice(2);
if (!videoFile) {
  console.error("Use it like this: npm run film -- color film.json video.mp4");
  process.exit(1);
}

const json = await readFile(jsonFile, "utf8");
const browser = await chromium.launch({ channel: "chrome" });
try {
  // 1. Open the engine page.
  const page = await browser.newPage();
  await page.goto(`${site}/engine`).catch(() => {
    throw new Error(`Nothing answers at ${site}. Start it with: npm run dev`);
  });
  await page.waitForFunction(() => globalThis.filmEngine);

  // 2. Make the video there, and save it here.
  const { video, seconds, problems } = await page.evaluate(makeVideo, { kitName, json });
  await writeFile(videoFile, Buffer.from(video, "base64"));

  for (const problem of problems) console.log(`check: ${problem}`);
  console.log(`${videoFile} is ready, ${seconds.toFixed(1)} seconds long`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await browser.close();
}

// This function runs inside the browser page, not here.
async function makeVideo({ kitName, json }) {
  const { openFilm, saveMp4 } = globalThis.filmEngine;
  const film = await openFilm(kitName, json);
  const file = await saveMp4(film);

  // A page can only send text back to us, so turn the video into text.
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  const video = dataUrl.slice(dataUrl.indexOf(",") + 1);
  return { video, seconds: film.seconds, problems: film.problems };
}
