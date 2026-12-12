# For every section of a page frame: height, the space above its first visible content and below its last
# (texts, lines, pictures, buttons, boxes with a fill), old vs new. Usage: figgaps.py old new page-id frame-id
import json, sys
old = json.load(open(sys.argv[1])); new = json.load(open(sys.argv[2])); page, fid = sys.argv[3], sys.argv[4]

def frame(d):
    for f in d['nodes'][page]['document']['children']:
        if f['id'] == fid: return f

def content_boxes(n, out):
    if not n.get('visible', True): return
    t = n['type']
    vis_fill = any(p.get('visible', True) and p['type'] in ('SOLID', 'IMAGE') and (p.get('opacity', 1) > 0) for p in n.get('fills', []) or [])
    vis_stroke = any(p.get('visible', True) for p in n.get('strokes', []) or []) and n.get('strokeWeight', 0) > 0
    if t in ('TEXT', 'LINE') or (t in ('RECTANGLE', 'ELLIPSE', 'VECTOR') and (vis_fill or vis_stroke)) or (t in ('INSTANCE', 'FRAME') and vis_fill and n is not None):
        b = n.get('absoluteBoundingBox')
        if b and (b['height'] > 0 or t == 'LINE'): out.append(b)
        if t in ('TEXT', 'LINE', 'RECTANGLE', 'ELLIPSE', 'VECTOR'): return
    for c in n.get('children', []): content_boxes(c, out)

def gaps(f):
    res = []
    for s in [c for c in f['children'] if c.get('visible', True)]:
        sb = s['absoluteBoundingBox']; boxes = []
        for c in s.get('children', []): content_boxes(c, boxes)
        if not boxes: res.append((s['name'], round(sb['height']), None, None)); continue
        top = min(b['y'] for b in boxes) - sb['y']; bottom = sb['y'] + sb['height'] - max(b['y'] + b['height'] for b in boxes)
        res.append((s['name'], round(sb['height']), round(top), round(bottom)))
    return res

a, b = gaps(frame(old)), gaps(frame(new))
print(f"{'section':26s} {'old h/top/bottom':>20s}   {'new h/top/bottom':>20s}")
for i in range(max(len(a), len(b))):
    x = a[i] if i < len(a) else ('', '', '', ''); y = b[i] if i < len(b) else ('', '', '', '')
    mark = '' if x[0] == y[0] and x[2:] == y[2:] else '   <<' if x[0] == y[0] else '   (different section)'
    print(f"{str(y[0] or x[0])[:26]:26s} {str(x[0])[:12]:>12s} {x[1]}/{x[2]}/{str(x[3]):<6}  {str(y[0])[:12]:>12s} {y[1]}/{y[2]}/{y[3]}{mark}")
