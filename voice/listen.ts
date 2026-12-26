import type { DictateMessage } from "./dictate";
import { openMicrophone } from "./microphone";

export async function listen(onMessage: (message: DictateMessage) => void) {
  let socket: WebSocket | undefined;
  let isStopping = false;
  let isOver = false;

  const turnMicrophoneOff = await openMicrophone(send);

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
