// Reads the colours of a small copy of a picture. Every dot of ink takes one of them.

export type Picture = HTMLImageElement | HTMLCanvasElement;
export type Pixels = { width: number; height: number; colours: Uint8ClampedArray };

const sizeOf = (picture: Picture) =>
  picture instanceof HTMLImageElement
    ? { width: picture.naturalWidth, height: picture.naturalHeight }
    : picture;

/** The part in the middle of a picture that has the same shape as the place where we paint it. */
export function middlePart(picture: Picture, width: number, height: number) {
  const full = sizeOf(picture);
  const scale = Math.min(full.width / width, full.height / height);
  const partWidth = width * scale;
  const partHeight = height * scale;
  return [
    (full.width - partWidth) / 2,
    (full.height - partHeight) / 2,
    partWidth,
    partHeight,
  ] as const;
}

export function readPixels(picture: Picture, width: number, height: number): Pixels {
  const small = document.createElement("canvas");
  small.width = width;
  small.height = height;
  const brush = small.getContext("2d", { willReadFrequently: true })!;
  brush.drawImage(picture, ...middlePart(picture, width, height), 0, 0, width, height);
  return { width, height, colours: brush.getImageData(0, 0, width, height).data };
}
