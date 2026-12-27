import { between, clamp, mix, smooth } from "./math";
import { middlePart, type Picture } from "./pixels";

// The film behind everything. It opens like an eye, from the place that was touched,
// and closes the same way.

const openSeconds = 0.95;
const closeSeconds = 0.7;

type Point = { x: number; y: number; radius: number };

export type Room = ReturnType<typeof createRoom>;

export function createRoom(canvas: HTMLCanvasElement) {
  const brush = canvas.getContext("2d")!;
  let part = 0; // 0 = closed, 1 = the whole screen
  let isOpen = false;
  let from: Point = { x: 0, y: 0, radius: 0 };
  let shade = 0;

  return { open, close, move, paint, clear, getPart: () => part };

  function open(point: Point, startsClosed = true) {
    if (startsClosed) part = 0;
    isOpen = true;
    from = point;
  }

  function close(point: Point) {
    isOpen = false;
    from = point;
  }

  function move(seconds: number, isCalm: boolean) {
    const speed = isOpen ? 1 / openSeconds : -1 / closeSeconds;
    part = isCalm ? Number(isOpen) : clamp(part + speed * seconds);
  }

  function clear() {
    brush.setTransform(1, 0, 0, 1, 0, 0);
    brush.clearRect(0, 0, canvas.width, canvas.height);
  }

  /** `isFilm`: show the whole picture, and no shade for the words of the page. */
  function paint(picture: Picture, isFilm: boolean, seconds: number) {
    clear();
    if (part === 0) return;
    brush.save();
    if (part < 1) cutCircle();
    // Out of the orb, the film comes up slowly.
    brush.globalAlpha = from.radius > 0 ? between(part, 0, 0.22) : 1;
    paintPicture(picture, isFilm);
    shade += ((isFilm ? 0 : 1) - shade) * Math.min(1, seconds * 5);
    if (shade > 0.01) paintShade();
    brush.restore();
  }

  function cutCircle() {
    const scale = canvas.width / innerWidth;
    const farthest = Math.hypot(
      Math.max(from.x, innerWidth - from.x),
      Math.max(from.y, innerHeight - from.y),
    );
    brush.beginPath();
    const radius = mix(from.radius, farthest + 4, smooth(part));
    brush.arc(from.x * scale, from.y * scale, radius * scale, 0, Math.PI * 2);
    brush.clip();
  }

  function paintPicture(picture: Picture, isFilm: boolean) {
    const { width, height } = canvas;
    brush.fillStyle = "#0b0b0b";
    brush.fillRect(0, 0, width, height);
    if (isFilm && !almostFits(width / height)) return paintWhole(picture);
    brush.drawImage(picture, ...middlePart(picture, width, height), 0, 0, width, height);
  }

  /** The words of a film are near its bottom, so on a phone or a wide screen we never cut it. */
  function paintWhole(picture: Picture) {
    const scale = Math.min(canvas.width / 1920, canvas.height / 1080);
    const width = 1920 * scale;
    const height = 1080 * scale;
    const left = (canvas.width - width) / 2;
    const top = (canvas.height - height) / 2;
    brush.drawImage(picture, left, top, width, height);
  }

  /** Makes the bottom darker, so white words are easy to read. */
  function paintShade() {
    const { width, height } = canvas;
    const colours = brush.createLinearGradient(0, height * 0.42, 0, height * 0.86);
    colours.addColorStop(0, "rgb(5 6 12 / 0)");
    colours.addColorStop(1, `rgb(5 6 12 / ${0.78 * shade})`);
    brush.fillStyle = colours;
    brush.fillRect(0, 0, width, height);
  }
}

const almostFits = (shape: number) => shape > 1.55 && shape < 1.8;
