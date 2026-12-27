import { SarvamAIClient } from "sarvamai";

const longestPiece = 1000; //sarvam's max limit of 1k

export async function translate(text: string) {
  if (isEnglish(text)) return text;

  const client = new SarvamAIClient({ apiSubscriptionKey: process.env.SARVAM_API_KEY });
  const answers = await Promise.all(
    cut(text).map((piece) =>
      client.text.translate({
        input: piece,
        model: "mayura:v1",
        source_language_code: "auto",
        target_language_code: "en-IN",
      }),
    ),
  );
  return answers.map((answer) => answer.translated_text).join(" ");
}

export function isEnglish(text: string) {
  return !/[^\P{Letter}\p{Script=Latin}]/u.test(text);
}

function cut(text: string) {
  const pieces: string[] = [];
  let rest = text.trim();
  while (rest.length > longestPiece) {
    const part = rest.slice(0, longestPiece);
    const afterSentence = part.search(/[.?!।][^.?!।]*$/) + 1;
    const afterWord = part.lastIndexOf(" ") + 1;
    const end = afterSentence || afterWord || longestPiece;
    pieces.push(rest.slice(0, end).trim());
    rest = rest.slice(end).trim();
  }
  if (rest) pieces.push(rest);
  return pieces;
}
