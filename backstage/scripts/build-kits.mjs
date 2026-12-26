// Copies the color kit into public/engine, where the browser can load it.
// Runs by itself before `npm run dev` and `npm run build`.
// Don't edit public/engine by hand. It is made again each time.
import { copyFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const project = join(import.meta.dirname, "../..");
const kit = join(project, "kits/color");
const output = join(project, "public/engine");

// The order matters: later files use things from earlier ones.
const KIT_FILES = [
  "paint",
  "people",
  "creatures",
  "things",
  "pictures",
  "places",
  "shared",
  "gap",
  "shots",
  "film",
  "sounds",
  "options",
  "check",
];

// 1. Start with an empty folder.
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

// 2. Join all the kit's files into one.
const kitCode = KIT_FILES.map((name) => readFileSync(join(kit, "parts", `${name}.js`), "utf8"));

// The kit saves everything in `window.B`. We give it a pretend window,
// so two films, or two kits, never mix.
const packed = `
(globalThis.__kits ??= {}).color = function () {
const window = {}, globalThis = window;
${kitCode.join("\n;\n")}
;return { B: window.B };
};
`;
writeFileSync(join(output, "color.js"), packed);

// 3. Copy the pictures and fonts.
copyFileSync(join(kit, "pictures.json"), join(output, "color-pictures.json"));
cpSync(join(kit, "fonts"), join(output, "fonts"), { recursive: true });

console.log("The color kit is ready in public/engine");
