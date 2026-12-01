'use client';
import { useEffect } from 'react';
import { Marker, type Map as LibreMap } from 'maplibre-gl';

// WGS84. The public jetty point is the rounded centroid of OSM way 44352764 v9.
// The two offsets are drawing labels giving directions from that point along the coast.
export const bedokJetty: [number, number] = [103.94174, 1.30662];
const directions: { title: string; note: string; offset: [number, number] }[] = [
  {
    title: 'West',
    note: 'West of Bedok Jetty · preparatory works scheduled from January 2027',
    offset: [-0.017, -0.0072],
  },
  {
    title: 'East',
    note: 'East of Bedok Jetty · preparatory works after the 2029 SEA Games',
    offset: [0.017, 0.006],
  },
];
export default function CoastMapLayer({ map, year }: { map: LibreMap; year: number }) {
  useEffect(() => {
    if (year < 2000) return;
    const pins: Marker[] = [];
    function pin(label: string, description: string, point: [number, number], css: string) {
      const node = document.createElement('span');
      node.className = css;
      node.textContent = label;
      node.title = description;
      node.setAttribute('aria-label', description);
      pins.push(new Marker({ element: node, anchor: 'bottom' }).setLngLat(point).addTo(map));
    }
    pin(
      'Bedok Jetty',
      'Bedok Jetty · public park landmark on the present-day basemap',
      bedokJetty,
      'coast-map-landmark',
    );
    if (year >= 2026)
      for (const d of directions) {
        pin(
          d.title,
          d.note,
          [bedokJetty[0] + d.offset[0], bedokJetty[1] + d.offset[1]],
          'coast-phase-direction',
        );
      }
    return () => {
      for (const marker of pins) marker.remove();
    };
  }, [map, year]);
  return null;
}
