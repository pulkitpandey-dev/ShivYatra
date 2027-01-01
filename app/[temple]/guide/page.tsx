import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTemple, temples } from '@/lib/temples';

export function generateStaticParams() { return temples.map(({ slug }) => ({ temple: slug })); }
export async function generateMetadata({ params }: { params: Promise<{ temple: string }> }): Promise<Metadata> {
  const { temple: slug } = await params, temple = getTemple(slug);
  return { title: temple ? `${temple.name} यात्रा गाइड` : 'यात्रा गाइड', description: temple ? `${temple.name} के लिए रेलवे, एयरपोर्ट और आगे के मार्ग की जानकारी।` : undefined };
}
function mapDirections(origin: string, destination: string) { return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`; }
export default async function GuidePage({ params }: { params: Promise<{ temple: string }> }) {
  const { temple: slug } = await params, temple = getTemple(slug); if (!temple) notFound();
  return <main className="site-shell"><header className="site-header"><Link className="brand" href="/">ॐ ShivYatra</Link><Link href={`/${slug}`}>{temple.name}</Link></header><nav className="breadcrumbs"><Link href={`/${slug}`}>{temple.name}</Link><span aria-hidden="true">/</span>यात्रा गाइड</nav><section className="detail-hero"><p className="eyebrow">यात्रा की तैयारी</p><h1>{temple.name} कैसे पहुँचें</h1><p>{temple.guide.location}</p><p className="review-tag">स्रोत जाँच: 1 जनवरी 2027 · यात्रा से पहले वर्तमान सूचना देखें</p></section><div className="guide-grid"><section className="guide-card"><h2>रेल से</h2><p>{temple.guide.station}</p><a className="map-link" href={mapDirections(temple.guide.stationPlace, temple.guide.destinationPlace)} target="_blank" rel="noopener noreferrer">मानचित्र में मार्ग खोलें</a></section><section className="guide-card"><h2>हवाई मार्ग से</h2><p>{temple.guide.airport}</p><a className="map-link" href={mapDirections(temple.guide.airportPlace, temple.guide.destinationPlace)} target="_blank" rel="noopener noreferrer">मानचित्र में मार्ग खोलें</a></section><section className="guide-card guide-wide"><h2>{slug === 'kedarnath' ? 'आगे गौरीकुंड और मंदिर तक' : 'आगे मंदिर तक'}</h2><ol>{temple.guide.onward.map(step => <li key={step}>{step}</li>)}</ol><p className="guide-note">{temple.guide.note}</p></section></div><section className="source-box"><h2>संदर्भ और जाँच</h2><p>यात्रा शुरू करने से पहले वर्तमान आधिकारिक सूचना देखें। मानचित्र का सुझाया रास्ता मंदिर के अनुमत प्रवेश या वाहन पहुँच की पुष्टि नहीं करता।</p><ul>{temple.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a> — {source.purpose}</li>)}</ul></section><footer className="site-footer"><Link href={`/${slug}/story`}>{temple.name} की कहानी पढ़ें</Link></footer></main>;
}
