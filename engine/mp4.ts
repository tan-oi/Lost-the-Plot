import {
  AudioBufferSource,
  BufferTarget,
  CanvasSource,
  Mp4OutputFormat,
  Output,
  Quality,
  getFirstEncodableAudioCodec,
  getFirstEncodableVideoCodec,
} from "mediabunny";
import type { Film } from "./types";

const PICTURES_PER_SECOND = 30;
const SOUND_RATE = 48000; // every video app accepts this
// How many bits one second may use. About 30 MB for a film of 45 seconds.
const PICTURE_QUALITY = new Quality({ bitrate: 5_000_000 });
const SOUND_QUALITY = new Quality({ bitrate: 160_000 });

type SaveOptions = {
  /** Called after each picture, with a number from 0 to 1. */
  onProgress?: (part: number) => void;
  /** Lets the caller stop the work. */
  signal?: AbortSignal;
};

/** Paints every picture of a film and packs them, with the sound, into an MP4 file. */
export async function saveMp4(film: Film, { onProgress, signal }: SaveOptions = {}): Promise<Blob> {
  // 1. Make an empty video file.
  const { videoCodec, audioCodec } = await chooseCodecs(film.canvas);
  const file = new BufferTarget();
  const video = new Output({
    format: new Mp4OutputFormat({ fastStart: "in-memory" }),
    target: file,
  });

  // 2. Give it one track for pictures and one for sound.
  const pictures = new CanvasSource(film.canvas, { codec: videoCodec, quality: PICTURE_QUALITY });
  const sound = new AudioBufferSource({ codec: audioCodec, quality: SOUND_QUALITY });
  video.addVideoTrack(pictures, { frameRate: PICTURES_PER_SECOND });
  video.addAudioTrack(sound);

  try {
    await video.start();

    // 3. Add all the sound at once.
    await sound.add(await toBuffer(film));
    sound.close();

    // 4. Paint the pictures one by one, and add each one to the video.
    const total = Math.round(film.seconds * PICTURES_PER_SECOND);
    for (let i = 0; i < total; i++) {
      signal?.throwIfAborted();
      const second = i / PICTURES_PER_SECOND;
      film.draw(second);
      await pictures.add(second, 1 / PICTURES_PER_SECOND);
      onProgress?.((i + 1) / total);
    }

    // 5. Finish the file.
    await video.finalize();
  } catch (error) {
    if (video.state !== "finalized") await video.cancel();
    throw error;
  }
  return new Blob([file.buffer!], { type: "video/mp4" });
}

/** A codec is a way to make video or sound small. This picks the first one the browser can do. */
async function chooseCodecs({ width, height }: HTMLCanvasElement) {
  const videoCodec = await getFirstEncodableVideoCodec(["avc", "hevc", "vp9", "av1"], {
    width,
    height,
  });
  const audioCodec = await getFirstEncodableAudioCodec(["aac", "opus"], {
    numberOfChannels: 2,
    sampleRate: SOUND_RATE,
  });
  if (!videoCodec || !audioCodec) {
    throw new Error("This browser can't make videos. Please try the newest Chrome.");
  }
  return { videoCodec, audioCodec };
}

/** Turns the film's music into a form that the browser can play and save. */
export async function toBuffer(film: Film): Promise<AudioBuffer> {
  const { left, right, rate } = film.sound();
  const length = Math.ceil(film.seconds * SOUND_RATE);
  const context = new OfflineAudioContext(2, length, SOUND_RATE);

  const music = context.createBuffer(2, left.length, rate);
  music.getChannelData(0).set(left);
  music.getChannelData(1).set(right);

  const player = context.createBufferSource();
  player.buffer = music;
  player.connect(context.destination);
  player.start();
  return context.startRendering();
}
