'use client';

import Link from 'next/link';
import { useState } from 'react';
import first from '@/data/somnath-kashi-road.json';
import second from '@/data/kashi-gaurikund-road.json';

const routes = [first, second];
const project = ([lon, lat]: number[]) => ({ x: (lon - 69) * 45, y: (32 - lat) * 45 });

export default function RoutesPage() {
  const [selected, setSelected] = useState(0);
  const [progress, setProgress] = useState(0);
  const route = routes[selected];
  const index = Math.round(progress / 100 * (route.points.length - 1));
  const marker = project(route.points[index]);
  return <main className="routes-page">
    <header className="routes-header"><h1>ShivYatra · road survey</h1><p>Somnath → Kashi → Gaurikund, uske baad Kedarnath paidal trek</p></header>
    <section className="routes-layout">
      <div className="routes-map card">
        <svg viewBox="0 0 700 560" role="img" aria-label="OSM based intercity route overview">
          <rect width="700" height="560" fill="#223a43" />
          {routes.map((item, i) => <polyline key={item.origin} points={item.points.map(point => { const p = project(point); return `${p.x},${p.y}`; }).join(' ')} fill="none" stroke={i === selected ? '#ffc36e' : '#83a9aa'} strokeWidth={i === selected ? 3 : 1.5} />)}
          <circle cx={marker.x} cy={marker.y} r="6" fill="#ff6b54" stroke="white" strokeWidth="2" />
        </svg>
        <small>© OpenStreetMap contributors (ODbL) · OSRM route snapshot, 2026-12-30</small>
      </div>
      <div className="card routes-info">
        <h2>{route.origin} → {route.destination}</h2>
        <p>Mapped road route: {(route.distanceMeters / 1000).toFixed(0)} km · OSRM estimated driving time: {(route.estimatedSeconds / 3600).toFixed(1)} hours</p>
        <p>Route preview: {progress}%</p>
        <input aria-label="Route preview progress" type="range" min="0" max="100" value={progress} onChange={event => setProgress(Number(event.target.value))} />
        <p><button className="action" onClick={() => { setSelected(0); setProgress(0); }}>Somnath → Kashi</button>{' '}<button className="action" onClick={() => { setSelected(1); setProgress(0); }}>Kashi → Gaurikund</button></p>
        <p><Link href={selected === 0 ? '/drive/somnath-kashi' : '/drive/kashi-gaurikund'}>Is mapped route par driving simulation kholen</Link></p>
        <p className="hint">Ye geographic survey hai. Full 3D intercity driving aur current closures/access abhi verify aur implement karne hain. Gaurikund ke baad vehicle route nahi dikhaya gaya.</p>
        <p><Link href="/">Somnath</Link> · <Link href="/kashi">Kashi</Link> · <Link href="/kedarnath">Kedarnath trek</Link></p>
      </div>
    </section>
  </main>;
}
