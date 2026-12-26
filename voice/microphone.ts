export async function openMicrophone(onSound: (piece: ArrayBuffer) => void) {
  const context = new AudioContext({ sampleRate: 16_000 });
  let microphone: MediaStream | undefined;

  async function close() {
    microphone?.getTracks().forEach((track) => track.stop());
    await context.close();
  }

  try {
    microphone = await navigator.mediaDevices.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
    });

    await context.audioWorklet.addModule(new URL("./microphone-worklet.js", import.meta.url));
    const worklet = new AudioWorkletNode(context, "microphone", {
      channelCount: 1,
      channelCountMode: "explicit",
    });
    context.createMediaStreamSource(microphone).connect(worklet);
    worklet.connect(context.destination);
    await context.resume();

    const lastPiece = new Promise<void>((resolve) => {
      worklet.port.onmessage = ({ data }: MessageEvent<ArrayBuffer | null>) =>
        data ? onSound(data) : resolve();
    });

    return async function stop() {
      worklet.port.postMessage("stop");
      await lastPiece;
      await close();
    };
  } catch (error) {
    await close();
    throw error;
  }
}
