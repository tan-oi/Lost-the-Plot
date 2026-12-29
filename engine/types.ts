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
  /** Every scene that the list has, in order. */
  scenes: FilmScene[];
  /** Makes the music. */
  sound(): Sound;
};

export type FilmScene = {
  says: string;
  /** A second when everything in the scene is in its place. */
  at: number;
  /** The scene is about one person, and we see them big. Good for pictures that are not wide. */
  isClose: boolean;
  /** Where the important part is: 0 = the left side, 1 = the right side. */
  middle: number;
};

export type DrawOptions = {
  /** False leaves out the words at the bottom. Good for covers. */
  words?: boolean;
};

/** Raw sound for the left and right speaker. `rate` is how many numbers make one second. */
export type Sound = { left: Float32Array; right: Float32Array; rate: number };

/** One sound file for each scene, in order. Null means that nobody speaks there. */
export type Voices = (Blob | null)[];

export type FilmOptions = {
  /** A scene lasts as long as its voice. */
  voices?: Voices;
};
