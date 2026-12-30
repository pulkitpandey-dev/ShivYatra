# ShivYatra — realistic browser game plan

## Goal

Build a 3D pilgrimage game for desktop and mobile browsers, starting with Somnath, Kashi Vishwanath, and Kedarnath. Players can drive the road routes between locations, explore public areas on foot, and complete darshan interactions.

## Map and environment

- Verify temple locations, public approach areas, roads, terrain, and the Kedarnath walking route against map data and ground references before modelling. Record asset sources, licenses, and attribution. Do not label unverified spaces as accurate.
- Build original, optimized 3D models of the temples and recognizable surroundings. Stream road and terrain sections as the player travels; use separate quality levels for desktop and mobile.
- Confirm the Kedarnath trek distance from current route sources before displaying a figure in the game. The vehicle route ends at the trek starting point. No cars or bikes enter the trek.

## Gameplay

- Support keyboard controls on desktop and touch controls on mobile for walking, driving, camera movement, and interactions.
- Make both intercity road journeys drivable. The Kedarnath trek can be completed on foot; pitthu service is a fast travel option rather than a ride simulation.
- Require the player to remove shoes or slippers before entering a temple area where that rule applies. Base access boundaries and interactions on verified local rules.
- Let players buy food, prasad, and offerings at in-game stalls using virtual game currency only. Show purchased items in an inventory and allow relevant use at darshan points. There are no real payments or donations.
- Save travel checkpoints, currency, inventory, and darshan progress so a browser refresh does not reset the journey.

## Build order

1. Create the 3D browser foundation, input systems, save system, and performance measurement.
2. Build Somnath's public area and one drivable road segment as the first playable milestone.
3. Add the full Somnath–Kashi road route, Kashi area, then the Kashi–Kedarnath road route.
4. Add the verified Kedarnath walking route, pitthu fast travel, temple interactions, and all virtual stalls.
5. Optimize and test the complete journey on desktop and mobile browsers.

## Acceptance checks

- Temple placement, roads, and walking routes match verified references.
- Both road journeys are drivable; vehicles cannot enter the Kedarnath trek. Walking and pitthu fast travel both work.
- Temple entry respects footwear rules. Virtual purchases update currency and inventory and persist after refresh.
- The complete game loads without blank screens or crashes on target desktop and mobile browsers. Measure loading time, frame rate, and memory usage.

## Current status

The Next.js/Three.js build now covers all three locations, both full candidate road centrelines as drivable simulations, the mapped Gaurikund trek, pitthu fast travel, virtual shops, local saves, and temple interactions. The 2D canvas demo remains in `prototype/`.

This satisfies the functional prototype of build steps 1–4. The map verification and production quality requirements in step 5 and the acceptance checks remain open: public access and parking validation, current route and trek verification, reference checked architecture and terrain, camera and quality controls, device performance measurements, and full journey testing on representative desktop and mobile devices. See `README.md` and the source notes in `data/` for precise limits.
