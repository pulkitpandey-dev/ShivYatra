# Somnath map research

## Integrated source

- OpenStreetMap contributors, ODbL 1.0: [copyright and attribution](https://www.openstreetmap.org/copyright).
- Temple location: OSM way [120383261](https://www.openstreetmap.org/way/120383261), Nominatim result centred at 20.8877607° N, 70.4013906° E. It is tagged as Somnath Temple, place of worship.
- Road and footway geometry: OpenStreetMap API 0.6 map extract for bounding box 70.397,20.885,70.405,20.892, retrieved 2026-12-30. The project stores 71 road/footway polylines and the temple outline in `somnath-osm.json`. Coordinates are transformed to metres east and south of the temple centre.
- Playable approach road: a roughly 301 m section of OSM tertiary way [120383225](https://www.openstreetmap.org/way/120383225), from the point near 109.3 m east / 430.4 m north of the map centre to the junction near 71.7 m east / 83.7 m north. The car follows this mapped centreline. OSM tagging alone does not confirm current driving access or parking arrangements; the parking area in the game is fictional.
- Building outline: OSM way [387205455](https://www.openstreetmap.org/way/387205455), stored separately from the wider temple grounds outline.
- Surrounding buildings: 60 OSM ways tagged `building=yes` from the same map extract, stored as footprints and rendered as neutral 3D masses. Their heights, materials, roofs, and uses are approximations.
- Visitor rules: Shree Somnath Trust [FAQs](https://somnath.org/faq/), checked 2026-12-30. The Trust says entry is free; footwear must be removed before entering, with a free shoe house near the cloak room; electronic gadgets are prohibited and can be kept in the free cloak room. The current game checks footwear and gadgets before the placeholder darshan interaction.
- Architectural context: Shree Somnath Trust [Somnath Darshan](https://somnath.org/somnath-darshan/) describes the temple's western coastal setting and nearby Vallabhghat and Ahalyabai temple. This supports context only; it does not provide surveyed dimensions or a reusable 3D model.

## Accuracy status

This is a **map survey overlay**, not a verified 3D reconstruction. OSM geometry does not establish road access, driving permissions, temple entry routes, current construction, elevation, or architectural detail. The temple and surrounding building masses follow mapped footprints; their heights and architectural features are approximations. The tiered shikhara, mandapa, stone bands, columns, entrance, steps, and flag are original Somnath-inspired geometry. The road's centreline follows OSM, while its width, lane markings, parking area and vehicle behavior are gameplay approximations. The rendered coastline, trees and service counters are also placeholder geometry. The Trust pages do not grant a license to copy their photos into the game; no photo assets were imported.

## Before replacing placeholders

1. Compare the OSM outline and paths with current, permitted ground reference photos or survey material.
2. Verify public access, vehicle limits, footwear rules, and darshan path from current temple or local guidance.
3. Get suitably licensed terrain and architectural references; record asset provenance here.
4. Align 3D scene scale, road collision geometry, spawn point, and temple model to the verified map.
