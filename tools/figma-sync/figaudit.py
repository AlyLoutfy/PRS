# The texts and picture boxes of the web design frames, with their styles, for checks/audit.cjs (a 1:1 comparison of
# a page with its frame: position, size, weight, colour of every text; position and size of every picture).
# Boxes are relative to the frame. A text with several styles takes the style of most of its characters.
# Usage: python3 -I figaudit.py <nodes.json> <audit.json>
import json, sys
from collections import Counter

FRAMES = ['817:12971', '824:5525', '824:7904', '824:8369', '824:11326', '827:12065', '1099:7090', '828:17853', '689:5366',
          '1030:8373', '1091:4192', '836:2760', '828:18594', '828:18780', '832:5406', '832:5402', '832:5400', '1099:7001',
          '828:18816', '828:18814', '828:18810', '1032:8793', '828:18812']
WEIGHT = {'Light': 300, 'Book': 400, 'Regular': 400, 'Medium': 500, 'SemiBold': 600, 'Semibold': 600, 'Bold': 700}


def colour(fills):
    for f in fills or []:
        if f.get('visible', True) and f.get('type') == 'SOLID':
            c, a = f['color'], f.get('opacity', 1) * f['color'].get('a', 1)
            return '#%02x%02x%02x' % tuple(round(c[k] * 255) for k in 'rgb') + ('' if a > 0.99 else '@%.2f' % a)
    return None


def style(n):
    """the style of most of the text's characters"""
    base = dict(n['style'])
    base['fills'] = n.get('fills')
    ov, table, chars = n.get('characterStyleOverrides') or [], n.get('styleOverrideTable') or {}, n['characters']
    counts = Counter(ov[i] if i < len(ov) else 0 for i, ch in enumerate(chars) if not ch.isspace())
    top = counts.most_common(1)[0][0] if counts else 0
    s = dict(base)
    if top and str(top) in table:
        s.update(table[str(top)])
    ps = s.get('fontPostScriptName') or ''
    fam = 'SangBleu' if 'SangBleu' in ps or 'SangBleu' in s.get('fontFamily', '') else 'Suisse'
    w = s.get('fontWeight') or WEIGHT.get(ps.split('-')[-1], 400)
    links = sorted({json.dumps(table[str(k)].get('hyperlink')) for k in set(ov) if k and str(k) in table and table[str(k)].get('hyperlink')})
    # underlined: all of it, some of it (a link in a sentence) or none
    runs = [table.get(str(k), {}) if k else {} for k in set(ov)] if ov else []
    ul = [r.get('textDecoration', base.get('textDecoration', 'NONE')) == 'UNDERLINE' for r in runs] or [base.get('textDecoration') == 'UNDERLINE']
    if len(ov) < len(chars):
        ul.append(base.get('textDecoration') == 'UNDERLINE')
    return {'font': fam, 'ps': ps, 'fs': s.get('fontSize'), 'lh': round(s.get('lineHeightPx', 0), 2), 'wt': w,
            'ul': 'all' if all(ul) else 'some' if any(ul) else 'none', 'auto': s.get('textAutoResize'), 'color': colour(s.get('fills')), 'align': s.get('textAlignHorizontal'),
            'ls': s.get('letterSpacing', 0), 'case': s.get('textCase', 'ORIGINAL'), 'mixed': len(counts) > 1, 'links': len(links)}


d = json.load(open(sys.argv[1]))
roots = [v['document'] for v in d['nodes'].values()]


def find(n, i):
    if n.get('id') == i:
        return n
    for c in n.get('children', []) or []:
        r = find(c, i)
        if r:
            return r


out = {}
for fid in FRAMES:
    f = next((r for r in (find(x, fid) for x in roots) if r), None)
    if not f:
        print('missing frame', fid)
        continue
    fb = f['absoluteBoundingBox']
    texts, pics = [], []

    def walk(n, clip):
        if not n.get('visible', True) or n.get('opacity', 1) == 0:
            return
        b = n.get('absoluteBoundingBox')
        if n['type'] == 'TEXT' and n['characters'].strip():
            texts.append({'t': n['characters'], 'x': round(b['x'] - fb['x'], 1), 'y': round(b['y'] - fb['y'], 1),
                          'w': round(b['width'], 1), 'h': round(b['height'], 1), 'trim': n['style'].get('leadingTrim') == 'CAP_HEIGHT',
                          'name': n.get('name', ''), **style(n)})
        elif b and any(x.get('type') == 'IMAGE' and x.get('visible', True) for x in n.get('fills') or []):
            img = next(x for x in n['fills'] if x.get('type') == 'IMAGE' and x.get('visible', True))
            pics.append({'x': round(b['x'] - fb['x'], 1), 'y': round(b['y'] - fb['y'], 1), 'w': round(b['width'], 1),
                         'h': round(b['height'], 1), 'ref': (img.get('imageRef') or '')[:10], 'mode': img.get('scaleMode'),
                         'name': n.get('name', ''), 'r': n.get('cornerRadius', 0)})
        for c in n.get('children', []) or []:
            walk(c, clip)
    walk(f, None)
    out[fid] = {'name': f['name'], 'w': round(fb['width']), 'h': round(fb['height']), 'texts': texts, 'pics': pics}
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False)
for k, v in out.items():
    print(k, v['name'], v['w'], 'x', v['h'], len(v['texts']), 'texts', len(v['pics']), 'pictures')
