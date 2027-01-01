import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTemple, temples } from '@/lib/temples';

export function generateStaticParams() { return temples.map(({ slug }) => ({ temple: slug })); }
export default async function StoryIndex({ params }: { params: Promise<{ temple: string }> }) {
  const { temple: slug } = await params, temple = getTemple(slug); if (!temple) notFound();
  return <main className="site-shell"><header className="site-header"><Link className="brand" href="/">ॐ ShivYatra</Link><Link href={`/${slug}`}>{temple.name}</Link></header><nav className="breadcrumbs"><Link href={`/${slug}`}>{temple.name}</Link><span aria-hidden="true">/</span>कहानी</nav><section className="detail-hero"><p className="eyebrow">कॉमिक रीडर</p><h1>{temple.name} की कहानी</h1><p>अध्याय चुनकर पढ़ना शुरू करें। हर प्रसंग का प्रकार उसके साथ लिखा है।</p></section><div className="chapter-list">{temple.chapters.map((chapter, i) => <Link className="chapter-row" key={chapter.slug} href={`/${slug}/story/${chapter.slug}`}><span>अध्याय {i + 1}</span><strong>{chapter.title}</strong><span>{chapter.summary}</span><span aria-hidden="true"></span></Link>)}</div></main>;
}
