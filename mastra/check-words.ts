// Checks that every subtitle is a piece of the story, word for word and in the same order.
// Only spaces, punctuation and * marks may be different. Only fillers like "umm" may be missing.

const englishSounds = /^(u+h*m*|u+m+|e+r+m*|h+m+|m{2,})$/i; // uh, umm, erm, hmm
const indianSounds = ["उम", "उम्म", "उम्मम", "अम्म", "हम्म", "উম", "উম্ম", "উমম", "হুম", "হুমম"];
const openers = ["okay so", "ok so", "ओके तो", "ओके सो", "ওকে তো"];

const isSound = (word: string) => englishSounds.test(word) || indianSounds.includes(word);

/** The words of a text without spaces and punctuation, and without fillers. */
function wordsIn(text: string) {
  const words = text
    .normalize("NFC")
    .split(/[\s\p{P}\p{Cf}]+/u)
    .filter(Boolean);
  const opensAt = (i: number) => openers.includes(`${words[i]} ${words[i + 1]}`.toLowerCase());
  return words.filter((word, i) => !isSound(word) && !opensAt(i) && !opensAt(i - 1));
}

export function findWrongWords(subtitles: string[], story: string) {
  const words = wordsIn(story);
  const all = words.join("");
  const mistakes: string[] = [];
  let lost: string[] = []; // subtitles that we could not find
  let at = 0; // how far we are in the story

  // Everything between two subtitles that we found is missing in the film.
  function closeGap(end: number) {
    const missing = wordsBetween(words, at, end);
    if (lost.length > 0) {
      const shown = lost.map((subtitle) => `"${subtitle}"`).join(" and ");
      const reason = lost.some((subtitle) => all.includes(wordsIn(subtitle).join("")))
        ? "comes at the wrong place"
        : "is not in STORY word for word";
      const fix = missing ? `STORY says there: "${missing}"` : "Take it out";
      mistakes.push(`the subtitle ${shown} ${reason}. ${fix}`);
    } else if (missing) {
      mistakes.push(`you skipped this part of STORY: "${missing}"`);
    }
    lost = [];
  }

  for (const subtitle of subtitles) {
    const piece = wordsIn(subtitle).join("");
    const found = all.indexOf(piece, at);
    if (found < 0) {
      lost.push(subtitle);
      continue;
    }
    closeGap(found);
    at = found + piece.length;
  }
  closeGap(all.length);
  return mistakes;
}

function wordsBetween(words: string[], from: number, to: number) {
  let end = 0;
  const inside = words.filter((word) => {
    const start = end;
    end += word.length;
    return start < to && end > from;
  });
  return inside.join(" ");
}

// ---- Titles, names and labels. They are not a piece of the story, but they use its language. ----

const plain = (text: string) => wordsIn(text).join("").toLowerCase();

/** English words in a film whose story is not in English. */
export function findForeignWords(texts: string[], story: string) {
  const isEnglish = !/[^\P{Letter}\p{Script=Latin}]/u.test(story);
  if (isEnglish) return [];
  const said = plain(story);
  return texts
    .filter((text) =>
      (text.match(/\p{Script=Latin}+/gu) ?? []).some((word) => !said.includes(plain(word))),
    )
    .map((text) => `"${text}" must be in the language and the letters of STORY`);
}

export const findWrongNames = (names: string[], story: string) =>
  names
    .filter((name) => !plain(story).includes(plain(name)))
    .map((name) => `the name "${name}" is not in STORY. Spell it like there, or leave "name" out`);
