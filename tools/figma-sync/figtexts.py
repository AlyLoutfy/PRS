# The texts of the web design frames with their boxes (relative to the frame), for checks/gaps.cjs.
# Usage: python3 -I figtexts.py <nodes.json> <texts.json>
import json, sys

FRAMES = {'817:12971', '824:5525', '824:7904', '824:8369', '824:11326', '827:12065', '828:17853', '836:2760', '828:18594',
          '828:18780', '832:5406', '832:5402', '832:5400', '828:18816', '828:18814', '828:17468', '899:12092', '836:3149'}
d = json.load(open(sys.argv[1]))
out = {}
for f in d['nodes']['628:3203']['document']['children']:
    if f['id'] not in FRAMES:
        continue
    fb = f['absoluteBoundingBox']; texts = []

    def walk(n):
        if not n.get('visible', True):
            return
        if n['type'] == 'TEXT' and n['characters'].strip():
            b = n['absoluteBoundingBox']
            texts.append({'t': n['characters'], 'x': round(b['x'] - fb['x'], 1), 'y': round(b['y'] - fb['y'], 1),
                          'w': round(b['width'], 1), 'h': round(b['height'], 1),
                          'trim': n['style'].get('leadingTrim') == 'CAP_HEIGHT', 'fs': n['style']['fontSize']})
        for c in n.get('children', []):
            walk(c)
    walk(f)
    out[f['id']] = {'name': f['name'], 'w': round(fb['width']), 'texts': texts}
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False)
print({k: (v['name'], len(v['texts'])) for k, v in out.items()})
