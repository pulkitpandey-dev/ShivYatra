import test from 'node:test';
import assert from 'node:assert/strict';
import { pointInPolygon, worldToMapped } from '../lib/geometry.ts';

test('mapped footprint blocks its interior', () => {
  const outline = [[-2, -2], [2, -2], [2, 2], [-2, 2], [-2, -2]];
  assert.equal(pointInPolygon([0, 0], outline), true);
  assert.equal(pointInPolygon([4, 0], outline), false);
  assert.deepEqual(worldToMapped(-10, -34), [0, 0]);
});
