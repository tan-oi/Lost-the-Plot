import type { KitName } from "@/engine";
import type { BookInfo } from "./book";

const longestWait = 10_000; // milliseconds

/** Asks Sarvam which look fits, on day one. This never throws: if it fails, the films are flat. */
export async function chooseLook(story: string, info?: BookInfo): Promise<KitName> {
  try {
    const response = await fetch("/api/style", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ story, book: info?.status === "found" ? info : undefined }),
      signal: AbortSignal.timeout(longestWait),
    });
    const answer = await response.json();
    if (!response.ok) throw new Error(answer.problem);
    return answer.style;
  } catch (error) {
    console.warn("Style:", error);
    return "color";
  }
}
