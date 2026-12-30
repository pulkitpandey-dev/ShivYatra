# ShivYatra

Browser based Jyotirling journey game. The current milestone is a **3D concept environment**, not a geographically accurate reconstruction.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Use WASD or arrow keys to move. On touch screens use the on-screen directional buttons. Use **Gaadi chalayein / Paidal chalein** to switch modes and **Darshan** near the placeholder temple entrance.

## Current milestone

- Next.js, TypeScript and Three.js foundation
- Somnath-inspired 3D scene with a mapped, roughly 301 m approach road, walking and driving
- Keyboard and touch movement, responsive HUD, WebGL error message
- Somnath visitor flow with free footwear and gadget storage before darshan
- Virtual food, prasad and offering purchases; optional arpan and local browser save for inventory and Somnath position

See [PLAN.md](PLAN.md) for the researched map, detailed temple, trek, shops and save system milestones. The previous 2D demo is in `prototype/`.

The first [Somnath map survey](data/SOURCES.md) is rendered as road and footway lines, a mini map, a short drivable approach segment, 60 surrounding building masses with walking collision, and an original Somnath-inspired temple on the mapped building footprint. Its limits and OSM attribution are documented there. The wider game, including verified road access and architectural detail, full intercity driving routes, Kashi, and Kedarnath trek, is still in development.

The Kashi walkable survey is also available at the app's `/kashi` route as a separate location preview, with a virtual stall and optional offering. Its [sources and limits](data/KASHI_SOURCES.md) are documented. The link from Somnath is a preview link, not a completed road journey.

The `/kedarnath` route contains a [Gaurikund to Kedarnath trail survey](data/KEDARNATH_SOURCES.md) with walking, pitthu fast travel, a virtual stall at the start, and a darshan interaction. The OSM trail geometry is mapped; terrain and temple appearance are stylized.

The `/routes` page shows [candidate intercity road routes](data/ROAD_SOURCES.md) and their source limitations. The `/drive/somnath-kashi` and `/drive/kashi-gaurikund` pages provide 3D driving simulations over the mapped route centrelines, with optional time compression and saved progress. Roadside scenery and road width are procedural approximations.
