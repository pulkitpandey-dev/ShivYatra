# Intercity road survey

- Routing source: [OSRM demo server](https://project-osrm.org/) with OpenStreetMap contributor data (ODbL 1.0), queried 2026-12-30 using `driving` profiles and full GeoJSON geometry. Route snapshots are stored in `somnath-kashi-road.json` and `kashi-gaurikund-road.json` after 35 m polyline simplification.
- Somnath Temple vicinity to Kashi Vishwanath Temple vicinity: OSRM returned approximately **1,767 km** and **20.8 hours** of driving, based on its road network snapshot.
- Kashi Vishwanath Temple vicinity to Gaurikund: OSRM returned approximately **1,026 km** and **14.9 hours** of driving. The journey must switch from vehicle to the mapped trek at Gaurikund.

These are candidate routes, not validated turn-by-turn driving instructions. Endpoints are temple vicinity coordinates rather than verified parking locations. Current road closures, vehicle restrictions, weather, traffic, legal access and terrain are not represented. The `/routes` page is a geographic survey with a progress slider; it is **not** yet full 3D drivable gameplay. Before implementing driving, verify current road access and road geometry in sections, then build streaming 3D road scenes and checkpoints.
