import { JANELA } from './transito.mjs';

const color = {
  grid: '#e0e6ef', axis: '#637084', label: '#47556b',
  scatter: 'rgba(54, 101, 156, .20)', bin: '#275996', model: '#aa4227',
};

export function drawPlot(canvas, { bins, line, raw, yTicks, decimals, xCaption }) {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;
  const density = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * density);
  canvas.height = Math.round(height * density);
  const context = canvas.getContext('2d');
  context.setTransform(density, 0, 0, density, 0, 0);
  const left = width < 460 ? 51 : 61;
  const right = width - 17;
  const top = 11;
  const bottom = height - (xCaption ? 52 : 25);
  const yMin = yTicks[0];
  const yMax = yTicks.at(-1);
  const x = hour => left + (hour + JANELA) * (right - left) / (2 * JANELA);
  const y = value => bottom - (value - yMin) * (bottom - top) / (yMax - yMin);

  function segment(x1, y1, x2, y2) {
    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(x2, y2);
    context.stroke();
  }

  context.font = '12px "IBM Plex Sans", "Segoe UI", sans-serif';
  context.fillStyle = color.label;
  context.textBaseline = 'middle';
  context.textAlign = 'right';
  for (const value of yTicks) {
    context.strokeStyle = (value === 0 || (decimals === 1 && value === 100)) ? color.axis : color.grid;
    segment(left, y(value), right, y(value));
    context.fillText(new Intl.NumberFormat('pt-BR', { maximumFractionDigits: decimals }).format(value), left - 8, y(value));
  }

  context.textAlign = 'center';
  const xTicks = width < 390 ? [-3, -1.5, 0, 1.5, 3] : [-3, -2, -1, 0, 1, 2, 3];
  for (const hour of xTicks) {
    context.strokeStyle = hour === 0 ? color.axis : color.grid;
    segment(x(hour), top, x(hour), bottom);
    context.fillText(String(hour).replace('-', '−').replace('.', ','), x(hour), bottom + 13);
  }
  if (xCaption) context.fillText('Horas em relação ao meio do trânsito', (left + right) / 2, bottom + 36);

  context.save();
  context.beginPath();
  context.rect(left, top, right - left, bottom - top);
  context.clip();
  context.fillStyle = color.scatter;
  for (const [hour, flux] of raw) context.fillRect(x(hour) - 0.8, y(flux * 100) - 0.8, 1.6, 1.6);
  context.fillStyle = color.bin;
  for (const [hour, flux] of bins) {
    context.beginPath();
    context.arc(x(hour), y(flux), 2.65, 0, 2 * Math.PI);
    context.fill();
  }
  if (line.length) {
    context.strokeStyle = color.model;
    context.lineWidth = 2.4;
    context.beginPath();
    for (const [hour, flux] of line) context.lineTo(x(hour), y(flux));
    context.stroke();
  }
  context.restore();
}
