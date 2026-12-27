import { clamp } from "@/app/books/ink/math";

type Size = { width: number; height: number };

/**
 * Draws a video so that it fills the canvas.
 * `focus` is where the important thing is: 0 = left, 1 = right. A tall phone shows only that part.
 * A wide screen shows almost the whole film. There we stay near the middle, a bit to the left,
 * because big words in our films start on the left.
 */
export function drawFilm(
  brush: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  focus: number,
  { width, height }: Size,
) {
  if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
  const scale = Math.max(width / video.videoWidth, height / video.videoHeight);
  const filmWidth = video.videoWidth * scale;
  const filmHeight = video.videoHeight * scale;
  const middle = width > height ? 0.47 : focus;
  const left = clamp(width / 2 - middle * filmWidth, width - filmWidth, 0);
  brush.drawImage(video, left, (height - filmHeight) / 2, filmWidth, filmHeight);
  drawShade(brush, { width, height });
}

/** The bottom gets darker, so white words are easy to read. */
function drawShade(brush: CanvasRenderingContext2D, { width, height }: Size) {
  const shade = brush.createLinearGradient(0, height * 0.5, 0, height);
  shade.addColorStop(0, "rgb(4 6 14 / 0)");
  shade.addColorStop(1, "rgb(4 6 14 / 0.82)");
  brush.fillStyle = shade;
  brush.fillRect(0, height * 0.5, width, height * 0.5);
}
