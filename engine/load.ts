// Gets files for the engine. Each file is loaded only once, then remembered.

const alreadyLoading = new Map<string, Promise<unknown>>();

function loadOnce<T>(name: string, load: () => Promise<T>): Promise<T> {
  const earlier = alreadyLoading.get(name);
  if (earlier) return earlier as Promise<T>;

  const loading = load();
  alreadyLoading.set(name, loading);
  // If it failed, forget it, so the next call tries again.
  loading.catch(() => alreadyLoading.delete(name));
  return loading;
}

/** Runs a JavaScript file from the public folder. */
export function loadScript(address: string) {
  return loadOnce(address, () => {
    return new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = address;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`Could not load ${address}`));
      document.head.append(script);
    });
  });
}

/** Reads a JSON file from the public folder. */
export function loadJson<T>(address: string) {
  return loadOnce(address, async () => {
    const response = await fetch(address);
    if (!response.ok) throw new Error(`Could not load ${address}`);
    return (await response.json()) as T;
  });
}

export type Font = {
  family: string;
  file: string;
  weight: string;
  style?: string;
  unicodeRange?: string;
};

/** Tells the browser about our fonts, then loads only the ones these words need. */
export async function loadFonts(fonts: Font[], styles: string[], words: string) {
  // 1. Tell the browser which fonts exist. This doesn't download them yet.
  for (const { family, file, weight, style = "normal", unicodeRange } of fonts) {
    // Two families can use the same file, so the file name alone is not enough.
    await loadOnce(`font ${family} ${weight} ${style} ${file}`, async () => {
      const settings = { weight, style, ...(unicodeRange && { unicodeRange }) };
      document.fonts.add(new FontFace(family, `url(/engine/fonts/${file}.woff2)`, settings));
    });
  }

  // 2. Download the ones that have the letters we need.
  await Promise.all(styles.map((style) => document.fonts.load(style, words || "a")));
}
