'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import somnathKashi from '@/data/somnath-kashi-road.json';
import kashiGaurikund from '@/data/kashi-gaurikund-road.json';
import { makeRouteSampler, type Point } from '@/lib/road';

type Leg = 'somnath-kashi' | 'kashi-gaurikund';
const SOURCES = { 'somnath-kashi': somnathKashi, 'kashi-gaurikund': kashiGaurikund };
const SPEEDS = [1, 20, 100] as const;

function routePoints(coordinates: number[][]): Point[] {
  const [lon0, lat0] = coordinates[0], latScale = 111320, lonScale = 111320 * Math.cos(((lat0 + coordinates.at(-1)![1]) / 2) * Math.PI / 180);
  return coordinates.map(([lon, lat]) => ({ x: (lon - lon0) * lonScale, z: -(lat - lat0) * latScale }));
}

const ROUTES = {
  'somnath-kashi': routePoints(somnathKashi.points),
  'kashi-gaurikund': routePoints(kashiGaurikund.points),
};
const SAMPLERS = {
  'somnath-kashi': makeRouteSampler(ROUTES['somnath-kashi']),
  'kashi-gaurikund': makeRouteSampler(ROUTES['kashi-gaurikund']),
};

function addRoad(scene: THREE.Scene, points: Point[]) {
  const vertices: number[] = [], indices: number[] = [];
  for (let i = 0; i < points.length; i++) {
    const previous = points[Math.max(0, i - 1)], next = points[Math.min(points.length - 1, i + 1)];
    const dx = next.x - previous.x, dz = next.z - previous.z, span = Math.hypot(dx, dz) || 1;
    const sideX = -dz / span * 3.5, sideZ = dx / span * 3.5;
    vertices.push(points[i].x + sideX, 0.08, points[i].z + sideZ, points[i].x - sideX, 0.08, points[i].z - sideZ);
    if (i) { const k = i * 2; indices.push(k - 2, k - 1, k, k - 1, k + 1, k); }
  }
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3)); geometry.setIndex(indices); geometry.computeVertexNormals();
  scene.add(new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0x565e61, roughness: 1, side: THREE.DoubleSide })));
}

export default function DriveJourney({ leg }: { leg: Leg }) {
  const source = SOURCES[leg], route = ROUTES[leg], sampler = SAMPLERS[leg], length = sampler.length;
  const host = useRef<HTMLDivElement>(null), keys = useRef(new Set<string>()), travelled = useRef(0), lateral = useRef(0), speedRef = useRef<number>(20);
  const [distance, setDistance] = useState(0), [speed, setSpeed] = useState(20), [error, setError] = useState('');
  const [message, setMessage] = useState('Road route line follow karein. Up/Down se chalayein; Left/Right se lane ke andar steer karein.');
  const saveKey = `shivyatra-drive-${leg}-v1`;

  useEffect(() => {
    try { const stored = Number(localStorage.getItem(saveKey)); if (Number.isFinite(stored)) { travelled.current = Math.max(0, Math.min(length, stored)); setDistance(travelled.current); } } catch { /* Start at origin. */ }
    const mount = host.current; if (!mount) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { setError('WebGL available nahi hai. Hardware acceleration enabled browser try karein.'); return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); renderer.setSize(mount.clientWidth, mount.clientHeight); mount.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0xa7bec2); scene.fog = new THREE.Fog(0xa7bec2, 90, 420);
    const camera = new THREE.PerspectiveCamera(64, mount.clientWidth / mount.clientHeight, 0.1, 600);
    scene.add(new THREE.HemisphereLight(0xe6eff0, 0x889481, 2.5)); const sun = new THREE.DirectionalLight(0xffe6b6, 2); sun.position.set(-60, 90, -50); scene.add(sun);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1000), new THREE.MeshStandardMaterial({ color: 0x829b75, roughness: 1 })); ground.rotation.x = -Math.PI / 2; scene.add(ground);
    addRoad(scene, route);
    const car = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 4.6), new THREE.MeshStandardMaterial({ color: 0x215c75 })); body.position.y = 1.1; car.add(body);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.8, 2.4), new THREE.MeshStandardMaterial({ color: 0x234151 })); cabin.position.set(0, 2, -0.2); car.add(cabin);
    for (const x of [-1.3, 1.3]) for (const z of [-1.4, 1.4]) { const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.3, 10), new THREE.MeshStandardMaterial({ color: 0x222222 })); wheel.rotation.z = Math.PI / 2; wheel.position.set(x, 0.65, z); car.add(wheel); } scene.add(car);
    const roadside: THREE.Mesh[] = [];
    const treeMaterial = new THREE.MeshStandardMaterial({ color: 0x416b47 });
    for (let i = 0; i < 14; i++) { const tree = new THREE.Mesh(new THREE.ConeGeometry(2.5, 9, 6), treeMaterial); scene.add(tree); roadside.push(tree); }
    let frame = 0, last = performance.now(), lastUi = 0, lastSave = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick); const dt = Math.min((now - last) / 1000, 0.05); last = now;
      const forward = Number(keys.current.has('w') || keys.current.has('ArrowUp') || keys.current.has('up')) - Number(keys.current.has('s') || keys.current.has('ArrowDown') || keys.current.has('down'));
      const steer = Number(keys.current.has('d') || keys.current.has('ArrowRight') || keys.current.has('right')) - Number(keys.current.has('a') || keys.current.has('ArrowLeft') || keys.current.has('left'));
      travelled.current = Math.max(0, Math.min(length, travelled.current + forward * 22 * speedRef.current * dt));
      lateral.current = Math.max(-2.2, Math.min(2.2, lateral.current + steer * 2.8 * dt));
      const p = sampler.at(travelled.current); car.position.set(p.x + Math.cos(p.angle) * lateral.current, 0, p.z - Math.sin(p.angle) * lateral.current); car.rotation.y = p.angle;
      camera.position.lerp(new THREE.Vector3(car.position.x - Math.sin(p.angle) * 15 + 5, 8, car.position.z - Math.cos(p.angle) * 15), Math.min(dt * 5, 1)); camera.lookAt(car.position.x + Math.sin(p.angle) * 8, 2, car.position.z + Math.cos(p.angle) * 8);
      ground.position.set(p.x, 0, p.z);
      for (let i = 0; i < roadside.length; i++) { const ahead = sampler.at(travelled.current + (i - 4) * 35); const side = i % 2 ? -1 : 1; roadside[i].position.set(ahead.x + side * Math.cos(ahead.angle) * 18, 4.5, ahead.z - side * Math.sin(ahead.angle) * 18); }
      renderer.render(scene, camera);
      if (now - lastUi > 300) { lastUi = now; setDistance(travelled.current); }
      if (now - lastSave > 1500) { lastSave = now; try { localStorage.setItem(saveKey, String(travelled.current)); } catch { /* Keep driving. */ } }
    };
    frame = requestAnimationFrame(tick);
    const resize = () => { camera.aspect = mount.clientWidth / mount.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(mount.clientWidth, mount.clientHeight); };
    const keyDown = (e: KeyboardEvent) => { if (e.key.startsWith('Arrow')) e.preventDefault(); keys.current.add(e.key.length === 1 ? e.key.toLowerCase() : e.key); };
    const keyUp = (e: KeyboardEvent) => keys.current.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    window.addEventListener('resize', resize); window.addEventListener('keydown', keyDown); window.addEventListener('keyup', keyUp);
    return () => { try { localStorage.setItem(saveKey, String(travelled.current)); } catch { /* Keep playing. */ } cancelAnimationFrame(frame); window.removeEventListener('resize', resize); window.removeEventListener('keydown', keyDown); window.removeEventListener('keyup', keyUp); renderer.dispose(); mount.removeChild(renderer.domElement); };
  }, [saveKey]);

  const chooseSpeed = (next: number) => { speedRef.current = next; setSpeed(next); setMessage(next === 1 ? 'Real time drive mode.' : `Game time ${next}× mode. Route geometry wahi rahegi.`); };
  const touch = (key: string, down: boolean) => { if (down) keys.current.add(key); else keys.current.delete(key); };
  const complete = distance >= length - 100;
  return <main><div className="viewport" ref={host} />{error ? <div className="error"><div className="card">{error}</div></div> : <>
    <div className="top"><div><h1>ॐ ShivYatra</h1><small>{source.origin} → {source.destination} · route drive</small></div><div className="card">🚗 {speed}× time</div></div>
    <div className="notice">OSRM/OSM centreline · road width, landscape and vehicle access unverified<br />© OpenStreetMap contributors (ODbL)</div>
    <div className="hud card"><h2>{source.origin} → {source.destination}</h2><p>{message}</p><p>{(distance / length * source.distanceMeters / 1000).toFixed(1)} / {(source.distanceMeters / 1000).toFixed(0)} km · progress {Math.round(distance / length * 100)}%</p>
      <p>{SPEEDS.map(value => <button className="action" key={value} onClick={() => chooseSpeed(value)}>{value}×</button>)}</p>
      <p>{complete ? <Link href={leg === 'somnath-kashi' ? '/kashi' : '/kedarnath'}>Destination reached · yatra continue karein</Link> : 'Up/W se drive; Down/S se reverse. Route endpoint par next location khulegi.'}</p>
      <p><Link href="/routes">Road map</Link> · <Link href="/">Somnath</Link></p>
    </div>
    <div className="mobile"><span /><button onPointerDown={() => touch('up', true)} onPointerUp={() => touch('up', false)} onPointerCancel={() => touch('up', false)}>↑</button><span /><button onPointerDown={() => touch('left', true)} onPointerUp={() => touch('left', false)} onPointerCancel={() => touch('left', false)}>←</button><button onPointerDown={() => touch('down', true)} onPointerUp={() => touch('down', false)} onPointerCancel={() => touch('down', false)}>↓</button><button onPointerDown={() => touch('right', true)} onPointerUp={() => touch('right', false)} onPointerCancel={() => touch('right', false)}>→</button></div>
  </>}</main>;
}
