import { makeFilm } from "@/mastra/film-agent";
import { translate } from "@/voice/translate";

// In:  { "text": "what the person said", "kit": "color" or "paper" }
// Out: { "film": the JSON for the engine }, or { "problem": "what went wrong" }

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

  try {
    const english = await translate(text);
    return Response.json({ film: await makeFilm(english, kit) });
  } catch (error) {
    console.error("Film:", error);
    return Response.json(
      { problem: "The film did not work this time. The terminal shows the reason." },
      { status: 502 },
    );
  }
}
