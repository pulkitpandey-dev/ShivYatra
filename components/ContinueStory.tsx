'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type LastStory = { href: string; title: string; progressId: string; total: number; panel: number };

export default function ContinueStory() {
  const [story, setStory] = useState<LastStory | null>(null);
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem('shivyatra-last-story') ?? 'null');
      if (!saved || typeof saved !== 'object') return;
      const entry = saved as Omit<LastStory, 'panel'>;
      if (!/^\/(somnath|kashi|kedarnath)\/story\/[a-z-]+$/.test(entry.href) || typeof entry.title !== 'string' || typeof entry.progressId !== 'string' || !Number.isInteger(entry.total) || entry.total < 1) return;
      const panel = Math.max(1, Math.min(entry.total, Number(localStorage.getItem(`shivyatra-reading-${entry.progressId}`)) + 1 || 1));
      setStory({ ...entry, panel });
    } catch { /* A saved story is optional. */ }
  }, []);
  if (!story) return null;
  return <aside className="continue-story"><div><p className="eyebrow">आपकी पढ़ाई</p><h2>{story.title}</h2><p>पैनल {story.panel} / {story.total} से पढ़ना जारी रखें</p></div><Link className="primary-link" href={`${story.href}#panel-${story.panel}`}>पढ़ना जारी रखें</Link></aside>;
}
