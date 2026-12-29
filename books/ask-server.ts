// Asks our own server for a part of a film, and writes in the console of the browser how it went.

/** The internet stopped in the middle, so there is no answer. The person can try again. */
export class ConnectionBroke extends Error {}

type Question = {
  path: string;
  body: object;
  /** The name in the console, like: drawing "iron tongs". */
  name: string;
  longestWait: number; // milliseconds
};

export async function askServer({ path, body, name, longestWait }: Question) {
  const start = performance.now();
  const log = (news: string) =>
    console.info(`[film] ${name}: ${news}, ${((performance.now() - start) / 1000).toFixed(1)} s`);

  console.info(`[film] ${name}: asked`);
  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(longestWait),
    });
    const answer = await response.json();
    log(response.ok ? "ready" : `status ${response.status}, ${answer.problem}`);
    return { ok: response.ok, status: response.status, answer };
  } catch (error) {
    log(`no answer (${error}), ${navigator.onLine ? "online" : "OFFLINE"}`);
    // Browsers use a TypeError for a broken connection. When we waited too long, it is another one.
    if (error instanceof TypeError) throw new ConnectionBroke(`${name}: the connection broke`);
    throw error;
  }
}
