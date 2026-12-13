"""Rebuild public vector layers and reference points from pinned Natural Earth archives.

Run from the repository root with GDAL 3.10.3. Accept only reviewed inputs.
The archives are not needed for a build or for browsing the atlas.
"""
import hashlib
import json
from pathlib import Path
import sys
import zipfile

from osgeo import ogr

ogr.UseExceptions()
directory = Path(sys.argv[1]).resolve()
archives = {
    "land50": ("50m_physical/ne_50m_land", "0b8e670cf80dce9cbebe2a193bc44ba5602758c22e1fa603980553646d7ff162"),
    "lakes": ("10m_physical/ne_10m_lakes", "0803a06f9c3cb4671d89b68c48b142aad9366ba40f665245e12a913fbc61722a"),
    "cities": ("10m_cultural/ne_10m_populated_places_simple", "2963ee08f7743f13f37d5243acd77a2f7a510e26a36c7e04b920f1b381f2b251"),
    "regions": ("10m_physical/ne_10m_geography_regions_polys", "cb7b9db200284ed1551f20eacc7f3333e9b5f311c19f7cb2670694529f688682"),
    "rivers": ("10m_physical/ne_10m_rivers_lake_centerlines", "ded71b01870855ccfe19b51f2ec14c9bb48fae23c0e9f3c11974d426433b5c38"),
    "marine": ("10m_physical/ne_10m_geography_marine_polys", "a2d3395904c41e718e02c3ec5bc988712164c524c236fad32d95d282ca303b2a"),
}
sources = {}
datasets = {}
for key, (name, digest) in archives.items():
    path = directory / (name.split('/')[1] + '.zip')
    assert hashlib.sha256(path.read_bytes()).hexdigest() == digest, name
    with zipfile.ZipFile(path) as archive:
        version = archive.read(next(i for i in archive.namelist() if i.endswith('.VERSION.txt'))).decode().strip()
    sources[key] = dict(version=version, url='https://naturalearth.s3.amazonaws.com/' + name + '.zip')
    datasets[key] = ogr.Open('/vsizip/' + str(path))
    assert datasets[key].GetLayer(0).GetSpatialRef().GetAuthorityCode(None) == '4326'


def locate(key, identifier):
    layer = datasets[key].GetLayer(0)
    layer.SetAttributeFilter(f'ne_id = {identifier}')
    feature, = list(layer)
    layer.SetAttributeFilter(None)
    geom = feature.GetGeometryRef()
    point = geom.PointOnSurface()
    assert geom.Intersects(point) or geom.Distance(point) < 1e-8
    return dict(source=key, id=identifier, name=feature.GetField('name').strip(),
                lon=round(point.GetX(), 2), lat=round(point.GetY(), 2))


points = {
    "Madagascar": locate("regions", 1159104265),
    # Smithsonian Global Volcanism Program, Tambora profile, Coordinates, CC0.
    "Tambora": dict(source='gvp', id=264040, name='Tambora', lat=-8.25, lon=118),
    "Patagonia": locate("regions", 1159104261),
    "Potosí": locate("cities", 1159144841),
    "Wallace Line": locate("marine", 1159116881),
    "Aral Sea": locate("lakes", 1729982865),
    "Singapore": locate("cities", 1159151627),
    "Samarkand": locate("cities", 1159150569),
    "Suez Canal": locate("rivers", 1159113931),
    "Andes": locate("regions", 1159104309),
}
ocean = [locate('marine', x) for x in (1159115057, 1159115079, 1159115099, 1159115123, 1159115149)]
# Use a small global set and more detail near the ten questions.
cities = []
for f in datasets["cities"].GetLayer(0):
    point = f.GetGeometryRef()
    lon, lat = round(point.GetX(), 2), round(point.GetY(), 2)
    rank = f.GetField('scalerank')
    if rank <= 3 or any(abs(lon - p['lon']) < 7 and abs(lat - p['lat']) < 7 for p in points.values()):
        cities.append([rank, f.GetField('ne_id'), f.GetField('name'), lon, lat])
cities.sort()
Path('src/cities.json').write_text('[\n' + ',\n'.join(json.dumps(c, ensure_ascii=False) for c in cities) + '\n]\n')
payload = dict(sources=sources, points=points, ocean=ocean)
Path('src/geography.json').write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n')


def polygons(geometry):
    if geometry.GetGeometryName() == 'POLYGON':
        yield geometry
    else:
        for child in geometry:
            yield from polygons(child)


def outline(ring):
    # Equirectangular projection in hundredths of a degree. Relative line
    # commands compress well. SVG's initial moveto implies subsequent lines.
    coords = [(round((x + 180) * 100), round((90 - y) * 100)) for x, y in ring.GetPoints()[:-1]]
    if len(set(coords)) < 3:
        return ''
    path = ['M%d %d' % coords[0], 'l']
    for (x, y), (a, b) in zip(coords, coords[1:]):
        if (a, b) != (x, y):
            path.append(f'{a-x} {b-y} ')
    return ''.join(path).replace(' -', '-').rstrip() + 'z'


for key, filename in [('land50', 'land'), ('lakes', 'lakes')]:
    land = key == 'land50'
    paths = []
    for feature in datasets[key].GetLayer(0):
        for polygon in polygons(feature.GetGeometryRef()):
            if not land and polygon.GetArea() < 0.03:
                continue
            reduced = polygon.SimplifyPreserveTopology(0.035)
            paths.append(''.join(outline(ring) for ring in reduced))
    fill, stroke = ('url(#land)', '#b0c8aa') if land else ('#194862', '#48818b')
    data = ''.join(paths)
    grad = ('<linearGradient id="land" x2="0" y2="1"><stop stop-color="#90afa0"/>'
            '<stop offset=".42" stop-color="#648f7c"/><stop offset=".68" stop-color="#82a583"/>'
            '<stop offset="1" stop-color="#b1c3b1"/></linearGradient>') if land else ''
    Path(f'public/images/world-{filename}.svg').write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36000 18000" preserveAspectRatio="none">'
        f'<title>Natural Earth · {filename} · public domain</title><defs>{grad}</defs>'
        f'<path fill="{fill}" stroke="{stroke}" stroke-width="9" stroke-linejoin="round" fill-rule="evenodd" d="{data}"/></svg>\n')
