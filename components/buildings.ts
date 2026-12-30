import * as THREE from 'three';

type MappedBuilding = { osmWay: number; outline: number[][] };

/** OSM footprints with deliberately approximate heights and neutral materials. */
export function addBuildingMassing(scene: THREE.Scene, buildings: MappedBuilding[]) {
  const materials = [0xc3ad89, 0xbfa481, 0xd2bd9a, 0xa9a08f].map(color => new THREE.MeshStandardMaterial({ color, roughness: 0.98, side: THREE.DoubleSide }));
  for (const building of buildings) {
    const shape = new THREE.Shape();
    building.outline.forEach(([east, south], index) => {
      const x = -10 + east * 0.45, y = 34 - south * 0.45;
      if (index === 0) shape.moveTo(x, y); else shape.lineTo(x, y);
    });
    shape.closePath();
    const height = 3.2 + (building.osmWay % 5) * 0.65;
    const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false }), materials[building.osmWay % materials.length]);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.08;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
}
