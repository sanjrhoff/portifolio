export const REFERENCIA = Object.freeze({
  period: 0.9414526,
  scaledOrbit: 3.562,
  radius: 0.09716,
  impact: 0.318,
  limb1: 0.2192,
  limb2: 0.3127,
});

export const LIMITES = Object.freeze({
  radius: [0.06, 0.13],
  impact: [0, 0.75],
});

export const JANELA = 3;
const BIN_HOURS = 1 / 12;
const INTEGRATION_STEPS = 24;

const clamp = (value, lower, upper) => Math.min(upper, Math.max(lower, value));

export function blockedLight(z, radius, u1, u2) {
  if (radius <= 0 || z >= 1 + radius) return 0;

  const normalization = 1 - u1 / 3 - u2 / 6;
  const fullRadius = clamp(radius - z, 0, 1);
  const r2 = fullRadius ** 2;
  const full = (1 - u1 - u2) * r2 / 2
    + (u1 + 2 * u2) * (1 - (1 - r2) ** 1.5) / 3
    - u2 * (r2 / 2 - r2 ** 2 / 4);
  if (z === 0 || fullRadius === 1) return 2 * full / normalization;

  const start = Math.abs(z - radius);
  const span = Math.min(1, z + radius) - start;
  const step = Math.PI / (2 * INTEGRATION_STEPS);
  let partial = 0;
  for (let i = 0; i < INTEGRATION_STEPS; i++) {
    const theta = (i + 0.5) * step;
    const r = start + span * Math.sin(theta) ** 2;
    const fraction = Math.acos(clamp((r * r + z * z - radius * radius) / (2 * r * z), -1, 1)) / Math.PI;
    const mu = Math.sqrt(Math.max(0, 1 - r * r));
    const intensity = 1 - u1 * (1 - mu) - u2 * (1 - mu) ** 2;
    partial += fraction * intensity * r * span * Math.sin(2 * theta);
  }
  return 2 * (full + step * partial) / normalization;
}

export function instantFlux(hour, { radius, impact }) {
  const angle = 2 * Math.PI * hour / (24 * REFERENCIA.period);
  if (Math.cos(angle) <= 0) return 1;
  const z = Math.hypot(REFERENCIA.scaledOrbit * Math.sin(angle), impact * Math.cos(angle));
  return 1 - blockedLight(z, radius, REFERENCIA.limb1, REFERENCIA.limb2);
}

export function transitFlux(hour, parameters) {
  const offset = 1 / 90; // Três pontos médios numa exposição de dois minutos.
  return (instantFlux(hour - offset, parameters) + instantFlux(hour, parameters)
    + instantFlux(hour + offset, parameters)) / 3;
}

export function durationHours({ radius, impact }) {
  if (impact >= 1 + radius) return 0;
  const chord = Math.sqrt(((1 + radius) ** 2 - impact ** 2) / (REFERENCIA.scaledOrbit ** 2 - impact ** 2));
  return 24 * REFERENCIA.period * Math.asin(chord) / Math.PI;
}

export function binPoints(points) {
  const groups = new Map();
  for (const [hour, flux] of points) {
    const index = clamp(Math.floor((hour + JANELA) / BIN_HOURS), 0, 71);
    const bin = groups.get(index) ?? { hour: 0, flux: 0, count: 0 };
    bin.hour += hour;
    bin.flux += flux;
    bin.count++;
    groups.set(index, bin);
  }
  return [...groups.entries()].sort(([a], [b]) => a - b).map(([, bin]) => ({
    hour: bin.hour / bin.count, flux: bin.flux / bin.count, count: bin.count,
  }));
}

export function rmsPpm(bins, predict) {
  const sum = bins.reduce((total, { hour, flux }) => total + (flux - predict(hour)) ** 2, 0);
  return 1e6 * Math.sqrt(sum / bins.length);
}

export function fitTransit(bins) {
  let best = { radius: 0, impact: 0, rms: Infinity };
  function tryCandidate(radius, impact) {
    if (radius < LIMITES.radius[0] || radius > LIMITES.radius[1]
      || impact < LIMITES.impact[0] || impact > LIMITES.impact[1]) return;
    const rms = rmsPpm(bins, hour => transitFlux(hour, { radius, impact }));
    if (rms < best.rms) best = { radius, impact, rms };
  }

  for (let r = 0; r <= 14; r++) {
    for (let b = 0; b <= 15; b++) tryCandidate(0.06 + r * 0.005, b * 0.05);
  }
  let radiusStep = 0.005;
  let impactStep = 0.05;
  for (let pass = 0; pass < 7; pass++) {
    const { radius, impact } = best;
    radiusStep /= 2;
    impactStep /= 2;
    for (let r = -3; r <= 3; r++) {
      for (let b = -3; b <= 3; b++) tryCandidate(radius + r * radiusStep, impact + b * impactStep);
    }
  }
  return { radius: Number(best.radius.toFixed(5)), impact: Number(best.impact.toFixed(3)) };
}
