'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Chapter, Source, StoryPanel } from '@/lib/temples';

type Mode = 'panel' | 'scroll';

const context: Record<StoryPanel['kind'], string> = {
  'मान्यता': 'यह धार्मिक परंपरा का प्रसंग है। इसे प्रमाणित ऐतिहासिक घटना की तरह न पढ़ें।',
  'इतिहास': 'यह उपलब्ध ऐतिहासिक विवरण पर आधारित प्रसंग है। स्रोत खोलकर उसका संदर्भ और सीमाएँ जाँच सकते हैं।',
  'स्थान': 'यह स्थान और यात्रा के संदर्भ को समझाता है। वर्तमान मार्ग या प्रवेश नियम अलग हो सकते हैं।',
};

function Panel({ panel, index, sources, visible }: { panel: StoryPanel; index: number; sources: Source[]; visible: boolean }) {
  return <article className={`comic-panel panel-position-${index + 1}`} id={`panel-${index + 1}`} hidden={!visible}>
    <div className={`comic-scene scene-${panel.scene}`} aria-hidden="true">
      <span className="scene-orb"/><span className="scene-land"/>
      <span className="scene-symbol">{panel.scene === 'sea' ? '☾' : panel.scene === 'city' ? 'काशी' : panel.scene === 'mountain' ? 'केदार' : 'ॐ'}</span>
      <span className="scene-number">{String(index + 1).padStart(2, '0')}</span>
    </div>
    <div className="comic-caption"><span className={`kind kind-${panel.kind}`}>{panel.kind}</span><h2>{panel.title}</h2><p>{panel.text}</p>
      <details className="panel-context"><summary>इस प्रसंग का संदर्भ देखें</summary><p>{context[panel.kind]}</p><p>अध्याय के स्रोत: {sources.map((source, i) => <span key={source.url}>{i > 0 ? ' · ' : ''}<a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a></span>)}</p></details>
    </div>
  </article>;
}

export default function InteractiveChapter({ chapter, sources, progressId, chapterHref }: { chapter: Chapter; sources: Source[]; progressId: string; chapterHref: string }) {
  const [mode, setMode] = useState<Mode>('panel');
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const touchStart = useRef<number | null>(null);
  const progressKey = `shivyatra-reading-${progressId}`;

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(progressKey));
      const hash = /^#panel-(\d+)$/.exec(window.location.hash);
      const requested = hash ? Number(hash[1]) - 1 : saved;
      if (Number.isInteger(requested) && requested >= 0 && requested < chapter.panels.length) setActive(requested);
      if (localStorage.getItem('shivyatra-reading-mode') === 'scroll') setMode('scroll');
    } catch { /* Start at the first panel. */ }
    setReady(true);
  }, [chapter.panels.length, progressKey]);

  useEffect(() => { if (ready) try { localStorage.setItem(progressKey, String(active)); } catch { /* Continue reading. */ } }, [active, progressKey, ready]);
  useEffect(() => { if (ready) try { localStorage.setItem('shivyatra-last-story', JSON.stringify({ href: chapterHref, title: chapter.title, progressId, total: chapter.panels.length })); } catch { /* Continue reading. */ } }, [chapter.panels.length, chapter.title, chapterHref, progressId, ready]);

  const goTo = useCallback((index: number) => {
    setActive(Math.max(0, Math.min(chapter.panels.length - 1, index)));
  }, [chapter.panels.length]);

  useEffect(() => {
    if (mode !== 'panel') return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.target instanceof HTMLElement && event.target.closest('button, a, summary, input, textarea')) return;
      if (event.key === 'ArrowRight') { event.preventDefault(); goTo(active + 1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(active - 1); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, goTo, mode]);

  const chooseMode = (next: Mode) => {
    setMode(next);
    try { localStorage.setItem('shivyatra-reading-mode', next); } catch { /* Preference remains in this tab. */ }
  };
  const swipeEnd = (endX: number) => {
    if (mode !== 'panel' || touchStart.current === null) return;
    const delta = endX - touchStart.current;
    if (Math.abs(delta) > 55) goTo(active + (delta < 0 ? 1 : -1));
    touchStart.current = null;
  };

  return <section className="interactive-reader" aria-label={`${chapter.title} के चित्रित प्रसंग`}>
    <div className="reader-toolbar"><div className="reader-modes" aria-label="पढ़ने का तरीका"><button type="button" aria-pressed={mode === 'panel'} onClick={() => chooseMode('panel')}>एक-एक पैनल</button><button type="button" aria-pressed={mode === 'scroll'} onClick={() => chooseMode('scroll')}>पूरी कहानी</button></div><span className="reader-hint">{mode === 'panel' ? 'बटन, तीर कुंजी या swipe से आगे बढ़ें' : 'नीचे स्क्रोल करके पढ़ें'}</span></div>
    {mode === 'panel' && <div className="panel-progress"><span aria-live="polite">पैनल {active + 1} / {chapter.panels.length}</span><div role="progressbar" aria-label="अध्याय पढ़ने की प्रगति" aria-valuenow={active + 1} aria-valuemin={1} aria-valuemax={chapter.panels.length}><span style={{ width: `${(active + 1) / chapter.panels.length * 100}%` }}/></div></div>}
    <div className={`comic-pages ${mode === 'panel' ? 'focus-pages' : ''}`} aria-live={mode === 'panel' ? 'polite' : undefined} aria-label="कहानी के पैनल" onTouchStart={event => { touchStart.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={event => swipeEnd(event.changedTouches[0]?.clientX ?? 0)} onTouchCancel={() => { touchStart.current = null; }}>
      {chapter.panels.map((panel, index) => <Panel key={index} panel={panel} index={index} sources={sources} visible={mode === 'scroll' || index === active} />)}
    </div>
    {mode === 'panel' && <div className="panel-navigation"><button type="button" onClick={() => goTo(active - 1)} disabled={active === 0}>पिछला पैनल</button><div className="panel-dots" aria-label="पैनल चुनें">{chapter.panels.map((panel, index) => <button key={index} type="button" aria-label={`पैनल ${index + 1}: ${panel.title}`} aria-current={active === index ? 'step' : undefined} onClick={() => goTo(index)} />)}</div><button type="button" onClick={() => goTo(active + 1)} disabled={active === chapter.panels.length - 1}>अगला पैनल</button></div>}
  </section>;
}
