'use client';

import { useEffect, useState } from 'react';

export default function Bookmark({ id }: { id: string }) {
  const key = `shivyatra-story-${id}`;
  const [saved, setSaved] = useState(false);
  useEffect(() => { try { setSaved(localStorage.getItem(key) === 'saved'); } catch { /* Browsing remains available. */ } }, [key]);
  const toggle = () => { const next = !saved; setSaved(next); try { if (next) localStorage.setItem(key, 'saved'); else localStorage.removeItem(key); } catch { /* Local storage may be unavailable. */ } };
  return <button className="bookmark" type="button" aria-pressed={saved} onClick={toggle}>{saved ? '★ सेव किया गया' : '☆ अध्याय सेव करें'}</button>;
}
