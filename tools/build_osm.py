"""Build the ODbL Taiwan street layer from a Geofabrik Taiwan extract. See README."""
import json
import sys
from collections import defaultdict

import osmium
from shapely import MultiLineString, line_merge
from build_map import pack

# Draw from the river layer through local streets to major roads.
classes = (
    ('river',), ('rail','light_rail'), ('residential','unclassified','living_street'),
    ('tertiary','secondary_link','primary_link'), ('secondary',), ('primary',),
    ('motorway','trunk','motorway_link','trunk_link'),
)

def read_osm(source):
    processor = (osmium.FileProcessor(source).with_locations('sparse_mem_array')
                 .with_filter(osmium.filter.EntityFilter(osmium.osm.WAY))
                 .with_filter(osmium.filter.KeyFilter('highway','waterway','railway')))
    for w in processor:
        k = w.tags.get('highway') or w.tags.get('waterway') or w.tags.get('railway')
        if k not in ranks:
            continue
        name = w.tags.get('name:zh') or w.tags.get('name') or ''
        if ranks[k] == 2 and (not name or '巷' in name or '弄' in name):
            continue
        try:
            coords = [(n.lon,n.lat) for n in w.nodes]
        except osmium.InvalidLocationError:
            continue
        if len(coords) >= 2:
            yield k, name, coords


ranks = {k:i for i, types in enumerate(classes) for k in types}

def simplify(features):
    ways = defaultdict(list)
    for kind, name, coords in features:
        if kind in ranks:
            ways[ranks[kind],name].append(coords)
    cells = defaultdict(lambda: defaultdict(list))
    for (layer, name), parts in ways.items():
        merged = line_merge(MultiLineString(parts))
        for line in getattr(merged, 'geoms', [merged]):
            if line.length < (.00125 if layer == 2 else .00045):
                continue
            line = line.simplify(.00013 if layer in (0,1,6) else .000085, preserve_topology=False)
            x,y,_,_ = line.bounds
            label = name if layer >= 3 and len(name)<=9 and line.length>.003 else ''
            cells[int(x*20),int(y*20)][layer].append((line,label))
    # Cells carry actual bounds, so a road crossing a cell edge is still found.
    for key in sorted(cells):
        cell = cells[key]
        bounds = [line.bounds for group in cell.values() for line,_ in group]
        layers = []
        for level, group in sorted(cell.items()):
            group.sort(key=lambda v: (v[0].bounds[0],v[0].bounds[1]))
            layers.append([level,pack([line.coords for line,name in group]),
                           {i:name for i,(_,name) in enumerate(group) if name}])
        yield [*[round(f(c)*10000) for f,c in zip([min,min,max,max],zip(*bounds))],layers]


def encode(features):
    return json.dumps(list(simplify(features)),separators=(',',':'),ensure_ascii=False).replace('<', r'\u003c')

if __name__ == '__main__':
    print(encode(read_osm(sys.argv[1])))
