'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import map from '@/data/kashi-osm.json';
import { addBuildingMassing } from '@/components/buildings';
import { pointInPolygon, worldToMapped } from '@/lib/geometry';
import { freshProgress, parseProgress, SAVE_KEY, useItem } from '@/lib/progress';
import VirtualShop from '@/components/VirtualShop';

const START = { x: -10, z: 10 };
const CHECKPOINT = 'shivyatra-kashi-position-v1';

function addTemple(scene: THREE.Scene) {
  const stone = new THREE.MeshStandardMaterial({ color: 0xc9b297, roughness: 0.93 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x9b8066, roughness: 0.95 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd7af58, metalness: 0.35, roughness: 0.45 });
  const block = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); mesh.position.set(x, y, z); mesh.castShadow = true; scene.add(mesh);
  };
  block(36, 1, 22, -10, 0.5, -34, dark);
  block(32, 8, 18, -10, 5, -34, stone);
  for (const x of [-22, -16, -4, 2]) block(0.8, 7, 0.8, x, 5, -24.3, dark);
  block(33, 0.6, 19, -10, 9.3, -34, dark);
  for (const [x, z, radius, height] of [[-18, -35, 4.5, 17], [-2, -35, 3.3, 12], [-10, -30, 3, 10]] as const) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 8), gold);
    cone.position.set(x, 9.5 + height / 2, z); cone.castShadow = true; scene.add(cone);
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 6), gold); top.position.set(x, 10 + height, z); scene.add(top);
  }
  block(4, 5.5, 0.6, -10, 3.2, -24.1, new THREE.MeshStandardMaterial({ color: 0x514134 }));
  for (let i = 0; i < 4; i++) block(6 + i * 0.6, 0.25, 1.2, -10, 0.15 + i * 0.22, -21 + i * 1.2, stone);
}

export default function KashiGame() {
  const mount = useRef<HTMLDivElement>(null);
  const keys = useRef(new Set<string>());
  const player = useRef({ ...START });
  const [point, setPoint] = useState({ ...START });
  const [shoesStored, setShoesStored] = useState(false);
  const [gadgetsStored, setGadgetsStored] = useState(false);
  const [visited, setVisited] = useState(false);
  const [message, setMessage] = useState('Kashi ke mapped area mein paidal mandir ke paas jaiye.');
  const [error, setError] = useState('');

  useEffect(() => {
    try { const saved = JSON.parse(localStorage.getItem(CHECKPOINT) ?? 'null'); if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.z)) player.current = { x: Math.max(-100, Math.min(100, saved.x)), z: Math.max(-100, Math.min(100, saved.z)) }; } catch { /* Default start. */ }
    try { setVisited(parseProgress(localStorage.getItem(SAVE_KEY)).visited.kashi); } catch { /* Default progress. */ }
    const host = mount.current; if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { setError('WebGL available nahi hai. Hardware acceleration enabled browser try karein.'); return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6)); renderer.setSize(host.clientWidth, host.clientHeight); host.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0xc1c7bd); scene.fog = new THREE.Fog(0xc1c7bd, 100, 300);
    const camera = new THREE.PerspectiveCamera(62, host.clientWidth / host.clientHeight, 0.1, 400);
    scene.add(new THREE.HemisphereLight(0xffe8c4, 0x8b8573, 2.5)); const sun = new THREE.DirectionalLight(0xffdfab, 2); sun.position.set(-30, 55, 20); scene.add(sun);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(280, 280), new THREE.MeshStandardMaterial({ color: 0xb7a38c })); ground.rotation.x = -Math.PI / 2; scene.add(ground);
    for (const road of map.roads) {
      const points = road.points.map(([east, south]) => new THREE.Vector3(-10 + east * 0.45, 0.12, -34 + south * 0.45));
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      scene.add(new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: road.type === 'pedestrian' || road.type === 'footway' || road.type === 'steps' ? 0xf5e4bf : 0x7c7d79 })));
    }
    addBuildingMassing(scene, map.buildings);
    addTemple(scene);
    const stall = new THREE.Mesh(new THREE.BoxGeometry(5, 2.5, 3), new THREE.MeshStandardMaterial({ color: 0x9a6d43 })); stall.position.set(-3, 1.25, 12); scene.add(stall);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(6, 0.4, 4), new THREE.MeshStandardMaterial({ color: 0xd99c61 })); canopy.position.set(-3, 2.7, 12); scene.add(canopy);
    const avatar = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.7, 2, 4, 8), new THREE.MeshStandardMaterial({ color: 0xb07143 })); body.position.y = 1.8; avatar.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), new THREE.MeshStandardMaterial({ color: 0xcf9770 })); head.position.y = 3.5; avatar.add(head); scene.add(avatar);
    let frame = 0, last = performance.now(), lastHud = 0, lastSave = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick); const dt = Math.min((now - last) / 1000, 0.05); last = now;
      const forward = Number(keys.current.has('w') || keys.current.has('ArrowUp') || keys.current.has('up')) - Number(keys.current.has('s') || keys.current.has('ArrowDown') || keys.current.has('down'));
      const side = Number(keys.current.has('d') || keys.current.has('ArrowRight') || keys.current.has('right')) - Number(keys.current.has('a') || keys.current.has('ArrowLeft') || keys.current.has('left'));
      const length = Math.hypot(forward, side) || 1; const p = player.current;
      const next = { x: Math.max(-100, Math.min(100, p.x + side / length * 6 * dt)), z: Math.max(-100, Math.min(100, p.z - forward / length * 6 * dt)) };
      const mapped = worldToMapped(next.x, next.z);
      if (!pointInPolygon(mapped, map.temple.outline) && !map.buildings.some(building => pointInPolygon(mapped, building.outline))) { p.x = next.x; p.z = next.z; }
      avatar.position.set(p.x, 0, p.z); if (forward || side) avatar.rotation.y = Math.atan2(-side, -forward);
      camera.position.lerp(new THREE.Vector3(p.x + 8, 8, p.z + 13), Math.min(dt * 5, 1)); camera.lookAt(p.x, 2, p.z - 6); renderer.render(scene, camera);
      if (now - lastHud > 300) { lastHud = now; setPoint({ ...p }); }
      if (now - lastSave > 1000) { lastSave = now; try { localStorage.setItem(CHECKPOINT, JSON.stringify(p)); } catch { /* Keep playing. */ } }
    };
    frame = requestAnimationFrame(tick);
    const resize = () => { camera.aspect = host.clientWidth / host.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(host.clientWidth, host.clientHeight); };
    const keyDown = (e: KeyboardEvent) => { if (e.key.startsWith('Arrow')) e.preventDefault(); keys.current.add(e.key.length === 1 ? e.key.toLowerCase() : e.key); };
    const keyUp = (e: KeyboardEvent) => keys.current.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    window.addEventListener('resize', resize); window.addEventListener('keydown', keyDown); window.addEventListener('keyup', keyUp);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); window.removeEventListener('keydown', keyDown); window.removeEventListener('keyup', keyUp); renderer.dispose(); host.removeChild(renderer.domElement); };
  }, []);

  const nearEntrance = Math.hypot(point.x + 10, point.z + 19) < 18;
  const darshan = () => {
    if (!nearEntrance) { setMessage('Darshan ke liye entrance ke paas jaiye. Entrance position approximate hai.'); return; }
    if (!shoesStored || !gadgetsStored) { setMessage('Pehle footwear aur gadgets jama karein. Gadgets ke liye Trust ke free lockers available hain.'); return; }
    setVisited(true);
    try { const p = parseProgress(localStorage.getItem(SAVE_KEY)); localStorage.setItem(SAVE_KEY, JSON.stringify({ ...p, visited: { ...p.visited, kashi: true } })); } catch { /* Session progress still works. */ }
    setMessage('Kashi darshan complete. Temple model aur entry route artistic approximations hain.');
  };
  const offer = () => {
    if (!visited || !nearEntrance) { setMessage('Pehle darshan karein. Arpan optional hai.'); return; }
    let p; try { p = parseProgress(localStorage.getItem(SAVE_KEY)); } catch { p = freshProgress(); }
    if (p.offered.kashi) { setMessage('Arpan pehle hi ho chuka hai.'); return; }
    const item = p.inventory.offering ? 'offering' : 'prasad';
    const next = useItem(p, item);
    if (!next) { setMessage('Inventory mein prasad ya chadhawa nahi hai. Kharidari darshan ke liye zaroori nahi hai.'); return; }
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ ...next, offered: { ...next.offered, kashi: true } })); } catch { /* Session interaction still works. */ }
    setMessage('Virtual arpan complete.');
  };
  const touch = (key: string, down: boolean) => { if (down) keys.current.add(key); else keys.current.delete(key); };
  return <main><div className="viewport" ref={mount} />
    {error ? <div className="error"><div className="card">{error}</div></div> : <>
      <div className="top"><div><h1>ॐ ShivYatra</h1><small>Kashi Vishwanath · walkable survey</small></div><div className="card">🚶 Walking</div></div>
      <div className="notice">OSM map footprints · original temple inspired model<br />Exact public entry path unverified · © OpenStreetMap contributors</div>
      <div className="hud card"><h2>Kashi Darshan</h2><p>{message}</p><p>Footwear: {shoesStored ? 'jama' : 'pehne hue'} · Gadgets: {gadgetsStored ? 'jama' : 'saath hain'} · Darshan: {visited ? 'complete' : 'pending'}</p>
        <button className="action" onClick={() => nearEntrance ? (setShoesStored(true), setMessage('Footwear jama ho gaya.')) : setMessage('Entrance ke paas jaiye.')}>Footwear jama</button>{' '}
        <button className="action" onClick={() => nearEntrance ? (setGadgetsStored(true), setMessage('Gadgets free locker mein jama ho gaye.')) : setMessage('Entrance ke paas jaiye.')}>Gadgets jama</button>{' '}
        <button className="action" onClick={darshan}>Darshan</button>{' '}<button className="action" onClick={offer}>Arpan</button>
        <VirtualShop available={Math.hypot(point.x + 3, point.z - 12) < 12} />
        <p><Link href="/">Somnath survey</Link> · <Link href="/routes">Road map</Link> · <Link href="/kedarnath">Kedarnath trek survey</Link></p>
        {visited && <p><Link href="/drive/kashi-gaurikund">Kashi → Gaurikund driving simulation shuru karein</Link></p>}
      </div>
      <div className="mobile"><span /><button onPointerDown={() => touch('up', true)} onPointerUp={() => touch('up', false)} onPointerCancel={() => touch('up', false)}>↑</button><span /><button onPointerDown={() => touch('left', true)} onPointerUp={() => touch('left', false)} onPointerCancel={() => touch('left', false)}>←</button><button onPointerDown={() => touch('down', true)} onPointerUp={() => touch('down', false)} onPointerCancel={() => touch('down', false)}>↓</button><button onPointerDown={() => touch('right', true)} onPointerUp={() => touch('right', false)} onPointerCancel={() => touch('right', false)}>→</button></div>
    </>}
  </main>;
}
