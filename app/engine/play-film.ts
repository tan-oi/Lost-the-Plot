import type { Film } from "@/engine";

type Options = {
  film: Film;
  /** The film's music, which may still be getting ready. */
  music: Promise<AudioBuffer>;
  /** The second to start from. */
  from: number;
  /** Called after each picture, with the second it shows. */
  onSecond: (second: number) => void;
  onEnd: () => void;
};

/** Plays a film with its music. Gives back a function that stops it. */
export function playFilm({ film, music, from, onSecond, onEnd }: Options) {
  const speaker = new AudioContext();
  let stopped = false;
  let nextPicture = 0;

  async function start() {
    const player = speaker.createBufferSource();
    player.buffer = await music;
    if (stopped) return;

    player.connect(speaker.destination);
    const startedAt = speaker.currentTime;
    player.start(startedAt, from);

    // Paint, then ask the browser to call this again for the next picture.
    // The music is the clock, so the picture always matches the sound.
    function showPicture() {
      const second = from + speaker.currentTime - startedAt;
      if (second >= film.seconds) return onEnd();
      film.draw(second);
      onSecond(second);
      nextPicture = requestAnimationFrame(showPicture);
    }
    showPicture();
  }

  function stop() {
    stopped = true;
    cancelAnimationFrame(nextPicture);
    void speaker.close();
  }

  void start();
  return stop;
}
