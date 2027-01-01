import assert from 'node:assert/strict';
import test from 'node:test';
import { temples } from '../lib/temples.ts';

test('all three temple stories have readable panels and sources', () => {
  assert.deepEqual(temples.map(({ slug }) => slug), ['somnath', 'kashi', 'kedarnath']);
  for (const temple of temples) {
    assert.equal(temple.chapters.length, 7);
    assert.ok(temple.sources.length > 0);
    assert.ok(temple.guide.station && temple.guide.airport);
    assert.ok(temple.guide.stationPlace && temple.guide.airportPlace && temple.guide.destinationPlace);
    assert.equal(new Set(temple.chapters.map(chapter => chapter.slug)).size, temple.chapters.length);
    for (const chapter of temple.chapters) {
      assert.equal(chapter.panels.length, 3);
      assert.ok((chapter.sources ?? temple.sources).every(source => source.url.startsWith('https://')));
      for (const panel of chapter.panels) {
        assert.ok(['स्थान', 'मान्यता', 'इतिहास'].includes(panel.kind));
        assert.ok(panel.title && panel.text);
      }
    }
  }
});
