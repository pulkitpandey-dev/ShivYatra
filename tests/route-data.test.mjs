import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

for (const name of ['somnath-kashi', 'kashi-gaurikund']) {
  test(`${name} candidate road route has usable geometry`, () => {
    const route = JSON.parse(readFileSync(new URL(`../data/${name}-road.json`, import.meta.url)));
    assert.ok(route.distanceMeters > 500000);
    assert.ok(route.points.length > 1000);
    assert.ok(route.points.every(([lon, lat]) => lon > 68 && lon < 89 && lat > 19 && lat < 33));
  });
}
