// Turns a ramble into a film, with a model picking the shots. No harness in between.
//   node make.mjs rambles/letter.txt race        -> same story, every model, then you pick blind
//   node make.mjs rambles/letter.txt             -> sarvam-105b
//   node make.mjs rambles/letter.txt glm5.3-flash -> or any other model
//   node make.mjs all                            -> every ramble in the folder
//   node make.mjs rambles/day2.txt sarvam-105b books/x.json -> the next day of a book
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFile } from "node:child_process";
import { fontCss } from "./fonts.mjs";
import { newBook, lock, withRecap, remember, before, wholeFilm } from "./book.mjs";

const here = dirname(fileURLToPath(import.meta.url)),
  read = (f) => readFileSync(join(here, f), "utf8");
for (const p of [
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
])
  (0, eval)(read(`parts/${p}.js`));
const B = globalThis.B;

// Anything the boiler can't draw gets a picture, if there's one that fits. This looks for them before the list is checked.
const PICTURES = JSON.parse(read("pictures.json")),
  used = {};
function check(json) {
  try {
    const film = B.readList(json);
    if (Array.isArray(film.shots)) json = JSON.stringify(lock(film, book ?? newBook(""), B));
  } catch {}
  try {
    for (const w of B.missing(B.readList(json))) {
      const k = B.picName(PICTURES, w);
      if (k) {
        B.addPic(w, PICTURES[k]);
        used[w] = PICTURES[k];
      }
    }
  } catch {}
  return Object.assign(B.check(json), { json });
}

const key = process.env.SARVAM_API_KEY;
if (!key) {
  console.log("No key yet. First run:  export SARVAM_API_KEY=your-key");
  process.exit(1);
}
const url = (process.env.SARVAM_URL ?? "https://api.sarvam.ai") + "/v2/chat/completions";
const [what = "all", pick = "sarvam-105b", bookFile] = process.argv.slice(2);
mkdirSync(join(here, "films"), { recursive: true });
const book = bookFile
  ? existsSync(bookFile)
    ? JSON.parse(readFileSync(bookFile, "utf8"))
    : newBook(basename(bookFile, ".json"))
  : null;
const racers = ["sarvam-105b", "glm5.3-flash", "deepseekv4.1-flash-1214", "glm5.3"],
  models = pick === "race" ? racers : [pick];
// rupees per million tokens, in and out, from Sarvam's price page on 24 Dec
const price = {
  "sarvam-105b": [10, 25],
  "glm5.3-flash": [13.5, 45],
  "deepseekv4.1-flash-1214": [14, 55],
  "glm5.3": [126, 390],
};
const files =
  what === "all"
    ? readdirSync(join(here, "rambles"))
        .filter((f) => f.endsWith(".txt"))
        .map((f) => join(here, "rambles", f))
    : [what];

// Models don't all accept the same settings, so if one is refused, change it and go again.
const settings = {};
async function ask(model, messages) {
  const set = (settings[model] ??= { max_tokens: 32000, reasoning_effort: "low" });
  for (;;) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", "api-subscription-key": key },
      body: JSON.stringify({ model, messages, ...set }),
    });
    const body = await res.text();
    if (res.status === 400 || res.status === 422) {
      if (/max_tokens/.test(body) && set.max_tokens > 4000) {
        set.max_tokens = Math.floor(set.max_tokens / 2);
        continue;
      }
      if (/reasoning/.test(body) && set.reasoning_effort) {
        delete set.reasoning_effort;
        continue;
      }
    }
    if (!res.ok) throw new Error(`Sarvam said ${res.status}: ${body.slice(0, 300)}`);
    const {
        choices: [c],
        usage = {},
      } = JSON.parse(body),
      text = (c.message.content ?? "").replace(/<think>[\s\S]*?<\/think>/g, "");
    const [i, o] = price[model] ?? [0, 0],
      cost = ((usage.prompt_tokens ?? 0) * i + (usage.completion_tokens ?? 0) * o) / 1e6;
    if (c.finish_reason === "length")
      throw new Error(`it ran out of tokens (cost about ₹${cost.toFixed(2)})`);
    return { text, json: text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1), cost };
  }
}

// Words on screen the person never said. A few are fine ("the", "and"). Real ones mean it made things up.
const words = (s) =>
  s
    .toLowerCase()
    .normalize("NFC")
    .match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
const small = new Set(
  "a an the and but so then it its he she they his her their is was are were be to of in on at that this i im s t".split(
    " ",
  ),
);
function invented(list, ramble) {
  const said = words(ramble),
    known = (w) =>
      small.has(w) ||
      said.some(
        (q) =>
          q === w ||
          (w.length > 3 &&
            q.length > 3 &&
            (q.startsWith(w.slice(0, 4)) || w.startsWith(q.slice(0, 4)))),
      );
  return [...new Set(list.shots.flatMap((s) => words(s.says ?? "")).filter((w) => !known(w)))];
}

// pictures used on earlier days are needed again for the last-time shot
if (book) for (const d of book.days) check(JSON.stringify({ shots: d.shots, cast: d.after.cast }));

const safe = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
function writePage(to, film, notes = "") {
  const pics = Object.fromEntries(
      B.missingAll(film)
        .filter((w) => used[w])
        .map((w) => [w, used[w]]),
    ),
    inPage = (o) => JSON.stringify(o, null, 1).replace(/</g, "\\u003c");
  writeFileSync(
    to,
    read("film-page.html")
      .replaceAll("{{TITLE}}", () => safe(film.title ?? "Untitled"))
      .replace("{{FONTS}}", () => fontCss(JSON.stringify(film)))
      .replace("{{NOTES}}", () => notes)
      .replace("{{PICS}}", () => inPage(pics))
      .replace("{{LIST}}", () => inPage(film)),
  );
}

async function make(file, model) {
  const name = book ? `${book.id}-day-${book.days.length + 1}` : basename(file, ".txt"),
    out = join(here, "films", book ? name : `${name}-${model}`),
    ramble = readFileSync(file, "utf8").trim(),
    start = Date.now(),
    log = [`\n${name}, ${model}`];
  let cost = 0,
    won = null;
  try {
    const messages = [
      {
        role: "user",
        content: read("prompt.md")
          .replace("{{OPTIONS}}", () => read("OPTIONS.md"))
          .replace("{{BEFORE}}", () => before(book))
          .replace("{{STORY}}", () => ramble)
          .replace("{{MEANING}}", () => "there is none, STORY is all you have"),
      },
    ];
    let r = await ask(model, messages),
      said = check(r.json),
      tries = 1;
    cost += r.cost;
    while (!said.ok && tries < (said.lost ? 3 : 2)) {
      log.push(
        `  ${said.fix.length} thing(s) wrong, asked it to fix them`,
        ...said.fix.slice(0, 5).map((f) => "    - " + f),
      );
      messages.push(
        { role: "assistant", content: r.text },
        {
          role: "user",
          content: "Fix these and reply with the whole JSON again:\n- " + said.fix.join("\n- "),
        },
      );
      r = await ask(model, messages);
      said = check(r.json);
      tries++;
      cost += r.cost;
    }
    let list;
    try {
      list = JSON.parse(said.json);
      if (!Array.isArray(list.shots)) throw 0;
    } catch {
      writeFileSync(out + ".txt", r.text);
      throw new Error(`the reply isn't a shot list, see films/${basename(out)}.txt`);
    }
    writeFileSync(out + ".json", JSON.stringify(list, null, 1));
    const film = book ? withRecap(list, book) : list;
    const notes =
      pick === "race"
        ? ""
        : Object.entries(list.notes ?? {})
            .map(
              ([a, b]) =>
                `<b>${safe(a.replace(/_/g, " "))}:</b> ${safe([b].flat().join(", ") || "nothing")}`,
            )
            .join("<br>");
    writePage(out + ".html", film, notes && `<div class="why">${notes}</div>`);
    const extra = invented(list, [ramble, ...(book?.days ?? []).map((d) => d.ramble)].join(" ")),
      asks = list.shots.filter((s) => /"unknown"|\?\?\?/.test(JSON.stringify(s))).length;
    log.push(
      `  "${list.title}"  ${said.shots} shots, ${said.seconds}s of film`,
      `  ${said.ok ? "all good" : "still wrong: " + said.fix.join("; ")}`,
      `  ???: ${asks ? asks + " shot(s)" : "none"}   words you never said: ${extra.join(", ") || "none"}`,
    );
    const pics = B.missingAll(list).filter((w) => used[w]);
    if (pics.length) log.push(`  pictures it borrowed: ${pics.join(", ")}`);
    if (list.notes?.missing) log.push(`  it wanted: ${[list.notes.missing].flat().join(", ")}`);
    log.push(
      `  look: ${list.look}`,
      `  took ${((Date.now() - start) / 1000).toFixed(0)}s, ${tries} go(es)`,
    );
    if (book) {
      remember(book, ramble, list);
      writeFileSync(bookFile, JSON.stringify(book, null, 1));
    }
    won = { model, page: basename(out) + ".html" };
  } catch (e) {
    log.push(`  didn't work after ${((Date.now() - start) / 1000).toFixed(0)}s: ${e.message}`);
  }
  log.push(`  cost about ₹${cost.toFixed(2)}`);
  console.log(log.join("\n"));
  return won;
}

const open = (f) => {
  if (process.platform === "darwin" && !process.env.NO_OPEN) execFile("open", [f]);
};
if (what === "whole" && book?.days.length) {
  writePage(join(here, "films", `${book.id}-whole.html`), wholeFilm(book));
  process.exit(0);
} // no model needed, it's every day in a row

for (const file of files) {
  if (!existsSync(file)) {
    console.log(`Can't find ${file}`);
    continue;
  }
  console.log(`\nthinking... ${models.length > 1 ? `(${models.length} models at once)` : ""}`);
  const films = (await Promise.all(models.map((m) => make(file, m)))).filter(Boolean);
  if (pick !== "race") {
    films.forEach((f) => open(join(here, "films", f.page)));
    continue;
  }
  if (!films.length) continue;
  for (let i = films.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [films[i], films[j]] = [films[j], films[i]];
  }
  const page = join(here, "films", `${basename(file, ".txt")}-race.html`);
  writeFileSync(
    page,
    read("race-page.html").replace("{{FILMS}}", () => JSON.stringify(films)),
  );
  open(page);
}
console.log("\nThe films are in the films folder.");
