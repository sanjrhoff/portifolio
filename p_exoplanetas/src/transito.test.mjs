import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  REFERENCIA, blockedLight, instantFlux, transitFlux, durationHours, binPoints, rmsPpm, fitTransit,
} from './transito.mjs';

const close = (a, b, error) => assert.ok(Math.abs(a - b) <= error, `${a} vs. ${b}`);
const data = JSON.parse(readFileSync(new URL('../data/wasp-18-b.json', import.meta.url)));

test('o disco uniforme recupera a área de interseção analítica', () => {
  const k = 0.1;
  close(blockedLight(0, k, 0, 0), k * k, 1e-12);
  close(blockedLight(0.5, k, 0, 0), k * k, 5e-6);
  const z = 1;
  const area = Math.acos((z ** 2 + 1 - k ** 2) / (2 * z))
    + k ** 2 * Math.acos((z ** 2 + k ** 2 - 1) / (2 * z * k))
    - Math.sqrt((-z + 1 + k) * (z + 1 - k) * (z - 1 + k) * (z + 1 + k)) / 2;
  close(blockedLight(z, k, 0, 0), area / Math.PI, 5e-6);
  assert.equal(blockedLight(1.2, k, 0.2, 0.3), 0);
});

test('o trânsito tem simetria e contatos físicos com órbita circular', () => {
  const contact = durationHours(REFERENCIA) / 2;
  assert.equal(instantFlux(contact + 0.001, REFERENCIA), 1);
  assert.ok(instantFlux(contact - 0.001, REFERENCIA) < 1);
  assert.equal(instantFlux(12 * REFERENCIA.period, REFERENCIA), 1);
  assert.equal(transitFlux(-0.9, REFERENCIA), transitFlux(0.9, REFERENCIA));
  assert.ok(transitFlux(0, REFERENCIA) < transitFlux(0.9, REFERENCIA));
});

test('o ajuste recupera parâmetros de uma curva sintética', () => {
  const expected = { radius: 0.105, impact: 0.45 };
  const synthetic = Array.from({ length: 72 }, (_, index) => {
    const hour = -3 + (index + 0.5) / 12;
    return { hour, flux: transitFlux(hour, expected), count: 1 };
  });
  const fitted = fitTransit(synthetic);
  close(fitted.radius, expected.radius, 0.0002);
  close(fitted.impact, expected.impact, 0.004);
});

test('a fotometria real concorda com a referência e reduz o erro nos trânsitos reservados', () => {
  assert.equal(data.tic, 100100827);
  assert.equal(data.sector, 2);
  assert.equal(data.periodDays, REFERENCIA.period);
  assert.equal(data.points.length, 4757);
  const training = binPoints(data.points.filter(point => point[2] % 2 === 0));
  const validation = binPoints(data.points.filter(point => point[2] % 2 !== 0));
  const fitted = fitTransit(training);
  assert.equal(training.length, 72);
  assert.equal(validation.length, 72);
  close(fitted.radius, REFERENCIA.radius, 0.002);
  close(fitted.impact, REFERENCIA.impact, 0.13);
  const fittedError = rmsPpm(validation, hour => transitFlux(hour, fitted));
  assert.ok(fittedError < 250);
  assert.ok(fittedError < 0.1 * rmsPpm(validation, () => 1));
});
