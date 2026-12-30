'use client';

import { useEffect, useState } from 'react';
import { buyItem, freshProgress, LABELS, parseProgress, PRICES, SAVE_KEY, useItem, type Item, type Progress } from '@/lib/progress';

export default function VirtualShop({ available, onChange, refreshToken }: { available: boolean; onChange?: (progress: Progress) => void; refreshToken?: number }) {
  const [progress, setProgress] = useState(freshProgress);
  const [message, setMessage] = useState('');
  useEffect(() => { try { setProgress(parseProgress(localStorage.getItem(SAVE_KEY))); } catch { /* Default inventory. */ } }, [refreshToken]);
  const save = (next: Progress) => { setProgress(next); try { localStorage.setItem(SAVE_KEY, JSON.stringify(next)); } catch { setMessage('Browser save unavailable; purchase works for this session.'); } onChange?.(next); };
  const buy = (item: Item) => {
    if (!available) { setMessage('Dukaan ke paas jaiye.'); return; }
    let current = progress;
    try { current = parseProgress(localStorage.getItem(SAVE_KEY)); } catch { /* Use session state. */ }
    const next = buyItem(current, item);
    if (!next) { setMessage('Virtual coins kam hain.'); return; }
    save(next); setMessage(`${LABELS[item]} kharida. Koi real payment nahi hai.`);
  };
  const eat = () => {
    let current = progress;
    try { current = parseProgress(localStorage.getItem(SAVE_KEY)); } catch { /* Use session state. */ }
    const next = useItem(current, 'food');
    if (!next) { setMessage('Inventory mein khana nahi hai.'); return; }
    save(next); setMessage('Khana use kiya.');
  };
  return <section aria-label="Virtual shop"><p>Virtual dukaan · 🪙 {progress.coins} · Khana {progress.inventory.food} · Prasad {progress.inventory.prasad} · Chadhawa {progress.inventory.offering}</p>
    {(['food', 'prasad', 'offering'] as Item[]).map(item => <button className="action" key={item} onClick={() => buy(item)}>{LABELS[item]} · {PRICES[item]} 🪙</button>)}{' '}
    <button className="action" onClick={eat}>Khana use</button>
    {message && <p role="status">{message}</p>}
  </section>;
}
