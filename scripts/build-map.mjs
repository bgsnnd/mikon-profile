import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";

const require = createRequire(import.meta.url);
const topology = require("world-atlas/countries-110m.json");
const geometry = topology.objects.countries.geometries.find((item) => item.properties?.name === "Indonesia");
if (!geometry) throw new Error("Indonesia geometry not found");

const indonesia = feature(topology, geometry);
const width = 1000;
const height = 640;
const projection = geoMercator().fitExtent([[18, 18], [width - 18, height - 18]], indonesia);
const path = geoPath(projection)(indonesia);

const cities = [
  ["Palu", 119.9, -0.9],
  ["Jayapura", 140.7, -2.53],
  ["Sorong", 131.3, -0.9],
  ["Merauke", 140.4, -8.5],
  ["Rote", 123.1, -10.9],
  ["Pati", 111.0, -6.75],
  ["Demak", 110.4, -6.89],
  ["Mojokerto", 112.42, -7.09],
  ["Malang", 112.75, -7.98],
  ["Tulungagung", 111.9, -8.08],
  ["Ponorogo", 111.46, -7.87],
  ["Tuban", 112.15, -6.9],
].map(([name, lon, lat]) => {
  const [x, y] = projection([lon, lat]);
  return { name, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
});

writeFileSync(
  "src/lib/indonesia-map.json",
  JSON.stringify({ width, height, path, cities }),
);

console.log("Map generated:", path.length, "chars,", cities.length, "cities");
