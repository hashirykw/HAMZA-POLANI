import fs from 'fs';
import * as topo from 'topojson-client';
import { geoContains, geoBounds } from 'd3-geo';
const land = JSON.parse(fs.readFileSync('node_modules/world-atlas/land-50m.json'));
const ctr = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const landF = topo.feature(land, land.objects.land);
const pk = topo.feature(ctr, ctr.objects.countries).features.find(f => f.id === '586');
const N = 22000, pts = [], pkp = [];
const ga = Math.PI * (3 - Math.sqrt(5));
for (let i = 0; i < N; i++) {
  const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i;
  const lat = Math.asin(y) * 180 / Math.PI;
  let lon = Math.atan2(Math.sin(th) * r, Math.cos(th) * r) * 180 / Math.PI;
  if (!geoContains(landF, [lon, lat])) continue;
  if (geoContains(pk, [lon, lat])) continue;
  pts.push(Math.round(lat * 100), Math.round(lon * 100));
}
// dense Pakistan grid
const [[x0, y0], [x1, y1]] = geoBounds(pk);
for (let lat = y0; lat <= y1; lat += 0.42) for (let lon = x0; lon <= x1; lon += 0.42 / Math.cos(lat * Math.PI / 180)) {
  if (geoContains(pk, [lon, lat])) pkp.push(Math.round(lat * 100), Math.round(lon * 100));
}
// Pakistan outline (largest ring)
let ring = pk.geometry.type === 'Polygon' ? pk.geometry.coordinates[0] : pk.geometry.coordinates.sort((a, b) => b[0].length - a[0].length)[0][0];
const outline = [];
ring.forEach(([lon, lat]) => outline.push(Math.round(lat * 100), Math.round(lon * 100)));
const b64 = a => Buffer.from(new Int16Array(a).buffer).toString('base64');
fs.writeFileSync('src/globe-data.js', `export const LAND="${b64(pts)}";export const PK="${b64(pkp)}";export const PKO="${b64(outline)}";`);
console.log('land', pts.length / 2, 'pk', pkp.length / 2, 'outline', outline.length / 2);
