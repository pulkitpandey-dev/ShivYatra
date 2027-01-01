import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Bookmark from '@/components/Bookmark';
import ReaderTextSize from '@/components/ReaderTextSize';
import { getTemple, temples } from '@/lib/temples';

export function generateStaticParams() { return temples.flatMap(temple => temple.chapters.map(chapter => ({ temple: temple.slug, chapter: chapter.slug }))); }
export async function generateMetadata({ params }: { params: Promise<{ temple: string; chapter: string }> }): Promise<Metadata> {
  const { temple: slug, chapter: chapterSlug } = await params;
  const temple = getTemple(slug), chapter = temple?.chapters.find(item => item.slug === chapterSlug);
  return { title: chapter && temple ? `${chapter.title} — ${temple.name}` : 'कहानी', description: chapter?.summary };
}
export default async function ChapterPage({ params }: { params: Promise<{ temple: string; chapter: string }> }) {
  const { temple: slug, chapter: chapterSlug } = await params, temple = getTemple(slug); const chapter = temple?.chapters.find(item => item.slug === chapterSlug); if (!temple || !chapter) notFound();
  const index = temple.chapters.indexOf(chapter), next = temple.chapters[index + 1], previous = temple.chapters[index - 1];
  return <main className="reader-shell"><header className="site-header"><Link className="brand" href="/">ॐ ShivYatra</Link><Link href={`/${slug}/story`}>सभी अध्याय</Link></header><nav className="breadcrumbs"><Link href={`/${slug}`}>{temple.name}</Link><span aria-hidden="true">/</span><Link href={`/${slug}/story`}>कहानी</Link><span aria-hidden="true">/</span>{chapter.title}</nav><div className="reader-heading"><p className="eyebrow">अध्याय {index + 1} / {temple.chapters.length}</p><h1>{chapter.title}</h1><p>{chapter.summary}</p><div className="reader-actions"><Bookmark id={`${slug}-${chapter.slug}`} /><ReaderTextSize /></div></div><div className="comic-pages">{chapter.panels.map((panel, i) => <article className="comic-panel" key={`${chapter.slug}-${i}`}><div className={`comic-scene scene-${panel.scene}`} aria-hidden="true"><span className="scene-orb"/><span className="scene-land"/><span className="scene-symbol">{panel.scene === 'sea' ? '☾' : panel.scene === 'city' ? 'काशी' : panel.scene === 'mountain' ? 'केदार' : 'ॐ'}</span><span className="scene-number">{String(i + 1).padStart(2, '0')}</span></div><div className="comic-caption"><span className={`kind kind-${panel.kind}`}>{panel.kind}</span><h2>{panel.title}</h2><p>{panel.text}</p></div></article>)}</div><section className="reader-end"><h2>इस अध्याय के स्रोत</h2><ul>{(chapter.sources ?? temple.sources).map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a> — {source.purpose}</li>)}</ul><p>धार्मिक कथा और इतिहास को अलग चिह्नित किया गया है। Wikipedia से आरंभिक cross-check के बाद लिखी इस कहानी के स्रोत ऊपर दिए हैं।</p><div className="card-links">{next ? <Link className="primary-link" href={`/${slug}/story/${next.slug}`}>अगला अध्याय</Link> : <Link className="primary-link" href={`/${slug}/guide`}>यात्रा गाइड देखें</Link>}{previous && <Link href={`/${slug}/story/${previous.slug}`}>पिछला अध्याय</Link>}<Link href={`/${slug}/story`}>सभी अध्याय</Link></div></section></main>;
}
