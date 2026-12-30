export type Point = { x: number; z: number };

export function lengthOfPath(points: Point[]) {
  let length = 0;
  for (let i = 1; i < points.length; i++) length += Math.hypot(points[i].x - points[i - 1].x, points[i].z - points[i - 1].z);
  return length;
}

export function pointOnPath(points: Point[], distance: number): Point & { angle: number } {
  if (points.length < 2) throw new Error('A route needs at least two points');
  let remaining = Math.max(0, distance);
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], span = Math.hypot(b.x - a.x, b.z - a.z);
    if (remaining <= span || i === points.length - 1) {
      const t = span ? Math.max(0, Math.min(1, remaining / span)) : 0;
      return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, angle: Math.atan2(b.x - a.x, b.z - a.z) };
    }
    remaining -= span;
  }
  throw new Error('Invalid route');
}

export function nearestDistanceOnPath(points: Point[], point: Point) {
  let best = { distance: 0, separation: Infinity }, travelled = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i], dx = b.x - a.x, dz = b.z - a.z;
    const span = Math.hypot(dx, dz);
    const t = span ? Math.max(0, Math.min(1, ((point.x - a.x) * dx + (point.z - a.z) * dz) / (span * span))) : 0;
    const separation = Math.hypot(point.x - a.x - dx * t, point.z - a.z - dz * t);
    if (separation < best.separation) best = { distance: travelled + span * t, separation };
    travelled += span;
  }
  return best;
}

export function makeRouteSampler(points: Point[]) {
  if (points.length < 2) throw new Error('A route needs at least two points');
  const cumulative = [0];
  for (let i = 1; i < points.length; i++) cumulative.push(cumulative[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].z - points[i - 1].z));
  const length = cumulative[cumulative.length - 1];
  return {
    length,
    at(distance: number): Point & { angle: number } {
      const target = Math.max(0, Math.min(length, distance));
      let low = 1, high = points.length - 1;
      while (low < high) { const middle = Math.floor((low + high) / 2); if (cumulative[middle] < target) low = middle + 1; else high = middle; }
      const a = points[low - 1], b = points[low], span = cumulative[low] - cumulative[low - 1];
      const t = span ? (target - cumulative[low - 1]) / span : 0;
      return { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, angle: Math.atan2(b.x - a.x, b.z - a.z) };
    },
  };
}
