import { nothingBefore } from "@/books/before";
import { beforeShape } from "@/mastra/before";
import { makeFilm } from "@/mastra/film-agent";
import { startKit, type ColorKit } from "@/mastra/kits";
import { isEnglish, translate } from "@/voice/translate";

// In:  { "text": "what the person said", "kit": "color" or "paper", "before": the days before }
// Out: { "film": the JSON for the engine, "toDraw": the things that still need a drawing },
//      or { "problem": "what went wrong" }

export const maxDuration = 300;

const longestText = 4000;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const text = body?.text;
  const kit = body?.kit;

  if (typeof text !== "string" || !text.trim()) {
    return Response.json({ problem: "There is no story yet." }, { status: 400 });
  }
  if (text.length > longestText) {
    return Response.json({ problem: "This text is too long." }, { status: 400 });
  }

  if (kit !== "color" && kit !== "paper") {
    return Response.json({ problem: "We don't have this style." }, { status: 400 });
  }

  const before = beforeShape.safeParse(body.before ?? nothingBefore);
  if (!before.success) {
    return Response.json({ problem: "We can't read the days before." }, { status: 400 });
  }

  try {
    // The words go on exactly as they are. The English only helps the agent to understand them.
    const story = { words: text, meaning: await explain(text) };
    const film = await makeFilm(story, kit, before.data);
    return Response.json({ film, toDraw: thingsToDraw(film) });
  } catch (error) {
    console.error("Film:", error);
    return Response.json(
      { problem: "The film did not work this time. The terminal shows the reason." },
      { status: 502 },
    );
  }
}

const thingsToDraw = (film: object) => startKit<ColorKit>("color").kit.B.drawList(film);

async function explain(text: string) {
  if (isEnglish(text)) return "";
  try {
    return await translate(text);
  } catch (error) {
    console.warn("Film, no English to help:", error);
    return "";
  }
}
