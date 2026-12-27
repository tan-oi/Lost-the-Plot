import { SarvamAIClient } from "sarvamai";
import type { KitName } from "@/engine";

// Picks the look of the films for a book, on day one. Sarvam Prism doesn't write text.
// It gets a yes or no question, and says how likely "yes" is.
// Real things get the paper look, made-up stories get the flat one.

const question = "Is this about things that really happened, or real facts?";

type About = { story: string; book?: { title: string; author: string; subjects: string[] } };

export async function chooseStyle({ story, book }: About): Promise<KitName> {
  const client = new SarvamAIClient({ apiSubscriptionKey: process.env.SARVAM_API_KEY });
  const { answers } = await client.decisions.create({
    model: "sarvam-prism",
    state: { ...book, story },
    questions: { isReal: { type: "noul", instructions: question } },
  });

  const answer = answers.isReal;
  if (answer?.type !== "noul") throw new Error(`Prism gave no answer: ${JSON.stringify(answer)}`);
  return answer.noul >= 0.5 ? "paper" : "color";
}
