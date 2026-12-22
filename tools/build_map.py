"""Regenerate the inline Taiwan map using public data. See README for sources."""
import base64
import io
import json
from pathlib import Path
import sys
import zipfile

import shapefile
from pyproj import Transformer
from shapely import LineString, MultiLineString, line_merge

# Quantize to ~10 m, encode line lengths and zigzag deltas as variable-length integers.
def pack(lines):
    data = bytearray()

    def put(n):
        while n >= 128:
            data.append(128 | (n & 127))
            n >>= 7
        data.append(n)

    x = y = 0
    for line in lines:
        put(len(line))
        for lon, lat in line:
            a, b = round(lon * 10000), round(lat * 10000)
            for n in (a - x, b - y):
                put(2 * n if n >= 0 else -2 * n - 1)
            x, y = a, b
    return base64.b64encode(data).decode()


def districts(path):
    # Parse only the TopoJSON and name table, never execute the source file.
    src = Path(path).read_text().splitlines()
    topo = json.loads(src[1].split(",meta:")[0])
    names = json.loads(src[2].split("});")[0])["name"]
    sx, sy = topo["transform"]["scale"]
    tx, ty = topo["transform"]["translate"]
    arcs = []
    for arc in topo["arcs"]:
        x = y = 0
        pts = []
        for dx, dy in arc:
            x += dx
            y += dy
            pts.append((tx + sx * x, ty + sy * y))
        arcs.append(pts)
    polygons = []
    for g in topo["objects"]["pdmaptw"]["geometries"]:
        p = g["properties"]
        parts = g["arcs"] if g["type"] == "MultiPolygon" else [g["arcs"]]
        polygons.append([names[p["c"]], names[p["t"]], [part[0] for part in parts]])
    assert len(polygons) == 368
    return pack(arcs), polygons


def roads(path):
    with zipfile.ZipFile(path) as z:
        src = io.BytesIO(z.read(next(n for n in z.namelist() if n.endswith(".shp"))))
    segments = []
    for shape in shapefile.Reader(shp=src).iterShapes():
        bounds = [*shape.parts, len(shape.points)]
        for a, b in zip(bounds, bounds[1:]):
            segments.append(LineString(shape.points[a:b]))
    projection = Transformer.from_crs(3826, 4326, always_xy=True)
    merged = line_merge(MultiLineString(segments))
    return pack(list(projection.itransform(line.simplify(24).coords))
                for line in merged.geoms if line.length >= 60)


if __name__ == "__main__":
    boundary, towns = districts(sys.argv[1])
    data = json.dumps([boundary, towns, roads(sys.argv[2])], ensure_ascii=False, separators=(",", ":"))
    dest = Path(__file__).resolve().parents[1] / "index.html"
    start = '<script type="application/json" id="twMap">'
    before, after = dest.read_text().split(start)
    dest.write_text(before + start + data + "</script>" + after.split("</script>", 1)[1])
