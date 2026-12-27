// The music of the opening film. It is the real sound of that film.

let music: HTMLAudioElement | null = null;
let isOn = false;
let isWanted = false;

/** The "Sound on" button. */
export function turnMusic(on: boolean) {
  isOn = on;
  music ??= makeMusic();
  // A browser only allows sound after a click. So we start it now, even when nobody hears it yet.
  void music.play().then(playOrPause);
}

/** True while the film is on the screen. */
export function wantMusic(wanted: boolean) {
  isWanted = wanted;
  playOrPause();
}

function makeMusic() {
  const audio = new Audio("/films/sea.m4a");
  audio.loop = true;
  audio.muted = true;
  return audio;
}

function playOrPause() {
  if (!music) return;
  const isPlaying = isOn && isWanted;
  music.muted = !isPlaying;
  if (isPlaying) void music.play();
  else music.pause();
}
