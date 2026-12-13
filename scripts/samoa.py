"""Rebuild the small Samoa inset from the reviewed Natural Earth 10m land archive."""
from hashlib import sha256
from pathlib import Path
import sys

from osgeo import ogr

ogr.UseExceptions()
path = Path(sys.argv[1]).resolve()
assert sha256(path.read_bytes()).hexdigest() == 'e547d749445eaa0964aba76738090ec88f5e63c4585122170f98c67a7ea922dc'
data = ogr.Open('/vsizip/' + str(path))
layer = data.GetLayer(0)
assert layer.GetSpatialRef().GetAuthorityCode(None) == '4326'
layer.SetSpatialFilterRect(-173, -14.6, -170.3, -13.3)
paths = []
for feature in layer:
    for polygon in feature.GetGeometryRef():
        left, right, bottom, top = polygon.GetEnvelope()
        if left >= -173 and right <= -170.3 and bottom >= -14.6 and top <= -13.3:
            points = polygon.GetGeometryRef(0).GetPoints()
            coords = (f'{(x + 173)*220:.1f},{(-13.3 - y)*226:.1f}' for x, y in points[:-1])
            paths.append('M' + ' '.join(coords) + 'Z')
assert len(paths) == 3
Path('public/images/samoa-islands.svg').write_text(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 594 294">\n'
    '<path fill="#9cdbc4" stroke="#e4f6db" stroke-width="2" stroke-linejoin="round" d="'
    + '\n'.join(paths) + '"/>\n</svg>\n'
)
