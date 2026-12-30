export type Item = 'food' | 'prasad' | 'offering';
export type Location = 'somnath' | 'kashi' | 'kedarnath';
export type Inventory = Record<Item, number>;
export type Progress = {
  version: 1;
  coins: number;
  inventory: Inventory;
  visited: Record<Location, boolean>;
  offered: Record<Location, boolean>;
  footwearStored: boolean;
  gadgetsStored: boolean;
};

export const SAVE_KEY = 'shivyatra-progress-v1';
export const PRICES: Record<Item, number> = { food: 40, prasad: 60, offering: 80 };
export const LABELS: Record<Item, string> = { food: 'Khana', prasad: 'Prasad', offering: 'Chadhawa' };

export function freshProgress(): Progress {
  return {
    version: 1, coins: 500,
    inventory: { food: 0, prasad: 0, offering: 0 },
    visited: { somnath: false, kashi: false, kedarnath: false },
    offered: { somnath: false, kashi: false, kedarnath: false },
    footwearStored: false, gadgetsStored: false,
  };
}

function nonnegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

export function parseProgress(raw: string | null): Progress {
  if (!raw) return freshProgress();
  try {
    const saved: unknown = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') return freshProgress();
    const p = saved as Partial<Progress>;
    if (p.version !== 1 || !nonnegativeInteger(p.coins)) return freshProgress();
    const result = freshProgress();
    result.coins = p.coins;
    for (const item of ['food', 'prasad', 'offering'] as Item[]) {
      const amount = p.inventory?.[item];
      if (!nonnegativeInteger(amount)) return freshProgress();
      result.inventory[item] = amount;
    }
    for (const location of ['somnath', 'kashi', 'kedarnath'] as Location[]) {
      if (typeof p.visited?.[location] !== 'boolean' || typeof p.offered?.[location] !== 'boolean') return freshProgress();
      result.visited[location] = p.visited[location];
      result.offered[location] = p.offered[location];
    }
    if (typeof p.footwearStored !== 'boolean' || typeof p.gadgetsStored !== 'boolean') return freshProgress();
    result.footwearStored = p.footwearStored;
    result.gadgetsStored = p.gadgetsStored;
    return result;
  } catch { return freshProgress(); }
}

export function buyItem(progress: Progress, item: Item): Progress | null {
  const price = PRICES[item];
  if (progress.coins < price) return null;
  return { ...progress, coins: progress.coins - price, inventory: { ...progress.inventory, [item]: progress.inventory[item] + 1 } };
}

export function useItem(progress: Progress, item: Item): Progress | null {
  if (!progress.inventory[item]) return null;
  return { ...progress, inventory: { ...progress.inventory, [item]: progress.inventory[item] - 1 } };
}
