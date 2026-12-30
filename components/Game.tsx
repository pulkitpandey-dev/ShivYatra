'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import somnathMap from '@/data/somnath-osm.json';
import { buyItem, freshProgress, LABELS, parseProgress, PRICES, SAVE_KEY, useItem, type Item } from '@/lib/progress';

type Mode = 'walk' | 'drive';
const ROAD_END = 220;
const POSITION_KEY = 'shivyatra-somnath-position-v1';
function safeSave(key: string, value: string) { try { localStorage.setItem(key, value); } catch { /* Gameplay remains available when storage is blocked. */ } }

function box(scene: THREE.Scene, size: [number, number, number], color: number, x: number, y: number, z: number) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshStandardMaterial({ color, roughness: 0.92 }));
  mesh.position.set(x, y, z); scene.add(mesh); return mesh;
}

export default function Game() {
  const host = useRef<HTMLDivElement>(null);
  const input = useRef(new Set<string>());
  const modeRef = useRef<Mode>('walk');
  const position = useRef({ x: 0, z: 36 });
  const [mode, setMode] = useState<Mode>('walk');
  const [distance, setDistance] = useState(0);
  const [mapPoint, setMapPoint] = useState({ east: 22, south: 156 });
  const [message, setMessage] = useState('Somnath area ka initial 3D prototype. Mandir ki taraf chaliye.');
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
        const point = saved as { x?: unknown; z?: unknown };
        if (typeof point.x === 'number' && Number.isFinite(point.x) && typeof point.z === 'number' && Number.isFinite(point.z)) {
          position.current = { x: Math.max(-75, Math.min(75, point.x)), z: Math.max(-65, Math.min(ROAD_END, point.z)) };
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

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 560), new THREE.MeshStandardMaterial({ color: 0xbba77e, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2; ground.position.z = 65; ground.receiveShadow = true; scene.add(ground);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(120, 560), new THREE.MeshStandardMaterial({ color: 0x4e91aa, roughness: 0.65 }));
    sea.rotation.x = -Math.PI / 2; sea.position.set(-145, 0.02, 65); scene.add(sea);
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
    box(scene, [12, 0.1, 265], 0x545755, 22, 0.08, 91);
    for (let z = -22; z < ROAD_END; z += 12) box(scene, [0.25, 0.03, 5], 0xe7d6a5, 22, 0.15, z);
    for (let side of [-1, 1]) {
      for (let z = -18; z < ROAD_END; z += 25) {
        box(scene, [0.6, 2.4, 0.6], 0x5d5143, 22 + side * 9, 1.2, z);
        box(scene, [1.2, 0.45, 0.9], 0xf6d38a, 22 + side * 9, 2.5, z);
      }
    }

    // Building mass follows the OSM footprint. Height and roof remain artistic blockout.
    const footprint = somnathMap.templeBuilding.outline;
    const shape = new THREE.Shape();
    footprint.forEach(([east, south], index) => {
      const x = -10 + east * 0.45, y = 34 - south * 0.45;
      if (index === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    });
    shape.closePath();
    const mass = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 9, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0xd3b07a, roughness: 0.9, side: THREE.DoubleSide }));
    mass.rotation.x = -Math.PI / 2; mass.position.y = 0.15; mass.castShadow = true; mass.receiveShadow = true; scene.add(mass);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(5.5, 19, 8), new THREE.MeshStandardMaterial({ color: 0xc79d62, roughness: 0.8 }));
    spire.position.set(-17, 18.5, -46); spire.castShadow = true; scene.add(spire);
    box(scene, [5, 4, 0.8], 0x4d3e31, -10, 2.2, -38);
    // Generic service markers near the placeholder entrance, not surveyed positions.
    box(scene, [3.5, 2.5, 2.5], 0x887450, -1, 1.25, -16);
    box(scene, [3.5, 2.5, 2.5], 0x746b5b, 4, 1.25, -16);
    box(scene, [7, 3, 4], 0xa87643, 10, 1.5, 25);
    box(scene, [8, 0.5, 5], 0xe2bd75, 10, 3.3, 25);
    for (let i = 0; i < 48; i++) {
      const x = (Math.sin(i * 19.7) * 0.5 + 0.5) * 150 - 65;
      const z = (Math.cos(i * 37.1) * 0.5 + 0.5) * 260 - 20;
      if (Math.abs(x - 22) < 19 || (x > -35 && x < 9 && z < -12 && z > -58)) continue;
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
      const length = Math.hypot(forward, strafe) || 1, speed = driving ? 24 : 7;
      p.x = Math.max(driving ? 17 : -75, Math.min(driving ? 27 : 75, p.x + strafe / length * speed * dt));
      p.z = Math.max(driving ? -24 : -65, Math.min(ROAD_END, p.z - forward / length * speed * dt));
      avatar.visible = !driving; car.visible = driving;
      const actor = driving ? car : avatar; actor.position.set(p.x, 0, p.z);
      if (forward || strafe) actor.rotation.y = Math.atan2(-strafe, -forward);
      camera.position.lerp(new THREE.Vector3(p.x + (driving ? 12 : 9), driving ? 10 : 8, p.z + (driving ? 19 : 14)), Math.min(dt * 5, 1));
      camera.lookAt(p.x, 2.5, p.z - 8);
      renderer.render(scene, camera);
      if (now - lastHud > 300) { lastHud = now; setDistance(Math.round(Math.max(0, p.z + 24))); setMapPoint({ east: (p.x + 10) / 0.45, south: (p.z + 34) / 0.45 }); }
      if (now - lastSave > 1000) { lastSave = now; safeSave(POSITION_KEY, JSON.stringify(p)); }
    };
    frame = requestAnimationFrame(tick);
    const resize = () => { if (!mount) return; camera.aspect = mount.clientWidth / mount.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(mount.clientWidth, mount.clientHeight); };
    const keyDown = (event: KeyboardEvent) => { if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault(); input.current.add(event.key.length === 1 ? event.key.toLowerCase() : event.key); };
    const keyUp = (event: KeyboardEvent) => input.current.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key);
    window.addEventListener('resize', resize); window.addEventListener('keydown', keyDown); window.addEventListener('keyup', keyUp);
    return () => { safeSave(POSITION_KEY, JSON.stringify(position.current)); cancelAnimationFrame(frame); window.removeEventListener('resize', resize); window.removeEventListener('keydown', keyDown); window.removeEventListener('keyup', keyUp); renderer.dispose(); mount.removeChild(renderer.domElement); scene.traverse((object) => { if (object instanceof THREE.Mesh) { object.geometry.dispose(); const materials = Array.isArray(object.material) ? object.material : [object.material]; materials.forEach(material => material.dispose()); } }); };
  }, []);

  const toggleMode = () => {
    const next = modeRef.current === 'walk' ? 'drive' : 'walk';
    if (next === 'drive' && position.current.z < -20) { setMessage('Mandir ke paas gaadi nahi ja sakti. Road par laut kar drive karein.'); return; }
    modeRef.current = next; setMode(next);
    if (next === 'drive') position.current.x = 22;
    setMessage(next === 'drive' ? 'Driving demo: road par aage badhein. Real map data abhi jodna hai.' : 'Walking mode: mandir ke paas ja sakte hain.');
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
      <div className="notice">OSM survey lines: roads aur temple outlines · baaki scene placeholder hai<br />© OpenStreetMap contributors (ODbL)</div>
      <div className="mini-map card" aria-label="Somnath map survey preview">
        <strong>Somnath map</strong>
        <svg viewBox="-180 -140 360 360" role="img" aria-label="OpenStreetMap paths, temple outline and player position">
          {somnathMap.roads.map(road => <polyline key={road.osmWay} points={road.points.map(point => point.join(',')).join(' ')} fill="none" stroke={road.type === 'footway' || road.type === 'pedestrian' ? '#e9cd97' : '#849da2'} strokeWidth={road.type === 'footway' ? 2 : 3} />)}
          <polygon points={somnathMap.temple.outline.map(point => point.join(',')).join(' ')} fill="#e5b56e33" stroke="#e5b56e" strokeWidth="2" />
          <circle cx={mapPoint.east} cy={mapPoint.south} r="7" fill="#ff685c" stroke="white" strokeWidth="2" />
        </svg>
        <small>Survey lines; access unverified</small>
      </div>
      <div className="hud card">
        <h2>Somnath Yatra</h2><p>{message}</p><p>Road progress: {distance} m · WASD / arrow keys</p>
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
      </div>
      <div className="mobile"><span /><button onPointerDown={() => touch('up', true)} onPointerUp={() => touch('up', false)} onPointerCancel={() => touch('up', false)}>↑</button><span /><button onPointerDown={() => touch('left', true)} onPointerUp={() => touch('left', false)} onPointerCancel={() => touch('left', false)}>←</button><button onPointerDown={() => touch('down', true)} onPointerUp={() => touch('down', false)} onPointerCancel={() => touch('down', false)}>↓</button><button onPointerDown={() => touch('right', true)} onPointerUp={() => touch('right', false)} onPointerCancel={() => touch('right', false)}>→</button></div>
    </>}
  </main>;
}
