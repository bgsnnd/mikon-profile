/**
 * Koordinat schematic mengikuti proyeksi peta SVG (bukan koordinat GPS murni),
 * supaya posisi 12 kota awal tetap persis seperti desain sebelumnya.
 */
export const DEFAULT_WORK_AREAS = [
  ["Palu", -0.9066, 119.9621],
  ["Jayapura", -2.535, 140.6714],
  ["Sorong", -0.9066, 131.3135],
  ["Merauke", -8.5231, 140.3738],
  ["Rote", -10.9515, 123.1459],
  ["Pati", -6.7622, 111.1001],
  ["Demak", -6.8995, 110.5049],
  ["Mojokerto", -7.103, 112.5126],
  ["Malang", -7.9977, 112.8432],
  ["Tulungagung", -8.0971, 111.9977],
  ["Ponorogo", -7.8888, 111.5583],
  ["Tuban", -6.9089, 112.2433],
] as const;

export const MAP_BOUNDS = { minLat: -11, maxLat: 6, minLng: 95, maxLng: 141 };

/** Proyeksi linear lat/lng → viewBox peta SVG. */
export function projectToMap(lat: number, lng: number) {
  return {
    x: 21.1692 * lng - 2002.901,
    y: -21.125 * lat + 267.8489,
  };
}

export function isOnMap(point: { x: number; y: number }) {
  return point.x >= 0 && point.x <= 1000 && point.y >= 0 && point.y <= 640;
}
