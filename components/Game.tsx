'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import * as THREE from 'three';
import somnathMap from '@/data/somnath-osm.json';
import { addSomnathInspiredTemple } from '@/components/temple';
import { addBuildingMassing } from '@/components/buildings';
import { lengthOfPath, nearestDistanceOnPath, pointOnPath, type Point } from '@/lib/road';
import { pointInPolygon, worldToMapped } from '@/lib/geometry';
import { buyItem, freshProgress, LABELS, parseProgress, PRICES, SAVE_KEY, useItem, type Item } from '@/lib/progress';

type Mode = 'walk' | 'drive';
const mappedRoad = somnathMap.roads.find(road => road.osmWay === 120383225);
if (!mappedRoad) throw new Error('Somnath approach road is missing from map data');
const APPROACH_ROAD: Point[] = mappedRoad.points.slice(15, 22).map(([east, south]) => ({ x: -10 + east * 0.45, z: -34 + south * 0.45 }));
const ROAD_LENGTH = lengthOfPath(APPROACH_ROAD);
const POSITION_KEY = 'shivyatra-somnath-checkpoint-v2';
function safeSave(key: string, value: string) { try { localStorage.setItem(key, value); } catch { /* Gameplay remains available when storage is blocked. */ } }

function box(scene: THREE.Scene, size: [number, number, number], color: number, x: number, y: number, z: number) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshStandardMaterial({ color, roughness: 0.92 }));
  mesh.position.set(x, y, z); scene.add(mesh); return mesh;
}

export default function Game() {
  const host = useRef<HTMLDivElement>(null);
  const input = useRef(new Set<string>());
  const modeRef = useRef<Mode>('drive');
  const roadProgress = useRef(0);
  const position = useRef<Point>(pointOnPath(APPROACH_ROAD, 0));
  const [mode, setMode] = useState<Mode>('drive');
  const [distance, setDistance] = useState(0);
  const [mapPoint, setMapPoint] = useState({ east: 109.3, south: -430.4 });
  const [message, setMessage] = useState('Mapped approach road par drive karke mandir ke paas jaiye, phir paidal chalein.');
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(freshProgress);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => { try { setProgress(parseProgress(localStorage.getItem(SAVE_KEY))); } catch { setProgress(freshProgress()); } setHydrated(true); }, []);
  useEffect(() => { if (hydrated) safeSave(SAVE_KEY, JSON.stringify(progress)); }, [hydrated, progress]);

  useEffect(() => {
    const mount = host.current;
    if (!mount) return;
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(POSITION_KEY) ?? 'null');
      if (saved && typeof saved === 'object') {
        const point = saved as { x?: unknown; z?: unknown; mode?: unknown; roadProgress?: unknown };
        if (typeof point.x === 'number' && Number.isFinite(point.x) && typeof point.z === 'number' && Number.isFinite(point.z)) {
          position.current = { x: Math.max(-100, Math.min(110, point.x)), z: Math.max(-250, Math.min(140, point.z)) };
          if (point.mode === 'walk') { modeRef.current = 'walk'; setMode('walk'); }
          if (typeof point.roadProgress === 'number' && Number.isFinite(point.roadProgress)) roadProgress.current = Math.max(0, Math.min(ROAD_LENGTH, point.roadProgress));
        }
      }
    } catch { /* A damaged checkpoint starts at the default spawn. */ }
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
    catch { setError('Is browser mein WebGL available nahi hai. Hardware acceleration enabled browser mein game kholen.'); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene(); scene.background = new THREE.Color(0x9bc9d5); scene.fog = new THREE.Fog(0x9bc9d5, 95, 310);
    const camera = new THREE.PerspectiveCamera(62, mount.clientWidth / mount.clientHeight, 0.1, 550);
    scene.add(new THREE.HemisphereLight(0xd9f3ff, 0x8c7252, 2.2));
    const sun = new THREE.DirectionalLight(0xffdfab, 2.4); sun.position.set(-35, 75, -60); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); scene.add(sun);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 700), new THREE.MeshStandardMaterial({ color: 0xbba77e, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.z = -105; ground.receiveShadow = true; scene.add(ground);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(120, 700), new THREE.MeshStandardMaterial({ color: 0x4e91aa, roughness: 0.65 }));
    sea.rotation.x = -Math.PI / 2; sea.position.set(-190, 0.02, -105); scene.add(sea);
    // Survey overlay: OSM coordinates are metres east/south of the mapped temple centre.
    // Keep separate from the fictional drivable strip until road access is verified.
    const mappedLine = (points: number[][], color: number, height: number) => {
      const positions: number[] = [];
      for (const [east, south] of points) positions.push(-10 + east * 0.45, height, -34 + south * 0.45);
      const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      const line = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color })); scene.add(line);
    };
    somnathMap.roads.forEach(road => mappedLine(road.points, road.type === 'footway' || road.type === 'pedestrian' ? 0xf5deaa : 0x75888b, 0.14));
    if (somnathMap.temple) mappedLine(somnathMap.temple.outline, 0xffcc74, 0.2);
    if (somnathMap.templeBuilding) mappedLine(somnathMap.templeBuilding.outline, 0xffe8a8, 0.24);
    addBuildingMassing(scene, somnathMap.buildings);
    for (let i = 1; i < APPROACH_ROAD.length; i++) {
      const a = APPROACH_ROAD[i - 1], b = APPROACH_ROAD[i];
      const span = Math.hypot(b.x - a.x, b.z - a.z), angle = Math.atan2(b.x - a.x, b.z - a.z);
      const shoulder = box(scene, [10, 0.08, span + 0.4], 0x9d947d, (a.x + b.x) / 2, 0.08, (a.z + b.z) / 2);
      shoulder.rotation.y = angle;
      const road = box(scene, [7, 0.09, span + 0.35], 0x555a59, (a.x + b.x) / 2, 0.16, (a.z + b.z) / 2);
      road.rotation.y = angle;
    }
    for (let d = 5; d < ROAD_LENGTH; d += 9) {
      const point = pointOnPath(APPROACH_ROAD, d);
      const marker = box(scene, [0.18, 0.025, 3], 0xe7d6a5, point.x, 0.22, point.z);
      marker.rotation.y = point.angle;
    }
    // Parking and pedestrian connection are gameplay approximations, not surveyed facilities.
    const parking = pointOnPath(APPROACH_ROAD, ROAD_LENGTH);
    box(scene, [12, 0.1, 10], 0x827e70, parking.x, 0.1, parking.z);

    addSomnathInspiredTemple(scene, somnathMap.templeBuilding.outline);
    // Generic service markers near the placeholder entrance, not surveyed positions.
    box(scene, [3.5, 2.5, 2.5], 0x887450, -1, 1.25, -16);
    box(scene, [3.5, 2.5, 2.5], 0x746b5b, 4, 1.25, -16);
    box(scene, [7, 3, 4], 0xa87643, 10, 1.5, 25);
    box(scene, [8, 0.5, 5], 0xe2bd75, 10, 3.3, 25);
    for (let i = 0; i < 48; i++) {
      const x = (Math.sin(i * 19.7) * 0.5 + 0.5) * 180 - 75;
      const z = (Math.cos(i * 37.1) * 0.5 + 0.5) * 360 - 240;
      if (nearestDistanceOnPath(APPROACH_ROAD, { x, z }).separation < 10 || (x > -38 && x < 10 && z < -12 && z > -58)) continue;
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 3, 6), new THREE.MeshStandardMaterial({ color: 0x614d36 })); trunk.position.set(x, 1.5, z); scene.add(trunk);
      const crown = new THREE.Mesh(new THREE.ConeGeometry(2.1, 7, 7), new THREE.MeshStandardMaterial({ color: 0x47784b })); crown.position.set(x, 5.6, z); scene.add(crown);
    }

    const avatar = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.8, 2.2, 5, 8), new THREE.MeshStandardMaterial({ color: 0xe1a148 })); body.position.y = 1.9; avatar.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 8), new THREE.MeshStandardMaterial({ color: 0xd39b72 })); head.position.y = 3.7; avatar.add(head); scene.add(avatar);
    const car = new THREE.Group();
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(3, 1.2, 5), new THREE.MeshStandardMaterial({ color: 0x23596c })); chassis.position.y = 1.1; car.add(chassis);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.8, 2.5), new THREE.MeshStandardMaterial({ color: 0x173e4d })); roof.position.set(0, 2, -0.2); car.add(roof);
    for (const x of [-1.5, 1.5]) for (const z of [-1.5, 1.5]) { const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.4, 10), new THREE.MeshStandardMaterial({ color: 0x222222 })); wheel.rotation.z = Math.PI / 2; wheel.position.set(x, 0.65, z); car.add(wheel); } scene.add(car);

    let frame = 0; let last = performance.now(); let lastHud = 0; let lastSave = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      const pressed = input.current, p = position.current, driving = modeRef.current === 'drive';
      const forward = Number(pressed.has('ArrowUp') || pressed.has('w') || pressed.has('up')) - Number(pressed.has('ArrowDown') || pressed.has('s') || pressed.has('down'));
      const strafe = Number(pressed.has('ArrowRight') || pressed.has('d') || pressed.has('right')) - Number(pressed.has('ArrowLeft') || pressed.has('a') || pressed.has('left'));
      let angle = 0;
      if (driving) {
        roadProgress.current = Math.max(0, Math.min(ROAD_LENGTH, roadProgress.current + forward * 12 * dt));
        const sample = pointOnPath(APPROACH_ROAD, roadProgress.current);
        p.x = sample.x; p.z = sample.z; angle = sample.angle;
      } else {
        const length = Math.hypot(forward, strafe) || 1;
        const nextX = Math.max(-100, Math.min(110, p.x + strafe / length * 7 * dt));
        const nextZ = Math.max(-250, Math.min(140, p.z + forward / length * 7 * dt));
        const mappedPoint = worldToMapped(nextX, nextZ);
        const insideBuilding = pointInPolygon(mappedPoint, somnathMap.templeBuilding.outline) || somnathMap.buildings.some(building => pointInPolygon(mappedPoint, building.outline));
        if (!insideBuilding) { p.x = nextX; p.z = nextZ; }
      }
      avatar.visible = !driving; car.visible = driving;
      const actor = driving ? car : avatar; actor.position.set(p.x, 0, p.z);
      if (driving) actor.rotation.y = angle;
      else if (forward || strafe) actor.rotation.y = Math.atan2(strafe, forward);
      const cameraX = driving ? p.x - Math.sin(angle) * 17 + 5 : p.x + 8;
      const cameraZ = driving ? p.z - Math.cos(angle) * 17 : p.z - 14;
      camera.position.lerp(new THREE.Vector3(cameraX, driving ? 9 : 8, cameraZ), Math.min(dt * 5, 1));
      camera.lookAt(driving ? p.x + Math.sin(angle) * 8 : p.x, 2.5, driving ? p.z + Math.cos(angle) * 8 : p.z + 8);
      renderer.render(scene, camera);
      if (now - lastHud > 300) { lastHud = now; setDistance(Math.round(roadProgress.current / 0.45)); setMapPoint({ east: (p.x + 10) / 0.45, south: (p.z + 34) / 0.45 }); }
      if (now - lastSave > 1000) { lastSave = now; safeSave(POSITION_KEY, JSON.stringify({ ...p, mode: modeRef.current, roadProgress: roadProgress.current })); }
    };
    frame = requestAnimationFrame(tick);
    const resize = () => { if (!mount) return; camera.aspect = mount.clientWidth / mount.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(mount.clientWidth, mount.clientHeight); };
    const keyDown = (event: KeyboardEvent) => { if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault(); input.current.add(event.key.length === 1 ? event.key.toLowerCase() : event.key); };
    const keyUp = (event: KeyboardEvent) => input.current.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key);
    window.addEventListener('resize', resize); window.addEventListener('keydown', keyDown); window.addEventListener('keyup', keyUp);
    return () => { safeSave(POSITION_KEY, JSON.stringify({ ...position.current, mode: modeRef.current, roadProgress: roadProgress.current })); cancelAnimationFrame(frame); window.removeEventListener('resize', resize); window.removeEventListener('keydown', keyDown); window.removeEventListener('keyup', keyUp); renderer.dispose(); mount.removeChild(renderer.domElement); scene.traverse((object) => { if (object instanceof THREE.Mesh) { object.geometry.dispose(); const materials = Array.isArray(object.material) ? object.material : [object.material]; materials.forEach(material => material.dispose()); } }); };
  }, []);

  const toggleMode = () => {
    const next = modeRef.current === 'walk' ? 'drive' : 'walk';
    if (next === 'drive') {
      const nearest = nearestDistanceOnPath(APPROACH_ROAD, position.current);
      if (nearest.separation > 8) { setMessage('Gaadi par lautne ke liye mapped approach road ke paas jaiye.'); return; }
      roadProgress.current = nearest.distance;
    }
    modeRef.current = next; setMode(next);
    setMessage(next === 'drive' ? 'Mapped road geometry par drive karein. Ground access rules abhi independently verified nahi hain.' : 'Parking point se paidal mandir ki taraf jaiye.');
  };
  const interact = () => {
    const p = position.current;
    if (Math.hypot(p.x + 10, p.z + 22) < 14 && mode === 'walk') {
      if (!progress.footwearStored || !progress.gadgetsStored) setMessage('Somnath Trust ke niyam: footwear shoe house mein aur electronic gadgets cloak room mein jama karein. Dono seva free hain.');
      else { setProgress(previous => ({ ...previous, visited: { ...previous.visited, somnath: true } })); setMessage('Darshan complete. Mandir model aur entrance position abhi placeholder hain.'); }
    }
    else setMessage('Darshan ke liye walking mode mein mandir ke entrance tak jaiye.');
  };
  const storeItem = (kind: 'footwear' | 'gadgets') => {
    if (mode !== 'walk' || Math.hypot(position.current.x + 10, position.current.z + 22) >= 20) { setMessage('Pehle paidal mandir ke entrance ke paas jaiye.'); return; }
    if (kind === 'footwear') { setProgress(previous => ({ ...previous, footwearStored: true })); setMessage('Footwear free shoe house mein jama ho gaya.'); }
    else { setProgress(previous => ({ ...previous, gadgetsStored: true })); setMessage('Electronic gadgets free cloak room mein jama ho gaye.'); }
  };
  const buy = (item: Item) => {
    if (mode !== 'walk' || Math.hypot(position.current.x - 10, position.current.z - 25) > 18) { setMessage('Kharidari ke liye paidal dukaan ke paas jaiye.'); return; }
    const next = buyItem(progress, item);
    if (!next) { setMessage('Virtual coins kam hain.'); return; }
    setProgress(next); setMessage(`${LABELS[item]} kharida. Ye sirf game currency hai; koi real payment nahi.`);
  };
  const useFood = () => {
    const next = useItem(progress, 'food');
    if (!next) { setMessage('Inventory mein khana nahi hai.'); return; }
    setProgress(next); setMessage('Khana use kiya.');
  };
  const offer = () => {
    if (mode !== 'walk' || Math.hypot(position.current.x + 10, position.current.z + 22) >= 14 || !progress.visited.somnath) { setMessage('Pehle darshan point tak pahunchkar darshan karein.'); return; }
    if (progress.offered.somnath) { setMessage('Aap pehle hi arpan kar chuke hain.'); return; }
    const item: Item = progress.inventory.offering ? 'offering' : 'prasad';
    const next = useItem(progress, item);
    if (!next) { setMessage('Arpan optional hai. Inventory mein prasad ya chadhawa nahi hai.'); return; }
    setProgress({ ...next, offered: { ...next.offered, somnath: true } });
    setMessage(`${LABELS[item]} arpan kiya. Darshan ke liye kharidari zaroori nahi hai.`);
  };
  const touch = (key: string, down: boolean) => { if (down) input.current.add(key); else input.current.delete(key); };
  return <main>
    <div className="viewport" ref={host} />
    {error ? <div className="error"><div className="card">{error}</div></div> : <>
      <div className="top"><div><h1>ॐ ShivYatra</h1><small>Somnath · first playable milestone</small></div><div className="card">{mode === 'drive' ? '🚗 Driving' : '🚶 Walking'}</div></div>
      <div className="notice">Mapped road geometry aur Somnath-inspired model · driving access aur architecture exact nahi<br />© OpenStreetMap contributors (ODbL)</div>
      <div className="mini-map card" aria-label="Somnath map survey preview">
        <strong>Somnath map</strong>
        <svg viewBox={`${mapPoint.east - 180} ${mapPoint.south - 180} 360 360`} role="img" aria-label="OpenStreetMap paths, temple outline and player position">
          {somnathMap.roads.map(road => <polyline key={road.osmWay} points={road.points.map(point => point.join(',')).join(' ')} fill="none" stroke={road.type === 'footway' || road.type === 'pedestrian' ? '#e9cd97' : '#849da2'} strokeWidth={road.type === 'footway' ? 2 : 3} />)}
          <polygon points={somnathMap.temple.outline.map(point => point.join(',')).join(' ')} fill="#e5b56e33" stroke="#e5b56e" strokeWidth="2" />
          <circle cx={mapPoint.east} cy={mapPoint.south} r="7" fill="#ff685c" stroke="white" strokeWidth="2" />
        </svg>
        <small>Survey lines; access unverified</small>
      </div>
      <div className="hud card">
        <h2>Somnath Yatra</h2><p>{message}</p><p>Mapped approach: {distance} / {Math.round(ROAD_LENGTH / 0.45)} m · WASD / arrow keys</p>
        <p>Footwear: {progress.footwearStored ? 'jama' : 'pehne hue'} · Gadgets: {progress.gadgetsStored ? 'jama' : 'saath hain'} · Darshan: {progress.visited.somnath ? 'complete' : 'pending'}</p>
        <p>🪙 {progress.coins} · Khana {progress.inventory.food} · Prasad {progress.inventory.prasad} · Chadhawa {progress.inventory.offering}</p>
        <button className="action" onClick={toggleMode}>{mode === 'walk' ? 'Gaadi chalayein' : 'Paidal chalein'}</button>{' '}
        <button className="action" onClick={() => storeItem('footwear')}>Footwear jama</button>{' '}
        <button className="action" onClick={() => storeItem('gadgets')}>Gadgets jama</button>{' '}
        <button className="action" onClick={interact}>Darshan</button>
        <button className="action" onClick={offer}>Arpan</button>{' '}
        <button className="action" onClick={useFood}>Khana use</button>
        <p>Virtual dukaan · koi real payment nahi</p>
        {(['food', 'prasad', 'offering'] as Item[]).map(item => <button key={item} className="action" onClick={() => buy(item)}>{LABELS[item]} · {PRICES[item]} 🪙</button>)}
        <p><Link href="/routes">Intercity road map</Link> · <Link href="/kashi">Kashi walkable survey</Link></p>
        {progress.visited.somnath && <p><Link href="/drive/somnath-kashi">Somnath → Kashi driving simulation shuru karein</Link></p>}
      </div>
      <div className="mobile"><span /><button onPointerDown={() => touch('up', true)} onPointerUp={() => touch('up', false)} onPointerCancel={() => touch('up', false)}>↑</button><span /><button onPointerDown={() => touch('left', true)} onPointerUp={() => touch('left', false)} onPointerCancel={() => touch('left', false)}>←</button><button onPointerDown={() => touch('down', true)} onPointerUp={() => touch('down', false)} onPointerCancel={() => touch('down', false)}>↓</button><button onPointerDown={() => touch('right', true)} onPointerUp={() => touch('right', false)} onPointerCancel={() => touch('right', false)}>→</button></div>
    </>}
  </main>;
}
