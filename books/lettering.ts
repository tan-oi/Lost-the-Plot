// Puts titles on canvases: covers and the first card of a movie.

type Room = { width: number; mostLines: number; biggest: number; smallest?: number };

/** The font of our pages. A canvas needs its name. */
export const pageFont = () => getComputedStyle(document.body).fontFamily;

/** Finds the biggest letters that still fit, and cuts the text into lines. */
export function fitText(brush: CanvasRenderingContext2D, text: string, room: Room) {
  const { width, mostLines, biggest, smallest = 30 } = room;
  let size = biggest;
  while (true) {
    brush.font = `600 ${size}px ${pageFont()}`;
    const lines = cutIntoLines(brush, text, width);
    const fits =
      lines.length <= mostLines && lines.every((line) => brush.measureText(line).width <= width);
    if (fits || size <= smallest) return { lines, size };
    size -= 5;
  }
}

function cutIntoLines(brush: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const longer = line ? `${line} ${word}` : word;
    if (line && brush.measureText(longer).width > width) {
      lines.push(line);
      line = word;
    } else {
      line = longer;
    }
  }
  return [...lines, line];
}
