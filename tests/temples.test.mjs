import assert from 'node:assert/strict';
import test from 'node:test';
import { temples } from '../lib/temples.ts';

test('all three temple stories have readable panels and sources', () => {
  assert.deepEqual(temples.map(({ slug }) => slug), ['somnath', 'kashi', 'kedarnath']);
  for (const temple of temples) {
    assert.ok(temple.chapters.length > 0);
    assert.ok(temple.sources.length > 0);
    assert.ok(temple.guide.station && temple.guide.airport);
    for (const chapter of temple.chapters) {
      assert.ok(chapter.panels.length > 0);
      for (const panel of chapter.panels) {
        assert.ok(['स्थान', 'मान्यता', 'इतिहास'].includes(panel.kind));
        assert.ok(panel.title && panel.text);
      }
    }
  }
});
