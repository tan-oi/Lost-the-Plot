import { linesOf, type Voices } from "@/engine";
import { askServer, ConnectionBroke } from "./ask-server";

const longestWait = 65_000; // milliseconds. Our server stops after 60 seconds.

/** Gets a voice for every scene. Without a voice, the film has only its music. */
export async function readAloud(film: object): Promise<Voices> {
  try {
    const { ok, answer } = await askServer({
      path: "/api/speak",
      body: { lines: linesOf(film) },
      name: "voice",
      longestWait,
    });
    if (!ok) throw new Error(answer.problem);
    const voices: (string | null)[] = answer.voices;
    return await Promise.all(voices.map((mp3) => (mp3 ? toFile(mp3) : null)));
  } catch (error) {
    if (error instanceof ConnectionBroke) throw error;
    console.warn("Voice:", error);
    return [];
  }
}

async function toFile(mp3: string) {
  const response = await fetch(`data:audio/mpeg;base64,${mp3}`);
  return response.blob();
}
