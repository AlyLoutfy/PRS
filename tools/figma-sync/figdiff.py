# Content-based comparison of two Figma node dumps, per top-level frame of a page: frame size, texts (content and
# font), pictures (image fills and their crop), and lines. Ignores node ids, so re-inserted components don't count.
# Usage: python3 -I figdiff2.py old.json new.json page-id [frame-name-filter]
import json, sys
from collections import Counter

old = json.load(open(sys.argv[1]))
new = json.load(open(sys.argv[2]))
page = sys.argv[3]
only = sys.argv[4] if len(sys.argv) > 4 else None

def visible(n):
    return n.get('visible', True) and n.get('opacity', 1) > 0

def collect(frame):
    fb = frame['absoluteBoundingBox']
    texts, images, lines, rects = [], [], [], []
    def rel(n):
        b = n.get('absoluteBoundingBox') or {}
        return (round(b.get('x', 0) - fb['x']), round(b.get('y', 0) - fb['y']), round(b.get('width', 0)), round(b.get('height', 0)))
    def walk(n):
        if not visible(n): return
        t = n.get('type')
        if t == 'TEXT':
            s = n.get('style', {})
            texts.append((n.get('characters', ''), (s.get('fontFamily'), s.get('fontWeight'), s.get('fontSize'), round(s.get('lineHeightPx', 0), 1)), rel(n),
                          tuple(f"{round(p['color']['r']*255)},{round(p['color']['g']*255)},{round(p['color']['b']*255)}" for p in n.get('fills', []) if p.get('type') == 'SOLID')))
        for p in n.get('fills', []) or []:
            if p.get('type') == 'IMAGE' and p.get('visible', True):
                images.append((p.get('imageRef', '')[:10], p.get('scaleMode'), json.dumps(p.get('imageTransform')), rel(n), n.get('name')))
        if t == 'LINE': lines.append(rel(n))
        for c in n.get('children', []): walk(c)
    walk(frame)
    return texts, images, lines, (round(fb['width']), round(fb['height']))

def frames(dump):
    return {f['id']: f for f in dump['nodes'][page]['document']['children'] if 'absoluteBoundingBox' in f}

A, B = frames(old), frames(new)
for fid in sorted(set(A) | set(B), key=lambda i: (B.get(i) or A.get(i))['name']):
    name = f"{(B.get(fid) or A.get(fid))['name']} [{fid}]"
    if only and only not in name: continue
    if fid not in A: print(f'\n=== {name}: NEW FRAME {B[fid]["absoluteBoundingBox"]}'); continue
    if fid not in B: print(f'\n=== {name}: FRAME REMOVED'); continue
    ta, ia, la, sa = collect(A[fid]); tb, ib, lb, sb = collect(B[fid])
    out = []
    if sa != sb: out.append(f'  size {sa} → {sb}')
    # texts by content
    ca, cb = Counter(t[0] for t in ta), Counter(t[0] for t in tb)
    for t in (ca - cb): out.append(f'  - text gone: “{t[:160]}”')
    for t in (cb - ca): out.append(f'  + text new: “{t[:160]}”')
    fa = {t[0]: t for t in ta}; fb = {t[0]: t for t in tb}
    fontch = Counter()
    for k in fa.keys() & fb.keys():
        if fa[k][1] != fb[k][1]: fontch[(fa[k][1], fb[k][1])] += 1
        if fa[k][3] != fb[k][3]: out.append(f'  colour “{k[:60]}”: {fa[k][3]} → {fb[k][3]}')
    for (x, y), n in fontch.most_common(): out.append(f'  font ×{n}: {x} → {y}')
    # pictures
    sia = Counter((i[0], i[1], i[2]) for i in ia); sib = Counter((i[0], i[1], i[2]) for i in ib)
    for i in (sia - sib): out.append(f'  - picture gone/changed: {i}')
    for i in (sib - sia): out.append(f'  + picture new/changed: {i}')
    ra = Counter(i[3][2:] for i in ia); rb = Counter(i[3][2:] for i in ib)
    if ra != rb: out.append(f'  picture sizes {sorted(ra.items())} → {sorted(rb.items())}')
    if len(la) != len(lb): out.append(f'  lines {len(la)} → {len(lb)}')
    print(f'\n=== {name}' + ('' if out else ': no change'))
    for o in out: print(o)
