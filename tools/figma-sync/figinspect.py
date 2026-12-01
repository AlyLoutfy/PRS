# Lists the visible content of one section of a Figma frame (texts, lines, pictures, buttons, boxes), positioned
# relative to the section. Usage: figinspect.py nodes.json page-id frame-id section-index-or-name[#n] [depth]
import json, sys
d = json.load(open(sys.argv[1])); page, fid, sec = sys.argv[2], sys.argv[3], sys.argv[4]
frame = next(f for f in d['nodes'][page]['document']['children'] if f['id'] == fid)
kids = [c for c in frame['children'] if c.get('visible', True)]
if sec.isdigit(): s = kids[int(sec)]
else:
    name, _, n = sec.partition('#')
    s = [c for c in kids if c['name'] == name][int(n or 0)]
sb = s['absoluteBoundingBox']
print(f"section '{s['name']}' {s['type']} {round(sb['width'])}x{round(sb['height'])} at y={round(sb['y'] - frame['absoluteBoundingBox']['y'])}",
      {k: s.get(k) for k in ('layoutMode', 'itemSpacing', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight') if s.get(k)})
def col(p):
    c = p['color']; return '#%02x%02x%02x' % (round(c['r'] * 255), round(c['g'] * 255), round(c['b'] * 255)) + ('' if p.get('opacity', 1) * c.get('a', 1) == 1 else '/%.2f' % (p.get('opacity', 1) * c.get('a', 1)))
def walk(n, depth):
    if not n.get('visible', True): return
    b = n.get('absoluteBoundingBox') or {}
    rel = f"{round(b.get('x', 0) - sb['x'])},{round(b.get('y', 0) - sb['y'])} {round(b.get('width', 0))}x{round(b.get('height', 0))}"
    t = n['type']
    fills = [col(p) if p['type'] == 'SOLID' else ('IMG ' + p.get('imageRef', '')[:10] + ' ' + p.get('scaleMode', '') + ' ' + json.dumps(p.get('imageTransform'))) if p['type'] == 'IMAGE' else p['type'] + (' ' + ' '.join(col(s) + '@' + str(round(s['position'], 2)) for s in p.get('gradientStops', [])) if 'GRADIENT' in p['type'] else '') for p in n.get('fills', []) if p.get('visible', True)]
    lay = {k: n.get(k) for k in ('layoutMode', 'itemSpacing', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight', 'primaryAxisAlignItems', 'counterAxisAlignItems') if n.get(k)}
    ind = '  ' * depth
    if t == 'TEXT':
        st = n.get('style', {})
        print(f"{ind}TEXT {rel} {st.get('fontFamily','')[:8]} {st.get('fontWeight')} {st.get('fontSize')}/{round(st.get('lineHeightPx', 0), 1)} {st.get('textAlignHorizontal')} {fills} “{n.get('characters', '')[:70]}”")
        return
    if t in ('LINE', 'VECTOR'):
        print(f"{ind}{t} {rel} strokes={[col(p) for p in n.get('strokes', []) if p['type']=='SOLID']} w={n.get('strokeWeight')}")
        return
    extra = f" r={n.get('cornerRadius')}" if n.get('cornerRadius') else ''
    eff = [e['type'] + str(e.get('radius', '')) for e in n.get('effects', []) if e.get('visible', True)]
    print(f"{ind}{t} '{n['name']}' {rel} {lay if lay else ''} {fills if fills else ''}{extra} {eff if eff else ''} strokes={[col(p) for p in n.get('strokes', []) if p['type']=='SOLID'] or ''}")
    if depth < maxd:
        for c in n.get('children', []): walk(c, depth + 1)
maxd = int(sys.argv[5]) if len(sys.argv) > 5 else 9
for c in s.get('children', []): walk(c, 1)
