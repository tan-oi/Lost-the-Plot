// The small pictures on covers, spines and clips.
// They load once, at the start. After that everything can paint them right away.

const loaded = new Map<string, HTMLImageElement>();

export async function loadPicture(address: string) {
  const image = new Image();
  image.src = address;
  await image.decode();
  loaded.set(address, image);
  return image;
}

/** A picture that does not load is skipped. The books are more important. */
export const loadPictures = (addresses: string[]) => Promise.allSettled(addresses.map(loadPicture));

export const pictureOf = (address?: string) => (address ? (loaded.get(address) ?? null) : null);
