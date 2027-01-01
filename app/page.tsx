import Link from 'next/link';
import { temples } from '@/lib/temples';
import ContinueStory from '@/components/ContinueStory';

export default function Home() {
  return <main className="site-shell">
    <header className="site-header"><Link className="brand" href="/">ॐ ShivYatra</Link><span>मंदिरों की कहानियाँ और यात्रा जानकारी</span></header>
    <section className="hero"><p className="eyebrow">तीन ज्योतिर्लिंग · तीन यात्राएँ</p><h1>जहाँ कहानी और यात्रा मिलती हैं</h1><p>मंदिर चुनिए। उसकी धार्मिक परंपरा और दर्ज इतिहास को कॉमिक की तरह पढ़िए, फिर वहाँ पहुँचने की जानकारी देखिए।</p></section>
    <ContinueStory />
    <section aria-labelledby="temples-title"><div className="section-heading"><h2 id="temples-title">अपना मंदिर चुनें</h2><p>हर कथा में मान्यता और इतिहास अलग पहचान के साथ दिए गए हैं।</p></div><div className="temple-grid">{temples.map((temple, index) => <article className={`temple-card temple-${index}`} key={temple.slug}><div className="card-art" aria-hidden="true"><span className="art-sun"/><span className="art-temple">ॐ</span><span className="art-horizon"/></div><div className="card-body"><p className="eyebrow">{temple.region}</p><h3>{temple.name}</h3><p>{temple.intro}</p><div className="card-links"><Link className="primary-link" href={`/${temple.slug}/story`}>कहानी पढ़ें</Link><Link href={`/${temple.slug}/guide`}>यात्रा गाइड</Link></div></div></article>)}</div></section>
    <footer className="site-footer">यह जानकारी यात्रा की योजना में मदद के लिए है। निकलने से पहले संबंधित आधिकारिक सूचनाएँ जाँचें।</footer>
  </main>;
}
