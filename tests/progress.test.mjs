import test from 'node:test';
import assert from 'node:assert/strict';
import { buyItem, freshProgress, parseProgress, useItem } from '../lib/progress.ts';

test('virtual purchases deduct coins and persist through save parsing', () => {
  const initial = freshProgress();
  const bought = buyItem(initial, 'prasad');
  assert.ok(bought);
  assert.equal(bought.coins, 440);
  assert.equal(bought.inventory.prasad, 1);
  assert.equal(initial.inventory.prasad, 0);
  assert.deepEqual(parseProgress(JSON.stringify(bought)), bought);
  const used = useItem(bought, 'prasad');
  assert.ok(used);
  assert.equal(used.inventory.prasad, 0);
});

test('invalid save and insufficient coins do not create items', () => {
  assert.deepEqual(parseProgress('{bad json'), freshProgress());
  const noCoins = { ...freshProgress(), coins: 0 };
  assert.equal(buyItem(noCoins, 'offering'), null);
  assert.equal(useItem(noCoins, 'offering'), null);
  assert.deepEqual(parseProgress(JSON.stringify({ ...noCoins, inventory: { food: -1 } })), freshProgress());
});
