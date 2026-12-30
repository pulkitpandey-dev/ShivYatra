'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import trek from '@/data/kedarnath-trek.json';
import { lengthOfPath, pointOnPath, type Point } from '@/lib/road';
import { freshProgress, parseProgress, SAVE_KEY, useItem } from '@/lib/progress';
import VirtualShop from '@/components/VirtualShop';

const ROUTE: Point[] = trek.points.map(([east, north]) => ({ x: east, z: -north }));
const ROUTE_LENGTH = lengthOfPath(ROUTE);
const CHECKPOINT = 'shivyatra-kedarnath-trek-v1';

function addTrail(scene: THREE.Scene) {
  const vertices: number[] = []; const indices: number[] = [];
  for (let i = 0; i < ROUTE.length; i++) {
    const previous = ROUTE[Math.max(0, i - 1)], next = ROUTE[Math.min(ROUTE.length - 1, i + 1)];
    const dx = next.x - previous.x, dz = next.z - previous.z, span = Math.hypot(dx, dz) || 1;
    const sideX = -dz / span * 1.6, sideZ = dx / span * 1.6;
    vertices.push(ROUTE[i].x + sideX, 0.08, ROUTE[i].z + sideZ, ROUTE[i].x - sideX, 0.08, ROUTE[i].z - sideZ);
    if (i) { const k = i * 2; indices.push(k - 2, k - 1, k, k - 1, k + 1, k); }
  }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3)); geometry.setIndex(indices); geometry.computeVertexNormals();
  const trail = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0xb7a58b, side: THREE.DoubleSide, roughness: 1 })); scene.add(trail);
  return trail;
}

function addTemple(scene: THREE.Scene) {
  const end = ROUTE[ROUTE.length - 1];
  const stone = new THREE.MeshStandardMaterial({ color: 0x8e9290, roughness: 1 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x575f60, roughness: 1 });
  const block = (w: number, h: number, d: number, x: number, y: number, z: number, material: THREE.Material) => { const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material); mesh.position.set(x, y, z); scene.add(mesh); };
  block(18, 1, 24, end.x, 0.5, end.z - 24, dark);
  block(14, 10, 17, end.x, 5.5, end.z - 25, stone);
  for (let i = 0; i < 4; i++) block(15 - i * 2.3, 2.4, 18 - i * 2.3, end.x, 11.2 + i * 2.3, end.z - 25, i % 2 ? stone : dark);
  block(4, 6, 0.5, end.x, 3.2, end.z - 16, dark);
  for (const x of [-5, 5]) block(1.2, 7, 1.2, end.x + x, 5, end.z - 15.5, stone);
  const flag = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.8, 3), new THREE.MeshBasicMaterial({ color: 0xd1692c })); flag.position.set(end.x, 23, end.z - 25); scene.add(flag);
}

export default function KedarnathTrek() {
  const host = useRef<HTMLDivElement>(null);
  const input = useRef(new Set<string>());
  const progressRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('Gaurikund se mapped trek par paidal chalein, ya pitthu fast travel chunen.');
  const [shoesStored, setShoesStored] = useState(false);
  const [visited, setVisited] = useState(false);
  const [coins, setCoins] = useState(500);
  const [error, setError] = useState('');

  useEffect(() => {
    try { const d = Number(localStorage.getItem(CHECKPOINT)); if (Number.isFinite(d)) { progressRef.current = Math.max(0, Math.min(ROUTE_LENGTH, d)); setProgress(progressRef.current); } } catch { /* Start from Gaurikund. */ }
    try { const p = parseProgress(localStorage.getItem(SAVE_KEY)); setVisited(p.visited.kedarnath); setCoins(p.coins); } catch { /* Default save. */ }
    const mount = host.current; if (!mount) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { setError('WebGL available nahi hai. Hardware acceleration enabled browser try karein.'); return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); renderer.setSize(mount.clientWidth, mount.clientHeight); mount.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0x8eacb7); scene.fog = new THREE.Fog(0x8eacb7, 90, 450);
    const camera = new THREE.PerspectiveCamera(62, mount.clientWidth / mount.clientHeight, 0.1, 700);
    scene.add(new THREE.HemisphereLight(0xddeaf0, 0x6a6964, 2.4)); const sun = new THREE.DirectionalLight(0xffffff, 2); sun.position.set(-50, 90, -80); scene.add(sun);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(20000, 20000), new THREE.MeshStandardMaterial({ color: 0x82918a, roughness: 1 })); ground.rotation.x = -Math.PI / 2; scene.add(ground);
    addTrail(scene); addTemple(scene);
    const stall = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 4), new THREE.MeshStandardMaterial({ color: 0x946e4e })); stall.position.set(7, 1.5, -2); scene.add(stall);
    const rockMaterial = new THREE.MeshStandardMaterial({ color: 0x66777b, roughness: 1 });
    for (let d = 150; d < ROUTE_LENGTH; d += 310) {
      const sample = pointOnPath(ROUTE, d);
      for (const side of [-1, 1]) { const hill = new THREE.Mesh(new THREE.ConeGeometry(45 + (d % 40), 75 + (d % 70), 5), rockMaterial); hill.position.set(sample.x + side * (115 + d % 50), 30, sample.z - side * 70); scene.add(hill); }
    }
    const avatar = new THREE.Group(); const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 2.1, 4, 8), new THREE.MeshStandardMaterial({ color: 0xd67a3d })); body.position.y = 1.8; avatar.add(body); const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), new THREE.MeshStandardMaterial({ color: 0xc99470 })); head.position.y = 3.5; avatar.add(head); scene.add(avatar);
    let frame = 0, last = performance.now(), lastUi = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick); const dt = Math.min((now - last) / 1000, 0.05); last = now;
      const forward = Number(input.current.has('w') || input.current.has('ArrowUp') || input.current.has('up')) - Number(input.current.has('s') || input.current.has('ArrowDown') || input.current.has('down'));
      progressRef.current = Math.max(0, Math.min(ROUTE_LENGTH, progressRef.current + forward * 34 * dt));
      const p = pointOnPath(ROUTE, progressRef.current); avatar.position.set(p.x, 0, p.z); avatar.rotation.y = p.angle;
      camera.position.lerp(new THREE.Vector3(p.x - Math.sin(p.angle) * 15 + 6, 9, p.z - Math.cos(p.angle) * 15), Math.min(dt * 5, 1)); camera.lookAt(p.x + Math.sin(p.angle) * 8, 2, p.z + Math.cos(p.angle) * 8); renderer.render(scene, camera);
      if (now - lastUi > 300) { lastUi = now; setProgress(progressRef.current); }
      if (now % 1100 < 35) try { localStorage.setItem(CHECKPOINT, String(progressRef.current)); } catch { /* Keep playing. */ }
    };
    frame = requestAnimationFrame(tick);
    const resize = () => { camera.aspect = mount.clientWidth / mount.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(mount.clientWidth, mount.clientHeight); };
    const keyDown = (e: KeyboardEvent) => { if (e.key.startsWith('Arrow')) e.preventDefault(); input.current.add(e.key.length === 1 ? e.key.toLowerCase() : e.key); };
    const keyUp = (e: KeyboardEvent) => input.current.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    window.addEventListener('resize', resize); window.addEventListener('keydown', keyDown); window.addEventListener('keyup', keyUp);
    return () => { try { localStorage.setItem(CHECKPOINT, String(progressRef.current)); } catch { /* Keep playing. */ } cancelAnimationFrame(frame); window.removeEventListener('resize', resize); window.removeEventListener('keydown', keyDown); window.removeEventListener('keyup', keyUp); renderer.dispose(); mount.removeChild(renderer.domElement); };
  }, []);

  const pitthu = () => {
    if (progressRef.current >= ROUTE_LENGTH - 50) { setMessage('Aap mandir ke paas pahunch chuke hain.'); return; }
    let p; try { p = parseProgress(localStorage.getItem(SAVE_KEY)); } catch { p = freshProgress(); }
    if (p.coins < 100) { setMessage('Pitthu fast travel ke liye 100 virtual coins chahiye. Paidal yatra free hai.'); return; }
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ ...p, coins: p.coins - 100 })); } catch { /* Session still works. */ }
    setCoins(p.coins - 100); progressRef.current = ROUTE_LENGTH; setProgress(ROUTE_LENGTH);
    setMessage('Pitthu fast travel se mandir ke paas pahunch gaye. Ye virtual game service hai.');
  };
  const darshan = () => {
    if (progressRef.current < ROUTE_LENGTH - 50) { setMessage('Pehle trek poora karein ya pitthu fast travel lein.'); return; }
    if (!shoesStored) { setMessage('Darshan se pehle footwear jama karein.'); return; }
    let p; try { p = parseProgress(localStorage.getItem(SAVE_KEY)); } catch { p = freshProgress(); }
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ ...p, visited: { ...p.visited, kedarnath: true } })); } catch { /* Session still works. */ }
    setVisited(true); setMessage('Kedarnath darshan complete. Trail OSM se hai; landscape aur temple model stylized hain.');
  };
  const offer = () => {
    if (!visited || progressRef.current < ROUTE_LENGTH - 50) { setMessage('Pehle darshan karein. Arpan optional hai.'); return; }
    let p; try { p = parseProgress(localStorage.getItem(SAVE_KEY)); } catch { p = freshProgress(); }
    if (p.offered.kedarnath) { setMessage('Arpan pehle hi ho chuka hai.'); return; }
    const item = p.inventory.offering ? 'offering' : 'prasad';
    const next = useItem(p, item);
    if (!next) { setMessage('Inventory mein prasad ya chadhawa nahi hai. Kharidari darshan ke liye zaroori nahi hai.'); return; }
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ ...next, offered: { ...next.offered, kedarnath: true } })); } catch { /* Session interaction still works. */ }
    setMessage('Virtual arpan complete.');
  };
  const touch = (key: string, down: boolean) => { if (down) input.current.add(key); else input.current.delete(key); };
  return <main><div className="viewport" ref={host} />{error ? <div className="error"><div className="card">{error}</div></div> : <>
    <div className="top"><div><h1>ॐ ShivYatra</h1><small>Gaurikund → Kedarnath · trek survey</small></div><div className="card">🥾 Walking</div></div>
    <div className="notice">OSM trek line · game time compressed · mountain landscape stylized<br />© OpenStreetMap contributors (ODbL)</div>
    <div className="hud card"><h2>Kedarnath Yatra</h2><p>{message}</p><p>Mapped path: {(progress / 1000).toFixed(1)} / {(ROUTE_LENGTH / 1000).toFixed(1)} km · Virtual coins: {coins}</p><p>Darshan: {visited ? 'complete' : 'pending'}</p>
      <button className="action" onClick={pitthu}>Pitthu fast travel · 100 🪙</button>{' '}
      <button className="action" onClick={() => progressRef.current >= ROUTE_LENGTH - 50 ? (setShoesStored(true), setMessage('Footwear jama ho gaya.')) : setMessage('Mandir tak pahunchne ke baad footwear jama karein.')}>Footwear jama</button>{' '}
      <button className="action" onClick={darshan}>Darshan</button>{' '}<button className="action" onClick={offer}>Arpan</button>
      <VirtualShop available={progress < 100} refreshToken={coins} onChange={next => setCoins(next.coins)} />
      <p><Link href="/kashi">Kashi survey</Link> · <Link href="/routes">Intercity road map</Link></p>
    </div>
    <div className="mobile"><span /><button onPointerDown={() => touch('up', true)} onPointerUp={() => touch('up', false)} onPointerCancel={() => touch('up', false)}>↑</button><span /><button onPointerDown={() => touch('left', true)} onPointerUp={() => touch('left', false)} onPointerCancel={() => touch('left', false)}>←</button><button onPointerDown={() => touch('down', true)} onPointerUp={() => touch('down', false)} onPointerCancel={() => touch('down', false)}>↓</button><button onPointerDown={() => touch('right', true)} onPointerUp={() => touch('right', false)} onPointerCancel={() => touch('right', false)}>→</button></div>
  </>}</main>;
}
