import type { Voices } from "./types";

// The voice that reads a film out loud. There is one clip for each scene.

/** A voice clip as raw sound, the way the kits want it. */
export type VoiceClip = { seconds: number; rate: number; L: Float32Array; R: Float32Array | null };

type Line = { says?: string; lines?: string[] } | null;
type AnyFilm = { scenes?: Line[]; shots?: Line[] };

/** What every scene says, in order. The stars only mark the big words. */
export function linesOf(film: object) {
  const { scenes, shots } = film as AnyFilm;
  return (scenes ?? shots ?? []).map((line) =>
    (line?.says ?? line?.lines?.join(" ") ?? "").replaceAll("*", "").trim(),
  );
}

/** Opens the voice of every scene. A clip that is broken or has a strange length becomes null. */
export function readVoices(voices: Voices, film: object) {
  return Promise.all(
    linesOf(film).map(async (line, i) => {
      const voice = voices[i];
      if (!voice) return null;
      const clip = await openVoice(voice).catch(() => null);
      if (clip && fits(clip, line)) return clip;
      console.warn(
        `Voice, scene ${i + 1} stays silent. It took ${clip?.seconds} seconds: "${line}"`,
      );
      return null;
    }),
  );
}

async function openVoice(voice: Blob): Promise<VoiceClip> {
  const context = new OfflineAudioContext(1, 1, 48000);
  const sound = await context.decodeAudioData(await voice.arrayBuffer());
  return {
    seconds: sound.duration,
    rate: sound.sampleRate,
    L: sound.getChannelData(0),
    R: sound.numberOfChannels > 1 ? sound.getChannelData(1) : null,
  };
}

/** People say about 12 letters in a second. Far away from that, the voice said something else. */
const fits = ({ seconds }: VoiceClip, line: string) =>
  seconds > line.length / 40 && seconds < 3 + line.length / 4;
