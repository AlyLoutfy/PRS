# Effective text styles (after per-character overrides) that differ between two dumps, matched by node id, or by
# frame + text content when the node was re-created. Prints (frame, text, old segments → new segments).
# Usage: figeffective.py old.json new.json page-id
import json, sys
from collections import defaultdict
old = json.load(open(sys.argv[1])); new = json.load(open(sys.argv[2])); page = sys.argv[3]

def segments(n):
    chars = n['characters']; ov = n.get('characterStyleOverrides', []); tbl = n.get('styleOverrideTable') or {}; base = n['style']
    out, cur, cs = [], '', None
    for i, ch in enumerate(chars):
        sid = ov[i] if i < len(ov) else 0
        st = tbl.get(str(sid), {}) if sid else {}
        desc = (st.get('fontFamily', base.get('fontFamily'))[:8], st.get('fontWeight', base.get('fontWeight')), st.get('fontSize', base.get('fontSize')),
                round(st.get('lineHeightPx', base.get('lineHeightPx')) or 0, 1))
        if desc != cs and cur: out.append((cs, cur)); cur = ''
        cs = desc; cur += ch
    out.append((cs, cur))
    return tuple((s, t) for s, t in out if t.strip())

def collect(d):
    byid, bytext = {}, defaultdict(list)
    for f in d['nodes'][page]['document']['children']:
        def walk(n):
            if not n.get('visible', True): return
            if n['type'] == 'TEXT':
                byid[n['id']] = (f['name'], n); bytext[(f['name'], n['characters'])].append(n)
            for c in n.get('children', []): walk(c)
        walk(f)
    return byid, bytext
a_id, a_tx = collect(old); b_id, b_tx = collect(new)
seen = defaultdict(list)
for nid, (fname, n2) in b_id.items():
    n1 = a_id.get(nid, (None, None))[1]
    if n1 is None:
        cands = a_tx.get((fname, n2['characters']), [])
        if not cands: continue
        n1 = cands[0]
    s1 = tuple(s for s, _ in segments(n1)); s2 = tuple(s for s, _ in segments(n2))
    if s1 != s2:
        seen[(s1, s2)].append((fname, n2['characters'][:34].replace('\n', ' ')))
for (s1, s2), items in sorted(seen.items(), key=lambda kv: -len(kv[1])):
    frames = sorted(set(f for f, _ in items))
    print(f'{len(items):3d}x  {s1} → {s2}')
    print(f'       e.g. {items[0][1]!r} | frames: {", ".join(frames)[:150]}')
