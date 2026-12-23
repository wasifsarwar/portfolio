// Generate latitude scan lines from Natural Earth 1:110m land. See README for source.
import { readFileSync, writeFileSync } from 'node:fs';
const shapes = JSON.parse(readFileSync(process.argv[2], 'utf8')).features;
const polygons = shapes.flatMap(({ geometry: g }) =>
  g.type === 'Polygon' ? [g.coordinates] : g.coordinates,
);
const bands = [];
for (let y = -89.5; y < 90; y += 1) {
  const spans = [];
  for (const polygon of polygons) {
    const intersections = [];
    for (const ring of polygon) {
      for (let i = 1; i < ring.length; i++) {
        const [a, b] = ring[i - 1],
          [c, d] = ring[i];
        if (b > y !== d > y) intersections.push(Math.round(10 * (a + ((c - a) * (y - b)) / (d - b))));
      }
    }
    intersections.sort((a, b) => a - b);
    spans.push(...intersections);
  }
  bands.push(spans);
}
writeFileSync('src/land.json', JSON.stringify(bands) + '\n');
