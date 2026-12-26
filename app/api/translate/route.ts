import { translate } from "@/voice/translate";

const longestText = 4000;

export async function POST(request: Request) {
  const body = await request.json();
  const text = body?.text;

  if (typeof text !== "string" || !text.trim()) {
    return Response.json({ problem: "There is no text to translate." }, { status: 400 });
  }
  if (text.length > longestText) {
    return Response.json({ problem: "This text is too long." }, { status: 400 });
  }

  try {
    const translated = await translate(text);
    return Response.json({ english: translated });
  } catch (error) {
    console.error("Translate:", error);
    return Response.json(
      { problem: "Sarvam did not translate this. The terminal shows the reason." },
      { status: 502 },
    );
  }
}
