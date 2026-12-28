import {
  addPictures,
  loadFilmFonts,
  startColorKit,
  type KitFilm,
  type ColorKit,
  type ShotList,
  type VoiceClip,
} from "./kit";
import { findCover } from "../cover";
import type { DrawOptions, Film, FilmOptions } from "../types";

// Turns a JSON list of shots into a film, using the color kit.
export async function openColorFilm(json: string, { voices = {} }: FilmOptions): Promise<Film> {
  // 1. Start the kit.
  const kit = await startColorKit();
  const { B } = kit;

  // 2. Read the JSON.
  const list = readShotList(kit, json);

  // 3. Get everything the film needs: its own drawings, pictures, fonts and voices.
  kit.B.useDrawings(list);
  await addPictures(kit, list);
  await loadFilmFonts(list);
  const clips = await readVoices(voices);
  const options = Object.keys(clips).length > 0 ? { clips } : {};

  // 4. Look for mistakes in the JSON. The film still plays if there are some.
  const problems = B.check(JSON.stringify(list), options).fix;

  // 5. Make the timeline: which shot comes when. Nothing is painted yet.
  const kitFilm = B.film(list, options);

  // 6. Get an empty page ready, and a function that paints on it.
  const { canvas, paintSecond } = makePainter(kit, kitFilm);

  function makeSound() {
    const mood = B.pick(B.MOODS, kitFilm.mood, "science", "mood");
    const { L, R, rate } = B.scoreFor(kitFilm, mood);
    return { left: L, right: R, rate };
  }

  const lastShot = kitFilm.shots.at(-1)!;

  // 7. Give everything back as one film.
  return {
    title: kitFilm.title,
    seconds: kitFilm.seconds,
    problems,
    canvas,
    draw: paintSecond,
    cover: findCover(lastShot.start, lastShot.start + lastShot.seconds),
    scenes: list.shots.map(({ says = "", shot, thing }, i) => {
      const { start, seconds } = kitFilm.shots[i];
      return {
        says,
        at: findCover(start, start + seconds).from,
        isClose: shot === "close face",
        // A face makes room for the thing next to it.
        middle: shot === "close face" && thing ? 0.38 : 0.5,
      };
    }),
    sound: makeSound,
  };
}

function readShotList({ B }: ColorKit, json: string): ShotList {
  const list = B.readList(json);
  if (!Array.isArray(list?.shots) || list.shots.length === 0) {
    throw new Error('This list has no "shots".');
  }

  // "by" and "ramble" are our own notes. The kit doesn't know them and would call them mistakes.
  const cleanList: Record<string, unknown> = { ...list };
  delete cleanList.by;
  delete cleanList.ramble;
  return cleanList as ShotList;
}

async function readVoices(voices: Record<string, Blob>) {
  const clips: Record<string, VoiceClip> = {};
  for (const [name, file] of Object.entries(voices)) {
    const context = new OfflineAudioContext(1, 1, 48000);
    const sound = await context.decodeAudioData(await file.arrayBuffer());
    clips[name] = {
      seconds: sound.duration,
      rate: sound.sampleRate,
      L: sound.getChannelData(0),
      R: sound.numberOfChannels > 1 ? sound.getChannelData(1) : null,
    };
  }
  return clips;
}

// Gives back an empty page (canvas), and a function that paints one second of the film on it.
function makePainter({ B }: ColorKit, kitFilm: KitFilm) {
  const canvas = document.createElement("canvas");
  canvas.width = 1920;
  canvas.height = 1080;
  const brush = canvas.getContext("2d", { alpha: false })!;
  B.quality = 1;

  function paintSecond(second: number, { words = true }: DrawOptions = {}) {
    // Tell the kit which page to paint on, and start from the normal position.
    B.g = brush;
    brush.setTransform(1, 0, 0, 1, 0, 0);
    // The kit does the painting.
    kitFilm.captions = words;
    kitFilm.draw(second);
  }

  return { canvas, paintSecond };
}
