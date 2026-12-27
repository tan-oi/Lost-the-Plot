import { z } from "zod";
import { chooseStyle } from "@/mastra/choose-style";

// In:  { "story": "what they said on day one", "book": what Open Library knows, or nothing }
// Out: { "style": "color" or "paper" }, or { "problem": "what went wrong" }

const questionShape = z.object({
  story: z.string().trim().min(1).max(4000),
  book: z
    .object({
      title: z.string().max(500),
      author: z.string().max(500),
      subjects: z.array(z.string().max(500)).max(10),
    })
    .optional(),
});

export async function POST(request: Request) {
  const question = questionShape.safeParse(await request.json().catch(() => null));
  if (!question.success) {
    return Response.json({ problem: "There is no story yet." }, { status: 400 });
  }

  try {
    return Response.json({ style: await chooseStyle(question.data) });
  } catch (error) {
    console.error("Style:", error);
    return Response.json({ problem: "Sarvam did not pick a look." }, { status: 502 });
  }
}
