import test from 'node:test';
import assert from 'node:assert/strict';
import { lengthOfPath, makeRouteSampler, nearestDistanceOnPath, pointOnPath } from '../lib/road.ts';

test('vehicle follows bends and stops at route ends', () => {
  const route = [{ x: 0, z: 0 }, { x: 0, z: 10 }, { x: 10, z: 10 }];
  assert.equal(lengthOfPath(route), 20);
  assert.deepEqual(pointOnPath(route, 5), { x: 0, z: 5, angle: 0 });
  assert.equal(pointOnPath(route, 15).x, 5);
  assert.equal(pointOnPath(route, 100).x, 10);
  assert.equal(nearestDistanceOnPath(route, { x: 5, z: 12 }).distance, 15);
  assert.equal(nearestDistanceOnPath(route, { x: 5, z: 12 }).separation, 2);
  const sampled = makeRouteSampler(route);
  assert.equal(sampled.length, 20);
  assert.deepEqual(sampled.at(15), pointOnPath(route, 15));
});
