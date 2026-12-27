import type { Font } from "./load";

// Which letters each Indian font file has.
const LETTERS = {
  devanagari: "0900-097F",
  bengali: "0980-09FF",
  gurmukhi: "0A00-0A7F",
  gujarati: "0A80-0AFF",
  odia: "0B00-0B7F",
  tamil: "0B80-0BFF",
  telugu: "0C00-0C7F",
  kannada: "0C80-0CFF",
  malayalam: "0D00-0D7F",
};
// Marks that many Indian scripts share, like the full stop "।".
const SHARED_MARKS = "U+0964-0965,U+200C-200D,U+25CC";

/**
 * Gives a font its Indian letters. The browser takes each letter from the file that has it.
 * This only works if the family, weight and style are the same as in the English font.
 */
export const indianFontsFor = (font: Omit<Font, "file">): Font[] =>
  Object.entries(LETTERS).map(([file, letters]) => ({
    ...font,
    file,
    unicodeRange: `U+${letters},${SHARED_MARKS}`,
  }));
