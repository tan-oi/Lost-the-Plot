import { SarvamAIClient } from "sarvamai";
import type { WebSocket } from "ws";

export type DictateMessage =
  | { kind: "text"; turn: number; text: string; finished: boolean }
  | { kind: "done" }
  | { kind: "problem"; message: string };

const longestTalk = 65_000;

export function dictate(page: WebSocket) {
  let isOver = false;
  let hasEnded = false;

  function tellPage(message: DictateMessage) {
    if (page.readyState === page.OPEN) page.send(JSON.stringify(message));
  }

  function finish(lastMessage: DictateMessage) {
    if (isOver) return;
    isOver = true;
    clearTimeout(timer);
    tellPage(lastMessage);
    page.close();
    opening.then((sarvam) => sarvam.close()).catch(() => {});
  }

  function fail(reason: unknown) {
    if (isOver) return;
    console.error("Dictate:", reason);
    finish({ kind: "problem", message: "Sarvam did not answer. The terminal shows the reason." });
  }

  const opening = openSarvam();
  opening.catch(fail);

  async function openSarvam() {
    const client = new SarvamAIClient({ apiSubscriptionKey: process.env.SARVAM_API_KEY });
    const sarvam = await client.dictateStreaming.connect({
      language_code: "auto",
      stream_type: "fast",
      encoding: "linear16",
      sample_rate: "16000",
      reconnectAttempts: 0,
    });

    sarvam.on("message", (message) => {
      switch (message.event) {
        case "transcript.partial":
        case "transcript.final":
          tellPage({
            kind: "text",
            turn: message.utterance_idx,
            text: message.text,
            finished: false,
          });
          break;
        case "dictation.final":
          if (message.degraded && !message.text) break;
          tellPage({
            kind: "text",
            turn: message.utterance_idx,
            text: message.text,
            finished: true,
          });
          break;
        case "session.end":
          finish({ kind: "done" });
          break;
        case "error":
          if (message.is_fatal) fail(message);
          else console.warn("Dictate:", message.code, message.message);
          break;
      }
    });
    sarvam.on("error", fail);

    await sarvam.waitForOpen();
    sarvam.on("close", (event) => fail(`Sarvam closed the connection (${event.code})`));
    return sarvam;
  }

  page.on("message", (data, isSound) => {
    if (isOver || hasEnded) return;
    if (!isSound) return end();
    const audio = (data as Buffer).toString("base64");
    opening.then((sarvam) => sarvam.sendAudio({ event: "audio_input", audio })).catch(fail);
  });

  function end() {
    if (hasEnded) return;
    hasEnded = true;
    opening.then((sarvam) => sarvam.end({ event: "end" })).catch(fail);
  }

  const timer = setTimeout(end, longestTalk);

  page.on("close", () => finish({ kind: "done" }));
  page.on("error", fail);
}
