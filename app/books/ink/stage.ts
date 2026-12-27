import type { Film } from "@/engine";
import { bookWidth, makeBookShape, type Tilt } from "./book-shape";
import { flyIn, riseUp } from "./book-travel";
import { createDots, flightSeconds, type Shape } from "./dots";
import { voice } from "./loudness";
import { between, middleOf, type Box } from "./math";
import { createOrb, type OrbPlace } from "./orb";
import { paintCover } from "./paint-cover";
import type { Picture } from "./pixels";
import { boxOf, elementOf, takeTouched } from "./places";
import { createRoom } from "./room";
import type { Scene } from "./scene";
import { createVoiceWave } from "./voice-wave";
import { clearDust, isCalm, onWordEaten, paintDust } from "./word-dust";

// Draws everything that is not a normal page element: the ink, and the film behind it.
// It lives as long as the app, because the same dots are on several screens.

const longestStep = 0.034; // seconds. After a pause nothing may jump.

type Canvases = { room: HTMLCanvasElement; ink: HTMLCanvasElement };
/** Where the book was last. We still need it when its screen is already gone. */
type BookPlace = { stage: Box; unit: number; cover: HTMLCanvasElement };

export type Stage = ReturnType<typeof startStage>;

export function startStage(canvases: Canvases) {
  const brush = canvases.ink.getContext("2d")!;
  const room = createRoom(canvases.room);
  const dots = createDots(innerWidth < 700 ? 1700 : 3000);
  const orb = createOrb(dots.count);
  const wave = createVoiceWave();
  const calm = isCalm();
  const mouse = { x: 0, y: 0 };

  let scene: Scene = { name: "nothing" };
  let inkIs: "book" | "orb" | null = null;
  let bookPlace: BookPlace | null = null;
  let orbPlace: OrbPlace = { x: 0, y: 0, radius: 0 };
  let tilt: Tilt = { sideways: 0.4887, upwards: 0.05236 };
  let roomPicture: Picture | null = null;
  let roomFilm: Film | null = null;
  let roomSeconds = 0;
  let sinceChange = 0;
  let loudness = 0;
  let hasFlown = false;
  let frame = 0;
  let before = performance.now();

  addEventListener("resize", fitCanvases);
  addEventListener("pointermove", followMouse);
  const stopEating = onWordEaten(orb.swallow);
  fitCanvases();
  let nextFrame = requestAnimationFrame(drawFrame);

  return { show, stop };

  function stop() {
    cancelAnimationFrame(nextFrame);
    stopEating();
    removeEventListener("resize", fitCanvases);
    removeEventListener("pointermove", followMouse);
  }

  // ---- From one scene to the next ----

  /** Call this after the page has changed, so the new book or orb is already there. */
  function show(next: Scene) {
    const last = scene;
    const isChange = next.name !== last.name;
    if (isChange) moveInk(next);
    scene = next;
    measure();
    if (!isChange) return;

    sinceChange = 0;
    clearDust();
    const touched = takeTouched();
    moveRoom(last, touched);
    if (!calm) moveBook(last, touched);
    if (!dots.isFlying()) showRealBook();
  }

  function moveInk(next: Scene) {
    const nextInk = next.name === "book" || next.name === "orb" ? next.name : null;
    const shape = shapeOfInk();
    hasFlown = nextInk !== null && shape !== null && !calm;
    if (hasFlown) dots.flyFrom(shape!);
    else dots.land();
    // The orb stays for a moment, while the film opens in it.
    if (next.name !== "film" || inkIs === "book") inkIs = nextInk;
  }

  function moveRoom(last: Scene, touched: Box | null) {
    const isAtOrb = last.name === "orb" || scene.name === "orb";
    const box = touched ?? bookPlace?.stage ?? document.body.getBoundingClientRect();
    const point = isAtOrb
      ? { ...orbPlace, radius: orbPlace.radius * 0.9 }
      : { ...middleOf(box), radius: 0 };

    const hasPicture = "picture" in scene && scene.picture !== null;
    if (!hasPicture) return room.close(point);
    // Between a book and its film the room is open already. Only the picture in it changes.
    const isOpenAlready = last.name === "book" || (last.name === "film" && scene.name === "book");
    room.open(point, !isOpenAlready);
  }

  function moveBook(last: Scene, touched: Box | null) {
    const book = elementOf("book");
    if (scene.name === "book" && last.name === "film") riseUp(book);
    else if (scene.name === "book" && last.name === "nothing" && touched && bookPlace) {
      flyIn(book, touched, bookWidth * bookPlace.unit);
    } else if (scene.name === "nothing" && last.name === "book" && bookPlace) {
      bookGoesHome(bookPlace);
    }
  }

  function bookGoesHome({ stage, unit }: BookPlace) {
    const width = bookWidth * unit;
    const from = { ...middleOf(stage), width, height: 0 };
    const book = elementOf("frontBook");
    const standing = book?.firstElementChild;
    if (standing instanceof HTMLElement) {
      flyIn(book, { ...from, x: from.x - width / 2 }, standing.offsetWidth);
    }
  }

  /** The dots have landed. Now the real book takes their place. */
  function showRealBook() {
    if (scene.name === "book") elementOf("book")?.setAttribute("data-arrived", "");
  }

  // ---- What is where ----

  function measure() {
    const stage = boxOf("bookStage");
    const book = elementOf("book");
    const cover = elementOf("bookCover");
    if (stage && book && cover instanceof HTMLCanvasElement) {
      bookPlace = { stage, unit: book.offsetWidth / bookWidth, cover };
    }
    const ball = boxOf("orb");
    if (ball) orbPlace = { ...middleOf(ball), radius: ball.width / 2 };
  }

  function fitCanvases() {
    const sharpness = Math.min(2, devicePixelRatio || 1);
    canvases.ink.width = innerWidth * sharpness;
    canvases.ink.height = innerHeight * sharpness;
    const roomScale = Math.min(sharpness, 1920 / innerWidth);
    canvases.room.width = innerWidth * roomScale;
    canvases.room.height = innerHeight * roomScale;
    measure();
  }

  function followMouse(event: PointerEvent) {
    mouse.x = event.clientX / innerWidth - 0.5;
    mouse.y = event.clientY / innerHeight - 0.5;
  }

  function shapeOfInk(): Shape | null {
    if (inkIs === "orb") return orb.makeShape(orbPlace, loudness);
    if (inkIs === "book" && bookPlace) {
      return makeBookShape({ count: dots.count, tilt, ...bookPlace });
    }
    return null;
  }

  // ---- Every frame ----

  function drawFrame(now: number) {
    const seconds = Math.min(longestStep, (now - before) / 1000);
    before = now;
    frame++;
    sinceChange += seconds;

    listenToVoice(now, seconds);
    if (!calm) tiltBooks(now / 1000);
    orb.move(calm ? 0 : seconds);
    drawRoom(seconds);
    drawInk(seconds);
    nextFrame = requestAnimationFrame(drawFrame);
  }

  function listenToVoice(now: number, seconds: number) {
    const wanted = calm ? 0 : wantedLoudness(now);
    loudness += (wanted - loudness) * (wanted > loudness ? 0.4 : 0.12);
    wave.hear(loudness, seconds);
  }

  function wantedLoudness(now: number) {
    if (scene.name !== "orb" || scene.mood === "still") return 0.05;
    if (scene.mood === "listening") return Math.max(0.04, voice.loudness);
    // It says their words back, so it moves like a voice.
    return 0.3 + 0.6 * Math.abs(Math.sin(now * 0.011) * Math.sin(now * 0.0047 + 1));
  }

  function tiltBooks(time: number) {
    tilt = {
      sideways: 0.4887 + mouse.x * 0.3 + Math.sin(time * 0.7) * 0.05,
      upwards: 0.05236 - mouse.y * 0.16 + Math.sin(time * 0.9 + 1) * 0.02,
    };
    document.body.style.setProperty("--sideways", `${tilt.sideways}rad`);
    document.body.style.setProperty("--upwards", `${tilt.upwards}rad`);
  }

  function drawRoom(seconds: number) {
    room.move(seconds, calm);
    if (scene.name === "book" && scene.film && !calm) playBehindBook(scene.film, seconds);
    else if ("picture" in scene) roomPicture = scene.film?.canvas ?? scene.picture;
    if (roomPicture) room.paint(roomPicture, scene.name === "film", seconds);
  }

  /** The last scene moves slowly behind the book, forwards and backwards, and on its cover. */
  function playBehindBook(film: Film, seconds: number) {
    roomSeconds = film === roomFilm ? roomSeconds + seconds : 0;
    roomFilm = film;
    if (frame % 2 === 0) return;
    const { from, to } = film.cover;
    const length = to - from;
    const into = roomSeconds % (length * 2);
    film.draw(from + (into < length ? into : length * 2 - into), { words: false });
    roomPicture = film.canvas;
    if (scene.name === "book" && bookPlace && frame % 4 === 1) {
      paintCover(bookPlace.cover, scene.book, film.canvas);
    }
  }

  function drawInk(seconds: number) {
    const sharpness = canvases.ink.width / innerWidth;
    brush.setTransform(sharpness, 0, 0, sharpness, 0, 0);
    brush.clearRect(0, 0, innerWidth, innerHeight);

    if (scene.name === "orb") {
      const strength = between(sinceChange / flightSeconds, 0.7, 1.3);
      if (strength > 0) wave.paint(brush, orbPlace, innerWidth, strength);
    }
    drawDots(seconds);
    paintDust(brush, orbPlace, seconds);
  }

  function drawDots(seconds: number) {
    const wasFlying = dots.isFlying();
    dots.move(seconds);
    if (wasFlying && !dots.isFlying()) showRealBook();

    const strength = inkStrength(wasFlying);
    const shape = strength > 0 ? shapeOfInk() : null;
    if (!shape) return;
    brush.globalAlpha = strength;
    dots.paint(brush, shape, { x: innerWidth / 2, y: innerHeight * 0.45 });
    brush.globalAlpha = 1;
  }

  function inkStrength(isFlying: boolean) {
    // The film opens inside the orb, and the orb fades.
    if (inkIs === "orb") return scene.name === "film" ? 1 - between(room.getPart(), 0.12, 0.4) : 1;
    if (isFlying) return 1;
    // The real book is there now, so the dots can go.
    return hasFlown ? 1 - between(sinceChange, flightSeconds + 0.1, flightSeconds + 0.3) : 0;
  }
}
