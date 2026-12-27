// Makes the small pictures of our sample films, for /books?samples :
//   node backstage/scripts/sample-pictures.mjs
// It opens the engine page in a hidden Chrome, so the site must be running (npm run dev).
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";

const site = process.env.SITE_URL ?? "http://localhost:3000";
const project = join(import.meta.dirname, "../..");
const output = join(project, "public/samples");

await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
await page.goto(`${site}/engine`);
await page.waitForFunction(() => globalThis.filmEngine);

for (const kitName of ["color", "paper"]) {
  const folder = join(project, "backstage/samples", kitName);
  for (const file of await readdir(folder)) {
    const json = await readFile(join(folder, file), "utf8");
    const picture = await page.evaluate(takePicture, { kitName, json });
    const name = `${kitName}-${file.replace(".json", ".jpg")}`;
    await writeFile(join(output, name), Buffer.from(picture, "base64"));
    console.log(name);
  }
}
await browser.close();

// This function runs inside the browser page, not here.
async function takePicture({ kitName, json }) {
  const film = await globalThis.filmEngine.openFilm(kitName, json);
  film.draw(film.cover.from, { words: false });
  const small = document.createElement("canvas");
  small.width = 640;
  small.height = 360;
  small.getContext("2d").drawImage(film.canvas, 0, 0, 640, 360);
  return small.toDataURL("image/jpeg", 0.8).split(",")[1];
}
