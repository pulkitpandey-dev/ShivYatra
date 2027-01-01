import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTemple, temples } from '@/lib/temples';

export function generateStaticParams() { return temples.map(({ slug }) => ({ temple: slug })); }
export default async function TemplePage({ params }: { params: Promise<{ temple: string }> }) {
  const { temple: slug } = await params, temple = getTemple(slug); if (!temple) notFound();
  return <main className="site-shell"><header className="site-header"><Link className="brand" href="/">ॐ ShivYatra</Link><Link href="/">सभी मंदिर</Link></header><nav className="breadcrumbs"><Link href="/">मंदिर</Link><span aria-hidden="true">/</span>{temple.name}</nav><section className="detail-hero"><p className="eyebrow">{temple.region}</p><h1>{temple.name}</h1><p>{temple.intro}</p><div className="card-links"><Link className="primary-link" href={`/${slug}/story`}>कहानी पढ़ें</Link><Link href={`/${slug}/guide`}>यात्रा गाइड</Link></div></section><section className="section-heading"><h2>कहानी के अध्याय</h2><p>मान्यता और इतिहास को अलग-अलग चिह्नित किया गया है।</p></section><div className="chapter-list">{temple.chapters.map((chapter, i) => <Link className="chapter-row" key={chapter.slug} href={`/${slug}/story/${chapter.slug}`}><span>अध्याय {i + 1}</span><strong>{chapter.title}</strong><span>{chapter.summary}</span><span aria-hidden="true"></span></Link>)}</div><footer className="site-footer">विस्तृत ऐतिहासिक अध्याय स्रोत सत्यापन के बाद जोड़े जाएँगे।</footer></main>;
}
