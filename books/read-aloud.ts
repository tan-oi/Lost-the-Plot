import { linesOf, type Voices } from "@/engine";

const longestWait = 65_000; // milliseconds. Our server stops after 60 seconds.

/** Gets a voice for every scene. This never throws: without a voice, the film has only its music. */
export async function readAloud(film: object): Promise<Voices> {
  try {
    const response = await fetch("/api/speak", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines: linesOf(film) }),
      signal: AbortSignal.timeout(longestWait),
    });
    const answer = await response.json();
    if (!response.ok) throw new Error(answer.problem);
    const voices: (string | null)[] = answer.voices;
    return await Promise.all(voices.map((mp3) => (mp3 ? toFile(mp3) : null)));
  } catch (error) {
    console.warn("Voice:", error);
    return [];
  }
}

async function toFile(mp3: string) {
  const response = await fetch(`data:audio/mpeg;base64,${mp3}`);
  return response.blob();
}
