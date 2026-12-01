# Property diff of two Figma node dumps, matched by node id: auto-layout (spacing, padding), text style (weight,
# size, line height, letter spacing), visibility and size. Changes are grouped per top-level frame as
# "property old → new ×count", with one example node name each.
# Usage: figpropdiff.py old.json new.json page-id [frame-id ...]
import json, sys
from collections import Counter, defaultdict
old = json.load(open(sys.argv[1])); new = json.load(open(sys.argv[2])); page = sys.argv[3]; only = set(sys.argv[4:])

LAYOUT = ('layoutMode', 'itemSpacing', 'counterAxisSpacing', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight',
          'primaryAxisAlignItems', 'counterAxisAlignItems', 'layoutWrap')
TEXT = ('fontFamily', 'fontWeight', 'fontSize', 'lineHeightPx', 'letterSpacing', 'paragraphSpacing', 'textCase', 'textAlignHorizontal')

def index(doc):
    out = {}
    def walk(n, frame):
        out[n['id']] = (n, frame)
        for c in n.get('children', []): walk(c, frame)
    for f in doc['children']:
        walk(f, f['id'])
    return out

a = index(old['nodes'][page]['document']); b = index(new['nodes'][page]['document'])
names = {f['id']: f['name'] for f in new['nodes'][page]['document']['children']}
changes = defaultdict(Counter); example = {}
r = lambda v: round(v, 2) if isinstance(v, float) else v
for nid, (n2, frame) in b.items():
    if only and frame not in only: continue
    if nid not in a:
        if n2.get('visible', True) and n2['type'] in ('TEXT', 'FRAME', 'INSTANCE', 'RECTANGLE', 'LINE'):
            key = ('new node', n2['type'], ''); changes[frame][key] += 1; example.setdefault((frame, key), n2['name'])
        continue
    n1 = a[nid][0]
    for k in LAYOUT:
        if r(n1.get(k)) != r(n2.get(k)):
            key = (k, r(n1.get(k)), r(n2.get(k))); changes[frame][key] += 1; example.setdefault((frame, key), n2['name'])
    if n2['type'] == 'TEXT':
        s1, s2 = n1.get('style', {}), n2.get('style', {})
        for k in TEXT:
            if r(s1.get(k)) != r(s2.get(k)):
                key = ('text ' + k, r(s1.get(k)), r(s2.get(k))); changes[frame][key] += 1; example.setdefault((frame, key), n2['characters'][:30])
        if n1.get('characters') != n2.get('characters'):
            key = ('text content', n1.get('characters', '')[:40], n2.get('characters', '')[:40]); changes[frame][key] += 1; example.setdefault((frame, key), '')
    if n1.get('visible', True) != n2.get('visible', True):
        key = ('visible', n1.get('visible', True), n2.get('visible', True)); changes[frame][key] += 1; example.setdefault((frame, key), n2['name'])
for nid, (n1, frame) in a.items():
    if only and frame not in only: continue
    if nid not in b and n1.get('visible', True) and n1['type'] in ('TEXT', 'FRAME', 'INSTANCE', 'RECTANGLE', 'LINE'):
        key = ('removed node', n1['type'], ''); changes[frame][key] += 1; example.setdefault((frame, key), n1['name'])
for frame, c in changes.items():
    print(f'=== {names.get(frame, frame)} [{frame}]')
    for key, cnt in sorted(c.items(), key=lambda kv: (-kv[1], str(kv[0]))):
        print(f'  {key[0]}: {key[1]!r} → {key[2]!r} ×{cnt}   e.g. {example[(frame, key)]!r}'[:200])
