"""Select Atyrau features from a Geofabrik Kazakhstan OSM PBF, retaining local geometry."""
import json
import sys
from pathlib import Path

import osmium as osm
from shapely import from_wkb, to_wkb, box


def extract(source, output):
    region = box(51.812, 47.044, 51.998, 47.171)
    factory = osm.geom.WKBFactory()
    stream = (osm.FileProcessor(source).with_locations('sparse_mem_array').with_areas()
              .with_filter(osm.filter.KeyFilter('landuse', 'building', 'leisure', 'waterway',
                           'natural', 'place', 'tourism', 'bridge', 'historic', 'man_made',
                           'amenity', 'highway', 'railway', 'water', 'sport', 'religion')))
    with output.open('w', encoding='utf8') as out:
        for obj in stream:
            if obj.is_node():
                if not (51.812 < obj.lon < 51.998 and 47.044 < obj.lat < 47.171):
                    continue
                geo = factory.create_point(obj)
            elif obj.is_way():
                if len(obj.nodes) < 2 or not any(k in obj.tags for k in ('highway', 'waterway', 'bridge', 'railway', 'natural')):
                    continue
                if not any(n.location.valid() and 51.812 < n.lon < 51.998 and 47.044 < n.lat < 47.171 for n in obj.nodes):
                    continue
                geo = factory.create_linestring(obj)
            elif obj.is_area():
                if not obj.num_rings()[0]:
                    continue
                if obj.from_way():
                    node = next(iter(obj.outer_rings()))[0]
                    if not (51.812 < node.lon < 51.998 and 47.044 < node.lat < 47.171):
                        continue
                geo = factory.create_multipolygon(obj)
            else:
                continue
            shape = from_wkb(geo)
            if shape.intersects(region):
                ident = obj.orig_id() if obj.is_area() else obj.id
                out.write(json.dumps([ident, dict(obj.tags), to_wkb(shape, hex=True)], ensure_ascii=False) + '\n')


if __name__ == '__main__':
    extract(sys.argv[1], Path(sys.argv[2]))
