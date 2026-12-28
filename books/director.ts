// The name on the posters. This browser remembers it, so they type it only once.

const place = "lost-the-plot director";

export function loadDirector() {
  try {
    return localStorage.getItem(place) ?? "";
  } catch {
    return "";
  }
}

export function saveDirector(name: string) {
  try {
    localStorage.setItem(place, name);
  } catch {
    // Then they type it again next time.
  }
}
