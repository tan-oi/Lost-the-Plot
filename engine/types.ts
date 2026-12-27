/** One film, ready to play or save. Every kit gives back this same shape. */
export type Film = {
  title: string;
  /** How long the film is. */
  seconds: number;
  /** Mistakes the kit found in the JSON. The film still plays. */
  problems: string[];
  /** The page the film is painted on. */
  canvas: HTMLCanvasElement;
  /** Paints one second on the canvas. Any second works, in any order. */
  draw(second: number, options?: DrawOptions): void;
  /** Two moments in the last scene. Everything is in its place between them. */
  cover: { from: number; to: number };
  /** Makes the music. */
  sound(): Sound;
};

export type DrawOptions = {
  /** False leaves out the words at the bottom. Good for covers. */
  words?: boolean;
};

/** Raw sound for the left and right speaker. `rate` is how many numbers make one second. */
export type Sound = { left: Float32Array; right: Float32Array; rate: number };

export type FilmOptions = {
  /**
   * Voice clips by name. A shot uses the clip named in its "voice".
   * Without a "voice", the third shot uses the clip called "shot-3".
   */
  voices?: Record<string, Blob>;
};
