import * as THREE from 'three';

/** An original Somnath-inspired blockout. The footprint comes from OSM; vertical dimensions are artistic. */
export function addSomnathInspiredTemple(scene: THREE.Scene, footprint: number[][]) {
  const stone = new THREE.MeshStandardMaterial({ color: 0xd6b47e, roughness: 0.94, side: THREE.DoubleSide });
  const lightStone = new THREE.MeshStandardMaterial({ color: 0xe6ca97, roughness: 0.92 });
  const shadowStone = new THREE.MeshStandardMaterial({ color: 0x9b764d, roughness: 0.97 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe9bd64, metalness: 0.22, roughness: 0.55 });
  const group = new THREE.Group();
  scene.add(group);

  const cube = (w: number, h: number, d: number, x: number, y: number, z: number, material: THREE.Material = stone) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; group.add(mesh); return mesh;
  };
  const ring = (bottom: number, top: number, height: number, x: number, y: number, z: number, material: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, 8), material);
    mesh.position.set(x, y, z); mesh.rotation.y = Math.PI / 8; mesh.castShadow = true; group.add(mesh);
  };

  const shape = new THREE.Shape();
  footprint.forEach(([east, south], index) => {
    const x = -10 + east * 0.45, y = 34 - south * 0.45;
    if (index === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
  });
  shape.closePath();
  const mass = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 9, bevelEnabled: false }), stone);
  mass.rotation.x = -Math.PI / 2; mass.position.y = 0.18; mass.castShadow = true; mass.receiveShadow = true; group.add(mass);

  // Thin plinths, wall bands and a south-facing mandapa mark the main silhouette.
  cube(32, 0.9, 19, -17, 0.5, -45.5, shadowStone);
  cube(31, 0.4, 18, -17, 1.1, -45.5, lightStone);
  cube(27, 0.45, 18, -17, 6.8, -45.5, shadowStone);
  cube(27, 0.6, 18, -17, 9.1, -45.5, lightStone);
  cube(15, 0.55, 11, -10, 9.5, -39.5, shadowStone);
  for (let tier = 0; tier < 4; tier++) {
    ring(9.5 - tier * 1.2, 8.6 - tier * 1.2, 1.5, -10, 10.5 + tier * 1.5, -39.5, tier % 2 ? lightStone : stone);
  }
  ring(4.2, 0.25, 4.6, -10, 18, -39.5, stone);

  // The tall shikhara uses original tier geometry inspired by western Indian temple silhouettes.
  for (let tier = 0; tier < 9; tier++) {
    const radius = 8.5 - tier * 0.75;
    ring(radius + 0.45, radius - 0.35, 2.2, -20, 10.5 + tier * 2.15, -48, tier % 2 ? lightStone : stone);
    ring(radius + 0.55, radius + 0.55, 0.27, -20, 9.45 + tier * 2.15, -48, shadowStone);
  }
  ring(2.7, 1.8, 1.5, -20, 30.4, -48, gold);
  ring(1.8, 1.1, 0.5, -20, 31.4, -48, gold);
  cube(0.15, 5, 0.15, -20, 34, -48, gold);
  const flagShape = new THREE.Shape(); flagShape.moveTo(0, 0); flagShape.lineTo(4, -0.8); flagShape.lineTo(0, -2); flagShape.closePath();
  const flag = new THREE.Mesh(new THREE.ShapeGeometry(flagShape), new THREE.MeshBasicMaterial({ color: 0xe47a39, side: THREE.DoubleSide }));
  flag.position.set(-20, 36, -48); group.add(flag);

  // Original carved rhythm and a visible entrance; no interior is represented.
  for (const x of [-16.2, -13.5, -6.5, -3.8]) {
    cube(0.65, 5.8, 0.65, x, 3.8, -34.5, shadowStone);
    cube(1.2, 0.5, 1, x, 6.95, -34.5, lightStone);
  }
  cube(5.3, 6.5, 0.9, -10, 3.4, -34.6, shadowStone);
  cube(3.5, 5.6, 0.95, -10, 2.9, -34.05, new THREE.MeshStandardMaterial({ color: 0x493829, roughness: 0.95 }));
  ring(2.7, 1.4, 1.1, -10, 7.0, -34.4, lightStone);
  for (let i = 0; i < 5; i++) cube(8.8 + i * 0.6, 0.3, 1.4, -10, 0.15 + i * 0.25, -31.5 + i * 1.4, i % 2 ? lightStone : stone);

  return group;
}
