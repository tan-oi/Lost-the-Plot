import type { DictateMessage } from "./dictate";
import { openMicrophone } from "./microphone";

type OnMessage = (message: DictateMessage) => void;
/** Gets a number from 0 (silent) to 1 (very loud), about 10 times per second. */
type OnLoudness = (loudness: number) => void;

export async function listen(onMessage: OnMessage, onLoudness?: OnLoudness) {
  let socket: WebSocket | undefined;
  let isStopping = false;
  let isOver = false;

  const turnMicrophoneOff = await openMicrophone((sound) => {
    onLoudness?.(loudnessOf(sound));
    send(sound);
  });

  try {
    socket = await connect("/api/dictate");
  } catch (error) {
    await turnMicrophoneOff();
    throw error;
  }

  socket.onmessage = (event) => {
    const message: DictateMessage = JSON.parse(event.data);
    if (message.kind === "text") onMessage(message);
    else finish(message);
  };

  socket.onclose = () => finish({ kind: "problem", message: "The connection was lost." });

  return { stop, cancel };

  function send(data: ArrayBuffer | "end") {
    if (socket?.readyState === WebSocket.OPEN) socket.send(data);
  }

  async function stop() {
    if (isStopping) return;
    isStopping = true;
    await turnMicrophoneOff();
    send("end");
  }

  function finish(message: DictateMessage) {
    if (isOver) return;
    isOver = true;
    void stop();
    onMessage(message);
  }

  function cancel() {
    isOver = true;
    socket?.close();
    void stop();
  }
}

function loudnessOf(sound: ArrayBuffer) {
  const samples = new Int16Array(sound);
  const total = samples.reduce((sum, sample) => sum + (sample / 32768) ** 2, 0);
  return Math.min(1, Math.sqrt(total / samples.length) * 7);
}

async function connect(path: string) {
  const response = await fetch(path, { cache: "no-store" });
  if (!response.ok) throw new Error("The server did not answer.");
  const { address } = (await response.json()) as { address: string };
  const fullAddress = new URL(address, location.href).href.replace(/^http/, "ws");

  const socket = new WebSocket(fullAddress);

  await new Promise((pickedUp, failed) => {
    socket.onopen = pickedUp;
    socket.onerror = () => failed(new Error("The live connection did not open."));
  });
  return socket;
}
