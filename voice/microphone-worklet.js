const pieceSize = 1600;

class MicrophoneWorklet extends AudioWorkletProcessor {
  piece = new Int16Array(pieceSize);
  filled = 0;
  stopped = false;

  constructor() {
    super();
    this.port.onmessage = () => {
      this.stopped = true;
      this.sendPiece();
      this.port.postMessage(null);
    };
  }

  process([microphone]) {
    for (const sample of microphone[0] ?? []) {
      const safe = Math.max(-1, Math.min(1, sample));
      this.piece[this.filled++] = safe * 32767;
      if (this.filled === pieceSize) this.sendPiece();
    }
    return !this.stopped;
  }

  sendPiece() {
    if (this.filled > 0) this.port.postMessage(this.piece.slice(0, this.filled).buffer);
    this.filled = 0;
  }
}

registerProcessor("microphone", MicrophoneWorklet);
