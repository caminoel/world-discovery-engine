"""Build the reader's generalised silhouettes from the existing M7 archive."""
from hashlib import sha256
import json
from pathlib import Path
import sys

from osgeo import ogr

ogr.UseExceptions()
archive = Path(sys.argv[1]).resolve()
if sha256(archive.read_bytes()).hexdigest() != 'cb7b9db200284ed1551f20eacc7f3333e9b5f311c19f7cb2670694529f688682':
    raise ValueError("Expected Natural Earth 10m geography regions polygons 5.0.0")
ds = ogr.Open('/vsizip/' + str(archive))
ids = {1159104263: 'GREENLAND', 1159104365: 'AFRICA', 1159104265: 'MADAGASCAR'}
land = {'Greenland': [], 'Africa': []}
for feature in ds.GetLayer(0):
    if feature['NE_ID'] not in ids:
        continue
    name = ids.pop(feature['NE_ID'])
    if name != feature['NAME'].upper():
        raise ValueError("Wrong region")
    target = land['Greenland' if name == 'GREENLAND' else 'Africa']
    for polygon in feature.GetGeometryRef():
        if polygon.GetArea() < 0.09:
            continue
        outline = polygon.SimplifyPreserveTopology(0.11)
        ring = outline.GetGeometryRef(0)
        target.append([[round(x, 3), round(y, 3)] for x, y in ring.GetPoints()])
if ids:
    raise ValueError("Missing region")
Path('scripts/deep/coasts.mjs').write_text('// Natural Earth 1:10m · generalised by scripts/research/coasts.py\nexport default ' + json.dumps(land, separators=(',', ':')) + '\n')
