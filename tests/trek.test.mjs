import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lengthOfPath, pointOnPath } from '../lib/road.ts';

test('Gaurikund trek data forms a continuous path to temple vicinity', () => {
  const data = JSON.parse(readFileSync(new URL('../data/kedarnath-trek.json', import.meta.url)));
  const route = data.points.map(([x, north]) => ({ x, z: -north }));
  const length = lengthOfPath(route);
  assert.ok(route.length > 500);
  assert.ok(Math.abs(length - data.mappedLengthMeters) < 50);
  assert.ok(route.every((point, i) => i === 0 || Math.hypot(point.x - route[i - 1].x, point.z - route[i - 1].z) < 150));
  const end = pointOnPath(route, length);
  assert.ok(Math.hypot(end.x - route.at(-1).x, end.z - route.at(-1).z) < 0.01);
});
