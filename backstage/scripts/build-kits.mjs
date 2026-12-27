// Copies the kits into public/engine, where the browser can load them.
// Runs by itself before `npm run dev` and `npm run build`.
// Don't edit public/engine by hand. It is made again each time.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const project = join(import.meta.dirname, "../..");
const output = join(project, "public/engine");

// The order matters: later files use things from earlier ones.
const COLOR_FILES = [
  "paint",
  "people",
  "creatures",
  "things",
  "pictures",
  "drawn",
  "places",
  "shared",
  "gap",
  "shots",
  "film",
  "sounds",
  "options",
  "check",
];
const PAPER_FILES = [
  "paper",
  "faces",
  "bodies",
  "folk",
  "things",
  "pictures",
  "drawn",
  "places",
  "shared",
  "shots",
  "score",
  "film",
  "options",
  "check",
];

// 1. Start with an empty folder.
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });

// 2. Join the files of each kit into one.
pack("color", readFiles("color", "parts", COLOR_FILES), "{ B: window.B }");

// The paper kit has a second part, "look". It cuts everything out of paper and decides where it lands.
pack(
  "paper",
  `${readFiles("paper", "parts", PAPER_FILES)}
const B = window.B;
${readFiles("paper", "look", ["where", "director", "sound"])}
const makePaperFilm = (FILM, { Q = 1, SHARP = 1, KEEP = 400, POSES = 4 } = {}) => {
${readFiles("paper", "look", ["upi", "people", "layouts", "film"])}
};`,
  "{ B, direct, findMistakes, makePaperFilm, makeSound }",
);

// 3. Copy the pictures and fonts.
for (const kit of ["color", "paper"]) {
  cpSync(join(project, "kits", kit, "pictures.json"), join(output, `${kit}-pictures.json`));
  cpSync(join(project, "kits", kit, "fonts"), join(output, "fonts"), { recursive: true });
}

console.log("The color and paper kits are ready in public/engine");

function readFiles(kit, folder, names) {
  const files = names.map((name) => join(project, "kits", kit, folder, `${name}.js`));
  return files.map((file) => readFileSync(file, "utf8")).join("\n;\n");
}

// A kit saves everything in `window.B`. We give it a pretend window,
// so two films, or two kits, never mix.
function pack(name, code, result) {
  const packed = `
(globalThis.__kits ??= {}).${name} = function () {
const window = {}, globalThis = window;
${code}
;return ${result};
};
`;
  writeFileSync(join(output, `${name}.js`), packed);
}
