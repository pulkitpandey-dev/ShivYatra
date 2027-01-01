'use client';

import { useEffect, useState } from 'react';

const KEY = 'shivyatra-reader-large-text';
export default function ReaderTextSize() {
  const [large, setLarge] = useState(false);
  useEffect(() => { try { const value = localStorage.getItem(KEY) === 'yes'; setLarge(value); document.documentElement.classList.toggle('large-reader-text', value); } catch { /* Default text size remains available. */ } }, []);
  const toggle = () => { const next = !large; setLarge(next); document.documentElement.classList.toggle('large-reader-text', next); try { localStorage.setItem(KEY, next ? 'yes' : 'no'); } catch { /* Continue reading. */ } };
  return <button className="bookmark" type="button" aria-pressed={large} onClick={toggle}>{large ? 'सामान्य अक्षर' : 'बड़े अक्षर'}</button>;
}
