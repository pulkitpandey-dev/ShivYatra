# ShivYatra

Browser based Jyotirling journey game. The current build is a **playable 3D route prototype**, not a geographically accurate reconstruction.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Use WASD or arrow keys to move. On touch screens use the on-screen directional buttons.

## Playable journey

- `/`: Somnath-inspired 3D scene with a mapped, roughly 301 m approach road, walking, driving, free footwear and gadget storage, and darshan.
- `/drive/somnath-kashi`: drivable full candidate route centreline to Kashi, with time compression and saved position.
- `/kashi`: walkable Kashi survey scene with storage and darshan.
- `/drive/kashi-gaurikund`: drivable full candidate route centreline to Gaurikund.
- `/kedarnath`: mapped trek scene with walking, optional virtual pitthu fast travel, footwear storage and darshan. Vehicles do not enter the trek.
- Virtual food, prasad and offering shops at all three locations use game coins only. Inventory, coins, darshan and route checkpoints are stored in this browser.
- `/routes`: map of the two OSRM road candidates.

See [PLAN.md](PLAN.md) for the remaining production work. The previous 2D demo is in `prototype/`.

The [Somnath map survey](data/SOURCES.md) is rendered as road and footway lines, a mini map, a short drivable approach segment, 60 surrounding building masses with walking collision, and an original Somnath-inspired temple on the mapped building footprint. Its limits and OSM attribution are documented there.

The Kashi walkable survey has a virtual stall and optional offering. Its [sources and limits](data/KASHI_SOURCES.md) are documented. Location preview links remain available separately from the driving journey.

The `/kedarnath` route contains a [Gaurikund to Kedarnath trail survey](data/KEDARNATH_SOURCES.md) with walking, pitthu fast travel, a virtual stall at the start, and a darshan interaction. The OSM trail geometry is mapped; terrain and temple appearance are stylized.

The `/routes` page shows [candidate intercity road routes](data/ROAD_SOURCES.md) and their source limitations. The `/drive/somnath-kashi` and `/drive/kashi-gaurikund` pages provide 3D driving simulations over the mapped route centrelines, with optional time compression and saved progress. Roadside scenery and road width are procedural approximations.

## Production gaps

- Validate public access, parking and current road restrictions with authoritative local references. The route endpoints are vicinity coordinates, not confirmed vehicle drop points.
- Replace inspired temple models and procedural road scenery with reference checked, optimized assets and terrain. The current road lines and trek path are map surveys, not verified on-site reconstructions.
- Confirm Kedarnath's current pilgrim walking distance and seasonal conditions before presenting an authoritative figure. The mapped horizontal path is about 14.6 km; it is not the user's stated 22 km.
- Add camera controls, quality settings and measured performance targets for representative desktop and mobile devices, then complete a full journey acceptance test.
