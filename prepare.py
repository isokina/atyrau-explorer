"""Make the downloadable local database and a pair of ground textures from raw.jsonl."""
from collections import Counter
import json
from pathlib import Path
import random
import sys

from PIL import Image, ImageDraw, ImageFilter
from shapely import box, from_wkb, make_valid, orient_polygons, set_precision
from shapely.affinity import affine_transform

OUT = Path(__file__).resolve().parents[1] / 'public'
R = 3072
BOUNDS = box(-R, -R, R, R)
LON, LAT, SX, SZ = 51.909, 47.105, 75900, 111180
ROADS = {
    'trunk': 19, 'primary': 17, 'secondary': 14, 'tertiary': 11,
    'tertiary_link': 8, 'secondary_link': 8, 'primary_link': 9, 'trunk_link': 9,
    'residential': 8, 'living_street': 7, 'unclassified': 7, 'service': 5,
    'pedestrian': 5, 'cycleway': 3, 'footway': 3, 'path': 2, 'steps': 2,
}
LAND = {
    'wood': '#98bd73', 'park': '#a6cf81', 'garden': '#b5d68a', 'forest': '#96c57c',
    'grass': '#b3d989', 'flowerbed': '#a7c877', 'scrub': '#b7cd8a',
    'parking': '#d5d3c9', 'school': '#e1daca', 'square': '#eadfcd',
    'playground': '#e6c897', 'pitch': '#84bd83', 'track': '#d59878',
    'industrial': '#dfd9cd', 'commercial': '#e9e2d4', 'retail': '#e2dfd2',
}
random.seed(2501)


def coordinates(line, closed=False):
    points = list(line.coords)
    return [int(v) for pt in (points[:-1] if closed else points) for v in pt]


def dimensions(tags, area):
    def value(key):
        try:
            return float(tags.get(key, '0').strip('m '))
        except ValueError:
            return 0
    h, floors = value('height'), value('building:levels')
    if 1 <= h <= 140:
        return round(h, 1), 'height'
    if 0 < floors <= 40:
        return round(3.2 * floors + 1, 1), 'levels'
    kind = tags['building']
    if kind == 'apartments':
        return (17 if area > 390 else 11), 'type'
    if kind in ('school', 'college', 'university', 'hospital', 'commercial', 'hotel'):
        return 12, 'type'
    if kind in ('garage', 'garages', 'service', 'shed'):
        return 3.5, 'type'
    if area > 1200:
        return 10, 'type'
    return (7.4 if area > 340 else 4.5), 'type'


def collect(path):
    buildings, roads, water, areas = [], [], [], []
    counts = Counter()
    for line in open(path, encoding='utf8'):
        ident, tags, geometry = json.loads(line)
        shape = from_wkb(geometry)
        if shape.geom_type == 'Point':
            continue
        shape = affine_transform(shape, [SX, 0, 0, -SZ, -LON*SX, LAT*SZ])
        if not shape.intersects(BOUNDS):
            continue
        if shape.geom_type == 'LineString':
            kind = tags.get('highway')
            if kind not in ROADS:
                continue
            width = ROADS[kind]
            bridge = tags.get('bridge', 'no') not in ('no', 'false', '0') and shape.length > 90
            if bridge and width < 7 and ident != 118700176:
                continue
            if tags.get('oneway') == 'yes' and width >= 11:
                width -= 5
            part = shape.intersection(BOUNDS).simplify(1.2)
            for piece in getattr(part, 'geoms', [part]):
                if piece.length > 3:
                    roads.append([width, ident if bridge else 0, coordinates(set_precision(piece, 1))])
            continue
        if not shape.is_valid:
            shape = make_valid(shape)
        parts = shape.intersection(BOUNDS)
        for poly in getattr(parts, 'geoms', [parts]):
            if poly.geom_type != 'Polygon' or poly.area < 22:
                continue
            building = tags.get('building')
            reduced = set_precision(poly.simplify(1.35 if building else 1.1), 1)
            if reduced.geom_type != 'Polygon' or reduced.is_empty:
                continue
            path = coordinates(orient_polygons(reduced).exterior, True)
            if building and building not in ('roof', 'ruins', 'carport', 'marquee', 'no'):
                if poly.area < 40 or (poly.area < 85 and poly.centroid.distance(box(-1600,-1400,1600,1600)) > 400):
                    continue
                height, method = dimensions(tags, poly.area)
                counts[method] += 1
                buildings.append([height, ident, path])
            elif tags.get('natural') == 'water' and poly.area > 100:
                water.append(path)
            else:
                for attr in ('natural', 'leisure', 'landuse', 'place', 'amenity'):
                    if tags.get(attr) in LAND:
                        areas.append([tags[attr], path])
                        break
    assert len(buildings) > 3500 and any(ident == 118627602 for _, ident, _ in roads)
    assert len(water) and sum(counts.values()) == len(buildings)
    return dict(credit='© OpenStreetMap contributors, ODbL 1.0 via Geofabrik, 2026-12-12',
                license='https://opendatacommons.org/licenses/odbl/1-0/',
                projection=dict(origin=[LON, LAT], metresPerDegree=[SX, -SZ], radius=R),
                heightSources=counts, buildings=buildings, water=water, roads=roads, areas=areas)


def pixels(path):
    return [(x+R, y+R) for x, y in zip(path[::2], path[1::2])]


def bake(data):
    # Terrain at one metre per texel. Reserve clear areas for the custom models.
    terrain = Image.new('RGB', (R*2, R*2), '#e6e2d0')
    tree_mask = Image.new('L', terrain.size, 9)
    shade = Image.new('L', terrain.size, 0)
    night = Image.new('L', terrain.size, 0)
    draw, mask, ao, light = map(ImageDraw.Draw, (terrain, tree_mask, shade, night))
    for name, path in sorted(data['areas'], key=lambda item: item[0] == 'pitch'):
        pts = pixels(path)
        draw.polygon(pts, LAND[name])
        density = {'wood': 240, 'forest': 250, 'park': 170, 'garden': 125, 'grass': 76, 'scrub': 80}.get(name, 0)
        mask.polygon(pts, density)
        if name == 'pitch':
            draw.line(pts+[pts[0]], '#dbeac1', 1)
    for path in data['water']:
        pts = pixels(path)
        loop = pts+[pts[0]]
        if len(path)>90:
            draw.line(loop, '#adcf80', 68, joint='curve')
            mask.line(loop, 245, 62, joint='curve')
        draw.line(loop, '#f7edce', 24, joint='curve')
        mask.line(loop, 0, 28, joint='curve')
        draw.polygon(pts, '#37adc0')
        mask.polygon(pts, 0)
    roads = sorted(data['roads'])
    for width, bridge, path in roads:
        pts = pixels(path)
        if not bridge and width >= 7:
            mask.line(pts, 164 if width > 9 else 70, width+24, joint='curve')
            draw.line(pts, '#c8d79d' if width > 9 else '#dbdfb9', width+18, joint='curve')
    for width, bridge, path in roads:
        pts = pixels(path)
        mask.line(pts, 0, width+10, joint='curve')
        if not bridge:
            draw.line(pts, '#f8f2df', width+(7 if width>8 else 3), joint='curve')
    for width, bridge, path in roads:
        pts = pixels(path)
        if not bridge:
            color = '#a6adb0' if width >= 11 else '#b1b6b3' if width>=7 else '#cbc9bc' if width>=5 else '#faf2dd'
            draw.line(pts, color, width, joint='curve')
            if width >= 7:
                light.line(pts, 200 if width>=11 else 97, width+2, joint='curve')
            if width >= 11:
                draw.line(pts, '#f4e4b7', 1, joint='curve')
    for path in data['water']:
        pts = pixels(path)
        mask.polygon(pts, 0)
        mask.line(pts+[pts[0]], 0, 14, joint='curve')
    for height, _, path in data['buildings']:
        pts = pixels(path)
        loop = pts+[pts[0]]
        mask.polygon(pts, 0)
        mask.line(loop, 0, 10, joint='curve')
        ao.polygon(pts, 150)
        ao.line(loop, 96, 5)
        draw.line(loop, '#f7f1df', 6, joint='curve')
    for x,z,r in [(-650,-94,62),(-363,-1010,43),(-954,693,40),(-26,1212,93)]:
        mask.ellipse((R+x-r,R+z-r,R+x+r,R+z+r),0)
    trees = []
    for y in range(10, 2*R-10, 13):
        for x in range(10, 2*R-10, 13):
            px, py = x + random.randrange(-5, 6), y + random.randrange(-5, 6)
            if random.randrange(256) >= tree_mask.getpixel((px,py)):
                continue
            if max(abs(px-R),abs(py-R))>2150 and random.random()<.48:
                continue
            size = random.randint(4, 8)
            trees.extend((px-R, py-R, size))
            ao.ellipse((px-size,py-size,px+size,py+size),112)
            draw.ellipse((px-size-1,py-size-1,px+size+1,py+size+1),random.choice(['#bbd489','#a9c981','#b5d091']))
    data['trees'] = trees
    terrain = Image.composite(Image.new('RGB',terrain.size,'#6c767a'),terrain,shade.filter(ImageFilter.GaussianBlur(4)))
    terrain = terrain.resize((3072,3072),Image.Resampling.LANCZOS)
    terrain.save(OUT/'terrain.webp', quality=91, method=5)
    night = night.resize((2048,2048),Image.Resampling.LANCZOS)
    night = Image.blend(night,night.filter(ImageFilter.GaussianBlur(3)),.71)
    night.save(OUT/'lamps.webp', quality=87)


if __name__ == '__main__':
    data = collect(sys.argv[1])
    bake(data)
    print(data['heightSources'], len(data['buildings']), 'buildings,', len(data['roads']), 'roads,', len(data['trees'])//3, 'trees')
    (OUT/'atyrau.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',',':')), encoding='utf8')
