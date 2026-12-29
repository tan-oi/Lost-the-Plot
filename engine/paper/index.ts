import { findCover } from "../cover";
import type { Film, FilmOptions } from "../types";
import { readVoices } from "../voices";
import { loadFilmFonts, startPaperKit, type PaperFilm, type SceneList } from "./kit";

// Turns a JSON list of scenes into a film, using the paper kit.
export async function openPaperFilm(json: string, { voices = [] }: FilmOptions): Promise<Film> {
  // 1. Start the kit.
  const kit = await startPaperKit();

  // 2. Read the JSON.
  const list = kit.B.readList(json);
  if (!Array.isArray(list?.scenes) || list.scenes.length === 0) {
    throw new Error('This list has no "scenes".');
  }
  const sceneList = list as SceneList;
  kit.B.useDrawings(sceneList);

  // 3. Look for mistakes. The film still plays if there are some.
  const problems = kit.findMistakes(sceneList);

  // 4. The director decides where, when and in which colour everything lands.
  const fullList = kit.direct(sceneList, await readVoices(voices, sceneList));

  // 5. Print and cut out every person and thing now, so the film plays smoothly later.
  await loadFilmFonts(json);
  const film = kit.makePaperFilm(fullList);
  await film.ready;
  await printEverything(film);

  // 6. Give everything back as one film.
  function makeSound() {
    const { L, R, rate } = kit.makeSound(film, fullList);
    return { left: L, right: R, rate };
  }

  return {
    title: sceneList.title ?? "Film",
    seconds: film.seconds,
    problems,
    canvas: film.canvas,
    draw: film.draw,
    cover: findCover(...lastScene(film)),
    scenes: sceneList.scenes.map(({ says = "", show }, i) => ({
      // The stars only mark the big words.
      says: says.replaceAll("*", ""),
      at: findCover(film.starts[i], film.starts[i + 1]).from,
      isClose: show === "meet",
      // A new person stands on the left, and things land next to them.
      middle: show === "meet" ? 0.33 : 0.5,
    })),
    sound: makeSound,
  };
}

/** Start and end of the last scene with a picture. After it comes only the card with the title. */
function lastScene({ starts }: PaperFilm): [number, number] {
  return [starts.at(-2)!, starts.at(-1)!];
}

const printStep = 1 / 8; // seconds of film
const longestWork = 50; // milliseconds, then the page gets a moment for clicks

// The kit keeps every cut-out it has made, so painting the film once is enough.
async function printEverything(film: PaperFilm) {
  let startedAt = performance.now();
  for (let second = 0; second < film.seconds; second += printStep) {
    film.draw(second);
    if (performance.now() - startedAt > longestWork) {
      await new Promise((resolve) => setTimeout(resolve));
      startedAt = performance.now();
    }
  }
}
