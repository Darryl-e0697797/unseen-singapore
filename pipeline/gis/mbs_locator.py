"""Build the present-day Bayfront locator from the atlas's licensed CBD footprints."""
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / 'apps/web/public/geography/cbd-buildings.json'
OUTPUT = ROOT / 'apps/web/public/geography/mbs-district.svg'
WEST, EAST, SOUTH, NORTH = 103.8466, 103.8654, 1.2794, 1.2911
HOTEL_TOWERS = {116801004, 172307471, 172307472}


def project(lon, lat):
    return 600 * ((lon - WEST) / (EAST - WEST)), 374 * ((NORTH - lat) / (NORTH - SOUTH))


def outline(coords):
    """Omit sub-pixel detail at the printed scale, retaining the dataset's ordering."""
    points = [project(lon, lat) for lon, lat in coords]
    area = abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(points, points[1:]))) / 2
    if area < 7:
        return ''
    kept = []
    for x, y in points[:-1]:
        point = (round(x, 1), round(y, 1))
        if not kept or math.dist(kept[-1], point) >= 1.6:
            kept.append(point)
    if len(kept) < 3:
        return ''
    return 'M' + ' '.join(f'{x:g},{y:g}' for x, y in kept) + 'z'


polygons = []
for feature in json.loads(DATA.read_text())['features']:
    coords = feature['geometry']['coordinates'][0]
    if feature['properties']['osm_id'] in HOTEL_TOWERS:
        continue
    if any(WEST < x < EAST and SOUTH < y < NORTH for x, y in coords):
        drawing = outline(coords)
        if drawing:
            polygons.append(drawing)

x, y = project(103.8607, 1.2836)
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="600" height="374" viewBox="0 0 600 374">
<title>Site of the original hotel on a present-day Bayfront district locator</title>
<desc>Public building footprints surround Marina Bay. An ochre circle marks 1.2836° north, 103.8607° east. District reference for the historical stories.</desc>
<!-- Bounded local OSM footprint extract of 2026-09-14. © OpenStreetMap contributors, ODbL 1.0. Source and transformation documented in docs/SOURCE-PROVENANCE.md. -->
<defs><pattern id="grid" width="46" height="46" patternUnits="userSpaceOnUse"><path d="M46 0H0V46" fill="none" stroke="#c4d2c7" stroke-width=".65"/></pattern></defs>
<rect width="600" height="374" fill="#eaf0e5"/><rect width="600" height="374" fill="url(#grid)"/>
<path d="{' '.join(polygons)}" fill="#acbeb3" stroke="#849d90" stroke-width=".8" stroke-linejoin="round"/>
<g fill="#355b59" font-family="Georgia,serif" font-style="italic" text-anchor="middle"><text x="267" y="175" font-size="25" paint-order="stroke" stroke="#eaf0e5" stroke-width="3">Marina Bay</text></g>
<g transform="translate({x:.1f},{y:.1f})"><circle r="17" fill="none" stroke="#984f30" stroke-width="1.5"/><circle r="7" fill="#93472c" stroke="#fbf7e9" stroke-width="2"/><path d="M10 -10 L28 -38 H112" fill="none" stroke="#93472c" stroke-width="2"/><rect x="23" y="-66" width="95" height="27" rx="2" fill="#faF8ef" stroke="#bdb99f"/><text x="70" y="-46" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="17" fill="#68402d">Bayfront</text></g>
<g transform="translate(27 35)" fill="#34574b"><rect x="-13" y="-29" width="26" height="52" rx="2" fill="#eff3e9"/><text y="-12" text-anchor="middle" font-family="Arial" font-size="12">N</text><path d="M0 -6L-5 13L0 9L5 13Z"/></g></svg>'''
OUTPUT.write_text(svg + '\n')
