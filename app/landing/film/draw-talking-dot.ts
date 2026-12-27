/** A black dot with the wave of a voice on both sides. */
export function drawTalkingDot(
  brush: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
) {
  const radius = height * 0.2;
  const step = height / 17;
  brush.clearRect(0, 0, width, height);
  brush.fillStyle = "#0b0b0b";
  brush.beginPath();

  for (let row = -9; row < 9; row++) {
    for (let column = -22; column < 22; column++) {
      const [x, y] = [column * step, row * step];
      const far = Math.hypot(x, y);
      if (far < radius + step * 0.3) continue;

      const along = (Math.abs(x) / height) * 3.6;
      const loudness = Math.abs(
        Math.sin(time * 0.009 - along) * Math.sin(time * 0.004 - along / 2),
      );
      const edge = Math.exp(-(far - radius) / (height * 0.09));
      const wave =
        Math.exp(-((y / (height * (0.03 + loudness * 0.24))) ** 2)) *
        Math.exp(-Math.abs(x) / (width * 0.34));
      const strength = Math.max(edge, wave);
      if (strength >= 0.08) addDot(brush, width / 2 + x, height / 2 + y, step * 0.45 * strength);
    }
  }
  addDot(brush, width / 2, height / 2, radius);
  brush.fill();
}

function addDot(brush: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  brush.moveTo(x + radius, y);
  brush.arc(x, y, radius, 0, Math.PI * 2);
}
